import React, { useState, useEffect, useCallback } from 'react';
import { Plus, Search, Copy, Check, Pencil, Trash2, X, MessageCircleQuestion, ChevronDown, ChevronUp } from 'lucide-react';
import API_BASE_URL from '../../../config/api';

// ─── Utility ────────────────────────────────────────────────────────────────
const apiFetch = async (path, options = {}, token) => {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      ...(options.headers || {})
    }
  });

  const contentType = res.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    const text = await res.text();
    console.error('Non-JSON response from server:', text.slice(0, 300));
    throw new Error(`Server returned status ${res.status} (${res.statusText || 'HTML response'}). Please check if backend is running.`);
  }

  const json = await res.json();
  if (!res.ok) throw new Error(json.error || 'Request failed');
  return json;
};

// ─── Empty Form State ────────────────────────────────────────────────────────
const EMPTY_FORM = { question: '', answer: '', keyword: '' };

// ─── Main Component ──────────────────────────────────────────────────────────
const QnATab = ({ token }) => {
  const [qnas, setQnas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  // Form / modal state
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  // Copy-to-clipboard state: maps id → true for 2s after copy
  const [copied, setCopied] = useState({});

  // Expanded cards
  const [expanded, setExpanded] = useState({});

  // ── Debounce search ──────────────────────────────────────────────────────
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(t);
  }, [search]);

  // ── Fetch Q&As ───────────────────────────────────────────────────────────
  const fetchQnas = useCallback(async (q = '') => {
    setLoading(true);
    try {
      const res = await apiFetch(`/api/qna${q ? `?search=${encodeURIComponent(q)}` : ''}`, {}, token);
      setQnas(res.data || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => { fetchQnas(debouncedSearch); }, [debouncedSearch, fetchQnas]);

  // ── Handlers ─────────────────────────────────────────────────────────────
  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormError('');
    setShowForm(true);
  };

  const openEdit = (qna) => {
    setEditingId(qna._id);
    setForm({ question: qna.question, answer: qna.answer, keyword: qna.keyword });
    setFormError('');
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormError('');
  };

  const handleChange = (e) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.question.trim() || !form.answer.trim() || !form.keyword.trim()) {
      setFormError('All fields are required.');
      return;
    }
    setSaving(true);
    setFormError('');
    try {
      if (editingId) {
        await apiFetch(`/api/qna/${editingId}`, { method: 'PUT', body: JSON.stringify(form) }, token);
      } else {
        await apiFetch('/api/qna', { method: 'POST', body: JSON.stringify(form) }, token);
      }
      closeForm();
      fetchQnas(debouncedSearch);
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this Q&A entry?')) return;
    try {
      await apiFetch(`/api/qna/${id}`, { method: 'DELETE' }, token);
      setQnas(prev => prev.filter(q => q._id !== id));
    } catch (err) {
      alert(err.message);
    }
  };

  const handleCopy = (id, text) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(prev => ({ ...prev, [id]: true }));
      setTimeout(() => setCopied(prev => ({ ...prev, [id]: false })), 2000);
    });
  };

  const toggleExpand = (id) => {
    setExpanded(prev => ({ ...prev, [id]: !prev[id] }));
  };

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="space-y-6 font-sans">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
            <MessageCircleQuestion size={22} className="text-[#B07A85]" />
            Question &amp; Answer Bank
          </h2>
          <p className="text-sm text-gray-500 mt-0.5">
            Save frequently used answers — search by keyword and copy instantly.
          </p>
        </div>
        <button
          onClick={openCreate}
          className="flex items-center gap-2 bg-[#B07A85] text-white px-4 py-2.5 rounded-xl text-sm font-semibold hover:bg-[#9a6872] transition-colors shadow-sm flex-shrink-0"
        >
          <Plus size={16} /> New Q&amp;A
        </button>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search by keyword, question or answer…"
          className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#B07A85]/30 focus:border-[#B07A85] bg-white"
        />
        {search && (
          <button
            onClick={() => setSearch('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
          >
            <X size={14} />
          </button>
        )}
      </div>

      {/* Stats Row */}
      {!loading && (
        <p className="text-xs text-gray-400 font-medium">
          {qnas.length} {qnas.length === 1 ? 'entry' : 'entries'}
          {debouncedSearch ? ` matching "${debouncedSearch}"` : ' total'}
        </p>
      )}

      {/* Q&A Cards */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="bg-white rounded-2xl border border-gray-100 p-5 animate-pulse">
              <div className="h-4 bg-gray-100 rounded w-1/4 mb-3" />
              <div className="h-5 bg-gray-100 rounded w-3/4 mb-2" />
              <div className="h-4 bg-gray-100 rounded w-full mb-1" />
              <div className="h-4 bg-gray-100 rounded w-5/6" />
            </div>
          ))}
        </div>
      ) : qnas.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-gray-100">
          <MessageCircleQuestion size={40} className="text-gray-200 mx-auto mb-3" />
          <p className="text-gray-500 font-medium">
            {debouncedSearch ? `No Q&As found for "${debouncedSearch}"` : 'No Q&As yet. Create your first one!'}
          </p>
          {!debouncedSearch && (
            <button
              onClick={openCreate}
              className="mt-4 inline-flex items-center gap-2 text-[#B07A85] text-sm font-semibold hover:underline"
            >
              <Plus size={15} /> Create Q&amp;A
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {qnas.map(qna => {
            const isExpanded = !!expanded[qna._id];
            const isCopied = !!copied[qna._id];
            const PREVIEW_LEN = 120;
            const isLong = qna.answer.length > PREVIEW_LEN;

            return (
              <div
                key={qna._id}
                className="bg-white rounded-2xl border border-gray-100 shadow-[0_2px_12px_rgba(0,0,0,0.04)] p-5 flex flex-col gap-3 hover:border-[#B07A85]/30 transition-colors"
              >
                {/* Keyword badge + actions */}
                <div className="flex items-start justify-between gap-2">
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#FFF0F3] text-[#B07A85] border border-[#f0d0d8]">
                    #{qna.keyword}
                  </span>
                  <div className="flex items-center gap-1 flex-shrink-0">
                    <button
                      onClick={() => handleCopy(qna._id, qna.answer)}
                      title="Copy answer"
                      className={`p-1.5 rounded-lg transition-colors text-xs flex items-center gap-1 font-medium ${
                        isCopied
                          ? 'bg-emerald-50 text-emerald-600'
                          : 'bg-gray-50 text-gray-500 hover:bg-[#FFF0F3] hover:text-[#B07A85]'
                      }`}
                    >
                      {isCopied ? <Check size={14} /> : <Copy size={14} />}
                      <span className="hidden sm:inline">{isCopied ? 'Copied!' : 'Copy'}</span>
                    </button>
                    <button
                      onClick={() => openEdit(qna)}
                      title="Edit"
                      className="p-1.5 rounded-lg bg-gray-50 text-gray-500 hover:bg-blue-50 hover:text-blue-600 transition-colors"
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      onClick={() => handleDelete(qna._id)}
                      title="Delete"
                      className="p-1.5 rounded-lg bg-gray-50 text-gray-500 hover:bg-red-50 hover:text-red-600 transition-colors"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>

                {/* Question */}
                <p className="font-semibold text-gray-900 text-sm leading-snug">
                  {qna.question}
                </p>

                {/* Answer with expand/collapse */}
                <div className="text-sm text-gray-600 leading-relaxed">
                  {isLong && !isExpanded
                    ? <>{qna.answer.slice(0, PREVIEW_LEN)}<span className="text-gray-400">…</span></>
                    : qna.answer
                  }
                </div>

                {isLong && (
                  <button
                    onClick={() => toggleExpand(qna._id)}
                    className="flex items-center gap-1 text-xs text-[#B07A85] font-medium hover:underline self-start"
                  >
                    {isExpanded ? <><ChevronUp size={13} /> Show less</> : <><ChevronDown size={13} /> Show more</>}
                  </button>
                )}

                {/* Copy full answer button (mobile-visible large button) */}
                <button
                  onClick={() => handleCopy(qna._id, qna.answer)}
                  className={`w-full mt-1 py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                    isCopied
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : 'bg-gray-50 text-gray-600 border border-gray-100 hover:bg-[#FFF0F3] hover:text-[#B07A85] hover:border-[#f0d0d8]'
                  }`}
                >
                  {isCopied ? <Check size={13} /> : <Copy size={13} />}
                  {isCopied ? 'Answer Copied to Clipboard!' : 'Copy Answer'}
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* ── Create / Edit Modal ─────────────────────────────────────────── */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={closeForm}
          />
          {/* Panel */}
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg p-6 space-y-5">
            {/* Title */}
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-gray-900 text-base">
                {editingId ? 'Edit Q&A Entry' : 'Create New Q&A Entry'}
              </h3>
              <button
                onClick={closeForm}
                className="text-gray-400 hover:text-gray-600 p-1 rounded-lg hover:bg-gray-50"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Keyword */}
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Keyword <span className="text-red-500">*</span>
                </label>
                <input
                  name="keyword"
                  value={form.keyword}
                  onChange={handleChange}
                  placeholder="e.g. refund, delivery, sizing"
                  className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#B07A85]/30 focus:border-[#B07A85]"
                />
                <p className="text-[11px] text-gray-400 mt-1">Used for searching. Single word or short phrase.</p>
              </div>

              {/* Question */}
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Question <span className="text-red-500">*</span>
                </label>
                <input
                  name="question"
                  value={form.question}
                  onChange={handleChange}
                  placeholder="Enter the question…"
                  className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#B07A85]/30 focus:border-[#B07A85]"
                />
              </div>

              {/* Answer */}
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Answer <span className="text-red-500">*</span>
                </label>
                <textarea
                  name="answer"
                  value={form.answer}
                  onChange={handleChange}
                  placeholder="Enter the answer…"
                  rows={5}
                  className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#B07A85]/30 focus:border-[#B07A85] resize-none"
                />
              </div>

              {/* Error */}
              {formError && (
                <p className="text-red-600 text-xs font-medium bg-red-50 px-3 py-2 rounded-lg border border-red-100">
                  {formError}
                </p>
              )}

              {/* Actions */}
              <div className="flex gap-3 pt-1">
                <button
                  type="button"
                  onClick={closeForm}
                  className="flex-1 py-2.5 border border-gray-200 rounded-xl text-sm font-semibold text-gray-600 hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 py-2.5 bg-[#B07A85] text-white rounded-xl text-sm font-semibold hover:bg-[#9a6872] transition-colors disabled:opacity-60"
                >
                  {saving ? 'Saving…' : editingId ? 'Save Changes' : 'Create Q&A'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default QnATab;


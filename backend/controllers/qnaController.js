const qnaService = require('../services/qnaService');

exports.getAll = async (req, res) => {
  try {
    const search = req.query.search || '';
    const data = await qnaService.getAll(search);
    res.status(200).json({ success: true, count: data.length, data });
  } catch (err) {
    res.status(err.statusCode || 500).json({ success: false, error: err.message });
  }
};

exports.getById = async (req, res) => {
  try {
    const data = await qnaService.getById(req.params.id);
    res.status(200).json({ success: true, data });
  } catch (err) {
    res.status(err.statusCode || 500).json({ success: false, error: err.message });
  }
};

exports.create = async (req, res) => {
  try {
    const data = await qnaService.create(req.body);
    res.status(201).json({ success: true, data });
  } catch (err) {
    res.status(err.statusCode || 400).json({ success: false, error: err.message });
  }
};

exports.update = async (req, res) => {
  try {
    const data = await qnaService.update(req.params.id, req.body);
    res.status(200).json({ success: true, data });
  } catch (err) {
    res.status(err.statusCode || 400).json({ success: false, error: err.message });
  }
};

exports.remove = async (req, res) => {
  try {
    await qnaService.delete(req.params.id);
    res.status(200).json({ success: true, data: {} });
  } catch (err) {
    res.status(err.statusCode || 400).json({ success: false, error: err.message });
  }
};


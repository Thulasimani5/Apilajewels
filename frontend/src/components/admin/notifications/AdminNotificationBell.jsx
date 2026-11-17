import React, { useState, useMemo, useRef, useEffect } from 'react';
import { 
  Bell, 
  Package, 
  RotateCcw, 
  AlertTriangle, 
  Clock, 
  Calendar, 
  CheckCircle2, 
  Truck, 
  ChevronRight, 
  X,
  CreditCard
} from 'lucide-react';

/**
 * Helper to get clean start-of-day date object
 */
const toStartOfDay = (dateStr) => {
  if (!dateStr) return null;
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return null;
  d.setHours(0, 0, 0, 0);
  return d;
};

/**
 * Computes all operational notifications dynamically from bookings array
 */
export const computeAdminNotifications = (bookings = []) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const nowMs = today.getTime();
  const ONE_DAY_MS = 24 * 60 * 60 * 1000;

  const list = [];

  bookings.forEach(b => {
    const isCompleted = (b.status || '').toLowerCase() === 'completed';
    const isRejected = (b.status || '').toLowerCase() === 'rejected';
    if (isRejected) return;

    const bId = b.bookingCustomId || (b._id ? `BK-${b._id.slice(-4)}` : 'Booking');
    const custName = b.customerDetails?.name || (b.userId?.role !== 'admin' ? b.userId?.name : '') || 'Customer';
    const custPhone = b.customerDetails?.phone || (b.userId?.role !== 'admin' ? b.userId?.phone : '') || '';
    const pickupD = toStartOfDay(b.pickupDate);
    const returnD = toStartOfDay(b.returnDate);
    const eventD = toStartOfDay(b.eventDate);
    const isCourier = Boolean(b.isCourierPacking);

    // 1. PACKING NOTIFICATIONS
    // If not yet completed, check pickup/event date
    if (!isCompleted && pickupD) {
      const daysUntilPickup = Math.round((pickupD.getTime() - nowMs) / ONE_DAY_MS);

      if (daysUntilPickup < 0) {
        // Pickup date already passed but booking is still not completed
        list.push({
          id: `packing-overdue-${b._id}`,
          type: 'packing',
          urgency: 'high',
          badge: isCourier ? 'Courier Packing Overdue' : 'Pickup Overdue',
          title: `${bId}: ${isCourier ? 'Courier dispatch' : 'Pickup'} overdue by ${Math.abs(daysUntilPickup)} day(s)`,
          subtitle: `Customer: ${custName} ${custPhone ? `(${custPhone})` : ''} • Pickup was ${b.pickupDate ? new Date(b.pickupDate).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' }) : ''}`,
          booking: b,
          date: pickupD
        });
      } else if (daysUntilPickup === 0) {
        list.push({
          id: `packing-today-${b._id}`,
          type: 'packing',
          urgency: 'high',
          badge: isCourier ? 'Pack for Courier Today' : 'Pack for Pickup Today',
          title: `${bId}: Needs to be packed today!`,
          subtitle: `Customer: ${custName} • ${isCourier ? 'Courier packing' : 'Store pickup'} scheduled for TODAY`,
          booking: b,
          date: pickupD
        });
      } else if (daysUntilPickup === 1) {
        list.push({
          id: `packing-tomorrow-${b._id}`,
          type: 'packing',
          urgency: 'medium',
          badge: isCourier ? 'Courier Dispatch Tomorrow' : 'Pickup Tomorrow',
          title: `${bId}: Scheduled for pickup tomorrow`,
          subtitle: `Customer: ${custName} • Prepare & inspect jewellery set in advance`,
          booking: b,
          date: pickupD
        });
      } else if (daysUntilPickup <= 3 && isCourier) {
        // Courier dispatch alert 2-3 days before
        list.push({
          id: `packing-courier-soon-${b._id}`,
          type: 'packing',
          urgency: 'medium',
          badge: 'Pack for Courier Soon',
          title: `${bId}: Courier packaging in ${daysUntilPickup} days`,
          subtitle: `Customer: ${custName} • Early packing recommended for courier transit time`,
          booking: b,
          date: pickupD
        });
      }
    }

    // 2. RETURN NOTIFICATIONS
    // When items need to be returned from customer
    if (!isCompleted && returnD) {
      const daysUntilReturn = Math.round((returnD.getTime() - nowMs) / ONE_DAY_MS);

      if (daysUntilReturn < 0) {
        // Return overdue!
        list.push({
          id: `return-overdue-${b._id}`,
          type: 'return',
          urgency: 'high',
          badge: 'Return Overdue!',
          title: `${bId}: Return overdue by ${Math.abs(daysUntilReturn)} day(s)!`,
          subtitle: `Customer: ${custName} ${custPhone ? `• Call ${custPhone}` : ''} • Due: ${new Date(b.returnDate).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })}`,
          booking: b,
          date: returnD
        });
      } else if (daysUntilReturn === 0) {
        list.push({
          id: `return-today-${b._id}`,
          type: 'return',
          urgency: 'high',
          badge: 'Return Due Today',
          title: `${bId}: Jewellery return expected TODAY`,
          subtitle: `Customer: ${custName} • Inspect condition & verify all ornaments returned upon arrival`,
          booking: b,
          date: returnD
        });
      } else if (daysUntilReturn === 1) {
        list.push({
          id: `return-tomorrow-${b._id}`,
          type: 'return',
          urgency: 'medium',
          badge: 'Return Tomorrow',
          title: `${bId}: Expected return tomorrow`,
          subtitle: `Customer: ${custName} • Follow up with customer for timely return`,
          booking: b,
          date: returnD
        });
      }
    }

    // 3. PAYMENT BALANCE PENDING ON PICKUP/RETURN
    if (!isCompleted && Number(b.balanceAmount) > 0) {
      const isDueSoonOrOverdue = (pickupD && (pickupD.getTime() - nowMs) <= ONE_DAY_MS) ||
                                 (returnD && (returnD.getTime() - nowMs) <= ONE_DAY_MS);
      if (isDueSoonOrOverdue) {
        list.push({
          id: `payment-pending-${b._id}`,
          type: 'payment',
          urgency: 'low',
          badge: `Balance ₹${Number(b.balanceAmount).toLocaleString('en-IN')} Due`,
          title: `${bId}: Balance payment pending`,
          subtitle: `Customer: ${custName} • Collect remaining balance of ₹${Number(b.balanceAmount).toLocaleString('en-IN')}`,
          booking: b,
          date: pickupD || returnD
        });
      }
    }
  });

  // Sort by urgency: high -> medium -> low
  const urgencyWeight = { high: 0, medium: 1, low: 2 };
  list.sort((a, b) => {
    const wDiff = urgencyWeight[a.urgency] - urgencyWeight[b.urgency];
    if (wDiff !== 0) return wDiff;
    return (a.date?.getTime() || 0) - (b.date?.getTime() || 0);
  });

  return list;
};

export default function AdminNotificationBell({ bookings = [], onOpenBooking }) {
  const [isOpen, setIsOpen] = useState(false);
  const [filterType, setFilterType] = useState('all'); // 'all' | 'packing' | 'return' | 'payment'
  const dropdownRef = useRef(null);

  const notifications = useMemo(() => computeAdminNotifications(bookings), [bookings]);

  const filteredNotifications = useMemo(() => {
    if (filterType === 'all') return notifications;
    return notifications.filter(n => n.type === filterType);
  }, [notifications, filterType]);

  const highUrgencyCount = useMemo(() => {
    return notifications.filter(n => n.urgency === 'high').length;
  }, [notifications]);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  const getUrgencyClasses = (urgency, type) => {
    if (urgency === 'high') {
      return {
        cardBg: 'bg-rose-50/70 hover:bg-rose-50 border-rose-200/80',
        badgeBg: 'bg-rose-600 text-white',
        iconBg: 'bg-rose-100 text-rose-700',
        icon: type === 'return' ? RotateCcw : type === 'packing' ? Package : AlertTriangle
      };
    }
    if (urgency === 'medium') {
      return {
        cardBg: 'bg-amber-50/70 hover:bg-amber-50 border-amber-200/80',
        badgeBg: 'bg-amber-500 text-white',
        iconBg: 'bg-amber-100 text-amber-800',
        icon: type === 'return' ? RotateCcw : type === 'packing' ? Package : Clock
      };
    }
    return {
      cardBg: 'bg-blue-50/60 hover:bg-blue-50 border-blue-200/80',
      badgeBg: 'bg-blue-600 text-white',
      iconBg: 'bg-blue-100 text-blue-700',
      icon: CreditCard
    };
  };

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Bell Button */}
      <button
        type="button"
        onClick={() => setIsOpen(prev => !prev)}
        className={`relative p-2.5 rounded-full transition-colors flex items-center justify-center ${
          isOpen ? 'bg-[#FFF0F3] text-[#B07A85]' : 'hover:bg-gray-100 text-gray-600'
        }`}
        title="Operational Notifications"
        aria-label="Admin Notifications"
      >
        <Bell size={20} />
        {notifications.length > 0 && (
          <span className={`absolute top-1 right-1 flex items-center justify-center min-w-[18px] h-[18px] px-1 text-[10px] font-black rounded-full ring-2 ring-white ${
            highUrgencyCount > 0 ? 'bg-rose-600 text-white animate-pulse' : 'bg-[#B07A85] text-white'
          }`}>
            {notifications.length > 99 ? '99+' : notifications.length}
          </span>
        )}
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div className="absolute right-0 mt-2 w-[340px] sm:w-[420px] bg-white rounded-2xl shadow-2xl border border-gray-100 z-50 overflow-hidden font-sans animate-in fade-in slide-in-from-top-2 duration-150">
          
          {/* Header */}
          <div className="p-4 border-b border-gray-100 bg-gray-50/60 flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-gray-900 text-sm">Notifications</h3>
                <span className="px-2 py-0.5 rounded-full text-[11px] font-extrabold bg-[#FFF0F3] text-[#B07A85]">
                  {notifications.length} active
                </span>
              </div>
              <p className="text-[11px] text-gray-400 mt-0.5">
                Packing, returns, &amp; pending operations
              </p>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="p-1 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100"
            >
              <X size={16} />
            </button>
          </div>

          {/* Filter Pills */}
          <div className="flex items-center gap-1.5 px-3 py-2 border-b border-gray-100 bg-white overflow-x-auto text-xs">
            <button
              onClick={() => setFilterType('all')}
              className={`px-3 py-1 rounded-full font-semibold transition-colors flex-shrink-0 ${
                filterType === 'all'
                  ? 'bg-gray-900 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              All ({notifications.length})
            </button>
            <button
              onClick={() => setFilterType('packing')}
              className={`px-3 py-1 rounded-full font-semibold transition-colors flex-shrink-0 flex items-center gap-1 ${
                filterType === 'packing'
                  ? 'bg-amber-600 text-white'
                  : 'bg-amber-50 text-amber-800 hover:bg-amber-100'
              }`}
            >
              <Package size={12} /> Packing ({notifications.filter(n => n.type === 'packing').length})
            </button>
            <button
              onClick={() => setFilterType('return')}
              className={`px-3 py-1 rounded-full font-semibold transition-colors flex-shrink-0 flex items-center gap-1 ${
                filterType === 'return'
                  ? 'bg-rose-600 text-white'
                  : 'bg-rose-50 text-rose-700 hover:bg-rose-100'
              }`}
            >
              <RotateCcw size={12} /> Returns ({notifications.filter(n => n.type === 'return').length})
            </button>
            <button
              onClick={() => setFilterType('payment')}
              className={`px-3 py-1 rounded-full font-semibold transition-colors flex-shrink-0 flex items-center gap-1 ${
                filterType === 'payment'
                  ? 'bg-blue-600 text-white'
                  : 'bg-blue-50 text-blue-700 hover:bg-blue-100'
              }`}
            >
              <CreditCard size={12} /> Balance ({notifications.filter(n => n.type === 'payment').length})
            </button>
          </div>

          {/* Notification Items List */}
          <div className="max-h-[380px] overflow-y-auto divide-y divide-gray-100 p-2 space-y-2">
            {filteredNotifications.length === 0 ? (
              <div className="text-center py-12 px-4">
                <CheckCircle2 size={36} className="text-emerald-500 mx-auto mb-2" />
                <p className="font-semibold text-gray-800 text-sm">All caught up!</p>
                <p className="text-xs text-gray-400 mt-1">
                  No pending packing tasks or overdue returns at this moment.
                </p>
              </div>
            ) : (
              filteredNotifications.map((notif) => {
                const styling = getUrgencyClasses(notif.urgency, notif.type);
                const IconComponent = styling.icon;

                return (
                  <div
                    key={notif.id}
                    onClick={() => {
                      if (onOpenBooking && notif.booking) {
                        onOpenBooking(notif.booking);
                        setIsOpen(false);
                      }
                    }}
                    className={`p-3 rounded-xl border transition-all cursor-pointer flex items-start gap-3 ${styling.cardBg}`}
                  >
                    {/* Icon */}
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${styling.iconBg}`}>
                      <IconComponent size={16} />
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1 mb-1">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${styling.badgeBg}`}>
                          {notif.badge}
                        </span>
                        <ChevronRight size={14} className="text-gray-400 flex-shrink-0" />
                      </div>

                      <h4 className="text-xs font-bold text-gray-900 leading-snug">
                        {notif.title}
                      </h4>
                      <p className="text-[11px] text-gray-600 mt-0.5 leading-relaxed">
                        {notif.subtitle}
                      </p>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Footer */}
          <div className="p-2.5 bg-gray-50 border-t border-gray-100 text-center">
            <span className="text-[11px] text-gray-500">
              Click any notification to open and edit the booking
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

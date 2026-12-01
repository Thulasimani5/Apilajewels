import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import axios from 'axios';
import API_BASE_URL from '../config/api';
import { useAuth } from './AuthContext';

// Configure axios globally to send cookies (needed for visitor_id cookie)
axios.defaults.withCredentials = true;

const CartContext = createContext();
const CART_STORAGE_KEY = 'apila_cart_items';

export const useCart = () => useContext(CartContext);

// ─── Helpers ────────────────────────────────────────────────────────────────
const sanitizeCartItems = (items) => {
  if (!Array.isArray(items)) return [];
  const seen = new Set();
  return items
    .filter(item => item && typeof item === 'object' && (item._id || item.id))
    .map(item => (item._id ? item : { ...item, _id: item.id }))
    .filter(item => {
      const id = String(item._id);
      if (seen.has(id)) return false;
      seen.add(id);
      return true;
    });
};

const saveToLocalStorage = (items) => {
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(sanitizeCartItems(items)));
  } catch (e) {
    console.error('Failed to save cart to localStorage:', e);
  }
};

const loadFromLocalStorage = () => {
  try {
    const saved = localStorage.getItem(CART_STORAGE_KEY);
    return saved ? sanitizeCartItems(JSON.parse(saved)) : [];
  } catch (e) {
    return [];
  }
};

// ─── Provider ───────────────────────────────────────────────────────────────
export const CartProvider = ({ children }) => {
  const { token } = useAuth();

  // Initialize from localStorage immediately — no loading flicker, survives all refreshes
  const [cartItems, setCartItems] = useState(() => loadFromLocalStorage());

  // Tracks whether we've finished the initial DB load so we don't overwrite the
  // freshly-loaded data with an empty sync
  const dbLoadDone = useRef(false);
  const hasLocalMutationRef = useRef(false);
  const syncTimerRef = useRef(null);

  // ── 1. Persist every cart change to localStorage immediately ──────────────
  useEffect(() => {
    saveToLocalStorage(cartItems);
  }, [cartItems]);

  // ── 2. On login/logout: load the correct cart from DB ─────────────────────
  useEffect(() => {
    let cancelled = false;

    const loadCartFromDB = async () => {
      try {
        const headers = token ? { Authorization: `Bearer ${token}` } : {};
        const res = await axios.get(`${API_BASE_URL}/api/cart`, { headers });

        if (!cancelled && res.data?.success && Array.isArray(res.data.data)) {
          const dbCart = sanitizeCartItems(res.data.data);

          if (token && !hasLocalMutationRef.current) {
            // Logged-in user with no in-flight local mutation: DB is authoritative
            setCartItems(dbCart);
          } else {
            // Merge DB cart with current cart items (union, no duplicates)
            setCartItems(prev => {
              const merged = sanitizeCartItems(prev);
              dbCart.forEach(dbItem => {
                if (!merged.find(i => i._id === dbItem._id)) {
                  merged.push(dbItem);
                }
              });
              return merged;
            });
          }
        }
      } catch (e) {
        // Network error or backend unreachable — localStorage keeps the cart alive
        console.warn('Could not load cart from DB, using localStorage fallback:', e.message);
      } finally {
        if (!cancelled) {
          dbLoadDone.current = true;
        }
      }
    };

    dbLoadDone.current = false;
    hasLocalMutationRef.current = false;
    loadCartFromDB();

    return () => {
      cancelled = true;
    };
  }, [token]); // Re-run when user logs in or out

  // ── 3. Debounced DB sync on every cart change ─────────────────────────────
  useEffect(() => {
    // Don't sync until the initial DB load has completed to avoid overwriting
    // DB data with the (possibly stale) localStorage snapshot
    if (!dbLoadDone.current && !hasLocalMutationRef.current) return;

    clearTimeout(syncTimerRef.current);
    syncTimerRef.current = setTimeout(async () => {
      try {
        const headers = token ? { Authorization: `Bearer ${token}` } : {};
        const ids = sanitizeCartItems(cartItems).map(item => item._id);
        await axios.put(
          `${API_BASE_URL}/api/cart`,
          { cartItems: ids },
          { headers }
        );
      } catch (e) {
        // Sync failure is non-fatal — localStorage already has the latest state
        console.warn('Cart DB sync failed (cart is safe in localStorage):', e.message);
      }
    }, 250);

    return () => clearTimeout(syncTimerRef.current);
  }, [cartItems, token]);

  // ── Cart mutations ────────────────────────────────────────────────────────
  const addToCart = (jewellery) => {
    if (!jewellery || typeof jewellery !== 'object') return;
    const normalized = jewellery._id ? jewellery : (jewellery.id ? { ...jewellery, _id: jewellery.id } : null);
    if (!normalized) return;

    hasLocalMutationRef.current = true;
    setCartItems(prev => {
      const cleanPrev = sanitizeCartItems(prev);
      if (cleanPrev.find(item => item._id === normalized._id)) return cleanPrev;
      return [...cleanPrev, normalized];
    });
  };

  const removeFromCart = (id) => {
    hasLocalMutationRef.current = true;
    setCartItems(prev => sanitizeCartItems(prev).filter(item => item._id !== id));
  };

  const clearCart = () => {
    hasLocalMutationRef.current = true;
    setCartItems([]);
  };

  const updateQuantity = (id, quantity, maxStock) => {
    let q = Math.max(1, parseInt(quantity, 10) || 1);
    if (typeof maxStock === 'number' && maxStock > 0) {
      q = Math.min(q, maxStock);
    }
    setCartItems(prev =>
      sanitizeCartItems(prev).map(item => {
        if (item._id !== id) return item;
        const stockLimit = maxStock || item.stockCount || item.stock;
        if (typeof stockLimit === 'number' && stockLimit > 0) {
          q = Math.min(q, stockLimit);
        }
        return { ...item, quantity: q };
      })
    );
  };

  const safeCartItems = sanitizeCartItems(cartItems);
  const rentalCartItems = safeCartItems.filter(item => !Boolean(item.isSale || item.sale || item.sales));
  const saleCartItems = safeCartItems.filter(item => Boolean(item.isSale || item.sale || item.sales));

  const getCartItems = (isSale) => (isSale ? saleCartItems : rentalCartItems);
  const getCartCount = (isSale) => (isSale ? saleCartItems.length : rentalCartItems.length);

  const totalAmount = safeCartItems.reduce(
    (total, item) => {
      const isSale = Boolean(item.isSale || item.sale || item.sales);
      const price = Number(
        isSale
          ? (item.discountedRate ?? item.salesAmount ?? item.salesPrice ?? item.price ?? 0)
          : (item.rentalPrice ?? item.price ?? 0)
      ) || 0;
      const qty = Number(item.quantity) || 1;
      return total + (price * qty);
    },
    0
  );

  return (
    <CartContext.Provider value={{
      cartItems: safeCartItems,
      rentalCartItems,
      saleCartItems,
      getCartItems,
      getCartCount,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
      totalAmount
    }}>
      {children}
    </CartContext.Provider>
  );
};


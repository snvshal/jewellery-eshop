"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import type { Design } from "@/lib/types";
import { minorUnitsToNumber, sumLineItemsMinor } from "@/lib/pricing";

export type CartItem = {
  design: Design;
  quantity: number;
};

type ShopContextValue = {
  cart: CartItem[];
  wishlist: Design[];
  cartCount: number;
  wishlistCount: number;
  cartSubtotal: number;
  hasQuoteOnlyItems: boolean;
  quickViewDesign: Design | null;
  cartDrawerOpen: boolean;
  hydrated: boolean;
  addToCart: (design: Design, quantity?: number, openDrawer?: boolean) => void;
  updateCartQuantity: (designId: string, quantity: number) => void;
  removeFromCart: (designId: string) => void;
  clearCart: () => void;
  toggleWishlist: (design: Design) => void;
  isInWishlist: (designId: string) => boolean;
  openQuickView: (design: Design) => void;
  closeQuickView: () => void;
  openCartDrawer: () => void;
  closeCartDrawer: () => void;
  notify: (message: string) => void;
};

const ShopContext = createContext<ShopContextValue | null>(null);

const CART_KEY = "rl_atelier_cart_v1";
const WISHLIST_KEY = "rl_atelier_wishlist_v1";
const EMPTY_CART: CartItem[] = [];
const EMPTY_WISHLIST: Design[] = [];

const listeners = new Set<() => void>();
let cachedCartRaw: string | null = null;
let cachedCartVal: CartItem[] = EMPTY_CART;
let cachedWishRaw: string | null = null;
let cachedWishVal: Design[] = EMPTY_WISHLIST;

function emitChange() {
  listeners.forEach((l) => l());
}

function subscribeStore(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

function getCartSnapshot(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(CART_KEY);
    if (raw === cachedCartRaw) return cachedCartVal;
    cachedCartRaw = raw;
    if (!raw) {
      cachedCartVal = EMPTY_CART;
      return cachedCartVal;
    }
    const parsed = JSON.parse(raw) as CartItem[];
    cachedCartVal = Array.isArray(parsed) ? parsed : EMPTY_CART;
    return cachedCartVal;
  } catch {
    return EMPTY_CART;
  }
}

function getWishlistSnapshot(): Design[] {
  try {
    const raw = window.localStorage.getItem(WISHLIST_KEY);
    if (raw === cachedWishRaw) return cachedWishVal;
    cachedWishRaw = raw;
    if (!raw) {
      cachedWishVal = EMPTY_WISHLIST;
      return cachedWishVal;
    }
    const parsed = JSON.parse(raw) as Design[];
    cachedWishVal = Array.isArray(parsed) ? parsed : EMPTY_WISHLIST;
    return cachedWishVal;
  } catch {
    return EMPTY_WISHLIST;
  }
}

function writeCart(next: CartItem[]) {
  try {
    const raw = JSON.stringify(next);
    cachedCartRaw = raw;
    cachedCartVal = next;
    window.localStorage.setItem(CART_KEY, raw);
    emitChange();
  } catch {
    // Ignore storage quota errors
  }
}

function writeWishlist(next: Design[]) {
  try {
    const raw = JSON.stringify(next);
    cachedWishRaw = raw;
    cachedWishVal = next;
    window.localStorage.setItem(WISHLIST_KEY, raw);
    emitChange();
  } catch {
    // Ignore storage quota errors
  }
}

export function ShopProvider({ children }: { children: React.ReactNode }) {
  const cart = useSyncExternalStore(
    subscribeStore,
    getCartSnapshot,
    () => EMPTY_CART
  );
  const wishlist = useSyncExternalStore(
    subscribeStore,
    getWishlistSnapshot,
    () => EMPTY_WISHLIST
  );
  const hydrated = useSyncExternalStore(
    subscribeStore,
    () => true,
    () => false
  );

  const [quickViewDesign, setQuickViewDesign] = useState<Design | null>(null);
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [toast, setToast] = useState<{
    message: string;
    action?: "bag";
  } | null>(null);

  const notify = useCallback((message: string, action?: "bag") => {
    setToast({ message, action });
    window.setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 3200);
  }, []);

  const addToCart = useCallback(
    (design: Design, quantity = 1, openDrawer = false) => {
      const prev = getCartSnapshot();
      const idx = prev.findIndex((item) => item.design.id === design.id);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = {
          ...copy[idx],
          design,
          quantity: copy[idx].quantity + quantity,
        };
        writeCart(copy);
      } else {
        writeCart([...prev, { design, quantity }]);
      }
      if (openDrawer) {
        setCartDrawerOpen(true);
      } else {
        notify(`${design.design_no} · ${design.item_name} added to bag`, "bag");
      }
    },
    [notify]
  );

  const updateCartQuantity = useCallback((designId: string, quantity: number) => {
    const prev = getCartSnapshot();
    if (quantity <= 0) {
      writeCart(prev.filter((item) => item.design.id !== designId));
      return;
    }
    writeCart(
      prev.map((item) =>
        item.design.id === designId ? { ...item, quantity } : item
      )
    );
  }, []);

  const removeFromCart = useCallback((designId: string) => {
    const prev = getCartSnapshot();
    writeCart(prev.filter((item) => item.design.id !== designId));
  }, []);

  const clearCart = useCallback(() => {
    writeCart(EMPTY_CART);
  }, []);

  const toggleWishlist = useCallback(
    (design: Design) => {
      const prev = getWishlistSnapshot();
      const exists = prev.some((d) => d.id === design.id);
      if (exists) {
        notify(`Removed ${design.design_no} from wishlist`);
        writeWishlist(prev.filter((d) => d.id !== design.id));
      } else {
        notify(`Saved ${design.design_no} to wishlist`);
        writeWishlist([design, ...prev]);
      }
    },
    [notify]
  );

  const isInWishlist = useCallback(
    (designId: string) => wishlist.some((d) => d.id === designId),
    [wishlist]
  );

  const openQuickView = useCallback((design: Design) => {
    setQuickViewDesign(design);
  }, []);

  const closeQuickView = useCallback(() => {
    setQuickViewDesign(null);
  }, []);

  const openCartDrawer = useCallback(() => {
    setCartDrawerOpen(true);
  }, []);

  const closeCartDrawer = useCallback(() => {
    setCartDrawerOpen(false);
  }, []);

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const wishlistCount = wishlist.length;

  const cartSubtotal = useMemo(
    () =>
      minorUnitsToNumber(
        sumLineItemsMinor(
          cart.map((item) => ({
            unitRate: item.design.sale_rate ?? item.design.sale_rate_number,
            quantity: item.quantity,
          }))
        )
      ),
    [cart]
  );

  const hasQuoteOnlyItems = useMemo(
    () => cart.some((item) => item.design.sale_rate_number === null),
    [cart]
  );

  const value = useMemo<ShopContextValue>(
    () => ({
      cart,
      wishlist,
      cartCount,
      wishlistCount,
      cartSubtotal,
      hasQuoteOnlyItems,
      quickViewDesign,
      cartDrawerOpen,
      hydrated,
      addToCart,
      updateCartQuantity,
      removeFromCart,
      clearCart,
      toggleWishlist,
      isInWishlist,
      openQuickView,
      closeQuickView,
      openCartDrawer,
      closeCartDrawer,
      notify,
    }),
    [
      cart,
      wishlist,
      cartCount,
      wishlistCount,
      cartSubtotal,
      hasQuoteOnlyItems,
      quickViewDesign,
      cartDrawerOpen,
      hydrated,
      addToCart,
      updateCartQuantity,
      removeFromCart,
      clearCart,
      toggleWishlist,
      isInWishlist,
      openQuickView,
      closeQuickView,
      openCartDrawer,
      closeCartDrawer,
      notify,
    ]
  );

  return (
    <ShopContext.Provider value={value}>
      {children}
      {toast ? (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-50 border border-border bg-primary px-5 py-3 text-xs tracking-wide text-primary-foreground shadow-xl flex items-center gap-4"
        >
          <span className="flex items-center">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-gold-soft mr-2.5" />
            {toast.message}
          </span>
          {toast.action === "bag" ? (
            <button
              type="button"
              onClick={() => {
                setToast(null);
                setCartDrawerOpen(true);
              }}
              className="text-[11px] uppercase tracking-[0.16em] text-gold-soft hover:text-white underline underline-offset-4 cursor-pointer"
            >
              View Bag
            </button>
          ) : null}
        </div>
      ) : null}
    </ShopContext.Provider>
  );
}

export function useShop() {
  const ctx = useContext(ShopContext);
  if (!ctx) {
    throw new Error("useShop must be used inside ShopProvider");
  }
  return ctx;
}

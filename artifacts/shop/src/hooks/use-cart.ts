import { useState, useEffect, useCallback } from 'react';
import { toast } from '@/hooks/use-toast';

export interface CartItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  imageUrl?: string;
  brandName?: string;
}

const CART_KEY = 'sellink_shop_cart';
const CART_EVENT = 'cart-updated';

function readCart(): CartItem[] {
  const saved = localStorage.getItem(CART_KEY);
  if (!saved) return [];
  try {
    return JSON.parse(saved) as CartItem[];
  } catch (e) {
    console.error('Failed to parse cart', e);
    return [];
  }
}

function writeCart(items: CartItem[]) {
  localStorage.setItem(CART_KEY, JSON.stringify(items));
  // Notify all useCart instances in the same tab (storage event only fires cross-tab).
  window.dispatchEvent(new Event(CART_EVENT));
}

export function useCart() {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  const loadCart = useCallback(() => {
    setItems(readCart());
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    loadCart();

    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === CART_KEY) loadCart();
    };

    window.addEventListener('storage', handleStorageChange);
    window.addEventListener(CART_EVENT, loadCart);
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener(CART_EVENT, loadCart);
    };
  }, [loadCart]);

  const addItem = (item: Omit<CartItem, 'quantity'> & { quantity?: number }) => {
    const qty = item.quantity || 1;
    const current = readCart();
    const existing = current.find(i => i.productId === item.productId);
    const newItems = existing
      ? current.map(i => i.productId === item.productId ? { ...i, quantity: i.quantity + qty } : i)
      : [...current, { ...item, quantity: qty }];
    writeCart(newItems);
    toast({ title: '장바구니에 담았습니다', description: item.name });
  };

  const updateQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeItem(productId);
      return;
    }
    const newItems = readCart().map(i => i.productId === productId ? { ...i, quantity } : i);
    writeCart(newItems);
  };

  const removeItem = (productId: string) => {
    const newItems = readCart().filter(i => i.productId !== productId);
    writeCart(newItems);
  };

  const clearCart = () => {
    writeCart([]);
  };

  return {
    items,
    isLoaded,
    addItem,
    updateQuantity,
    removeItem,
    clearCart,
    totalCount: items.reduce((acc, i) => acc + i.quantity, 0),
    totalPrice: items.reduce((acc, i) => acc + (i.price * i.quantity), 0),
  };
}

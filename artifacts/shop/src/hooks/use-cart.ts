import { useState, useEffect, useCallback } from 'react';

export interface CartItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  imageUrl?: string;
  brandName?: string;
}

const CART_KEY = 'sellink_shop_cart';

export function useCart() {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  const loadCart = useCallback(() => {
    const saved = localStorage.getItem(CART_KEY);
    if (saved) {
      try {
        setItems(JSON.parse(saved));
      } catch (e) {
        console.error('Failed to parse cart', e);
      }
    }
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    loadCart();
    
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === CART_KEY) {
        loadCart();
      }
    };
    
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, [loadCart]);

  const saveCart = (newItems: CartItem[]) => {
    setItems(newItems);
    localStorage.setItem(CART_KEY, JSON.stringify(newItems));
    // Trigger custom event for same-tab updates if needed
    window.dispatchEvent(new Event('cart-updated'));
  };

  const addItem = (item: Omit<CartItem, 'quantity'> & { quantity?: number }) => {
    const newItems = [...items];
    const existing = newItems.find(i => i.productId === item.productId);
    if (existing) {
      existing.quantity += (item.quantity || 1);
    } else {
      newItems.push({ ...item, quantity: item.quantity || 1 });
    }
    saveCart(newItems);
  };

  const updateQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeItem(productId);
      return;
    }
    const newItems = items.map(i => i.productId === productId ? { ...i, quantity } : i);
    saveCart(newItems);
  };

  const removeItem = (productId: string) => {
    const newItems = items.filter(i => i.productId !== productId);
    saveCart(newItems);
  };

  const clearCart = () => {
    saveCart([]);
  };

  return { 
    items, 
    isLoaded, 
    addItem, 
    updateQuantity, 
    removeItem, 
    clearCart, 
    totalCount: items.reduce((acc, i) => acc + i.quantity, 0), 
    totalPrice: items.reduce((acc, i) => acc + (i.price * i.quantity), 0) 
  };
}

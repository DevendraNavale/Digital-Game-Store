import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Game } from './gameData';

interface User {
  id: string;
  name: string;
  email: string;
  mobile?: string;
  region: string;
}

interface CartItem {
  game: Game;
  quantity: number;
}

interface Order {
  id: string;
  items: CartItem[];
  total: number;
  subtotal: number;
  discount: number;
  gst: number;
  timestamp: number;
  paymentMethod: string;
  transactionId: string;
  status: 'completed' | 'pending' | 'failed';
}

interface StoreContextType {
  user: User | null;
  login: (email: string, password: string) => boolean;
  signup: (name: string, email: string, password: string, mobile?: string) => boolean;
  logout: () => void;
  cart: CartItem[];
  addToCart: (game: Game) => void;
  removeFromCart: (gameId: string) => void;
  clearCart: () => void;
  wishlist: Game[];
  addToWishlist: (game: Game) => void;
  removeFromWishlist: (gameId: string) => void;
  library: Game[];
  orders: Order[];
  createOrder: (paymentMethod: string) => string;
  isInCart: (gameId: string) => boolean;
  isInWishlist: (gameId: string) => boolean;
  isInLibrary: (gameId: string) => boolean;
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

export const useStore = () => {
  const context = useContext(StoreContext);
  if (!context) {
    throw new Error('useStore must be used within StoreProvider');
  }
  return context;
};

export const StoreProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<Game[]>([]);
  const [library, setLibrary] = useState<Game[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);

  // Load from localStorage on mount
  useEffect(() => {
    const savedUser = localStorage.getItem('pixelforge_user');
    const savedCart = localStorage.getItem('pixelforge_cart');
    const savedWishlist = localStorage.getItem('pixelforge_wishlist');
    const savedLibrary = localStorage.getItem('pixelforge_library');
    const savedOrders = localStorage.getItem('pixelforge_orders');

    if (savedUser) setUser(JSON.parse(savedUser));
    if (savedCart) setCart(JSON.parse(savedCart));
    if (savedWishlist) setWishlist(JSON.parse(savedWishlist));
    if (savedLibrary) setLibrary(JSON.parse(savedLibrary));
    if (savedOrders) setOrders(JSON.parse(savedOrders));
  }, []);

  // Save to localStorage when state changes
  useEffect(() => {
    if (user) {
      localStorage.setItem('pixelforge_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('pixelforge_user');
    }
  }, [user]);

  useEffect(() => {
    localStorage.setItem('pixelforge_cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem('pixelforge_wishlist', JSON.stringify(wishlist));
  }, [wishlist]);

  useEffect(() => {
    localStorage.setItem('pixelforge_library', JSON.stringify(library));
  }, [library]);

  useEffect(() => {
    localStorage.setItem('pixelforge_orders', JSON.stringify(orders));
  }, [orders]);

  const signup = (name: string, email: string, password: string, mobile?: string): boolean => {
    // Check if user already exists
    const existingUsers = localStorage.getItem('pixelforge_users');
    const users = existingUsers ? JSON.parse(existingUsers) : [];
    
    if (users.find((u: any) => u.email === email)) {
      return false; // User already exists
    }

    const newUser: User = {
      id: Date.now().toString(),
      name,
      email,
      mobile,
      region: 'India',
    };

    // Store user credentials (in real app, password would be hashed server-side)
    users.push({ ...newUser, password });
    localStorage.setItem('pixelforge_users', JSON.stringify(users));
    
    setUser(newUser);
    return true;
  };

  const login = (email: string, password: string): boolean => {
    const existingUsers = localStorage.getItem('pixelforge_users');
    const users = existingUsers ? JSON.parse(existingUsers) : [];
    
    const foundUser = users.find((u: any) => u.email === email && u.password === password);
    
    if (foundUser) {
      const { password: _, ...userWithoutPassword } = foundUser;
      setUser(userWithoutPassword);
      return true;
    }
    
    return false;
  };

  const logout = () => {
    setUser(null);
    setCart([]);
    setWishlist([]);
  };

  const addToCart = (game: Game) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.game.id === game.id);
      if (existing) {
        return prev;
      }
      return [...prev, { game, quantity: 1 }];
    });
  };

  const removeFromCart = (gameId: string) => {
    setCart((prev) => prev.filter((item) => item.game.id !== gameId));
  };

  const clearCart = () => {
    setCart([]);
  };

  const addToWishlist = (game: Game) => {
    setWishlist((prev) => {
      if (prev.find((g) => g.id === game.id)) {
        return prev;
      }
      return [...prev, game];
    });
  };

  const removeFromWishlist = (gameId: string) => {
    setWishlist((prev) => prev.filter((g) => g.id !== gameId));
  };

  const createOrder = (paymentMethod: string): string => {
    const subtotal = cart.reduce((sum, item) => sum + item.game.price * item.quantity, 0);
    const discount = cart.reduce(
      (sum, item) =>
        sum +
        (item.game.originalPrice
          ? (item.game.originalPrice - item.game.price) * item.quantity
          : 0),
      0
    );
    const gst = subtotal * 0.18; // 18% GST
    const total = subtotal + gst;

    const transactionId = `TXN${Date.now()}${Math.random().toString(36).substr(2, 9).toUpperCase()}`;

    const newOrder: Order = {
      id: Date.now().toString(),
      items: [...cart],
      total,
      subtotal,
      discount,
      gst,
      timestamp: Date.now(),
      paymentMethod,
      transactionId,
      status: 'completed',
    };

    setOrders((prev) => [newOrder, ...prev]);
    
    // Add games to library
    const purchasedGames = cart.map((item) => item.game);
    setLibrary((prev) => {
      const newGames = purchasedGames.filter(
        (game) => !prev.find((g) => g.id === game.id)
      );
      return [...prev, ...newGames];
    });

    // Clear cart
    setCart([]);

    return transactionId;
  };

  const isInCart = (gameId: string): boolean => {
    return cart.some((item) => item.game.id === gameId);
  };

  const isInWishlist = (gameId: string): boolean => {
    return wishlist.some((game) => game.id === gameId);
  };

  const isInLibrary = (gameId: string): boolean => {
    return library.some((game) => game.id === gameId);
  };

  const value: StoreContextType = {
    user,
    login,
    signup,
    logout,
    cart,
    addToCart,
    removeFromCart,
    clearCart,
    wishlist,
    addToWishlist,
    removeFromWishlist,
    library,
    orders,
    createOrder,
    isInCart,
    isInWishlist,
    isInLibrary,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
};

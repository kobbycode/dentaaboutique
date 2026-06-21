'use client';

import { CartProvider } from '@/context/CartContext';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import { WishlistProvider } from '@/context/WishlistContext';
import { NotificationProvider } from '@/context/NotificationContext';

export default function Providers({ children }) {
  return (
    <AuthProvider>
      <InnerProviders>
        {children}
      </InnerProviders>
    </AuthProvider>
  );
}

function InnerProviders({ children }) {
  const { user } = useAuth();

  return (
    <CartProvider user={user}>
      <WishlistProvider user={user}>
        <NotificationProvider>
        {children}
      </NotificationProvider>
      </WishlistProvider>
    </CartProvider>
  );
}

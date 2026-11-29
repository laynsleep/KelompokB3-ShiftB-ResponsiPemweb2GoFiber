import { useState } from 'react';

// Dipakai beranda dan katalog supaya alur order produk identik.
export function useProductOrder(user, onNavigate) {
  const [orderProduct, setOrderProduct] = useState(null);

  const openOrder = (product) => {
    if (!user) {
      onNavigate('/login');
      return;
    }
    setOrderProduct(product);
  };

  const closeOrder = () => setOrderProduct(null);

  return { orderProduct, openOrder, closeOrder };
}

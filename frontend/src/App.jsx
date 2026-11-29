import { useEffect, useState } from 'react';
import { api } from './lib/api';
import { clearSession, getUser, setSession } from './lib/auth';
import { renderRouteComponent, resolveRoute } from './routes';

function readHashRoute() {
  const h = window.location.hash.replace(/^#/, '');
  return h || '/';
}

export default function App() {
  const [route, setRoute] = useState(readHashRoute);
  const [user, setUser] = useState(getUser);
  const [cart, setCart] = useState([
    {
      id: 1,
      name: 'Crimson Linear',
      code: 'SW-L45',
      type: 'Linear',
      price: 85000,
      quantity: 2,
    },
  ]);

  useEffect(() => {
    const onHashChange = () => setRoute(readHashRoute());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = (nextPath) => {
    const target = nextPath.startsWith('/') ? nextPath : `/${nextPath}`;
    window.location.hash = target;
    setRoute(target);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLoginSuccess = (token, loggedInUser) => {
    setSession(token, loggedInUser);
    setUser(loggedInUser);
  };

  const handleLogout = async () => {
    try {
      await api.auth.logout();
    } catch {
      // Stateless logout
    }
    clearSession();
    setUser(null);
    navigate('/login');
  };

  const handleAddToCart = (item) => {
    setCart((prev) => {
      const idx = prev.findIndex((p) => p.id === item.id);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = { ...copy[idx], quantity: copy[idx].quantity + (item.quantity || 1) };
        return copy;
      }
      return [...prev, { ...item, quantity: item.quantity || 1 }];
    });
  };

  const handleUpdateCartQty = (id, qty) => {
    setCart((prev) => prev.map((item) => (item.id === id ? { ...item, quantity: qty } : item)));
  };

  const handleRemoveCartItem = (id) => {
    setCart((prev) => prev.filter((item) => item.id !== id));
  };

  const handleClearCart = () => setCart([]);

  const activeRoute = resolveRoute(route, user);
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return renderRouteComponent(activeRoute, {
    currentRoute: activeRoute,
    onNavigate: navigate,
    user,
    cart,
    cartCount,
    onLoginSuccess: handleLoginSuccess,
    onLogout: handleLogout,
    onAddToCart: handleAddToCart,
    onUpdateCartQty: handleUpdateCartQty,
    onRemoveCartItem: handleRemoveCartItem,
    onClearCart: handleClearCart,
  });
}

import { useEffect, useState } from 'react';
import { api } from './lib/api';
import { clearSession, getUser, setSession } from './lib/auth';
import { renderRouteComponent, resolveRoute } from './routes';

function readRouteFromUrl() {
  const path = window.location.pathname;
  if (!path || path === '/') return '/';
  return path.replace(/\/+$/, '');
}

export default function App() {
  const [route, setRoute] = useState(readRouteFromUrl);
  const [user, setUser] = useState(getUser);

  useEffect(() => {
    const onPopState = () => setRoute(readRouteFromUrl());
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = (nextPath) => {
    const target = nextPath.startsWith('/') ? nextPath : `/${nextPath}`;
    if (target !== window.location.pathname) {
      window.history.pushState({}, '', target);
    }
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

  const activeRoute = resolveRoute(route, user);

  return renderRouteComponent(activeRoute, {
    currentRoute: activeRoute,
    onNavigate: navigate,
    user,
    onLoginSuccess: handleLoginSuccess,
    onLogout: handleLogout,
  });
}

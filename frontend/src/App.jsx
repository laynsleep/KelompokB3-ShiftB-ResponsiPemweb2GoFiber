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

  const activeRoute = resolveRoute(route, user);

  return renderRouteComponent(activeRoute, {
    currentRoute: activeRoute,
    onNavigate: navigate,
    user,
    onLoginSuccess: handleLoginSuccess,
    onLogout: handleLogout,
  });
}

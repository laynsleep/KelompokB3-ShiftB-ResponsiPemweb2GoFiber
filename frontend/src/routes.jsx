import LandingPage from './components/pages/LandingPage';
import CatalogPage from './components/pages/CatalogPage';
import PrototypePage from './components/pages/PrototypePage';
import CartPage from './components/pages/CartPage';
import LoginPage from './components/pages/LoginPage';
import RegisterPage from './components/pages/RegisterPage';
import UserPage from './components/pages/UserPage';
import AdminProductsPage from './components/pages/AdminProductsPage';
import AdminCategoriesPage from './components/pages/AdminCategoriesPage';
import AdminOrdersPage from './components/pages/AdminOrdersPage';

export function resolveRoute(pathname, user) {
  const path = pathname || '/';
  const isAdmin = user?.role === 'admin';
  const isLoggedIn = Boolean(user);

  if (path.startsWith('/admin')) {
    if (!isAdmin) return isLoggedIn ? '/' : '/login';
  }
  if (path === '/account' && !isLoggedIn) {
    return '/login';
  }
  return path;
}

export function renderRouteComponent(route, props) {
  switch (route) {
    case '/catalog':
      return <CatalogPage {...props} />;
    case '/lab':
      return <PrototypePage {...props} />;
    case '/cart':
      return <CartPage {...props} />;
    case '/login':
      return <LoginPage {...props} />;
    case '/register':
      return <RegisterPage {...props} />;
    case '/account':
      return <UserPage {...props} />;
    case '/admin/products':
      return <AdminProductsPage {...props} />;
    case '/admin/categories':
      return <AdminCategoriesPage {...props} />;
    case '/admin/orders':
      return <AdminOrdersPage {...props} />;
    case '/':
    default:
      return <LandingPage {...props} />;
  }
}

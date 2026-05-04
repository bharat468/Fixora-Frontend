import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import Toaster from './components/Toaster';
import First from './pages/First';
import Home from './pages/Home';
import Services from './pages/Services';
import Providers from './pages/Providers';
import Auth from './pages/Auth';
import Bookings from './pages/Bookings';
import Dashboard from './pages/Dashboard';
import NotFound from './pages/NotFound';

const router = createBrowserRouter([
  {
    path: '/',
    element: <First />,
    children: [
      { index: true, element: <Home /> },
      { path: 'services', element: <Services /> },
      { path: 'providers', element: <Providers /> },
      { path: 'auth', element: <Auth /> },
      { path: 'bookings', element: <Bookings /> },
      { path: 'dashboard', element: <Dashboard /> },
      { path: '*', element: <NotFound /> },
    ],
  },
]);

function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <RouterProvider router={router} />
        <Toaster />
      </AuthProvider>
    </ToastProvider>
  );
}

export default App;
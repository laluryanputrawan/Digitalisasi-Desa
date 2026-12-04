import React, { useEffect } from 'react';
import { 
  BrowserRouter, 
  Routes, 
  Route, 
  Navigate, 
  useNavigate, 
  useLocation 
} from 'react-router-dom';
import { LandingPage } from './pages/LandingPage';
import { CheckoutPageWrapper } from './pages/CheckoutPageWrapper';
import { LoginPage } from './pages/LoginPage';
import { clearAuthSession } from './services/authService';

/**
 * HashRedirectHandler:
 * Menangani URL lama berbasis hash (seperti #checkout atau #login)
 * serta parameter/rute keluar sesi untuk mengarahkan langsung ke web publik (/).
 */
const HashRedirectHandler: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (params.get('logout') === '1' || params.get('logout') === 'true' || params.get('session_cleared') === '1') {
      clearAuthSession();
      navigate('/', { replace: true });
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (window.location.hash === '#checkout') {
      navigate('/checkout', { replace: true });
    } else if (window.location.hash === '#login' || window.location.hash === '#portal') {
      navigate('/login', { replace: true });
    }
  }, [location, navigate]);

  return null;
};

const LogoutRedirectHandler: React.FC = () => {
  const navigate = useNavigate();

  useEffect(() => {
    clearAuthSession();
    navigate('/', { replace: true });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [navigate]);

  return null;
};

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <HashRedirectHandler />
      <Routes>
        {/* 1. Halaman Publik Website SaaS Desa */}
        <Route path="/" element={<LandingPage />} />

        {/* 2. Halaman Alur Pembelian & Checkout */}
        <Route path="/checkout" element={<CheckoutPageWrapper />} />

        {/* 3. Halaman Khusus Portal Masuk Sistem SID */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/portal" element={<LoginPage />} />

        {/* 4. Rute Keluar Sesi -> Bersihkan Sesi & Arahkan Langsung ke Beranda Web Publik */}
        <Route path="/logout" element={<LogoutRedirectHandler />} />

        {/* 5. Fallback jika rute tidak cocok, kembalikan ke landing page */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;

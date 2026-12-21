// ============================================================
// APP — Sahifalar va marshrutlar (React Router)
// ============================================================
import { BrowserRouter, Link, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { Wrench, RefreshCw, ShieldCheck } from 'lucide-react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { SiteProvider, useSite } from './context/SiteContext';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import Auth from './pages/Auth';
import Dashboard from './pages/Dashboard';
import Inventory from './pages/Inventory';
import Finance from './pages/Finance';
import Market from './pages/Market';
import AIAdvisor from './pages/AIAdvisor';
import AgroTools from './pages/AgroTools';
import Admin from './pages/Admin';
import SellerProfile from './pages/SellerProfile';
import MarketPrices from './pages/MarketPrices';
import GreenWall from './pages/GreenWall';
import AgroServices from './pages/AgroServices';
import Diseases from './pages/Diseases';
import Community from './pages/Community';
import More from './pages/More';
import PassportGenerator from './pages/PassportGenerator';
import FieldMapper from './pages/FieldMapper';
import Subsidies from './pages/Subsidies';
import News from './pages/News';
import Exporters from './pages/Exporters';
import Specialists from './pages/Specialists';
import VerifiedNurseries from './pages/VerifiedNurseries';
import Auctions from './pages/Auctions';
import ColdStorage from './pages/ColdStorage';
import SoilGuide from './pages/SoilGuide';
import Academy from './pages/Academy';
import Escrow from './pages/Escrow';
import Profile from './pages/Profile';
import ErrorBoundary from './components/ErrorBoundary';

// Bosh sahifa: mehmonni bozorga, adminni admin panelga, qolganini boshqaruvga yuboradi
function HomeRoute() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/market" replace />;
  if (user.role === 'admin') return <Navigate to="/admin" replace />;
  return <Dashboard />;
}

// Texnik ishlar rejimi: admin bo'lmagan foydalanuvchilar uchun oyna
function MaintenanceGate({ children }) {
  const { settings } = useSite();
  const { user } = useAuth();
  const location = useLocation();

  // Admin panel, kirish sahifasi va admin foydalanuvchi doim ochiq
  const isAllowed =
    !settings.maintenanceMode ||
    user?.role === 'admin' ||
    location.pathname === '/auth';

  if (isAllowed) return children;

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-b from-emerald-100 via-emerald-50 to-white px-4 py-10 text-center">
      <span className="mb-5 grid h-20 w-20 place-items-center rounded-3xl bg-amber-500 text-white shadow-lg shadow-amber-500/25">
        <Wrench size={38} />
      </span>
      <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
        Saytda texnik ishlar olib borilmoqda
      </h1>
      <p className="mt-2 max-w-md text-base text-slate-600">
        {settings.siteName} saytini yangilash ishlari ketyapti. Iltimos, birozdan keyin
        qayta urinib ko'ring.
      </p>
      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="btn-primary px-5"
        >
          <RefreshCw size={20} />
          Qayta tekshirish
        </button>
        <Link to="/auth" className="btn-secondary px-5">
          <ShieldCheck size={20} />
          Admin kirish
        </Link>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <SiteProvider>
          <ErrorBoundary>
          <MaintenanceGate>
            <Routes>
              {/* Kirish va ro'yxatdan o'tish */}
              <Route path="/auth" element={<Auth />} />

              {/* Asosiy sahifalar (Layout ichida) */}
              <Route element={<Layout />}>
                <Route path="/" element={<HomeRoute />} />
                <Route
                  path="/inventory"
                  element={
                    <ProtectedRoute>
                      <Inventory />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/finance"
                  element={
                    <ProtectedRoute>
                      <Finance />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/ai"
                  element={
                    <ProtectedRoute>
                      <AIAdvisor />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/agro-tools"
                  element={
                    <ProtectedRoute>
                      <AgroTools />
                    </ProtectedRoute>
                  }
                />
                {/* Super Admin paneli */}
                <Route
                  path="/admin"
                  element={
                    <ProtectedRoute>
                      <Admin />
                    </ProtectedRoute>
                  }
                />
                {/* Bozor hamma uchun ochiq */}
                <Route path="/market" element={<Market />} />
                <Route path="/seller/:id" element={<SellerProfile />} />
                <Route path="/prices" element={<MarketPrices />} />
                <Route path="/green" element={<GreenWall />} />
                <Route path="/services" element={<AgroServices />} />
                <Route path="/diseases" element={<Diseases />} />
                <Route path="/community" element={<Community />} />
                <Route path="/more" element={<More />} />
                <Route path="/passport" element={<PassportGenerator />} />
                <Route path="/passport/:passportId" element={<PassportGenerator />} />
                <Route path="/field-mapper" element={<FieldMapper />} />
                <Route path="/subsidies" element={<Subsidies />} />
                <Route path="/news" element={<News />} />
                <Route path="/exporters" element={<Exporters />} />
                <Route path="/specialists" element={<Specialists />} />
                <Route path="/verified-nurseries" element={<VerifiedNurseries />} />
                <Route path="/auctions" element={<Auctions />} />
                <Route path="/cold-storage" element={<ColdStorage />} />
                <Route path="/soil-guide" element={<SoilGuide />} />
                <Route path="/academy" element={<Academy />} />
                <Route path="/escrow" element={<Escrow />} />
                <Route
                  path="/profile"
                  element={
                    <ProtectedRoute>
                      <Profile />
                    </ProtectedRoute>
                  }
                />
              </Route>

              {/* Noto'g'ri manzil — bosh sahifaga */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </MaintenanceGate>
          </ErrorBoundary>
        </SiteProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

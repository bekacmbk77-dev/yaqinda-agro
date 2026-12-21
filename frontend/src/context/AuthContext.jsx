// ============================================================
// AUTH CONTEXT — Foydalanuvchi holati (token, profil)
// ============================================================
import { createContext, useContext, useEffect, useState } from 'react';
import api, { TOKEN_KEY, USER_KEY } from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  // Saqlangan foydalanuvchini localStorage dan o'qib olamiz
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(USER_KEY));
    } catch {
      return null;
    }
  });

  // Token va foydalanuvchini saqlash
  const saveSession = (data) => {
    localStorage.setItem(TOKEN_KEY, data.token);
    localStorage.setItem(USER_KEY, JSON.stringify(data.user));
    setUser(data.user);
  };

  // Tizimga kirish
  const login = async (phone, password) => {
    const { data } = await api.post('/auth/login', { phone, password });
    saveSession(data);
    return data;
  };

  // Ro'yxatdan o'tish
  const register = async (payload) => {
    const { data } = await api.post('/auth/register', payload);
    saveSession(data);
    return data;
  };

  // Maxfiy kod orqali Super Admin kirishi
  const adminSecretLogin = async (secretCode) => {
    const { data } = await api.post('/auth/admin-secret', { secretCode });
    saveSession(data);
    return data;
  };

  // Tizimdan chiqish
  const logout = () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setUser(null);
  };

  // Token muddati tugaganda avtomatik chiqarish
  useEffect(() => {
    const handleLogout = () => logout();
    window.addEventListener('yaqinda:logout', handleLogout);
    return () => window.removeEventListener('yaqinda:logout', handleLogout);
  }, []);

  // Profil ma'lumotlarini (masalan Telegram ID) yangilash
  const updateUser = (partial) => {
    setUser((prev) => {
      if (!prev) return prev;
      const next = { ...prev, ...partial };
      localStorage.setItem(USER_KEY, JSON.stringify(next));
      return next;
    });
  };

  const value = { user, login, register, adminSecretLogin, logout, updateUser };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// Boshqa komponentlarda ishlatish uchun qulay hook
export const useAuth = () => useContext(AuthContext);

// ============================================================
// ADMIN CONTACT BUTTON — Super Admin bilan bog'lanish
// ============================================================
import { Send } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function AdminContactButton({ className = '', label = "Admin bilan bog'lanish", size = 'md' }) {
  const { user } = useAuth();
  if (user?.role === 'admin') return null;

  const sizes = {
    sm: 'px-3 py-2 text-sm',
    md: 'px-4 py-2.5 text-base',
    lg: 'px-5 py-3 text-base',
  };

  return (
    <a
      href="https://t.me/baxron_exe"
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-sky-500 to-blue-600 font-bold text-white shadow-md shadow-sky-500/25 transition hover:from-sky-600 hover:to-blue-700 active:scale-[0.98] ${sizes[size] || sizes.md} ${className}`}
    >
      <Send size={size === 'sm' ? 16 : 20} />
      {label}
    </a>
  );
}

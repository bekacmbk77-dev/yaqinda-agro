// ============================================================
// ERROR BOUNDARY — Bitta sahifa/kutubxona xatosi butun saytni
// to'sib qo'ymasligi uchun himoya qatlami
// ============================================================
import { Component } from 'react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    // Konsolga yozib qo'yamiz, foydalanuvchi uchun fallback ko'rsatamiz
    console.error('ErrorBoundary caught an error:', error, info);
  }

  handleReload = () => {
    this.setState({ hasError: false, error: null });
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-4 py-10 text-center">
          <div className="grid h-16 w-16 place-items-center rounded-3xl bg-red-50 text-red-600">
            <span className="text-3xl font-extrabold">!</span>
          </div>
          <h1 className="text-xl font-extrabold text-slate-900 sm:text-2xl">
            Sahifada kutilmagan xatolik yuz berdi
          </h1>
          <p className="max-w-md text-base text-slate-600">
            Iltimos, sahifani qayta yuklang. Muammo davom etsa, boshqa bo'limni ochib ko'ring.
          </p>
          <button
            type="button"
            onClick={this.handleReload}
            className="btn-primary px-5"
          >
            Sahifani qayta yuklash
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

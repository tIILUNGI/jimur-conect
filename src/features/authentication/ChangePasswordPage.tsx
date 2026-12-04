import { FormEvent, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, ShieldCheck, ArrowRight } from 'lucide-react';
import { api } from '../../lib/api';
import { useAuth } from './AuthContext';

export function ChangePasswordPage() {
  const { user, refreshMe, logout } = useAuth();
  const navigate = useNavigate();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (newPassword.length < 10) return setError('A nova palavra-passe deve ter pelo menos 10 caracteres.');
    if (newPassword !== confirm) return setError('A confirmação não corresponde à nova palavra-passe.');
    setLoading(true);
    try {
      await api.post('/auth/change-password', { currentPassword, newPassword });
      await refreshMe();
      navigate('/app', { replace: true });
    } catch (err: any) {
      const msg = err?.response?.data?.message;
      setError(Array.isArray(msg) ? msg.join(' ') : msg || 'Não foi possível alterar a palavra-passe.');
    } finally { setLoading(false); }
  }

  return (
    <div className="min-h-screen bg-[var(--bg)] px-4 py-10">
      <div className="mx-auto w-full max-w-lg">
        <div className="mb-8 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-[var(--primary)] ring-1 ring-emerald-100"><ShieldCheck size={28} /></div>
          <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-900">Alterar palavra-passe</h1>
          <p className="mt-2 text-sm text-slate-500">Por segurança, é necessário definir uma nova palavra-passe antes de continuar.</p>
        </div>
        <div className="rounded-3xl border border-[var(--border)] bg-white p-7 shadow-[var(--shadow-lg)] sm:p-8">
          <div className="mb-6 rounded-xl bg-slate-50 px-4 py-3 text-sm text-slate-600 ring-1 ring-inset ring-slate-100">
            Sessão: <span className="font-medium text-slate-900">{user?.fullName}</span> <span className="text-slate-400">({user?.email})</span>
          </div>
          <form onSubmit={onSubmit} className="space-y-5">
            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-700">Palavra-passe actual</span>
              <div className="relative">
                <Lock size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} required
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 py-3 pl-11 pr-4 text-sm outline-none transition-all focus:border-[#1a6b57] focus:bg-white focus:ring-4 focus:ring-[#1a6b57]/10" />
              </div>
            </label>
            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-700">Nova palavra-passe</span>
              <div className="relative">
                <Lock size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required minLength={10}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 py-3 pl-11 pr-4 text-sm outline-none transition-all focus:border-[#1a6b57] focus:bg-white focus:ring-4 focus:ring-[#1a6b57]/10" />
              </div>
              <p className="mt-1.5 text-xs text-slate-500">Mínimo 10 caracteres.</p>
            </label>
            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-700">Confirmar nova palavra-passe</span>
              <div className="relative">
                <Lock size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} required minLength={10}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 py-3 pl-11 pr-4 text-sm outline-none transition-all focus:border-[#1a6b57] focus:bg-white focus:ring-4 focus:ring-[#1a6b57]/10" />
              </div>
            </label>
            {error && <div className="rounded-xl border border-red-200/80 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
            <button type="submit" disabled={loading}
              className="group inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--primary)] px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-emerald-900/20 transition hover:bg-[var(--primary-dark)] disabled:opacity-60">
              {loading ? 'A alterar...' : 'Definir nova palavra-passe'}
              {!loading && <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" />}
            </button>
          </form>
          <button onClick={() => void logout()} className="mt-4 w-full text-center text-sm text-slate-500 hover:text-slate-800">Terminar sessão</button>
        </div>
      </div>
    </div>
  );
}

import { FormEvent, useState } from 'react';
import { Mail, KeyRound, Lock, ArrowLeft, ShieldCheck } from 'lucide-react';
import { api } from '../../lib/api';

export function PasswordRecoveryPage() {
  const [email, setEmail] = useState('');
  const [token, setToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function request(e: FormEvent) {
    e.preventDefault(); setError(null); setMessage(null); setLoading(true);
    try { const { data } = await api.post('/auth/password-recovery/request', { email }); setMessage(data.message); }
    catch (err: any) { setError(err?.response?.data?.message || 'Erro ao solicitar recuperação.'); }
    finally { setLoading(false); }
  }

  async function confirm(e: FormEvent) {
    e.preventDefault(); setError(null); setMessage(null); setLoading(true);
    try { const { data } = await api.post('/auth/password-recovery/confirm', { token, newPassword }); setMessage(data.message); }
    catch (err: any) { const msg = err?.response?.data?.message; setError(Array.isArray(msg) ? msg.join(' ') : msg || 'Erro ao confirmar recuperação.'); }
    finally { setLoading(false); }
  }

  const inputCls = "w-full rounded-xl border border-slate-200 bg-slate-50/50 py-3 pl-11 pr-4 text-sm outline-none transition-all focus:border-[#1a6b57] focus:bg-white focus:ring-4 focus:ring-[#1a6b57]/10";

  return (
    <div className="min-h-screen bg-[var(--bg)] px-4 py-10">
      <div className="mx-auto w-full max-w-2xl space-y-6">
        <div className="text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-[var(--primary)] ring-1 ring-emerald-100"><ShieldCheck size={28} /></div>
          <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-900">Recuperação de palavra-passe</h1>
          <p className="mt-2 text-sm text-slate-500">Processo seguro de reposição de acesso à plataforma.</p>
        </div>

        <div className="rounded-3xl border border-[var(--border)] bg-white p-7 shadow-[var(--shadow-sm)] sm:p-8">
          <h2 className="text-base font-semibold text-slate-900">1. Solicitar token</h2>
          <p className="mt-1 text-sm text-slate-500">Por segurança, a resposta não confirma a existência da conta.</p>
          <form onSubmit={request} className="mt-5 flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Mail size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" required className={inputCls} />
            </div>
            <button disabled={loading} className="rounded-xl bg-[var(--primary)] px-5 py-3 text-sm font-semibold text-white hover:bg-[var(--primary-dark)] disabled:opacity-60">Solicitar</button>
          </form>
        </div>

        <div className="rounded-3xl border border-[var(--border)] bg-white p-7 shadow-[var(--shadow-sm)] sm:p-8">
          <h2 className="text-base font-semibold text-slate-900">2. Definir nova palavra-passe</h2>
          <p className="mt-1 text-sm text-slate-500">Introduza o token recebido e a nova palavra-passe.</p>
          <form onSubmit={confirm} className="mt-5 space-y-3">
            <div className="relative">
              <KeyRound size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input value={token} onChange={(e) => setToken(e.target.value)} placeholder="Token de recuperação" required className={inputCls} />
            </div>
            <div className="relative">
              <Lock size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="Nova palavra-passe (mín. 10 caracteres)" required minLength={10} className={inputCls} />
            </div>
            <button disabled={loading} className="rounded-xl bg-[var(--primary)] px-5 py-3 text-sm font-semibold text-white hover:bg-[var(--primary-dark)] disabled:opacity-60">Confirmar reposição</button>
          </form>
        </div>

        {message && <div className="rounded-xl border border-emerald-200/80 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{message}</div>}
        {error && <div className="rounded-xl border border-red-200/80 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
        <a href="/login" className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900"><ArrowLeft size={15} /> Voltar ao login</a>
      </div>
    </div>
  );
}

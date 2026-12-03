import { FormEvent, useState } from 'react';
import { api } from '../../lib/api';

export function PasswordRecoveryPage() {
  const [email, setEmail] = useState('');
  const [token, setToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function request(e: FormEvent) {
    e.preventDefault();
    setError(null); setMessage(null); setLoading(true);
    try {
      const { data } = await api.post('/auth/password-recovery/request', { email });
      setMessage(data.message);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Erro ao solicitar recuperação.');
    } finally { setLoading(false); }
  }

  async function confirm(e: FormEvent) {
    e.preventDefault();
    setError(null); setMessage(null); setLoading(true);
    try {
      const { data } = await api.post('/auth/password-recovery/confirm', { token, newPassword });
      setMessage(data.message);
    } catch (err: any) {
      const msg = err?.response?.data?.message;
      setError(Array.isArray(msg) ? msg.join(' ') : msg || 'Erro ao confirmar recuperação.');
    } finally { setLoading(false); }
  }

  return (
    <div className="min-h-screen bg-slate-100 px-4 py-10">
      <div className="mx-auto w-full max-w-2xl space-y-6">
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h1 className="text-xl font-semibold text-slate-900">Recuperação de palavra-passe</h1>
          <p className="mt-1 text-sm text-slate-600">Solicite um token de recuperação. Por segurança, a resposta não confirma a existência da conta.</p>
          <form onSubmit={request} className="mt-4 flex flex-col gap-3 sm:flex-row">
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm" />
            <button disabled={loading} className="rounded-md bg-slate-900 px-4 py-2 text-sm text-white disabled:opacity-60">Solicitar</button>
          </form>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900">Definir nova palavra-passe</h2>
          <p className="mt-1 text-sm text-slate-600">Introduza o token recebido e a nova palavra-passe.</p>
          <form onSubmit={confirm} className="mt-4 space-y-3">
            <input value={token} onChange={(e) => setToken(e.target.value)} placeholder="Token de recuperação" className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm" />
            <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="Nova palavra-passe (mín. 10 caracteres)" className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm" />
            <button disabled={loading} className="rounded-md bg-slate-900 px-4 py-2 text-sm text-white disabled:opacity-60">Confirmar</button>
          </form>
        </div>

        {message && <div className="rounded-md border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-800">{message}</div>}
        {error && <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>}
        <a href="/login" className="inline-block text-sm text-slate-700 underline">Voltar ao login</a>
      </div>
    </div>
  );
}

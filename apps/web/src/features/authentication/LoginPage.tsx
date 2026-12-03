import { FormEvent, useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Lock, Mail } from 'lucide-react';
import { useAuth } from './AuthContext';

export function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as any)?.from?.pathname || '/';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  if (user) return <Navigate to={from} replace />;

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (!email || !password) return setError('Preencha o email e a palavra-passe.');
    setLoading(true);
    try {
      await login(email.trim(), password);
      navigate(from, { replace: true });
    } catch (err: any) {
      const msg = err?.response?.data?.message;
      setError(Array.isArray(msg) ? msg.join(' ') : msg || 'Não foi possível iniciar sessão.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[var(--bg)] lg:grid lg:grid-cols-2">
      <div className="hidden flex-col justify-between bg-[var(--primary)] p-10 text-white lg:flex">
        <div>
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-white/15 text-lg font-bold">JC</div>
          <h1 className="mt-8 text-4xl font-semibold leading-tight">JIMUR CONECT</h1>
          <p className="mt-4 max-w-md text-base text-white/85">
            Plataforma privada de gestão organizacional da Juventude Metodista Unida de Redentor.
          </p>
        </div>
        <div className="space-y-3 text-sm text-white/80">
          <p>Gestão de membros, actividades, secretariado, tesouraria e relatórios num único sistema.</p>
          <p className="text-white/60">Acesso reservado a utilizadores autorizados.</p>
        </div>
      </div>

      <div className="flex items-center justify-center px-4 py-10 sm:px-6">
        <div className="w-full max-w-md">
          <div className="mb-8 lg:hidden">
            <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--primary)] text-sm font-bold text-white">JC</div>
            <h1 className="mt-4 text-2xl font-semibold text-slate-900">JIMUR CONECT</h1>
            <p className="text-sm text-slate-600">Acesso reservado a utilizadores autorizados.</p>
          </div>

          <div className="rounded-2xl border border-[var(--border)] bg-white p-6 shadow-sm sm:p-8">
            <h2 className="text-xl font-semibold text-slate-900">Iniciar sessão</h2>
            <p className="mt-1 text-sm text-slate-600">Introduza as suas credenciais para aceder à plataforma.</p>

            <form onSubmit={onSubmit} className="mt-6 space-y-4">
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-slate-700">Email</span>
                <div className="relative">
                  <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/15" placeholder="nome@exemplo.com" />
                </div>
              </label>

              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-slate-700">Palavra-passe</span>
                <div className="relative">
                  <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input type={showPassword ? 'text' : 'password'} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 py-2.5 pl-10 pr-10 text-sm outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/15" placeholder="Introduza a palavra-passe" />
                  <button type="button" onClick={() => setShowPassword((v) => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700">
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </label>

              {error && <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700">{error}</div>}

              <button type="submit" disabled={loading}
                className="w-full rounded-lg bg-[var(--primary)] px-4 py-2.5 text-sm font-medium text-white hover:bg-[var(--primary-dark)] disabled:opacity-60">
                {loading ? 'A entrar...' : 'Entrar'}
              </button>
            </form>

            <div className="mt-5 text-center">
              <a href="/recuperar-palavra-passe" className="text-sm font-medium text-[var(--primary)] hover:underline">Esqueci-me da palavra-passe</a>
            </div>
          </div>

          <p className="mt-6 text-center text-xs text-slate-500">Sistema privado. Actividade sujeita a auditoria.</p>
        </div>
      </div>
    </div>
  );
}

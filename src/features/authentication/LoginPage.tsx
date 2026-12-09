import { FormEvent, useEffect, useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Lock, Mail, ArrowRight, ShieldCheck, Download, Share } from 'lucide-react';
import { useAuth } from './AuthContext';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

function usePwaInstall() {
  const [promptEvent, setPromptEvent] = useState<BeforeInstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);
  const [ios, setIos] = useState(false);

  useEffect(() => {
    const standalone = window.matchMedia('(display-mode: standalone)').matches || (navigator as any).standalone === true;
    setInstalled(standalone);
    const ua = window.navigator.userAgent.toLowerCase();
    const isIos = /iphone|ipad|ipod/.test(ua);
    setIos(isIos);

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setPromptEvent(e as BeforeInstallPromptEvent);
    };
    const onInstalled = () => {
      setInstalled(true);
      setPromptEvent(null);
    };
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  async function install() {
    if (!promptEvent) return;
    await promptEvent.prompt();
    const choice = await promptEvent.userChoice;
    if (choice.outcome === 'accepted') setInstalled(true);
    setPromptEvent(null);
  }

  return { canInstall: !!promptEvent && !installed, ios: ios && !installed, installed, install };
}

export function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as any)?.from?.pathname || '/app';
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [showIosTip, setShowIosTip] = useState(false);
  const pwa = usePwaInstall();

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
    } finally { setLoading(false); }
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#0b1a15] lg:grid lg:grid-cols-2">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(26,107,87,0.35),transparent_50%),radial-gradient(ellipse_at_bottom_right,rgba(16,185,129,0.12),transparent_50%)]" />
      <div className="login-left relative hidden flex-col justify-between p-12 text-white lg:flex">
        <div className="login-left-photo" aria-hidden="true" />
        <div className="flex items-center gap-3">
           <a href="/" className="login-logo-link" aria-label="Voltar à página inicial"><img className="login-logo" src="/images/logo-jimur-transparent.png" alt="JIMUR Redentor" /></a>
        </div>
        <div className="relative z-10 max-w-lg">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-emerald-200 ring-1 ring-white/15">
            <ShieldCheck size={14} /> Plataforma privada e segura
          </div>
          <h1 className="mt-6 text-5xl font-bold leading-[1.1] tracking-tight">JIMUR CONECT</h1>
          <p className="mt-5 text-base leading-relaxed text-white/70">
            Gestão interna da Juventude Metodista Unida de Redentor.
          </p>
        </div>
        <p className="text-sm text-white/40">© {new Date().getFullYear()} JIMUR - Juventude Metodista Unida de Redentor</p>
      </div>

      <div className="login-panel relative flex items-center justify-center px-4 py-12 sm:px-6 lg:bg-[#f6f8f7]">
        <div className="login-photo" aria-hidden="true" />
        <div className="absolute inset-0 hidden bg-[radial-gradient(800px_400px_at_50%_0%,rgba(26,107,87,0.06),transparent_70%)] lg:block" />
        <div className="relative w-full max-w-md">
          <div className="login-mobile-brand mb-8 lg:hidden">
             <a href="/" className="login-mobile-logo" aria-label="Voltar à página inicial"><img src="/images/logo-jimur-transparent.png" alt="JIMUR Redentor" /></a>
            <h1>JIMUR CONECT</h1>
            <p>Gestão interna da Juventude Metodista Unida de Redentor.</p>
          </div>

           <div className="relative z-10 rounded-3xl border border-white/10 bg-white/95 p-7 shadow-[0_20px_60px_rgba(0,0,0,0.15)] backdrop-blur-xl sm:p-9 lg:border-[var(--border)] lg:shadow-[var(--shadow-lg)]">
             <img className="login-institutional-logo" src="/images/Logótipo JIMUR CONECT Institucional.png" alt="JIMUR CONECT - Sistema Integrado de Gestão" />
             <h2 className="text-2xl font-bold tracking-tight text-slate-900">Bem-vindo de volta</h2>
            <p className="mt-1.5 text-sm text-slate-500">Introduza as suas credenciais para aceder à plataforma.</p>

            <form onSubmit={onSubmit} className="mt-7 space-y-5">
              <label className="block">
                <span className="mb-2 block text-sm font-medium text-slate-700">Email</span>
                <div className="relative">
                  <Mail size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/50 py-3 pl-11 pr-4 text-sm outline-none transition-all focus:border-[#1a6b57] focus:bg-white focus:ring-4 focus:ring-[#1a6b57]/10" placeholder="nome@exemplo.com" />
                </div>
              </label>

              <label className="block">
                <span className="mb-2 block text-sm font-medium text-slate-700">Palavra-passe</span>
                <div className="relative">
                  <Lock size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input type={showPassword ? 'text' : 'password'} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/50 py-3 pl-11 pr-11 text-sm outline-none transition-all focus:border-[#1a6b57] focus:bg-white focus:ring-4 focus:ring-[#1a6b57]/10" placeholder="Introduza a palavra-passe" />
                  <button type="button" onClick={() => setShowPassword((v) => !v)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700">
                    {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
              </label>

              {error && <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

              <button type="submit" disabled={loading}
                className="group inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--primary)] px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-emerald-900/20 transition-all hover:bg-[var(--primary-dark)] hover:shadow-xl hover:shadow-emerald-900/25 disabled:opacity-60 active:scale-[0.99]">
                {loading ? 'A entrar...' : 'Entrar na plataforma'}
                {!loading && <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" />}
              </button>
            </form>

            <div className="mt-6 text-center">
              <a href="/recuperar-palavra-passe" className="text-sm font-medium text-[var(--primary)] hover:underline">Esqueci-me da palavra-passe</a>
            </div>

            {(pwa.canInstall || pwa.ios) && (
              <div className="mt-5 border-t border-slate-200 pt-5">
                {pwa.canInstall && (
                  <button type="button" onClick={pwa.install}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition-all hover:border-[#1a6b57]/30 hover:bg-emerald-50 hover:text-[#1a6b57]">
                    <Download size={16} /> Instalar aplicação
                  </button>
                )}
                {pwa.ios && !pwa.canInstall && (
                  <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600">
                    <button type="button" onClick={() => setShowIosTip((v) => !v)} className="inline-flex w-full items-center justify-center gap-2 font-semibold text-slate-700">
                      <Download size={16} /> Instalar aplicação
                    </button>
                    {showIosTip && (
                      <p className="mt-2 text-xs leading-relaxed text-slate-500">
                        No iPhone/iPad: toca em <Share size={12} className="mx-0.5 inline" /> <span className="font-medium">Partilhar</span> e depois em <span className="font-medium">“Adicionar ao Ecrã Principal”</span>.
                      </p>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          <p className="mt-6 text-center text-xs text-slate-500 lg:text-slate-400">Sistema privado • Actividade sujeita a auditoria</p>
        </div>
      </div>
    </div>
  );
}

import { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthProvider';
import { Loader2 } from 'lucide-react';

function parseHashTokens(hash: string): { access_token?: string; refresh_token?: string } | null {
  const h = hash.startsWith('#') ? hash.slice(1) : hash;
  if (!h) return null;
  const params = new URLSearchParams(h);
  const access_token = params.get('access_token') || undefined;
  const refresh_token = params.get('refresh_token') || undefined;
  if (access_token && refresh_token) return { access_token, refresh_token };
  return null;
}

export default function AuthConfirmed() {
  const navigate = useNavigate();
  const location = useLocation();
  const { supabase } = useAuth();
  const [msg, setMsg] = useState('Confirmando autenticação...');

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        // Já autenticado?
        const s0 = await supabase.auth.getSession();
        if (s0.data.session) {
          if (!cancelled) {
            setMsg('Sessão ativa. Redirecionando...');
            setTimeout(() => navigate('/onboarding', { replace: true }), 150);
          }
          return;
        }

        // Fluxo PKCE (?code=...)
        const code = new URLSearchParams(location.search).get('code');
        if (code) {
          const { data, error } = await supabase.auth.exchangeCodeForSession(code);
          if (!error && data?.session && !cancelled) {
            setMsg('Sessão criada. Redirecionando...');
            history.replaceState({}, document.title, '/auth/confirmed');
            setTimeout(() => navigate('/onboarding', { replace: true }), 150);
            return;
          }
        }

        // Fluxo legado (#access_token=...&refresh_token=...)
        const legacy = parseHashTokens(window.location.hash);
        if (legacy?.access_token && legacy?.refresh_token) {
          const { error } = await supabase.auth.setSession(legacy);
          if (!error && !cancelled) {
            setMsg('Sessão criada. Redirecionando...');
            history.replaceState({}, document.title, '/auth/confirmed');
            setTimeout(() => navigate('/onboarding', { replace: true }), 150);
            return;
          }
        }

        // Falhou → login
        if (!cancelled) {
          setMsg('Não foi possível confirmar sua autenticação. Redirecionando para login...');
          setTimeout(() => navigate('/auth/login', { replace: true }), 600);
        }
      } catch (e) {
        console.error('[AUTH][CONFIRMED]', e);
        if (!cancelled) {
          setMsg('Erro na confirmação. Redirecionando para login...');
          setTimeout(() => navigate('/auth/login', { replace: true }), 600);
        }
      }
    })();
    return () => { cancelled = true; };
  }, [location.search, navigate, supabase]);

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="bg-white/70 backdrop-blur-xl border border-white/40 rounded-3xl shadow-lg p-8 text-center">
        <Loader2 className="w-12 h-12 animate-spin mb-4 mx-auto" />
        <h1 className="text-xl font-bold mb-2">Entrando…</h1>
        <p className="text-sm opacity-70">{msg}</p>
      </div>
    </div>
  );
}

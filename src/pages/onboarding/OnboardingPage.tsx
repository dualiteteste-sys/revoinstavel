import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import OnboardingForm from "@/components/onboarding/OnboardingForm";
import { useAuth } from "@/contexts/AuthProvider";
import { Loader2 } from "lucide-react";
import { motion } from "framer-motion";

export default function OnboardingPage() {
  const { supabase, signOut } = useAuth();
  const navigate = useNavigate();
  const [checking, setChecking] = useState(true);
  const [hasSession, setHasSession] = useState(false);

  useEffect(() => {
    let dead = false;
    (async () => {
      const delays = [0, 200, 500, 1000, 1500]; // ~3.2s total
      for (const ms of delays) {
        if (dead) return;
        if (ms) await new Promise(r => setTimeout(r, ms));
        const { data } = await supabase.auth.getSession();
        if (data.session) {
          if (!dead) {
            setHasSession(true);
            setChecking(false);
          }
          return;
        }
      }
      if (!dead) {
        setHasSession(false);
        setChecking(false);
      }
    })();
    return () => { dead = true; };
  }, [supabase]);

  if (checking) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
        <div className="bg-white/70 backdrop-blur-xl border border-white/40 rounded-3xl shadow-lg p-6 text-center flex items-center gap-2">
          <Loader2 className="animate-spin" />
          <p className="text-sm opacity-80">Preparando seu acesso…</p>
        </div>
      </div>
    );
  }

  if (!hasSession) {
    navigate("/auth/login", { replace: true });
    return null;
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 relative">
      <div className="absolute top-4 right-4">
        <button
          onClick={signOut}
          className="bg-white/50 px-4 py-2 rounded-lg text-sm text-gray-700 hover:bg-white/80 transition-colors"
        >
          Sair
        </button>
      </div>
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-lg"
      >
        <OnboardingForm />
      </motion.div>
    </div>
  );
}

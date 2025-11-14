import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { X, Loader2 } from 'lucide-react';
import { useToast } from '@/contexts/ToastProvider';
import { OnboardingIntent } from '@/types/onboarding';
import { supabase } from '@/lib/supabaseClient';

interface SignUpModalProps {
  isOpen: boolean;
  onClose: () => void;
  intent: OnboardingIntent | null;
}

const passwordSchema = z.string()
  .min(8, 'A senha deve ter no mínimo 8 caracteres.')
  .regex(/[a-z]/, 'A senha deve conter pelo menos uma letra minúscula.')
  .regex(/[A-Z]/, 'A senha deve conter pelo menos uma letra maiúscula.')
  .regex(/[0-9]/, 'A senha deve conter pelo menos um número.');

const signUpSchema = z.object({
  email: z.string().email('Por favor, insira um e-mail válido.'),
  password: passwordSchema,
  confirmPassword: z.string()
}).refine(data => data.password === data.confirmPassword, {
  message: 'As senhas não conferem.',
  path: ['confirmPassword'],
});

type SignUpFormData = z.infer<typeof signUpSchema>;

const SignUpModal: React.FC<SignUpModalProps> = ({ isOpen, onClose, intent }) => {
  const { addToast } = useToast();
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit, formState: { errors }, reset } = useForm<SignUpFormData>({
    resolver: zodResolver(signUpSchema),
  });

  const handleClose = () => {
    reset();
    onClose();
  };

  const handleSignUp = async (data: SignUpFormData) => {
    setLoading(true);
    try {
      const { error } = await supabase.auth.signUp({
        email: data.email,
        password: data.password,
        options: {
          data: {
            onboarding_intent: intent,
          },
          emailRedirectTo: `${window.location.origin}/auth/confirmed`,
        }
      });

      if (error) {
        if (error.message.includes("User already registered")) {
            throw new Error("Este e-mail já está cadastrado. Tente fazer login.");
        }
        throw error;
      }
      
      addToast('Confirme seu e-mail para continuar.', 'success');
      handleClose();

    } catch (error: any) {
      addToast(error.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={handleClose}
        >
          <motion.div
            initial={{ scale: 0.95, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.95, y: 20 }}
            className="bg-glass-200 border border-white/20 rounded-3xl shadow-2xl w-full max-w-md relative"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-8">
              <div className="flex justify-between items-start mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">Crie sua conta</h1>
                    <p className="text-gray-600">E comece seu teste grátis de 30 dias.</p>
                </div>
                <button onClick={handleClose} className="text-gray-500 hover:text-gray-800 z-50">
                  <X size={24} />
                </button>
              </div>
              
              <form onSubmit={handleSubmit(handleSignUp)} className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-gray-700" htmlFor="email-signup">Email</label>
                  <input {...register('email')} id="email-signup" type="email" required className="w-full mt-1 p-3 bg-white/50 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 transition" placeholder="seu@email.com" />
                  {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>}
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700" htmlFor="password-signup">Senha</label>
                  <input {...register('password')} id="password-signup" type="password" required className="w-full mt-1 p-3 bg-white/50 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 transition" placeholder="Mínimo 8 caracteres" />
                  {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password.message}</p>}
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700" htmlFor="confirmPassword-signup">Confirmar Senha</label>
                  <input {...register('confirmPassword')} id="confirmPassword-signup" type="password" required className="w-full mt-1 p-3 bg-white/50 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 transition" placeholder="Repita a senha" />
                  {errors.confirmPassword && <p className="text-red-500 text-xs mt-1">{errors.confirmPassword.message}</p>}
                </div>
                <button type="submit" disabled={loading} className="w-full bg-blue-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-blue-700 transition-colors disabled:bg-blue-400 disabled:cursor-not-allowed flex items-center justify-center">
                  {loading ? <Loader2 className="animate-spin" /> : 'Criar Conta e Iniciar Teste'}
                </button>
              </form>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default SignUpModal;

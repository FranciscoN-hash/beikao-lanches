import { Link, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { Mail, Lock, User, Phone, Eye, EyeOff, ArrowLeft, Flame } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { Logo } from '@/components/Logo';

interface AuthPageProps {
  mode: 'login' | 'signup';
}

export function AuthPage({ mode }: AuthPageProps) {
  const { signIn, signUp } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const isSignup = mode === 'signup';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (isSignup) {
      if (fullName.trim().length < 3) {
        setError('Digite seu nome completo');
        return;
      }
      if (phone.trim().length < 8) {
        setError('Digite um telefone válido');
        return;
      }
    }

    if (password.length < 6) {
      setError('A senha deve ter no mínimo 6 caracteres');
      return;
    }

    setLoading(true);
    try {
      if (isSignup) {
        const { error: err } = await signUp(email, password, fullName, phone);
        if (err) {
          setError(translateError(err));
        } else {
          navigate('/minha-conta');
        }
      } else {
        const { error: err } = await signIn(email, password);
        if (err) {
          setError(translateError(err));
        } else {
          navigate(-1);
        }
      }
    } finally {
      setLoading(false);
    }
  };

  const translateError = (msg: string): string => {
    if (msg.includes('Invalid login credentials')) return 'E-mail ou senha incorretos';
    if (msg.includes('User already registered')) return 'Este e-mail já está cadastrado';
    if (msg.includes('Password should be at least')) return 'A senha deve ter no mínimo 6 caracteres';
    return msg;
  };

  return (
    <div className="min-h-screen flex flex-col bg-dark-900">
      <div className="flex-1 flex flex-col justify-center px-4 py-8 max-w-md mx-auto w-full">
        <Link to="/" className="flex items-center gap-2 text-dark-200 hover:text-white mb-8 text-sm font-medium">
          <ArrowLeft size={18} />
          Voltar ao cardápio
        </Link>

        <div className="flex flex-col items-center mb-8">
          <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center shadow-lg mb-4">
            <Flame size={32} className="text-white" strokeWidth={2.5} />
          </div>
          <h1 className="font-display font-extrabold text-2xl text-white">
            {isSignup ? 'Criar conta' : 'Entrar'}
          </h1>
          <p className="text-dark-200 text-sm mt-1">
            {isSignup ? 'Faça seu pedido em segundos' : 'Acesse sua conta'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {isSignup && (
            <div>
              <label className="block text-sm font-semibold text-dark-100 mb-1.5">Nome completo</label>
              <div className="relative">
                <User size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-dark-200" />
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Seu nome"
                  required
                  className="w-full rounded-xl bg-dark-800 border border-dark-700 pl-11 pr-4 py-3 text-white placeholder:text-dark-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/30 focus:outline-none transition-all"
                />
              </div>
            </div>
          )}

          {isSignup && (
            <div>
              <label className="block text-sm font-semibold text-dark-100 mb-1.5">Telefone</label>
              <div className="relative">
                <Phone size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-dark-200" />
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="(15) 99999-9999"
                  required
                  className="w-full rounded-xl bg-dark-800 border border-dark-700 pl-11 pr-4 py-3 text-white placeholder:text-dark-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/30 focus:outline-none transition-all"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-sm font-semibold text-dark-100 mb-1.5">E-mail</label>
            <div className="relative">
              <Mail size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-dark-200" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="seu@email.com"
                required
                className="w-full rounded-xl bg-dark-800 border border-dark-700 pl-11 pr-4 py-3 text-white placeholder:text-dark-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/30 focus:outline-none transition-all"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-dark-100 mb-1.5">Senha</label>
            <div className="relative">
              <Lock size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-dark-200" />
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Mínimo 6 caracteres"
                required
                className="w-full rounded-xl bg-dark-800 border border-dark-700 pl-11 pr-11 py-3 text-white placeholder:text-dark-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/30 focus:outline-none transition-all"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-dark-200 hover:text-white"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {error && (
            <div className="bg-error-500/20 border border-error-500/30 rounded-xl px-4 py-3 text-error-100 text-sm font-medium">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-primary-600 hover:bg-primary-700 text-white font-bold rounded-xl px-5 py-3.5 transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
          >
            {loading ? 'Aguarde...' : isSignup ? 'Criar conta' : 'Entrar'}
          </button>
        </form>

        <div className="text-center mt-6">
          <p className="text-dark-200 text-sm">
            {isSignup ? 'Já tem conta?' : 'Ainda não tem conta?'}{' '}
            <Link
              to={isSignup ? '/login' : '/cadastro'}
              className="text-primary-400 font-semibold hover:underline"
            >
              {isSignup ? 'Entrar' : 'Criar conta'}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

import React, { useState } from 'react';
import { useAuth } from '../lib/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { TrendingUp, Mail, Lock, ArrowRight, Sparkles } from 'lucide-react';
import { toast } from '../components/ui/toaster';

const Login: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !senha) {
      toast({
        title: 'Campos obrigatórios',
        description: 'Por favor, preencha todos os campos para fazer login.',
        type: 'warning'
      });
      return;
    }

    setIsLoading(true);
    try {
      const success = await login(email, senha);
      if (success) {
        toast({
          title: 'Bem-vindo de volta!',
          description: 'Login efetuado com sucesso.',
          type: 'success'
        });
        navigate('/');
      } else {
        // Auth error handled by AuthContext state rendering UserNotRegisteredError
      }
    } catch (err) {
      toast({
        title: 'Erro de Autenticação',
        description: 'Não foi possível efetuar o login. Tente novamente.',
        type: 'error'
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-slate-550 relative overflow-hidden">
      
      {/* Visual left panel */}
      <div className="hidden md:flex md:w-1/2 bg-slate-900 text-white p-12 flex-col justify-between relative overflow-hidden">
        {/* Subtle decorative background circles */}
        <div className="absolute top-[-20%] left-[-20%] w-[80%] h-[80%] rounded-full bg-emerald-500/15 blur-3xl" />
        <div className="absolute bottom-[-25%] right-[-10%] w-[90%] h-[90%] rounded-full bg-blue-500/10 blur-3xl" />

        <div className="flex items-center space-x-3 relative z-10">
          <div className="bg-emerald-500 text-slate-950 p-2.5 rounded-xl shadow-lg shadow-emerald-500/15">
            <TrendingUp className="w-6 h-6" />
          </div>
          <span className="font-extrabold text-xl tracking-tight">FinAnálise IA</span>
        </div>

        <div className="space-y-6 max-w-lg relative z-10">
          <div className="inline-flex items-center space-x-2 bg-emerald-500/10 text-emerald-400 px-3 py-1.5 rounded-full text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Diagnósticos Financeiros Avançados com IA</span>
          </div>
          <h1 className="text-4xl lg:text-5xl font-black font-sans tracking-tight text-white leading-[1.1]">
            Simplificando a Análise de Demonstrações Financeiras.
          </h1>
          <p className="text-slate-400 leading-relaxed text-sm">
            Efetue análises horizontais, verticais e o modelo completo da estrutura de DuPont. Use inteligência artificial de ponta para diagnosticar a saúde financeira das suas empresas.
          </p>
        </div>

        <div className="text-xs text-slate-500 relative z-10">
          © 2026 FinAnálise IA. Todos os direitos reservados.
        </div>
      </div>

      {/* Form right panel */}
      <div className="flex-grow flex items-center justify-center p-6 bg-slate-50 relative">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-xl border border-slate-100 p-8 md:p-10">
          <div className="mb-8 text-center md:text-left">
            <h2 className="text-3xl font-bold text-slate-900 font-sans tracking-tight">Entrar na Plataforma</h2>
            <p className="text-slate-500 text-sm mt-2 leading-relaxed">
              Bem-vindo! Digite suas credenciais para acessar os relatórios e painéis financeiros.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                E-mail Corporativo
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Mail className="w-4.5 h-4.5" />
                </div>
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="exemplo@empresa.com"
                  className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 focus:border-emerald-500 focus:bg-white focus:ring-1 focus:ring-emerald-500 rounded-xl text-sm transition outline-none"
                />
              </div>
              <p className="text-[10px] text-slate-400 mt-1.5 italic">
                Dica: Use <strong>eniofds@gmail.com</strong> para acessar com dados de simulação.
              </p>
            </div>

            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Senha de Acesso
                </label>
                <Link
                  to="/forgot-password"
                  className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 transition"
                >
                  Esqueceu a senha?
                </Link>
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Lock className="w-4.5 h-4.5" />
                </div>
                <input
                  type="password"
                  value={senha}
                  onChange={e => setSenha(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 focus:border-emerald-500 focus:bg-white focus:ring-1 focus:ring-emerald-500 rounded-xl text-sm transition outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex items-center justify-center space-x-2 py-3 bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-400 text-white rounded-xl font-bold transition text-sm shadow-lg shadow-emerald-600/10 mt-6 cursor-pointer"
            >
              <span>{isLoading ? 'Autenticando...' : 'Acessar Conta'}</span>
              {!isLoading && <ArrowRight className="w-4.5 h-4.5" />}
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-slate-100 text-center text-xs text-slate-500">
            Não tem uma conta cadastrada?{' '}
            <Link
              to="/register"
              className="font-bold text-emerald-600 hover:text-emerald-700 transition"
            >
              Crie uma agora mesmo
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;

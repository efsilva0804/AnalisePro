import React, { useState } from 'react';
import { useAuth } from '../lib/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { TrendingUp, Mail, Lock, User, ArrowRight } from 'lucide-react';
import { toast } from '../components/ui/toaster';

const Register: React.FC = () => {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [confirmarSenha, setConfirmarSenha] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nome || !email || !senha || !confirmarSenha) {
      toast({
        title: 'Campos obrigatórios',
        description: 'Por favor, preencha todos os campos do formulário.',
        type: 'warning'
      });
      return;
    }

    if (senha !== confirmarSenha) {
      toast({
        title: 'Senhas divergentes',
        description: 'As senhas informadas não correspondem. Verifique.',
        type: 'error'
      });
      return;
    }

    setIsLoading(true);
    try {
      const success = await register(nome, email, senha);
      if (success) {
        toast({
          title: 'Cadastro efetuado!',
          description: 'Sua conta foi criada e você já está autenticado.',
          type: 'success'
        });
        navigate('/');
      } else {
        toast({
          title: 'E-mail já cadastrado',
          description: 'Este e-mail já possui cadastro na nossa plataforma.',
          type: 'warning'
        });
      }
    } catch (err) {
      toast({
        title: 'Erro no Cadastro',
        description: 'Não foi possível concluir seu cadastro. Tente novamente.',
        type: 'error'
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-slate-50">
      
      {/* Visual left panel */}
      <div className="hidden md:flex md:w-1/2 bg-slate-900 text-white p-12 flex-col justify-between relative overflow-hidden">
        <div className="absolute top-[-20%] left-[-20%] w-[80%] h-[80%] rounded-full bg-emerald-500/15 blur-3xl" />
        
        <div className="flex items-center space-x-3 relative z-10">
          <div className="bg-emerald-500 text-slate-950 p-2.5 rounded-xl shadow-lg shadow-emerald-500/15">
            <TrendingUp className="w-6 h-6" />
          </div>
          <span className="font-extrabold text-xl tracking-tight">FinAnálise IA</span>
        </div>

        <div className="space-y-4 max-w-lg relative z-10">
          <h2 className="text-3xl lg:text-4xl font-extrabold font-sans tracking-tight">Comece a Analisar Hoje</h2>
          <p className="text-slate-400 leading-relaxed text-sm">
            Crie sua conta em poucos segundos e tenha acesso imediato a ferramentas estruturadas de diagnóstico contábil. Monitore margens, calcule indicadores de liquidez automatizados e crie relatórios gerenciais profissionais.
          </p>
        </div>

        <div className="text-xs text-slate-500 relative z-10">
          © 2026 FinAnálise IA. Todos os direitos reservados.
        </div>
      </div>

      {/* Form right panel */}
      <div className="flex-grow flex items-center justify-center p-6 bg-slate-50 relative">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-xl border border-slate-100 p-8 md:p-10">
          <div className="mb-6 text-center md:text-left">
            <h2 className="text-2xl font-bold text-slate-900 font-sans tracking-tight">Criar Conta Gratuita</h2>
            <p className="text-slate-500 text-xs mt-2">
              Preencha os campos abaixo para obter acesso total à plataforma de diagnóstico e DuPont.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Nome Completo
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <User className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  value={nome}
                  onChange={e => setNome(e.target.value)}
                  placeholder="Seu nome"
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 focus:border-emerald-500 focus:bg-white focus:ring-1 focus:ring-emerald-500 rounded-xl text-xs transition outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                E-mail Corporativo
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="voce@empresa.com"
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 focus:border-emerald-500 focus:bg-white focus:ring-1 focus:ring-emerald-500 rounded-xl text-xs transition outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Senha de Acesso
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type="password"
                  value={senha}
                  onChange={e => setSenha(e.target.value)}
                  placeholder="Mínimo 6 caracteres"
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 focus:border-emerald-500 focus:bg-white focus:ring-1 focus:ring-emerald-500 rounded-xl text-xs transition outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Confirmar Senha
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type="password"
                  value={confirmarSenha}
                  onChange={e => setConfirmarSenha(e.target.value)}
                  placeholder="Repita a senha anterior"
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 focus:border-emerald-500 focus:bg-white focus:ring-1 focus:ring-emerald-500 rounded-xl text-xs transition outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex items-center justify-center space-x-2 py-3 bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-400 text-white rounded-xl font-bold transition text-xs shadow-lg shadow-emerald-600/10 mt-6 cursor-pointer"
            >
              <span>{isLoading ? 'Criando Conta...' : 'Cadastrar e Entrar'}</span>
              {!isLoading && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>

          <div className="mt-6 pt-4 border-t border-slate-100 text-center text-xs text-slate-500">
            Já tem uma conta cadastrada?{' '}
            <Link
              to="/login"
              className="font-bold text-emerald-600 hover:text-emerald-700 transition"
            >
              Faça login
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;

import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Lock, ArrowLeft, Key } from 'lucide-react';
import { toast } from '../components/ui/toaster';

const ResetPassword: React.FC = () => {
  const navigate = useNavigate();
  const [senha, setSenha] = useState('');
  const [confirmarSenha, setConfirmarSenha] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!senha || !confirmarSenha) {
      toast({
        title: 'Campos vazios',
        description: 'Por favor, preencha ambas as senhas.',
        type: 'warning'
      });
      return;
    }

    if (senha !== confirmarSenha) {
      toast({
        title: 'Senhas divergentes',
        description: 'As senhas informadas não correspondem.',
        type: 'error'
      });
      return;
    }

    toast({
      title: 'Senha redefinida!',
      description: 'Sua nova senha foi gravada. Faça login.',
      type: 'success'
    });
    navigate('/login');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-6">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl border border-slate-100 p-8 md:p-10">
        <div className="text-center mb-6">
          <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center mx-auto mb-4">
            <Key className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900 font-sans tracking-tight">Redefinir Senha</h2>
          <p className="text-slate-500 text-xs mt-2 leading-relaxed">
            Informe e confirme a nova senha que deseja usar para acessar a sua conta.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Nova Senha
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
              Confirmar Nova Senha
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                <Lock className="w-4 h-4" />
              </div>
              <input
                type="password"
                value={confirmarSenha}
                onChange={e => setConfirmarSenha(e.target.value)}
                placeholder="Repita a nova senha"
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 focus:border-emerald-550 focus:bg-white focus:ring-1 focus:ring-emerald-500 rounded-xl text-xs transition outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full flex items-center justify-center space-x-2 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold transition text-xs shadow-lg shadow-emerald-600/10 cursor-pointer"
          >
            <span>Salvar Nova Senha</span>
          </button>
        </form>

        <div className="mt-8 pt-6 border-t border-slate-100 text-center">
          <Link
            to="/login"
            className="inline-flex items-center space-x-1.5 text-xs font-bold text-slate-500 hover:text-emerald-600 transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Voltar para o Login</span>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ResetPassword;

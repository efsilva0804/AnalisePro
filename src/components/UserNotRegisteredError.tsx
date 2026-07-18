import React from 'react';
import { AlertCircle, ArrowLeft, UserPlus } from 'lucide-react';
import { useAuth } from '../lib/AuthContext';

const UserNotRegisteredError: React.FC = () => {
  const { navigateToLogin } = useAuth();

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl border border-slate-100 p-8 text-center transition-all">
        <div className="w-16 h-16 bg-red-50 text-red-500 rounded-2xl flex items-center justify-center mx-auto mb-6">
          <AlertCircle className="w-8 h-8" />
        </div>
        
        <h2 className="text-2xl font-bold text-slate-900 mb-2 font-sans tracking-tight">
          Usuário Não Cadastrado
        </h2>
        
        <p className="text-slate-600 mb-8 leading-relaxed text-sm">
          O e-mail informado não foi encontrado em nosso sistema de análise de demonstrações financeiras. 
          Cadastre sua conta agora ou retorne para tentar novamente com outro e-mail.
        </p>
        
        <div className="space-y-3">
          <a
            href="/register"
            className="w-full flex items-center justify-center space-x-2 px-5 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-semibold transition text-sm shadow-md shadow-emerald-600/10"
          >
            <UserPlus className="w-4 h-4" />
            <span>Criar Nova Conta</span>
          </a>
          
          <button
            onClick={() => {
              // Clear current authError to go back to clean login
              window.location.reload();
            }}
            className="w-full flex items-center justify-center space-x-2 px-5 py-3 border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl font-semibold transition text-sm"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Voltar para o Login</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default UserNotRegisteredError;

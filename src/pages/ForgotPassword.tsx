import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, ArrowLeft, Send } from 'lucide-react';
import { toast } from '../components/ui/toaster';

const ForgotPassword: React.FC = () => {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      toast({
        title: 'E-mail obrigatório',
        description: 'Por favor, informe seu e-mail cadastrado.',
        type: 'warning'
      });
      return;
    }

    setSubmitted(true);
    toast({
      title: 'Link de redefinição enviado',
      description: `Enviamos as instruções para o e-mail: ${email}`,
      type: 'success'
    });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-6">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl border border-slate-100 p-8 md:p-10">
        <div className="text-center mb-6">
          <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center mx-auto mb-4">
            <Mail className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900 font-sans tracking-tight">Recuperar Senha</h2>
          <p className="text-slate-500 text-xs mt-2 leading-relaxed">
            Insira o endereço de e-mail associado à sua conta e enviaremos um link de recuperação.
          </p>
        </div>

        {!submitted ? (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                E-mail Cadastrado
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="exemplo@empresa.com"
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 focus:border-emerald-500 focus:bg-white focus:ring-1 focus:ring-emerald-500 rounded-xl text-xs transition outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full flex items-center justify-center space-x-2 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold transition text-xs shadow-lg shadow-emerald-600/10 cursor-pointer"
            >
              <span>Enviar Link de Recuperação</span>
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        ) : (
          <div className="bg-emerald-50/50 border border-emerald-100 rounded-xl p-5 text-center">
            <p className="text-xs text-emerald-800 leading-relaxed font-medium">
              E-mail enviado! Verifique sua caixa de entrada para obter o link para redefinir sua senha. Se não encontrar, verifique a pasta de spam.
            </p>
            <Link
              to="/reset-password"
              className="mt-4 inline-block text-xs font-bold text-emerald-600 hover:text-emerald-700"
            >
              Ir para tela de nova senha (Simulação)
            </Link>
          </div>
        )}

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

export default ForgotPassword;

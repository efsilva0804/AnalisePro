import React from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, Home } from 'lucide-react';

const PageNotFound: React.FC = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-6 text-center">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl border border-slate-100 p-8 md:p-10">
        <div className="w-16 h-16 bg-amber-50 text-amber-500 rounded-2xl flex items-center justify-center mx-auto mb-6">
          <AlertCircle className="w-8 h-8" />
        </div>

        <h2 className="text-3xl font-black text-slate-900 font-sans tracking-tight">404 - Não Encontrado</h2>
        <p className="text-slate-500 text-sm mt-3 leading-relaxed">
          A página ou relatório que você tentou acessar não foi localizado em nosso sistema. Verifique a URL informada.
        </p>

        <Link
          to="/"
          className="mt-8 inline-flex items-center space-x-2 px-5 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl transition text-xs shadow-md shadow-emerald-600/10 cursor-pointer"
        >
          <Home className="w-4 h-4" />
          <span>Voltar para o Dashboard</span>
        </Link>
      </div>
    </div>
  );
};

export default PageNotFound;

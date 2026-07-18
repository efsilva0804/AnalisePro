import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../lib/AuthContext';

interface ProtectedRouteProps {
  unauthenticatedElement?: React.ReactElement;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ unauthenticatedElement }) => {
  const { user, isLoadingAuth } = useAuth();

  if (isLoadingAuth) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center space-y-4">
          <div className="w-10 h-10 border-4 border-emerald-200 border-t-emerald-600 rounded-full animate-spin"></div>
          <p className="text-slate-500 font-medium text-sm">Carregando sistema financeiro...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return unauthenticatedElement || <Navigate to="/login" replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;

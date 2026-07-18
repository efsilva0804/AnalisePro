import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CheckCircle, AlertTriangle, Info, X } from 'lucide-react';

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  type?: 'success' | 'error' | 'info' | 'warning';
  duration?: number;
}

type ToastCallback = (toast: Omit<ToastMessage, 'id'>) => void;
let toastListeners: Set<ToastCallback> = new Set();

export const toast = (message: Omit<ToastMessage, 'id'>) => {
  toastListeners.forEach(listener => listener(message));
};

export const Toaster: React.FC = () => {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    const handleAddToast = (newToast: Omit<ToastMessage, 'id'>) => {
      const id = Date.now().toString() + Math.random().toString(36).substr(2, 5);
      const toastWithId = { ...newToast, id };
      setToasts(prev => [...prev, toastWithId]);

      const duration = newToast.duration || 4000;
      setTimeout(() => {
        setToasts(prev => prev.filter(t => t.id !== id));
      }, duration);
    };

    toastListeners.add(handleAddToast);
    return () => {
      toastListeners.delete(handleAddToast);
    };
  }, []);

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col space-y-3 max-w-sm w-full pointer-events-none">
      <AnimatePresence>
        {toasts.map(t => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, y: 30, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 350, damping: 25 }}
            className="pointer-events-auto w-full bg-slate-900 border border-slate-800 text-white rounded-xl shadow-2xl p-4 flex gap-3 items-start overflow-hidden relative"
          >
            {/* Status indicator color strip */}
            <div className={`absolute left-0 top-0 bottom-0 w-1.5 ${
              t.type === 'success' ? 'bg-emerald-500' :
              t.type === 'error' ? 'bg-rose-500' :
              t.type === 'warning' ? 'bg-amber-500' : 'bg-blue-500'
            }`} />

            <div className="flex-shrink-0 mt-0.5 ml-1">
              {t.type === 'success' && <CheckCircle className="w-5 h-5 text-emerald-400" />}
              {t.type === 'error' && <AlertTriangle className="w-5 h-5 text-rose-400" />}
              {t.type === 'warning' && <AlertTriangle className="w-5 h-5 text-amber-400" />}
              {(t.type === 'info' || !t.type) && <Info className="w-5 h-5 text-blue-400" />}
            </div>

            <div className="flex-grow pr-4">
              <h4 className="font-semibold text-sm text-slate-100">{t.title}</h4>
              {t.description && (
                <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                  {t.description}
                </p>
              )}
            </div>

            <button
              onClick={() => removeToast(t.id)}
              className="flex-shrink-0 text-slate-500 hover:text-slate-300 transition rounded-lg p-0.5 hover:bg-slate-800"
            >
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};

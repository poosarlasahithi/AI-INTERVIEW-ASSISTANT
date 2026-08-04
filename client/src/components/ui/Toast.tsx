import React, { useState, useEffect } from 'react';
import { CheckCircle2, AlertTriangle, XCircle, Info, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';

export type ToastType = 'success' | 'warning' | 'error' | 'info';

interface ToastItem {
  id: string;
  message: string;
  type: ToastType;
}

// Global dispatcher helper
export const toast = {
  success: (msg: string) => dispatchToast(msg, 'success'),
  warning: (msg: string) => dispatchToast(msg, 'warning'),
  error: (msg: string) => dispatchToast(msg, 'error'),
  info: (msg: string) => dispatchToast(msg, 'info'),
};

const dispatchToast = (message: string, type: ToastType) => {
  const event = new CustomEvent('app-toast', { detail: { message, type } });
  window.dispatchEvent(event);
};

export const ToastContainer: React.FC = () => {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    const handleToastEvent = (e: Event) => {
      const customEvent = e as CustomEvent<{ message: string; type: ToastType }>;
      const { message, type } = customEvent.detail;
      const id = Date.now().toString() + Math.random().toString();
      
      setToasts(prev => [...prev, { id, message, type }]);

      // Auto dismiss after 3.5s
      setTimeout(() => {
        setToasts(prev => prev.filter(t => t.id !== id));
      }, 3500);
    };

    window.addEventListener('app-toast', handleToastEvent);
    return () => window.removeEventListener('app-toast', handleToastEvent);
  }, []);

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  const getToastStyles = (type: ToastType) => {
    switch (type) {
      case 'success':
        return {
          bg: 'bg-emerald-500/10 dark:bg-emerald-500/20 border-emerald-500/30',
          text: 'text-emerald-800 dark:text-emerald-300',
          icon: <CheckCircle2 className="w-5 h-5 text-emerald-500" />,
        };
      case 'warning':
        return {
          bg: 'bg-amber-500/10 dark:bg-amber-500/20 border-amber-500/30',
          text: 'text-amber-800 dark:text-amber-300',
          icon: <AlertTriangle className="w-5 h-5 text-amber-500" />,
        };
      case 'error':
        return {
          bg: 'bg-red-500/10 dark:bg-red-500/20 border-red-500/30',
          text: 'text-red-800 dark:text-red-300',
          icon: <XCircle className="w-5 h-5 text-red-500" />,
        };
      case 'info':
      default:
        return {
          bg: 'bg-indigo-500/10 dark:bg-indigo-500/20 border-indigo-500/30',
          text: 'text-indigo-800 dark:text-indigo-300',
          icon: <Info className="w-5 h-5 text-indigo-500" />,
        };
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-3 max-w-sm w-full pointer-events-none">
      <AnimatePresence>
        {toasts.map((item) => {
          const styles = getToastStyles(item.type);
          return (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 30, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
              className={`flex items-start gap-3 p-4 rounded-xl border backdrop-blur-md shadow-lg pointer-events-auto ${styles.bg}`}
            >
              <div className="mt-0.5">{styles.icon}</div>
              <div className={`flex-1 text-sm font-medium ${styles.text}`}>
                {item.message}
              </div>
              <button
                onClick={() => removeToast(item.id)}
                className="text-slate-400 hover:text-slate-200 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
};

import React, { useState, useEffect } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../lib/AuthContext';
import { 
  TrendingUp, 
  Building2, 
  FileSpreadsheet, 
  PieChart, 
  LogOut, 
  Menu, 
  X, 
  ChevronDown, 
  Briefcase,
  User,
  Plus,
  Download
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const Layout: React.FC = () => {
  const { 
    user, 
    logout, 
    empresas, 
    selectedEmpresa, 
    setSelectedEmpresa 
  } = useAuth();
  
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [companyDropdownOpen, setCompanyDropdownOpen] = useState(false);

  // PWA states and setup
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isInstallable, setIsInstallable] = useState(false);

  useEffect(() => {
    const handleBeforeInstallPrompt = (e: any) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setIsInstallable(true);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    // Check if already installed
    if (window.matchMedia('(display-mode: standalone)').matches || (window.navigator as any).standalone) {
      setIsInstallable(false);
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    console.log(`User response to install prompt: ${outcome}`);
    setDeferredPrompt(null);
    setIsInstallable(false);
  };

  const navigation = [
    { name: 'Dashboard', path: '/', icon: TrendingUp },
    { name: 'Empresas', path: '/empresas', icon: Building2 },
    { name: 'Demonstrações', path: '/demonstracoes', icon: FileSpreadsheet },
    { name: 'Análises & Dupont', path: '/analises', icon: PieChart },
  ];

  const currentPath = location.pathname;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row text-slate-800 font-sans">
      
      {/* Mobile Top Bar */}
      <header className="md:hidden bg-white border-b border-slate-100 px-4 py-3 flex items-center justify-between sticky top-0 z-40">
        <div className="flex items-center space-x-2">
          <div className="bg-emerald-600 text-white p-1.5 rounded-lg">
            <TrendingUp className="w-5 h-5" />
          </div>
          <span className="font-bold text-lg text-slate-900 tracking-tight">FinAnálise IA</span>
        </div>
        <button 
          onClick={() => setMobileMenuOpen(true)}
          className="p-2 text-slate-500 hover:text-slate-800 transition"
        >
          <Menu className="w-6 h-6" />
        </button>
      </header>

      {/* Mobile Sidebar overlay */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.4 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-black z-40 md:hidden"
            />
            <motion.aside 
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'tween', duration: 0.25 }}
              className="fixed inset-y-0 left-0 max-w-xs w-full bg-slate-900 text-white z-50 p-6 flex flex-col justify-between md:hidden shadow-2xl"
            >
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <div className="bg-emerald-500 text-slate-900 p-2 rounded-xl">
                      <TrendingUp className="w-5 h-5" />
                    </div>
                    <span className="font-bold text-xl tracking-tight text-white">FinAnálise IA</span>
                  </div>
                  <button 
                    onClick={() => setMobileMenuOpen(false)}
                    className="p-2 text-slate-400 hover:text-white transition"
                  >
                    <X className="w-6 h-6" />
                  </button>
                </div>

                {/* Company Switcher */}
                {renderCompanySelector()}

                {/* Nav links */}
                <nav className="space-y-2 pt-4">
                  {navigation.map(item => (
                    <Link
                      key={item.name}
                      to={item.path}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`flex items-center space-x-3 px-4 py-3 rounded-xl transition font-medium text-sm ${
                        currentPath === item.path || (item.path !== '/' && currentPath.startsWith(item.path))
                          ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/10'
                          : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                      }`}
                    >
                      <item.icon className="w-5 h-5" />
                      <span>{item.name}</span>
                    </Link>
                  ))}
                </nav>

                {/* Install Application Button/Banner for Mobile */}
                {isInstallable && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-4 p-3 bg-slate-800/60 rounded-xl border border-slate-750/50 relative overflow-hidden"
                  >
                    <div className="absolute right-[-10px] bottom-[-10px] text-emerald-500/10 transform rotate-12 pointer-events-none">
                      <Download className="w-10 h-10" />
                    </div>
                    <p className="text-xs font-bold text-slate-100">Instalar Aplicativo</p>
                    <p className="text-[10px] text-slate-400 mt-0.5 leading-snug">Acesse diretamente da sua tela de início.</p>
                    <button 
                      onClick={handleInstallClick}
                      className="mt-2.5 w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs py-1.5 px-3 rounded-lg transition flex items-center justify-center space-x-1.5 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Instalar Atalho</span>
                    </button>
                  </motion.div>
                )}
              </div>

              {/* User Profiling */}
              {renderUserProfile()}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Desktop Persistent Sidebar */}
      <aside className="hidden md:flex flex-col w-72 bg-slate-900 text-white border-r border-slate-800 p-6 flex-shrink-0 sticky top-0 h-screen justify-between">
        <div className="space-y-8">
          <div className="flex items-center space-x-3 px-2">
            <div className="bg-emerald-500 text-slate-950 p-2 rounded-xl shadow-lg shadow-emerald-500/10">
              <TrendingUp className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-bold text-lg text-white leading-none tracking-tight">FinAnálise IA</h1>
              <p className="text-[10px] text-emerald-400 font-medium tracking-wider uppercase mt-1">Análise Corporativa</p>
            </div>
          </div>

          {/* Company Switcher */}
          {renderCompanySelector()}

          {/* Nav links */}
          <nav className="space-y-1.5">
            {navigation.map(item => (
              <Link
                key={item.name}
                to={item.path}
                className={`flex items-center space-x-3 px-4 py-3.5 rounded-xl transition font-medium text-sm ${
                  currentPath === item.path || (item.path !== '/' && currentPath.startsWith(item.path))
                    ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/15'
                    : 'text-slate-400 hover:bg-slate-850 hover:text-slate-200'
                }`}
              >
                <item.icon className="w-4.5 h-4.5" />
                <span>{item.name}</span>
              </Link>
            ))}
          </nav>

          {/* Install Application Button/Banner for Desktop */}
          {isInstallable && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-6 mx-2 p-3.5 bg-slate-800/60 rounded-xl border border-slate-750/50 relative overflow-hidden shadow-sm"
            >
              <div className="absolute right-[-12px] bottom-[-12px] text-emerald-500/10 transform rotate-12 pointer-events-none">
                <Download className="w-12 h-12" />
              </div>
              <p className="text-xs font-bold text-slate-100">Instalar Aplicativo</p>
              <p className="text-[10px] text-slate-400 mt-1 leading-snug">Acesse como um app nativo a qualquer momento!</p>
              <button 
                onClick={handleInstallClick}
                className="mt-3 w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs py-1.5 px-3 rounded-lg transition shadow-md shadow-emerald-600/10 flex items-center justify-center space-x-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Instalar como Atalho</span>
              </button>
            </motion.div>
          )}
        </div>

        {/* User Profiling */}
        {renderUserProfile()}
      </aside>

      {/* Main content body */}
      <main className="flex-grow p-4 md:p-8 lg:p-10 overflow-y-auto max-w-7xl mx-auto w-full">
        {/* Breadcrumbs or Active Enterprise Status Card */}
        {selectedEmpresa && (
          <div className="mb-6 bg-white border border-slate-100 rounded-xl px-5 py-3 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 shadow-sm">
            <div className="flex items-center space-x-3">
              <div className="bg-slate-50 text-slate-600 p-1.5 rounded-lg border border-slate-100">
                <Briefcase className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Empresa Ativa</p>
                <h2 className="font-bold text-slate-900 text-base leading-snug">{selectedEmpresa.nome}</h2>
              </div>
            </div>
            <div className="flex items-center space-x-2 text-xs font-semibold text-slate-500">
              <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-pulse" />
              <span className="text-slate-600 font-mono text-xs">{selectedEmpresa.cnpj}</span>
              <span className="text-slate-300">•</span>
              <span className="bg-slate-100 text-slate-700 px-2.5 py-1 rounded-full text-[10px] uppercase">{selectedEmpresa.setor}</span>
            </div>
          </div>
        )}

        <Outlet />
      </main>
    </div>
  );

  function renderCompanySelector() {
    return (
      <div className="relative">
        <label className="block text-[10px] text-slate-500 uppercase tracking-wider font-bold mb-1.5 px-2">
          Selecionar Empresa
        </label>
        <button
          onClick={() => setCompanyDropdownOpen(!companyDropdownOpen)}
          className="w-full flex items-center justify-between px-3 py-2.5 bg-slate-800 hover:bg-slate-850 text-left rounded-xl transition border border-slate-750/30 text-sm group"
        >
          <div className="flex items-center space-x-2 truncate">
            <Building2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
            <span className="font-semibold text-slate-200 truncate">
              {selectedEmpresa ? selectedEmpresa.nome : 'Sem Empresa'}
            </span>
          </div>
          <ChevronDown className="w-4 h-4 text-slate-400 group-hover:text-slate-200 transition" />
        </button>

        <AnimatePresence>
          {companyDropdownOpen && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setCompanyDropdownOpen(false)} />
              <motion.div
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 5 }}
                className="absolute left-0 right-0 mt-1 bg-slate-800 border border-slate-700/60 rounded-xl shadow-xl z-20 overflow-hidden max-h-60 overflow-y-auto"
              >
                {empresas.map(emp => (
                  <button
                    key={emp.id}
                    onClick={() => {
                      setSelectedEmpresa(emp);
                      setCompanyDropdownOpen(false);
                    }}
                    className={`w-full text-left px-4 py-2.5 text-xs transition flex items-center justify-between ${
                      selectedEmpresa?.id === emp.id
                        ? 'bg-emerald-600 text-white font-semibold'
                        : 'text-slate-300 hover:bg-slate-750'
                    }`}
                  >
                    <span className="truncate">{emp.nome}</span>
                    {selectedEmpresa?.id === emp.id && (
                      <span className="w-1.5 h-1.5 bg-white rounded-full" />
                    )}
                  </button>
                ))}
                
                <div className="border-t border-slate-700/40 p-2 bg-slate-850">
                  <Link
                    to="/empresas"
                    onClick={() => setCompanyDropdownOpen(false)}
                    className="w-full flex items-center justify-center space-x-1 py-2 bg-slate-700 hover:bg-slate-600 text-white text-[11px] font-semibold rounded-lg transition"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Nova Empresa</span>
                  </Link>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </div>
    );
  }

  function renderUserProfile() {
    return (
      <div className="border-t border-slate-800 pt-4 flex flex-col space-y-4">
        <div className="flex items-center space-x-3 px-2">
          <div className="w-10 h-10 bg-emerald-600/20 text-emerald-400 rounded-full flex items-center justify-center border border-emerald-500/10 font-bold">
            <User className="w-5 h-5 text-emerald-400" />
          </div>
          <div className="truncate">
            <p className="font-bold text-sm text-slate-200 leading-tight truncate">
              {user?.name || 'Usuário'}
            </p>
            <p className="text-[11px] text-slate-500 truncate mt-0.5">
              {user?.email || 'email@example.com'}
            </p>
          </div>
        </div>
        
        <button
          onClick={logout}
          className="w-full flex items-center justify-center space-x-2 px-4 py-3 border border-slate-800 hover:bg-rose-950/20 hover:border-rose-900/30 text-slate-400 hover:text-rose-400 rounded-xl transition text-xs font-semibold"
        >
          <LogOut className="w-4 h-4" />
          <span>Sair do Sistema</span>
        </button>
      </div>
    );
  }
};

export default Layout;

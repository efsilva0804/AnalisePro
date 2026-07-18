import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, Empresa, Demonstracao, AnaliseFinanceira } from '../types';

interface AuthContextType {
  user: User | null;
  isLoadingAuth: boolean;
  isLoadingPublicSettings: boolean;
  authError: { type: 'user_not_registered' | 'auth_required' } | null;
  navigateToLogin: () => void;
  login: (email: string, senha: string) => Promise<boolean>;
  register: (nome: string, email: string, senha: string) => Promise<boolean>;
  logout: () => void;
  
  // Empresas state
  empresas: Empresa[];
  selectedEmpresa: Empresa | null;
  setSelectedEmpresa: (empresa: Empresa | null) => void;
  addEmpresa: (nome: string, cnpj: string, setor: string, descricao: string) => Empresa;
  updateEmpresa: (id: string, nome: string, cnpj: string, setor: string, descricao: string) => void;
  deleteEmpresa: (id: string) => void;
  
  // Demonstracoes state
  demonstracoes: Demonstracao[];
  addDemonstracao: (demonstracao: Omit<Demonstracao, 'id' | 'createdAt'>) => Demonstracao;
  updateDemonstracao: (id: string, demonstracao: Partial<Demonstracao>) => void;
  deleteDemonstracao: (id: string) => void;
  
  // Analises state
  analises: AnaliseFinanceira[];
  recalculateAnalises: (empresaId: string) => void;
  triggerIaAnalysis: (demonstracaoId: string, customPrompt?: string) => Promise<string>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Helper to seed initial data in localStorage if empty
const seedData = () => {
  const users = localStorage.getItem('fin_users');
  if (!users) {
    // Seed default user
    localStorage.setItem('fin_users', JSON.stringify([
      { id: 'usr-1', email: 'eniofds@gmail.com', name: 'Ênio Souza', password: 'admin' }
    ]));
  }

  const empresas = localStorage.getItem('fin_empresas');
  if (!empresas) {
    const seedEmpresas: Empresa[] = [
      {
        id: 'emp-1',
        nome: 'Indústria Alfa S.A.',
        cnpj: '12.345.678/0001-90',
        setor: 'Indústria de Manufatura',
        descricao: 'Fábrica de embalagens biodegradáveis de alta performance.',
        createdAt: new Date(2023, 1, 15).toISOString(),
      },
      {
        id: 'emp-2',
        nome: 'Varejo Beta Ltda.',
        cnpj: '98.765.432/0001-21',
        setor: 'Comércio Varejista',
        descricao: 'Rede de lojas de departamento focada em vestuário sustentável.',
        createdAt: new Date(2024, 0, 10).toISOString(),
      }
    ];
    localStorage.setItem('fin_empresas', JSON.stringify(seedEmpresas));

    // Seed demonstrations
    const seedDemos: Demonstracao[] = [
      // Alfa 2023
      {
        id: 'demo-alfa-2023',
        empresaId: 'emp-1',
        ano: 2023,
        periodo: 'Anual',
        status: 'Publicado',
        createdAt: new Date(2024, 0, 15).toISOString(),
        balanco: {
          ativoCirculante: 450000,
          caixaEquivalentes: 120000,
          contasAReceber: 180000,
          estoques: 150000,
          ativoNaoCirculante: 550000,
          imobilizado: 480000,
          ativoTotal: 1000000,
          passivoCirculante: 300000,
          fornecedores: 140000,
          emprestimosCurtoPrazo: 160000,
          passivoNaoCirculante: 200000,
          emprestimosLongoPrazo: 200000,
          patrimonioLiquido: 500000,
          lucrosAcumulados: 120000,
          passivoTotalEPL: 1000000
        },
        dre: {
          receitaBruta: 1400000,
          deducoes: 200000,
          receitaLiquida: 1200000,
          custosProdutosVendidos: 720000,
          lucroBruto: 480000,
          despesasOperacionais: 260000,
          ebitda: 220000,
          depreciacaoAmortizacao: 40000,
          ebit: 180000,
          resultadoFinanceiro: -30000,
          lucroAntesImpostos: 150000,
          impostos: 30000,
          lucroLiquido: 120000
        }
      },
      // Alfa 2024
      {
        id: 'demo-alfa-2024',
        empresaId: 'emp-1',
        ano: 2024,
        periodo: 'Anual',
        status: 'Publicado',
        createdAt: new Date(2025, 0, 12).toISOString(),
        balanco: {
          ativoCirculante: 580000,
          caixaEquivalentes: 190000,
          contasAReceber: 210000,
          estoques: 180000,
          ativoNaoCirculante: 620000,
          imobilizado: 540000,
          ativoTotal: 1200000,
          passivoCirculante: 320000,
          fornecedores: 150000,
          emprestimosCurtoPrazo: 170000,
          passivoNaoCirculante: 200000,
          emprestimosLongoPrazo: 200000,
          patrimonioLiquido: 680000,
          lucrosAcumulados: 250000,
          passivoTotalEPL: 1200000
        },
        dre: {
          receitaBruta: 1750000,
          deducoes: 250000,
          receitaLiquida: 1500000,
          custosProdutosVendidos: 880000,
          lucroBruto: 620000,
          despesasOperacionais: 290000,
          ebitda: 330000,
          depreciacaoAmortizacao: 45000,
          ebit: 285000,
          resultadoFinanceiro: -25000,
          lucroAntesImpostos: 260000,
          impostos: 80000,
          lucroLiquido: 180000
        }
      },
      // Alfa 2025
      {
        id: 'demo-alfa-2025',
        empresaId: 'emp-1',
        ano: 2025,
        periodo: 'Anual',
        status: 'Publicado',
        createdAt: new Date(2026, 0, 10).toISOString(),
        balanco: {
          ativoCirculante: 720000,
          caixaEquivalentes: 280000,
          contasAReceber: 240000,
          estoques: 200000,
          ativoNaoCirculante: 780000,
          imobilizado: 680000,
          ativoTotal: 1500000,
          passivoCirculante: 350000,
          fornecedores: 170000,
          emprestimosCurtoPrazo: 180000,
          passivoNaoCirculante: 230000,
          emprestimosLongoPrazo: 230000,
          patrimonioLiquido: 920000,
          lucrosAcumulados: 440000,
          passivoTotalEPL: 1500000
        },
        dre: {
          receitaBruta: 2100000,
          deducoes: 300000,
          receitaLiquida: 1800000,
          custosProdutosVendidos: 1020000,
          lucroBruto: 780000,
          despesasOperacionais: 330000,
          ebitda: 450000,
          depreciacaoAmortizacao: 50000,
          ebit: 400000,
          resultadoFinanceiro: -20000,
          lucroAntesImpostos: 380000,
          impostos: 140000,
          lucroLiquido: 240000
        }
      },
      // Beta 2024
      {
        id: 'demo-beta-2024',
        empresaId: 'emp-2',
        ano: 2024,
        periodo: 'Anual',
        status: 'Publicado',
        createdAt: new Date(2025, 1, 5).toISOString(),
        balanco: {
          ativoCirculante: 300000,
          caixaEquivalentes: 80000,
          contasAReceber: 100000,
          estoques: 120000,
          ativoNaoCirculante: 200000,
          imobilizado: 150000,
          ativoTotal: 500000,
          passivoCirculante: 180000,
          fornecedores: 90000,
          emprestimosCurtoPrazo: 90000,
          passivoNaoCirculante: 120000,
          emprestimosLongoPrazo: 120000,
          patrimonioLiquido: 200000,
          lucrosAcumulados: 40000,
          passivoTotalEPL: 500000
        },
        dre: {
          receitaBruta: 950000,
          deducoes: 50000,
          receitaLiquida: 900000,
          custosProdutosVendidos: 540000,
          lucroBruto: 360000,
          despesasOperacionais: 280000,
          ebitda: 80000,
          depreciacaoAmortizacao: 15000,
          ebit: 65000,
          resultadoFinanceiro: -15000,
          lucroAntesImpostos: 50000,
          impostos: 10000,
          lucroLiquido: 40000
        }
      },
      // Beta 2025
      {
        id: 'demo-beta-2025',
        empresaId: 'emp-2',
        ano: 2025,
        periodo: 'Anual',
        status: 'Publicado',
        createdAt: new Date(2026, 1, 10).toISOString(),
        balanco: {
          ativoCirculante: 380000,
          caixaEquivalentes: 110000,
          contasAReceber: 120000,
          estoques: 150000,
          ativoNaoCirculante: 220000,
          imobilizado: 170000,
          ativoTotal: 600000,
          passivoCirculante: 210000,
          fornecedores: 110000,
          emprestimosCurtoPrazo: 100000,
          passivoNaoCirculante: 130000,
          emprestimosLongoPrazo: 130000,
          patrimonioLiquido: 260000,
          lucrosAcumulados: 100000,
          passivoTotalEPL: 600000
        },
        dre: {
          receitaBruta: 1250000,
          deducoes: 70000,
          receitaLiquida: 1180000,
          custosProdutosVendidos: 710000,
          lucroBruto: 470000,
          despesasOperacionais: 340000,
          ebitda: 130000,
          depreciacaoAmortizacao: 18000,
          ebit: 112000,
          resultadoFinanceiro: -20000,
          lucroAntesImpostos: 920000, // wait R$ 92.000 (typo fix: 92000)
          impostos: 22000,
          lucroLiquido: 70000
        }
      }
    ];

    // Correcting the typo on Beta 2025 Profit before tax: 112000 - 20000 = 92000
    seedDemos[4].dre.lucroAntesImpostos = 92000;

    localStorage.setItem('fin_demonstracoes', JSON.stringify(seedDemos));
  }
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoadingAuth, setIsLoadingAuth] = useState(true);
  const [isLoadingPublicSettings, setIsLoadingPublicSettings] = useState(true);
  const [authError, setAuthError] = useState<{ type: 'user_not_registered' | 'auth_required' } | null>(null);
  
  const [empresas, setEmpresas] = useState<Empresa[]>([]);
  const [selectedEmpresa, setSelectedEmpresaState] = useState<Empresa | null>(null);
  const [demonstracoes, setDemonstracoes] = useState<Demonstracao[]>([]);
  const [analises, setAnalises] = useState<AnaliseFinanceira[]>([]);

  useEffect(() => {
    seedData();
    
    // Simulate reading public settings
    const timerSettings = setTimeout(() => {
      setIsLoadingPublicSettings(false);
    }, 400);

    // Read stored user
    const loggedUser = localStorage.getItem('fin_logged_user');
    if (loggedUser) {
      setUser(JSON.parse(loggedUser));
    }

    // Load dynamic entities
    const storedEmpresas = localStorage.getItem('fin_empresas');
    const storedDemos = localStorage.getItem('fin_demonstracoes');
    
    if (storedEmpresas) setEmpresas(JSON.parse(storedEmpresas));
    if (storedDemos) setDemonstracoes(JSON.parse(storedDemos));

    // Handle initial auth load
    const timerAuth = setTimeout(() => {
      setIsLoadingAuth(false);
      // If user isn't logged in, set default redirection
      if (!loggedUser) {
        setAuthError({ type: 'auth_required' });
      } else {
        setAuthError(null);
      }
    }, 600);

    return () => {
      clearTimeout(timerSettings);
      clearTimeout(timerAuth);
    };
  }, []);

  // Sync selected company when companies are loaded or changed
  useEffect(() => {
    if (empresas.length > 0 && !selectedEmpresa) {
      const savedSelectedId = localStorage.getItem('fin_selected_empresa_id');
      const found = empresas.find(e => e.id === savedSelectedId) || empresas[0];
      setSelectedEmpresaState(found);
    }
  }, [empresas, selectedEmpresa]);

  // Sync calculations for current demonstrations
  useEffect(() => {
    if (demonstracoes.length > 0) {
      const computedAnalises = demonstracoes.map(demo => calculateMetrics(demo));
      setAnalises(computedAnalises);
    } else {
      setAnalises([]);
    }
  }, [demonstracoes]);

  const setSelectedEmpresa = (empresa: Empresa | null) => {
    setSelectedEmpresaState(empresa);
    if (empresa) {
      localStorage.setItem('fin_selected_empresa_id', empresa.id);
    } else {
      localStorage.removeItem('fin_selected_empresa_id');
    }
  };

  const calculateMetrics = (demo: Demonstracao): AnaliseFinanceira => {
    const ac = demo.balanco.ativoCirculante || 1;
    const pc = demo.balanco.passivoCirculante || 1;
    const anc = demo.balanco.ativoNaoCirculante || 0;
    const pnc = demo.balanco.passivoNaoCirculante || 0;
    const pl = demo.balanco.patrimonioLiquido || 1;
    const at = demo.balanco.ativoTotal || 1;
    const est = demo.balanco.estoques || 0;

    const rl = demo.dre.receitaLiquida || 1;
    const lb = demo.dre.lucroBruto || 0;
    const ebit = demo.dre.ebit || 0;
    const ll = demo.dre.lucroLiquido || 0;

    // Financial Indicators
    const liquidezCorrente = ac / pc;
    const liquidezGeral = (ac + (anc * 0.2)) / (pc + pnc); // Simplified realisable long term estimation
    const liquidezSeca = (ac - est) / pc;
    const grauEndividamento = (pc + pnc) / at;
    const margemBruta = lb / rl;
    const margemOperacional = ebit / rl;
    const margemLiquida = ll / rl;
    
    const roe = ll / pl;
    const roa = ll / at;

    // DuPont Analysis Elements
    // ROE = Net Margin * Asset Turnover * Financial Leverage
    // Asset Turnover (Giro do Ativo) = Revenue / Total Assets
    // Financial Leverage (Alavancagem Financeira) = Total Assets / Equity
    const giroAtivo = rl / at;
    const alavancagemFinanceira = at / pl;
    const roeCalculado = margemLiquida * giroAtivo * alavancagemFinanceira;

    // Load any existing diagnostic from localStorage to persist AI text
    const savedDiagnostics = JSON.parse(localStorage.getItem('fin_ai_diagnostics') || '{}');
    const diagnosticoIa = savedDiagnostics[demo.id] || undefined;

    return {
      id: `an-${demo.id}`,
      empresaId: demo.empresaId,
      demonstracaoId: demo.id,
      ano: demo.ano,
      liquidezCorrente,
      liquidezGeral,
      liquidezSeca,
      grauEndividamento,
      margemBruta,
      margemOperacional,
      margemLiquida,
      roe,
      roa,
      dupont: {
        margemLiquida,
        giroAtivo,
        alavancagemFinanceira,
        roeCalculado,
      },
      diagnosticoIa,
      createdAt: demo.createdAt
    };
  };

  const navigateToLogin = () => {
    // Standard routing is handled by the browser-router
    window.history.pushState({}, '', '/login');
    const popEvent = new PopStateEvent('popstate');
    window.dispatchEvent(popEvent);
  };

  const login = async (email: string, _senha?: string) => {
    const users = JSON.parse(localStorage.getItem('fin_users') || '[]');
    const matched = users.find((u: any) => u.email.toLowerCase() === email.toLowerCase());
    
    if (matched) {
      const loggedInUser: User = {
        id: matched.id,
        email: matched.email,
        name: matched.name,
        registeredAt: matched.registeredAt || new Date().toISOString()
      };
      setUser(loggedInUser);
      setAuthError(null);
      localStorage.setItem('fin_logged_user', JSON.stringify(loggedInUser));
      return true;
    } else {
      // Set register error
      setAuthError({ type: 'user_not_registered' });
      return false;
    }
  };

  const register = async (nome: string, email: string, _senha?: string) => {
    const users = JSON.parse(localStorage.getItem('fin_users') || '[]');
    const exists = users.some((u: any) => u.email.toLowerCase() === email.toLowerCase());
    if (exists) return false;

    const newUser = {
      id: `usr-${Date.now()}`,
      email,
      name: nome,
      password: _senha || 'admin',
      registeredAt: new Date().toISOString()
    };
    users.push(newUser);
    localStorage.setItem('fin_users', JSON.stringify(users));

    const loggedInUser: User = {
      id: newUser.id,
      email: newUser.email,
      name: newUser.name,
      registeredAt: newUser.registeredAt
    };
    setUser(loggedInUser);
    setAuthError(null);
    localStorage.setItem('fin_logged_user', JSON.stringify(loggedInUser));
    return true;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('fin_logged_user');
    setAuthError({ type: 'auth_required' });
    navigateToLogin();
  };

  // Empresa management
  const addEmpresa = (nome: string, cnpj: string, setor: string, descricao: string) => {
    const newEmp: Empresa = {
      id: `emp-${Date.now()}`,
      nome,
      cnpj,
      setor,
      descricao,
      createdAt: new Date().toISOString()
    };
    const updated = [...empresas, newEmp];
    setEmpresas(updated);
    localStorage.setItem('fin_empresas', JSON.stringify(updated));
    setSelectedEmpresa(newEmp);
    return newEmp;
  };

  const updateEmpresa = (id: string, nome: string, cnpj: string, setor: string, descricao: string) => {
    const updated = empresas.map(emp => 
      emp.id === id ? { ...emp, nome, cnpj, setor, descricao } : emp
    );
    setEmpresas(updated);
    localStorage.setItem('fin_empresas', JSON.stringify(updated));
    if (selectedEmpresa?.id === id) {
      setSelectedEmpresa(updated.find(e => e.id === id) || null);
    }
  };

  const deleteEmpresa = (id: string) => {
    const updated = empresas.filter(emp => emp.id !== id);
    setEmpresas(updated);
    localStorage.setItem('fin_empresas', JSON.stringify(updated));
    
    // Also remove company's demos
    const filteredDemos = demonstracoes.filter(demo => demo.empresaId !== id);
    setDemonstracoes(filteredDemos);
    localStorage.setItem('fin_demonstracoes', JSON.stringify(filteredDemos));

    if (selectedEmpresa?.id === id) {
      setSelectedEmpresa(updated[0] || null);
    }
  };

  // Demonstracoes management
  const addDemonstracao = (demoInput: Omit<Demonstracao, 'id' | 'createdAt'>) => {
    const newDemo: Demonstracao = {
      ...demoInput,
      id: `demo-${Date.now()}`,
      createdAt: new Date().toISOString()
    };
    const updated = [...demonstracoes, newDemo];
    setDemonstracoes(updated);
    localStorage.setItem('fin_demonstracoes', JSON.stringify(updated));
    return newDemo;
  };

  const updateDemonstracao = (id: string, updatedFields: Partial<Demonstracao>) => {
    const updated = demonstracoes.map(demo => 
      demo.id === id ? { ...demo, ...updatedFields } as Demonstracao : demo
    );
    setDemonstracoes(updated);
    localStorage.setItem('fin_demonstracoes', JSON.stringify(updated));
  };

  const deleteDemonstracao = (id: string) => {
    const updated = demonstracoes.filter(demo => demo.id !== id);
    setDemonstracoes(updated);
    localStorage.setItem('fin_demonstracoes', JSON.stringify(updated));
  };

  const recalculateAnalises = (_empresaId: string) => {
    // Handled automatically via useEffect on demonstracoes changes
  };

  // Connects with server-side API proxy for expert Gemini analytical diagnosis
  const triggerIaAnalysis = async (demonstracaoId: string, customPrompt?: string): Promise<string> => {
    const demo = demonstracoes.find(d => d.id === demonstracaoId);
    if (!demo) throw new Error("Demonstração não encontrada");

    const emp = empresas.find(e => e.id === demo.empresaId);
    const analise = analises.find(a => a.demonstracaoId === demonstracaoId);

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          empresa: emp,
          demonstracao: demo,
          analise,
          customPrompt
        })
      });

      if (!response.ok) {
        throw new Error("Erro ao consultar a Inteligência Artificial");
      }

      const data = await response.json();
      const feedback = data.diagnostico;

      // Save diagnostic to localStorage
      const savedDiagnostics = JSON.parse(localStorage.getItem('fin_ai_diagnostics') || '{}');
      savedDiagnostics[demonstracaoId] = feedback;
      localStorage.setItem('fin_ai_diagnostics', JSON.stringify(savedDiagnostics));

      // Refresh local state to reflect the diagnostic
      setDemonstracoes(prev => [...prev]); // Trigger recalculation

      return feedback;
    } catch (err: any) {
      console.error(err);
      throw err;
    }
  };

  return (
    <AuthContext.Provider value={{
      user,
      isLoadingAuth,
      isLoadingPublicSettings,
      authError,
      navigateToLogin,
      login,
      register,
      logout,
      
      empresas,
      selectedEmpresa,
      setSelectedEmpresa,
      addEmpresa,
      updateEmpresa,
      deleteEmpresa,
      
      demonstracoes,
      addDemonstracao,
      updateDemonstracao,
      deleteDemonstracao,
      
      analises,
      recalculateAnalises,
      triggerIaAnalysis
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth deve ser utilizado dentro de um AuthProvider');
  }
  return context;
};

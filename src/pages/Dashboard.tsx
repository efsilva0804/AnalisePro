import React, { useState, useMemo } from 'react';
import { useAuth } from '../lib/AuthContext';
import { Link } from 'react-router-dom';
import { 
  DollarSign, 
  Percent, 
  TrendingUp, 
  Activity, 
  ArrowUpRight, 
  ArrowDownRight, 
  Plus, 
  Building2, 
  FileSpreadsheet,
  Calendar,
  AlertCircle
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid, 
  BarChart, 
  Bar, 
  Legend,
  LineChart,
  Line
} from 'recharts';

const Dashboard: React.FC = () => {
  const { selectedEmpresa, demonstracoes, analises, empresas } = useAuth();
  const [selectedYear, setSelectedYear] = useState<number | 'all'>('all');

  // Filter demonstrations of the active company
  const companyDemos = useMemo(() => {
    if (!selectedEmpresa) return [];
    return demonstracoes
      .filter(d => d.empresaId === selectedEmpresa.id)
      .sort((a, b) => a.ano - b.ano);
  }, [selectedEmpresa, demonstracoes]);

  // Filter analyses of the active company
  const companyAnalyses = useMemo(() => {
    if (!selectedEmpresa) return [];
    return analises
      .filter(a => a.empresaId === selectedEmpresa.id)
      .sort((a, b) => a.ano - b.ano);
  }, [selectedEmpresa, analises]);

  // Available years for dropdown
  const years = useMemo(() => {
    return Array.from(new Set(companyDemos.map(d => d.ano))).sort((a: number, b: number) => b - a);
  }, [companyDemos]);

  // Active analysis based on year selection (default to latest)
  const activeAnalysis = useMemo(() => {
    if (companyAnalyses.length === 0) return null;
    if (selectedYear === 'all') {
      return companyAnalyses[companyAnalyses.length - 1]; // return latest
    }
    return companyAnalyses.find(a => a.ano === selectedYear) || companyAnalyses[companyAnalyses.length - 1];
  }, [companyAnalyses, selectedYear]);

  const activeDemo = useMemo(() => {
    if (!activeAnalysis) return null;
    return companyDemos.find(d => d.id === activeAnalysis.demonstracaoId) || null;
  }, [activeAnalysis, companyDemos]);

  // Format currency
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 }).format(value);
  };

  // Format percentage
  const formatPercentage = (value: number) => {
    return (value * 100).toFixed(1) + '%';
  };

  // Formatting decimals
  const formatDecimal = (value: number) => {
    return value.toFixed(2);
  };

  // Chart data formatting
  const chartData = useMemo(() => {
    return companyDemos.map(demo => {
      const ans = companyAnalyses.find(a => a.demonstracaoId === demo.id);
      return {
        ano: demo.ano.toString(),
        Receita: demo.dre.receitaLiquida,
        Lucro: demo.dre.lucroLiquido,
        Custos: demo.dre.custosProdutosVendidos,
        EBITDA: demo.dre.ebitda,
        LiquidezCorrente: ans ? Number(ans.liquidezCorrente.toFixed(2)) : 0,
        LiquidezSeca: ans ? Number(ans.liquidezSeca.toFixed(2)) : 0,
        ROE: ans ? Number((ans.roe * 100).toFixed(1)) : 0,
        ROA: ans ? Number((ans.roa * 100).toFixed(1)) : 0,
      };
    });
  }, [companyDemos, companyAnalyses]);

  // Overall counts for system info cards
  const summaryCounters = useMemo(() => {
    const totalRevenue = companyDemos.reduce((acc, d) => acc + d.dre.receitaLiquida, 0);
    const totalNetProfit = companyDemos.reduce((acc, d) => acc + d.dre.lucroLiquido, 0);
    const avgProfitMargin = companyDemos.length > 0 ? (totalNetProfit / totalRevenue) : 0;
    
    return {
      totalRevenue,
      totalNetProfit,
      avgProfitMargin
    };
  }, [companyDemos]);

  // Growth rates compared to previous year
  const growthIndicators = useMemo(() => {
    if (companyDemos.length < 2) return { recGrowth: 0, profitGrowth: 0 };
    const latest = companyDemos[companyDemos.length - 1];
    const previous = companyDemos[companyDemos.length - 2];
    
    const recGrowth = (latest.dre.receitaLiquida - previous.dre.receitaLiquida) / previous.dre.receitaLiquida;
    const profitGrowth = (latest.dre.lucroLiquido - previous.dre.lucroLiquido) / previous.dre.lucroLiquido;
    
    return { recGrowth, profitGrowth };
  }, [companyDemos]);

  if (empresas.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 px-4 text-center">
        <div className="w-20 h-20 bg-emerald-50 text-emerald-600 rounded-3xl flex items-center justify-center mb-6">
          <Building2 className="w-10 h-10" />
        </div>
        <h3 className="text-2xl font-bold text-slate-900 font-sans tracking-tight">Nenhuma Empresa Cadastrada</h3>
        <p className="text-slate-500 max-w-md mt-2 text-sm leading-relaxed">
          Você precisa cadastrar uma empresa primeiro para poder inserir demonstrações financeiras e visualizar análises.
        </p>
        <Link
          to="/empresas"
          className="mt-8 flex items-center space-x-2 px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl transition shadow-lg shadow-emerald-600/10"
        >
          <Plus className="w-4.5 h-4.5" />
          <span>Cadastrar Primeira Empresa</span>
        </Link>
      </div>
    );
  }

  if (companyDemos.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 px-4 text-center">
        <div className="w-20 h-20 bg-emerald-50 text-emerald-600 rounded-3xl flex items-center justify-center mb-6">
          <FileSpreadsheet className="w-10 h-10" />
        </div>
        <h3 className="text-2xl font-bold text-slate-900 font-sans tracking-tight">Nenhuma Demonstração Cadastrada</h3>
        <p className="text-slate-500 max-w-md mt-2 text-sm leading-relaxed">
          Para ver os gráficos e indicadores da empresa <strong className="text-slate-700">{selectedEmpresa?.nome}</strong>, insira um Balanço Patrimonial e DRE.
        </p>
        <Link
          to="/demonstracoes/nova"
          className="mt-8 flex items-center space-x-2 px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl transition shadow-lg shadow-emerald-600/10"
        >
          <Plus className="w-4.5 h-4.5" />
          <span>Inserir Demonstração (Balanço/DRE)</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Overview Head & Select */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight leading-none">Painel de Indicadores</h1>
          <p className="text-slate-500 text-sm mt-2">Visão geral do desempenho operacional, rentabilidade e estrutura de capital.</p>
        </div>
        
        {/* Year Filter */}
        <div className="flex items-center space-x-2 bg-white border border-slate-100 rounded-xl px-3 py-1.5 shadow-sm">
          <Calendar className="w-4 h-4 text-slate-400" />
          <span className="text-xs font-semibold text-slate-500">Exercício:</span>
          <select
            value={selectedYear}
            onChange={e => setSelectedYear(e.target.value === 'all' ? 'all' : Number(e.target.value))}
            className="text-xs font-bold text-slate-700 bg-transparent border-none outline-none pr-4 cursor-pointer focus:ring-0"
          >
            <option value="all">Último Ano ({years[0]})</option>
            {years.map(y => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Main KPI cards */}
      {activeAnalysis && activeDemo && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          
          {/* Liquidez Corrente Card */}
          <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-xs text-slate-400 uppercase font-bold tracking-wider">Liquidez Corrente</p>
                <h3 className="text-3xl font-black text-slate-900 mt-2 font-mono">
                  {formatDecimal(activeAnalysis.liquidezCorrente)}
                </h3>
              </div>
              <div className={`p-2 rounded-xl text-xs font-semibold ${
                activeAnalysis.liquidezCorrente >= 1.5 ? 'bg-emerald-50 text-emerald-700' :
                activeAnalysis.liquidezCorrente >= 1.0 ? 'bg-amber-50 text-amber-700' : 'bg-rose-50 text-rose-700'
              }`}>
                {activeAnalysis.liquidezCorrente >= 1.5 ? 'Excelente' :
                 activeAnalysis.liquidezCorrente >= 1.0 ? 'Alerta' : 'Crítico'}
              </div>
            </div>
            <div className="mt-4 pt-4 border-t border-slate-50 flex items-center justify-between text-xs text-slate-500">
              <span>Ativo/Passivo Circulante</span>
              <span className="font-semibold text-slate-700">{activeAnalysis.ano}</span>
            </div>
          </div>

          {/* Margem Líquida Card */}
          <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-xs text-slate-400 uppercase font-bold tracking-wider">Margem Líquida</p>
                <h3 className="text-3xl font-black text-slate-900 mt-2 font-mono">
                  {formatPercentage(activeAnalysis.margemLiquida)}
                </h3>
              </div>
              <div className={`p-1.5 rounded-lg ${
                activeAnalysis.margemLiquida >= 0.12 ? 'bg-emerald-50 text-emerald-600' :
                activeAnalysis.margemLiquida >= 0.05 ? 'bg-amber-50 text-amber-600' : 'bg-rose-50 text-rose-600'
              }`}>
                {activeAnalysis.margemLiquida >= 0.12 ? (
                  <ArrowUpRight className="w-5 h-5" />
                ) : (
                  <ArrowDownRight className="w-5 h-5" />
                )}
              </div>
            </div>
            <div className="mt-4 pt-4 border-t border-slate-50 flex items-center justify-between text-xs text-slate-500">
              <span>Lucro Líquido / Rec. Líq</span>
              <span className="font-semibold text-slate-700">Meta: &gt;10%</span>
            </div>
          </div>

          {/* ROE Card */}
          <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-xs text-slate-400 uppercase font-bold tracking-wider">Retorno s/ PL (ROE)</p>
                <h3 className="text-3xl font-black text-slate-900 mt-2 font-mono">
                  {formatPercentage(activeAnalysis.roe)}
                </h3>
              </div>
              <div className="bg-blue-50 text-blue-700 p-2 rounded-xl text-xs font-semibold">
                Rentabilidade
              </div>
            </div>
            <div className="mt-4 pt-4 border-t border-slate-50 flex items-center justify-between text-xs text-slate-500">
              <span>Retorno s/ Capital Próprio</span>
              <span className="font-semibold text-slate-700">{activeAnalysis.ano}</span>
            </div>
          </div>

          {/* EBITDA / Operational Card */}
          <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-xs text-slate-400 uppercase font-bold tracking-wider">EBITDA Gerado</p>
                <h3 className="text-2xl font-black text-slate-900 mt-2 truncate font-mono">
                  {formatCurrency(activeDemo.dre.ebitda)}
                </h3>
              </div>
              <div className="bg-slate-50 text-slate-600 p-2 rounded-xl text-xs font-semibold">
                Geração de Caixa
              </div>
            </div>
            <div className="mt-4 pt-4 border-t border-slate-50 flex items-center justify-between text-xs text-slate-500">
              <span>Lucro Antes de Depr/Juros</span>
              <span className="font-semibold text-slate-700">Margem: {formatPercentage(activeDemo.dre.ebitda / activeDemo.dre.receitaLiquida)}</span>
            </div>
          </div>

        </div>
      )}

      {/* Recharts visualizations */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Financial Flow AreaChart */}
        <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h3 className="font-bold text-slate-900 text-lg">Histórico de Fluxos e Resultados</h3>
              <p className="text-xs text-slate-400 mt-1">Evolução anual das receitas, custos operacionais e margem final.</p>
            </div>
            {growthIndicators.recGrowth !== 0 && (
              <div className={`flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs font-bold ${
                growthIndicators.recGrowth >= 0 ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
              }`}>
                <span>{growthIndicators.recGrowth >= 0 ? '+' : ''}{(growthIndicators.recGrowth * 100).toFixed(1)}% receita</span>
              </div>
            )}
          </div>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRec" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.15}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0.01}/>
                  </linearGradient>
                  <linearGradient id="colorLucro" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.15}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.01}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="ano" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} tickFormatter={(v) => `R$${v / 1000}k`} />
                <Tooltip 
                  formatter={(value: any, name: any) => [formatCurrency(Number(value)), name]}
                  contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', border: 'none', color: '#fff', fontSize: '12px' }}
                />
                <Legend iconType="circle" wrapperStyle={{ fontSize: '12px', paddingTop: '15px' }} />
                <Area type="monotone" dataKey="Receita" name="Receita Líquida" stroke="#10b981" strokeWidth={2.5} fillOpacity={1} fill="url(#colorRec)" />
                <Area type="monotone" dataKey="Lucro" name="Lucro Líquido" stroke="#3b82f6" strokeWidth={2.5} fillOpacity={1} fill="url(#colorLucro)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Liquidity BarChart */}
        <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h3 className="font-bold text-slate-900 text-lg">Indicadores de Liquidez e Solvência</h3>
              <p className="text-xs text-slate-400 mt-1">Comparação de capacidade de pagamento a curto e médio prazo.</p>
            </div>
            <div className="text-[10px] bg-slate-50 text-slate-600 px-2.5 py-1 rounded-full uppercase font-bold tracking-wider">
              Segurança Financeira
            </div>
          </div>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="ano" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
                <Tooltip 
                  formatter={(value: any) => [value, 'Fator']}
                  contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', border: 'none', color: '#fff', fontSize: '12px' }}
                />
                <Legend iconType="circle" wrapperStyle={{ fontSize: '12px', paddingTop: '15px' }} />
                <Bar dataKey="LiquidezCorrente" name="Liquidez Corrente" fill="#10b981" radius={[6, 6, 0, 0]} barSize={25} />
                <Bar dataKey="LiquidezSeca" name="Liquidez Seca" fill="#f59e0b" radius={[6, 6, 0, 0]} barSize={25} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* Rentability line charts & Dupont components */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Rentability Trends */}
        <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm lg:col-span-2">
          <h3 className="font-bold text-slate-900 text-base mb-4">Evolução do Retorno sobre o Investimento</h3>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 10, right: 15, left: -25, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="ano" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} tickFormatter={(v) => `${v}%`} />
                <Tooltip 
                  formatter={(value: any) => [`${value}%`]}
                  contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', border: 'none', color: '#fff', fontSize: '12px' }}
                />
                <Legend iconType="circle" wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                <Line type="monotone" dataKey="ROE" name="ROE (Capital Próprio)" stroke="#10b981" strokeWidth={3} activeDot={{ r: 8 }} />
                <Line type="monotone" dataKey="ROA" name="ROA (Ativo Total)" stroke="#6366f1" strokeWidth={2} strokeDasharray="5 5" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Action center list */}
        <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-slate-900 text-base mb-4">Central de Ações Rápidas</h3>
            <p className="text-xs text-slate-400 mb-6 leading-relaxed">Selecione uma tarefa abaixo para enriquecer seus dados financeiros ou consultar pareceres.</p>
            
            <div className="space-y-3">
              <Link
                to="/demonstracoes/nova"
                className="w-full flex items-center justify-between p-3 border border-slate-100 hover:border-emerald-100 hover:bg-emerald-50/20 rounded-xl transition text-left group"
              >
                <div className="flex items-center space-x-3">
                  <div className="bg-emerald-50 text-emerald-600 p-2 rounded-xl">
                    <Plus className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-xs text-slate-800">Nova Demonstração</h4>
                    <p className="text-[10px] text-slate-400 mt-0.5">Inserir Balanço e DRE</p>
                  </div>
                </div>
                <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-600 transition" />
              </Link>

              <Link
                to="/analises"
                className="w-full flex items-center justify-between p-3 border border-slate-100 hover:border-emerald-100 hover:bg-emerald-50/20 rounded-xl transition text-left group"
              >
                <div className="flex items-center space-x-3">
                  <div className="bg-indigo-50 text-indigo-600 p-2 rounded-xl">
                    <Activity className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-xs text-slate-800">Ver Diagnóstico de DuPont</h4>
                    <p className="text-[10px] text-slate-400 mt-0.5">Fatores multiplicativos de retorno</p>
                  </div>
                </div>
                <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 transition" />
              </Link>
            </div>
          </div>

          <div className="mt-6 bg-slate-50 rounded-xl p-4 flex gap-3 items-start border border-slate-100">
            <AlertCircle className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
            <p className="text-[10px] text-slate-500 leading-relaxed">
              Dica: Acesse a aba <strong>Análises</strong> para ver o parecer avançado gerado por inteligência artificial para o ano selecionado.
            </p>
          </div>
        </div>

      </div>

    </div>
  );
};

export default Dashboard;

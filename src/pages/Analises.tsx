import React, { useState, useMemo, useEffect } from 'react';
import { useAuth } from '../lib/AuthContext';
import { Link } from 'react-router-dom';
import { 
  TrendingUp, 
  Sparkles, 
  HelpCircle, 
  Info, 
  RefreshCw, 
  FileText, 
  TrendingDown, 
  CheckCircle,
  FileSpreadsheet
} from 'lucide-react';
import { toast } from '../components/ui/toaster';
import { ReportExportButton } from '../components/ReportExportButton';

const Analises: React.FC = () => {
  const { selectedEmpresa, demonstracoes, analises, triggerIaAnalysis } = useAuth();
  
  // Filter assets
  const companyDemos = useMemo(() => {
    if (!selectedEmpresa) return [];
    return demonstracoes
      .filter(d => d.empresaId === selectedEmpresa.id)
      .sort((a, b) => b.ano - a.ano); // descending order
  }, [selectedEmpresa, demonstracoes]);

  const companyAnalyses = useMemo(() => {
    if (!selectedEmpresa) return [];
    return analises
      .filter(a => a.empresaId === selectedEmpresa.id)
      .sort((a, b) => b.ano - a.ano);
  }, [selectedEmpresa, analises]);

  const [selectedDemoId, setSelectedDemoId] = useState<string>('');
  const [iaLoading, setIaLoading] = useState(false);

  // Set default selection
  useEffect(() => {
    if (companyDemos.length > 0 && !selectedDemoId) {
      setSelectedDemoId(companyDemos[0].id);
    }
  }, [companyDemos, selectedDemoId]);

  const activeDemo = useMemo(() => {
    return companyDemos.find(d => d.id === selectedDemoId) || companyDemos[0] || null;
  }, [companyDemos, selectedDemoId]);

  const activeAnalysis = useMemo(() => {
    if (!activeDemo) return null;
    return companyAnalyses.find(a => a.demonstracaoId === activeDemo.id) || null;
  }, [companyAnalyses, activeDemo]);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 }).format(value);
  };

  const formatPercentage = (value: number) => {
    return (value * 100).toFixed(1) + '%';
  };

  const formatFactor = (value: number) => {
    return value.toFixed(2) + 'x';
  };

  const handleGenerateIaDiagnosis = async () => {
    if (!activeDemo) return;
    setIaLoading(true);
    try {
      const diagnosis = await triggerIaAnalysis(activeDemo.id);
      toast({
        title: 'Diagnóstico IA gerado!',
        description: `O parecer financeiro de ${activeDemo.ano} está pronto para leitura.`,
        type: 'success'
      });
    } catch (err) {
      toast({
        title: 'Falha no diagnóstico',
        description: 'Não foi possível contatar o servidor Gemini. Verifique a chave de API.',
        type: 'error'
      });
    } finally {
      setIaLoading(false);
    }
  };

  // Horizontal / Vertical analyses calculations
  const comparativeTableData = useMemo(() => {
    if (companyDemos.length < 2) return [];
    // Compare historical list sorted ascending (oldest to newest)
    const ascDemos = [...companyDemos].sort((a, b) => a.ano - b.ano);
    const baseDemo = ascDemos[0]; // oldest year is base (100%)

    return ascDemos.map(demo => {
      // Ativo Total is the vertical analysis base for BP items
      const atBase = demo.balanco.ativoTotal || 1;
      // Receita Liquida is the vertical analysis base for DRE items
      const rlBase = demo.dre.receitaLiquida || 1;

      return {
        ano: demo.ano,
        periodo: demo.periodo,
        
        // Ativo Circulante
        acValue: demo.balanco.ativoCirculante,
        acAV: demo.balanco.ativoCirculante / atBase,
        acAH: (demo.balanco.ativoCirculante - baseDemo.balanco.ativoCirculante) / (baseDemo.balanco.ativoCirculante || 1),

        // Ativo Imobilizado
        imobValue: demo.balanco.imobilizado,
        imobAV: demo.balanco.imobilizado / atBase,
        imobAH: (demo.balanco.imobilizado - baseDemo.balanco.imobilizado) / (baseDemo.balanco.imobilizado || 1),

        // Receita Liquida
        rlValue: demo.dre.receitaLiquida,
        rlAV: demo.dre.receitaLiquida / rlBase, // will be 100%
        rlAH: (demo.dre.receitaLiquida - baseDemo.dre.receitaLiquida) / (baseDemo.dre.receitaLiquida || 1),

        // Lucro Liquido
        llValue: demo.dre.lucroLiquido,
        llAV: demo.dre.lucroLiquido / rlBase,
        llAH: (demo.dre.lucroLiquido - baseDemo.dre.lucroLiquido) / (baseDemo.dre.lucroLiquido || 1),

        // EBITDA
        ebValue: demo.dre.ebitda,
        ebAV: demo.dre.ebitda / rlBase,
        ebAH: (demo.dre.ebitda - baseDemo.dre.ebitda) / (baseDemo.dre.ebitda || 1),
      };
    });
  }, [companyDemos]);

  if (!selectedEmpresa) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <FileSpreadsheet className="w-16 h-16 text-slate-300 mb-4" />
        <h3 className="text-xl font-bold text-slate-850">Selecione uma empresa</h3>
        <p className="text-slate-500 text-sm mt-1">Selecione uma empresa no painel para ver as análises DuPont.</p>
      </div>
    );
  }

  if (companyDemos.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <FileText className="w-16 h-16 text-slate-300 mb-4 animate-pulse" />
        <h3 className="text-xl font-bold text-slate-850">Nenhuma Demonstração Financeira Cadastrada</h3>
        <p className="text-slate-500 text-sm mt-1">Você precisa cadastrar balanços para habilitar a visualização de DuPont.</p>
        <Link to="/demonstracoes/nova" className="mt-6 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold transition">Cadastrar Demonstração</Link>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header with Exercise Picker */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight leading-none">Análise Acadêmica DuPont</h1>
          <p className="text-slate-500 text-sm mt-2">Fatores determinantes do Retorno sobre o Patrimônio Líquido (ROE).</p>
        </div>

        {/* Actions (Picker + Export) */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full sm:w-auto">
          {/* Picker */}
          <div className="flex items-center space-x-2 bg-white border border-slate-100 rounded-xl px-3 py-1.5 shadow-sm">
            <span className="text-xs font-semibold text-slate-500">Exercício em Análise:</span>
            <select
              value={selectedDemoId}
              onChange={e => setSelectedDemoId(e.target.value)}
              className="text-xs font-bold text-slate-700 bg-transparent border-none outline-none pr-4 cursor-pointer focus:ring-0"
            >
              {companyDemos.map(d => (
                <option key={d.id} value={d.id}>{d.ano} ({d.periodo})</option>
              ))}
            </select>
          </div>

          {activeAnalysis && activeDemo && selectedEmpresa && (
            <ReportExportButton 
              empresa={selectedEmpresa}
              demo={activeDemo}
              analysis={activeAnalysis}
            />
          )}
        </div>
      </div>

      {activeAnalysis && activeDemo && (
        <div className="space-y-10">
          
          {/* DuPont Chart Visual Tree */}
          <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm">
            <h3 className="font-extrabold text-slate-900 text-lg mb-6 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-emerald-600" />
              <span>Desdobramento da Taxa de Retorno (Fórmula Dupont)</span>
            </h3>

            {/* DuPont Visual Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-stretch relative">
              
              {/* Output - ROE */}
              <div className="lg:col-span-1 bg-gradient-to-br from-emerald-600 to-teal-700 text-white p-6 rounded-2xl flex flex-col justify-between shadow-lg shadow-emerald-600/10 border border-emerald-500/20 relative">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-100 bg-emerald-500/20 px-2 py-1 rounded-full">Resultado Principal</span>
                  <h4 className="font-black text-xl text-white mt-4 leading-none">ROE</h4>
                  <p className="text-[11px] text-emerald-200 mt-1">Retorno sobre o Capital Próprio</p>
                </div>
                <div className="mt-8">
                  <span className="text-4xl font-black font-mono tracking-tight">{formatPercentage(activeAnalysis.roe)}</span>
                  <p className="text-[10px] text-emerald-100/70 mt-2 leading-relaxed">Mede a rentabilidade gerada sobre o capital investido pelos acionistas.</p>
                </div>
              </div>

              {/* Factor 1: Margem Líquida */}
              <div className="lg:col-span-1 bg-slate-50 border border-slate-200 p-5 rounded-2xl flex flex-col justify-between hover:bg-slate-100/60 transition">
                <div>
                  <div className="flex justify-between items-start">
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Fator 1 (Rentabilidade)</span>
                    <span className="w-2 h-2 bg-emerald-500 rounded-full" />
                  </div>
                  <h4 className="font-bold text-base text-slate-800 mt-4 leading-none">Margem Líquida</h4>
                  <p className="text-[10px] text-slate-400 mt-1">Lucro Líquido / Receita Líquida</p>
                </div>
                <div className="mt-8">
                  <span className="text-2xl font-black text-slate-900 font-mono tracking-tight">{formatPercentage(activeAnalysis.margemLiquida)}</span>
                  <p className="text-[10px] text-slate-500 mt-2 leading-relaxed">Capacidade da empresa de converter receita em lucro final após todas as deduções.</p>
                </div>
              </div>

              {/* Factor 2: Giro do Ativo */}
              <div className="lg:col-span-1 bg-slate-50 border border-slate-200 p-5 rounded-2xl flex flex-col justify-between hover:bg-slate-100/60 transition">
                <div>
                  <div className="flex justify-between items-start">
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Fator 2 (Eficiência)</span>
                    <span className="w-2 h-2 bg-blue-500 rounded-full" />
                  </div>
                  <h4 className="font-bold text-base text-slate-800 mt-4 leading-none">Giro do Ativo</h4>
                  <p className="text-[10px] text-slate-400 mt-1">Receita Líquida / Ativo Total</p>
                </div>
                <div className="mt-8">
                  <span className="text-2xl font-black text-slate-900 font-mono tracking-tight">{formatFactor(activeAnalysis.dupont.giroAtivo)}</span>
                  <p className="text-[10px] text-slate-500 mt-2 leading-relaxed">Mede a eficiência operacional no uso dos ativos totais para a geração de vendas brutas.</p>
                </div>
              </div>

              {/* Factor 3: Alavancagem Financeira */}
              <div className="lg:col-span-1 bg-slate-50 border border-slate-200 p-5 rounded-2xl flex flex-col justify-between hover:bg-slate-100/60 transition">
                <div>
                  <div className="flex justify-between items-start">
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Fator 3 (Alavancagem)</span>
                    <span className="w-2 h-2 bg-amber-500 rounded-full" />
                  </div>
                  <h4 className="font-bold text-base text-slate-800 mt-4 leading-none">Multiplicador de Alavancagem</h4>
                  <p className="text-[10px] text-slate-400 mt-1">Ativo Total / Patrimônio Líquido</p>
                </div>
                <div className="mt-8">
                  <span className="text-2xl font-black text-slate-900 font-mono tracking-tight">{formatFactor(activeAnalysis.dupont.alavancagemFinanceira)}</span>
                  <p className="text-[10px] text-slate-500 mt-2 leading-relaxed">Reflete a proporção de capital de terceiros usada para financiar a expansão operacional.</p>
                </div>
              </div>

            </div>

            {/* Explanatory Academic Text on Dupont */}
            <div className="mt-6 pt-5 border-t border-slate-100 flex gap-3.5 items-start bg-slate-50/50 p-4 rounded-xl border border-slate-150/40">
              <Info className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
              <p className="text-[11px] text-slate-600 leading-relaxed">
                <strong>Equação de DuPont:</strong> <span className="font-mono text-xs font-semibold text-slate-800">ROE ({formatPercentage(activeAnalysis.roe)}) = Margem Líquida ({formatPercentage(activeAnalysis.margemLiquida)}) × Giro do Ativo ({formatFactor(activeAnalysis.dupont.giroAtivo)}) × Multiplicador de Capital ({formatFactor(activeAnalysis.dupont.alavancagemFinanceira)})</span>. 
                Isso demonstra que a rentabilidade sobre capital próprio é potencializada por 3 eixos: margens de lucro elevadas, giros rápidos de estoques/ativos ou estrutura de capital alavancada (uso otimizado de recursos de terceiros).
              </p>
            </div>
          </div>

          {/* AI Diagnostic Report Panel */}
          <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
              <div>
                <h3 className="font-extrabold text-slate-900 text-lg flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-emerald-600" />
                  <span>Diagnóstico Contábil IA Gemini</span>
                </h3>
                <p className="text-xs text-slate-400 mt-1">Parecer gerencial completo com análise dos fatores DuPont e recomendações.</p>
              </div>
              
              <button
                onClick={handleGenerateIaDiagnosis}
                disabled={iaLoading}
                className="flex items-center space-x-1.5 px-4.5 py-2.5 bg-slate-950 hover:bg-slate-800 disabled:bg-slate-350 text-white font-bold rounded-xl text-xs transition shadow-md shadow-slate-950/5 cursor-pointer"
              >
                {iaLoading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Gerando Parecer...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-emerald-400" />
                    <span>{activeAnalysis.diagnosticoIa ? 'Atualizar com IA' : 'Solicitar Diagnóstico IA'}</span>
                  </>
                )}
              </button>
            </div>

            {iaLoading ? (
              <div className="py-12 border border-dashed border-slate-200 rounded-xl bg-slate-50/50 text-center flex flex-col items-center justify-center">
                <div className="relative mb-4">
                  <div className="w-12 h-12 border-4 border-slate-100 border-t-emerald-600 rounded-full animate-spin" />
                  <Sparkles className="w-4 h-4 text-emerald-500 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 animate-pulse" />
                </div>
                <h4 className="font-bold text-slate-800 text-sm">Gemini está redigindo o Parecer...</h4>
                <p className="text-xs text-slate-400 mt-1 max-w-sm px-4">
                  Aguarde. Nossa Inteligência Artificial está correlacionando o Ativo, Passivo, Receitas e Margens com as teorias financeiras de DuPont.
                </p>
              </div>
            ) : activeAnalysis.diagnosticoIa ? (
              <div className="bg-slate-950 text-slate-300 p-6 md:p-8 rounded-2xl shadow-xl font-sans relative overflow-hidden">
                <div className="absolute top-0 right-0 p-4">
                  <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[9px] font-bold uppercase tracking-wider px-2 py-1 rounded-md">
                    PARECER IA EMITIDO
                  </span>
                </div>
                
                {/* Simulated/Real markdown styled block */}
                <div className="prose prose-invert prose-xs max-w-none text-xs leading-relaxed space-y-4">
                  {activeAnalysis.diagnosticoIa.split('\n').map((line, i) => {
                    if (line.startsWith('### ')) {
                      return <h4 key={i} className="text-slate-100 font-bold text-sm pt-4 border-b border-slate-800 pb-1.5">{line.replace('### ', '')}</h4>;
                    }
                    if (line.startsWith('## ')) {
                      return <h3 key={i} className="text-white font-extrabold text-base pt-5 pb-2">{line.replace('## ', '')}</h3>;
                    }
                    if (line.startsWith('* ') || line.startsWith('- ')) {
                      return <li key={i} className="ml-4 list-disc text-slate-300 mt-1">{line.substring(2)}</li>;
                    }
                    if (line.trim() === '') {
                      return <div key={i} className="h-2" />;
                    }
                    return <p key={i} className="text-slate-300">{line}</p>;
                  })}
                </div>
              </div>
            ) : (
              <div className="py-12 border border-dashed border-slate-200 rounded-xl bg-slate-50 text-center flex flex-col items-center justify-center">
                <Sparkles className="w-8 h-8 text-slate-300 mb-3" />
                <h4 className="font-bold text-slate-800 text-sm">Sem Diagnóstico para {activeDemo.ano}</h4>
                <p className="text-xs text-slate-400 mt-1 max-w-xs px-4">
                  Clique no botão acima para submeter os indicadores ao Gemini e obter recomendações financeiras automatizadas.
                </p>
              </div>
            )}
          </div>

          {/* Horizontal / Vertical Comparison Table */}
          {comparativeTableData.length > 1 && (
            <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm">
              <h3 className="font-extrabold text-slate-900 text-lg mb-2">Análise Horizontal e Vertical (Série Histórica)</h3>
              <p className="text-xs text-slate-400 mb-6">Comparação histórica do crescimento de Ativos, Receita e Lucro tendo como base o primeiro exercício.</p>

              <div className="overflow-x-auto rounded-xl border border-slate-100">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 text-[10px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-100">
                      <th className="p-4">Variável Financeira</th>
                      <th className="p-4">Exercício</th>
                      <th className="p-4 text-right">Valor Nominal</th>
                      <th className="p-4 text-right" title="Análise Vertical: % do Ativo Total ou % da Receita Líquida">Anal. Vertical (AV)</th>
                      <th className="p-4 text-right" title="Análise Horizontal: crescimento acumulado em relação ao primeiro ano cadastrado">Anal. Horizontal (AH)</th>
                    </tr>
                  </thead>
                  <tbody className="text-xs divide-y divide-slate-50">
                    {comparativeTableData.map((row, i) => (
                      <React.Fragment key={row.ano}>
                        {/* Receita Líquida Row */}
                        <tr className="hover:bg-slate-50/50">
                          <td className="p-4 font-bold text-slate-700">Receita Líquida (DRE)</td>
                          <td className="p-4 text-slate-400">{row.ano} ({row.periodo})</td>
                          <td className="p-4 text-right font-mono font-bold text-slate-800">{formatCurrency(row.rlValue)}</td>
                          <td className="p-4 text-right font-mono text-slate-500">100.0%</td>
                          <td className="p-4 text-right">
                            <span className={`inline-flex items-center space-x-1.5 font-bold font-mono ${
                              row.rlAH === 0 ? 'text-slate-400' : row.rlAH > 0 ? 'text-emerald-600' : 'text-rose-600'
                            }`}>
                              <span>{row.rlAH === 0 ? 'Base' : (row.rlAH > 0 ? '+' : '') + formatPercentage(row.rlAH)}</span>
                            </span>
                          </td>
                        </tr>

                        {/* Lucro Líquido Row */}
                        <tr className="hover:bg-slate-50/50">
                          <td className="p-4 font-bold text-slate-700">Lucro Líquido (DRE)</td>
                          <td className="p-4 text-slate-400">{row.ano}</td>
                          <td className="p-4 text-right font-mono text-slate-800">{formatCurrency(row.llValue)}</td>
                          <td className="p-4 text-right font-mono text-slate-500">{formatPercentage(row.llAV)}</td>
                          <td className="p-4 text-right">
                            <span className={`inline-flex items-center space-x-1.5 font-bold font-mono ${
                              row.llAH === 0 ? 'text-slate-400' : row.llAH > 0 ? 'text-emerald-600' : 'text-rose-600'
                            }`}>
                              <span>{row.llAH === 0 ? 'Base' : (row.llAH > 0 ? '+' : '') + formatPercentage(row.llAH)}</span>
                            </span>
                          </td>
                        </tr>

                        {/* Ativo Circulante Row */}
                        <tr className="hover:bg-slate-50/50">
                          <td className="p-4 font-bold text-slate-700">Ativo Circulante (BP)</td>
                          <td className="p-4 text-slate-400">{row.ano}</td>
                          <td className="p-4 text-right font-mono text-slate-800">{formatCurrency(row.acValue)}</td>
                          <td className="p-4 text-right font-mono text-slate-500">{formatPercentage(row.acAV)}</td>
                          <td className="p-4 text-right">
                            <span className={`inline-flex items-center space-x-1.5 font-bold font-mono ${
                              row.acAH === 0 ? 'text-slate-400' : row.acAH > 0 ? 'text-emerald-600' : 'text-rose-600'
                            }`}>
                              <span>{row.acAH === 0 ? 'Base' : (row.acAH > 0 ? '+' : '') + formatPercentage(row.acAH)}</span>
                            </span>
                          </td>
                        </tr>

                        {/* Divider space */}
                        {i < comparativeTableData.length - 1 && (
                          <tr className="bg-slate-100/40"><td colSpan={5} className="h-1.5" /></tr>
                        )}
                      </React.Fragment>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

        </div>
      )}

    </div>
  );
};

// Helper for dynamic trigger on mount

export default Analises;

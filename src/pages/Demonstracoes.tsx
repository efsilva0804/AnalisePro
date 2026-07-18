import React from 'react';
import { useAuth } from '../lib/AuthContext';
import { Link } from 'react-router-dom';
import { FileSpreadsheet, Plus, Edit, Trash2, Calendar, FileText, ChevronRight, Activity } from 'lucide-react';
import { toast } from '../components/ui/toaster';

const Demonstracoes: React.FC = () => {
  const { selectedEmpresa, demonstracoes, deleteDemonstracao } = useAuth();
  const [viewType, setViewType] = React.useState<'simplificada' | 'detalhada'>('simplificada');

  // Filter demonstrations of the active company
  const filteredDemos = React.useMemo(() => {
    if (!selectedEmpresa) return [];
    return demonstracoes
      .filter(d => d.empresaId === selectedEmpresa.id)
      .sort((a, b) => b.ano - a.ano);
  }, [selectedEmpresa, demonstracoes]);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 }).format(value);
  };

  const handleDelete = (id: string, year: number, period: string) => {
    const confirm = window.confirm(`Deseja remover a demonstração de ${year} (${period})?`);
    if (confirm) {
      deleteDemonstracao(id);
      toast({
        title: 'Demonstração excluída',
        description: `Dados de ${year} (${period}) removidos.`,
        type: 'error'
      });
    }
  };

  if (!selectedEmpresa) {
    return (
      <div className="flex flex-col items-center justify-center py-20 px-4 text-center">
        <FileSpreadsheet className="w-16 h-16 text-slate-300 mb-4" />
        <h3 className="text-xl font-bold text-slate-800">Nenhuma empresa ativa</h3>
        <p className="text-slate-500 max-w-sm mt-1 text-sm">Escolha ou cadastre uma empresa no menu lateral para visualizar suas demonstrações.</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight leading-none">Demonstrações Financeiras</h1>
          <p className="text-slate-500 text-sm mt-2">Balanços Patrimoniais e DREs cadastrados para {selectedEmpresa.nome}.</p>
        </div>
        <Link
          to="/demonstracoes/nova"
          className="flex items-center space-x-2 px-5 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl transition text-sm shadow-lg shadow-emerald-600/10 cursor-pointer"
        >
          <Plus className="w-4.5 h-4.5" />
          <span>Nova Demonstração</span>
        </Link>
      </div>

      {filteredDemos.length === 0 ? (
        <div className="bg-white border border-slate-100 rounded-2xl p-12 text-center text-slate-500 shadow-sm max-w-2xl mx-auto">
          <FileSpreadsheet className="w-16 h-16 text-slate-300 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-slate-800">Nenhum Exercício Cadastrado</h3>
          <p className="text-sm text-slate-400 mt-1 leading-relaxed">
            Sua empresa não possui lançamentos contábeis. Cadastre o primeiro ano para visualizar o dashboard de DuPont e os indicadores de liquidez.
          </p>
          <Link
            to="/demonstracoes/nova"
            className="mt-6 inline-flex items-center space-x-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl transition text-xs"
          >
            <Plus className="w-4 h-4" />
            <span>Inserir Balanço & DRE</span>
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Segmented Switcher for Statement Detail Level */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-100">
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-xs font-bold text-slate-600 uppercase tracking-wider">Apresentação dos Relatórios:</span>
              <div className="inline-flex bg-white border border-slate-200 p-1 rounded-xl shadow-sm">
                <button
                  type="button"
                  onClick={() => setViewType('simplificada')}
                  className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    viewType === 'simplificada'
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-55'
                  }`}
                >
                  Simplificada
                </button>
                <button
                  type="button"
                  onClick={() => setViewType('detalhada')}
                  className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    viewType === 'detalhada'
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-55'
                  }`}
                >
                  Detalhada (Analítica)
                </button>
              </div>
            </div>
            <p className="text-[11px] text-slate-400 italic">
              {viewType === 'simplificada'
                ? 'Exibindo balanço resumido com as principais divisões patrimoniais e DRE sintetizada.'
                : 'Apresentando o livro-razão detalhado completo, incluindo deduções, subcontas e ebitda desdobrado.'}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6">
            {filteredDemos.map(demo => (
              <div 
                key={demo.id}
                className="bg-white border border-slate-100 rounded-2xl shadow-sm hover:shadow-md transition overflow-hidden p-6"
              >
                {/* Header inside card */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-slate-55 bg-slate-50/50 -m-6 mb-4 p-6">
                  <div className="flex items-center space-x-3.5">
                    <div className="bg-emerald-100 text-emerald-700 p-2.5 rounded-xl border border-emerald-200 flex-shrink-0">
                      <Calendar className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-extrabold text-slate-900 text-base">Exercício Social {demo.ano}</h3>
                      <p className="text-xs text-slate-400 font-medium uppercase tracking-wider mt-0.5">Período: {demo.periodo}</p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2.5 ml-auto sm:ml-0">
                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                      demo.status === 'Publicado' 
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' 
                        : 'bg-amber-50 text-amber-700 border border-amber-100'
                    }`}>
                      {demo.status}
                    </span>
                    
                    <Link
                      to={`/demonstracoes/${demo.id}/editar`}
                      className="p-2 text-slate-400 hover:text-emerald-600 hover:bg-slate-50 rounded-lg transition border border-slate-100"
                      title="Editar demonstração"
                    >
                      <Edit className="w-4 h-4" />
                    </Link>
                    <button
                      onClick={() => handleDelete(demo.id, demo.ano, demo.periodo)}
                      className="p-2 text-slate-400 hover:text-rose-600 hover:bg-slate-50 rounded-lg transition border border-slate-100"
                      title="Excluir demonstração"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Data summaries side by side: Balanço vs DRE */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-2">
                  
                  {/* Balanço Patrimonial Column */}
                  <div className="space-y-3">
                    <div className="flex items-center space-x-2 text-slate-900 font-bold text-xs uppercase tracking-wider mb-2">
                      <FileText className="w-4 h-4 text-emerald-600" />
                      <span>Balanço Patrimonial</span>
                    </div>
                    
                    <div className="space-y-2 text-xs">
                      {viewType === 'simplificada' ? (
                        <>
                          <div className="flex justify-between py-1.5 border-b border-slate-50">
                            <span className="text-slate-500">Ativo Circulante (AC)</span>
                            <span className="font-bold text-slate-800 font-mono">{formatCurrency(demo.balanco.ativoCirculante)}</span>
                          </div>
                          <div className="flex justify-between py-1.5 border-b border-slate-50">
                            <span className="text-slate-500">Ativo Não Circulante (ANC)</span>
                            <span className="font-bold text-slate-800 font-mono">{formatCurrency(demo.balanco.ativoNaoCirculante)}</span>
                          </div>
                          <div className="flex justify-between py-1.5 border-b border-slate-50 font-semibold bg-slate-50 px-2.5 py-1.5 rounded-lg">
                            <span className="text-slate-700">Ativo Total (AT)</span>
                            <span className="font-black text-slate-900 font-mono">{formatCurrency(demo.balanco.ativoTotal)}</span>
                          </div>
                          <div className="flex justify-between py-1.5 border-b border-slate-50">
                            <span className="text-slate-500">Passivo Circulante (PC)</span>
                            <span className="font-bold text-slate-800 font-mono">{formatCurrency(demo.balanco.passivoCirculante)}</span>
                          </div>
                          <div className="flex justify-between py-1.5 border-b border-slate-50 font-semibold bg-emerald-50/25 px-2.5 py-1.5 rounded-lg">
                            <span className="text-emerald-800">Patrimônio Líquido (PL)</span>
                            <span className="font-black text-emerald-700 font-mono">{formatCurrency(demo.balanco.patrimonioLiquido)}</span>
                          </div>
                        </>
                      ) : (
                        <div className="space-y-4">
                          {/* ATIVO DETALHADO */}
                          <div className="bg-slate-50/70 p-3 rounded-xl border border-slate-100 space-y-1.5">
                            <div className="flex justify-between font-extrabold text-slate-900 border-b border-slate-200 pb-1.5 mb-1.5 text-xs">
                              <span>ATIVO TOTAL</span>
                              <span className="font-mono">{formatCurrency(demo.balanco.ativoTotal)}</span>
                            </div>
                            
                            <div className="space-y-1">
                              <div className="flex justify-between font-bold text-slate-700">
                                <span>Ativo Circulante (AC)</span>
                                <span className="font-mono">{formatCurrency(demo.balanco.ativoCirculante)}</span>
                              </div>
                              <div className="pl-3.5 flex justify-between text-slate-500 text-[11px] leading-relaxed">
                                <span>· Caixa e Equivalentes</span>
                                <span className="font-mono">{formatCurrency(demo.balanco.caixaEquivalentes)}</span>
                              </div>
                              <div className="pl-3.5 flex justify-between text-slate-500 text-[11px] leading-relaxed">
                                <span>· Contas a Receber</span>
                                <span className="font-mono">{formatCurrency(demo.balanco.contasAReceber)}</span>
                              </div>
                              <div className="pl-3.5 flex justify-between text-slate-500 text-[11px] leading-relaxed">
                                <span>· Estoques</span>
                                <span className="font-mono">{formatCurrency(demo.balanco.estoques)}</span>
                              </div>
                            </div>

                            <div className="space-y-1 pt-1.5 border-t border-slate-150">
                              <div className="flex justify-between font-bold text-slate-700">
                                <span>Ativo Não Circulante (ANC)</span>
                                <span className="font-mono">{formatCurrency(demo.balanco.ativoNaoCirculante)}</span>
                              </div>
                              <div className="pl-3.5 flex justify-between text-slate-500 text-[11px] leading-relaxed">
                                <span>· Imobilizado e Outros</span>
                                <span className="font-mono">{formatCurrency(demo.balanco.imobilizado)}</span>
                              </div>
                            </div>
                          </div>

                          {/* PASSIVO DETALHADO */}
                          <div className="bg-slate-50/70 p-3 rounded-xl border border-slate-100 space-y-1.5">
                            <div className="flex justify-between font-extrabold text-slate-900 border-b border-slate-200 pb-1.5 mb-1.5 text-xs">
                              <span>PASSIVO E PATRIMÔNIO LÍQUIDO</span>
                              <span className="font-mono">{formatCurrency(demo.balanco.passivoTotalEPL || (demo.balanco.passivoCirculante + demo.balanco.passivoNaoCirculante + demo.balanco.patrimonioLiquido))}</span>
                            </div>

                            <div className="space-y-1">
                              <div className="flex justify-between font-bold text-slate-700">
                                <span>Passivo Circulante (PC)</span>
                                <span className="font-mono">{formatCurrency(demo.balanco.passivoCirculante)}</span>
                              </div>
                              <div className="pl-3.5 flex justify-between text-slate-500 text-[11px] leading-relaxed">
                                <span>· Fornecedores</span>
                                <span className="font-mono">{formatCurrency(demo.balanco.fornecedores)}</span>
                              </div>
                              <div className="pl-3.5 flex justify-between text-slate-500 text-[11px] leading-relaxed">
                                <span>· Empréstimos de Curto Prazo</span>
                                <span className="font-mono">{formatCurrency(demo.balanco.emprestimosCurtoPrazo)}</span>
                              </div>
                            </div>

                            <div className="space-y-1 pt-1.5 border-t border-slate-150">
                              <div className="flex justify-between font-bold text-slate-700">
                                <span>Passivo Não Circulante (PNC)</span>
                                <span className="font-mono">{formatCurrency(demo.balanco.passivoNaoCirculante)}</span>
                              </div>
                              <div className="pl-3.5 flex justify-between text-slate-500 text-[11px] leading-relaxed">
                                <span>· Exigível a Longo Prazo</span>
                                <span className="font-mono">{formatCurrency(demo.balanco.emprestimosLongoPrazo)}</span>
                              </div>
                            </div>

                            <div className="space-y-1 pt-1.5 border-t border-slate-150 bg-emerald-50/30 -mx-3 -mb-3 p-3 rounded-b-xl">
                              <div className="flex justify-between font-extrabold text-emerald-800">
                                <span>Patrimônio Líquido (PL)</span>
                                <span className="font-mono">{formatCurrency(demo.balanco.patrimonioLiquido)}</span>
                              </div>
                              <div className="pl-3.5 flex justify-between text-emerald-700 text-[11px] leading-relaxed font-semibold">
                                <span>· Lucros / Prejuízos Acumulados</span>
                                <span className="font-mono">{formatCurrency(demo.balanco.lucrosAcumulados)}</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* DRE Column */}
                  <div className="space-y-3">
                    <div className="flex items-center space-x-2 text-slate-900 font-bold text-xs uppercase tracking-wider mb-2">
                      <FileSpreadsheet className="w-4 h-4 text-blue-600" />
                      <span>DRE (Resultados)</span>
                    </div>

                    <div className="space-y-2 text-xs">
                      {viewType === 'simplificada' ? (
                        <>
                          <div className="flex justify-between py-1.5 border-b border-slate-50 font-semibold bg-emerald-50/20 px-2.5 py-1.5 rounded-lg">
                            <span className="text-slate-700">Receita Líquida (RL)</span>
                            <span className="font-black text-emerald-700 font-mono">{formatCurrency(demo.dre.receitaLiquida)}</span>
                          </div>
                          <div className="flex justify-between py-1.5 border-b border-slate-50">
                            <span className="text-slate-500">Custos (CPV)</span>
                            <span className="font-bold text-slate-800 font-mono">{formatCurrency(demo.dre.custosProdutosVendidos)}</span>
                          </div>
                          <div className="flex justify-between py-1.5 border-b border-slate-50">
                            <span className="text-slate-500">Lucro Bruto</span>
                            <span className="font-bold text-slate-800 font-mono">{formatCurrency(demo.dre.lucroBruto)}</span>
                          </div>
                          <div className="flex justify-between py-1.5 border-b border-slate-50">
                            <span className="text-slate-500">EBITDA Gerado</span>
                            <span className="font-bold text-slate-800 font-mono">{formatCurrency(demo.dre.ebitda)}</span>
                          </div>
                          <div className="flex justify-between py-1.5 border-b border-slate-50 font-semibold bg-blue-50/40 px-2.5 py-1.5 rounded-lg">
                            <span className="text-blue-800">Lucro Líquido (LL)</span>
                            <span className="font-black text-blue-700 font-mono">{formatCurrency(demo.dre.lucroLiquido)}</span>
                          </div>
                        </>
                      ) : (
                        <div className="bg-slate-50/70 p-3 rounded-xl border border-slate-100 space-y-2">
                          <div className="flex justify-between text-slate-500 text-[11px]">
                            <span>Receita Operacional Bruta</span>
                            <span className="font-mono">{formatCurrency(demo.dre.receitaBruta)}</span>
                          </div>
                          <div className="flex justify-between text-rose-600/90 text-[11px] pl-2 border-b border-slate-100/55 pb-1">
                            <span>(-) Deduções, Devoluções e Impostos</span>
                            <span className="font-mono">({formatCurrency(demo.dre.deducoes)})</span>
                          </div>

                          <div className="flex justify-between font-bold text-emerald-800 bg-emerald-50/40 px-2 py-1 rounded">
                            <span>(=) Receita Líquida (RL)</span>
                            <span className="font-mono">{formatCurrency(demo.dre.receitaLiquida)}</span>
                          </div>

                          <div className="flex justify-between text-slate-500 text-[11px] pl-2">
                            <span>(-) Custos de Vendas e CPV</span>
                            <span className="font-mono">({formatCurrency(demo.dre.custosProdutosVendidos)})</span>
                          </div>

                          <div className="flex justify-between font-bold text-slate-800 border-b border-slate-100 pb-1 text-[11px]">
                            <span>(=) Lucro Bruto</span>
                            <span className="font-mono">{formatCurrency(demo.dre.lucroBruto)}</span>
                          </div>

                          <div className="flex justify-between text-slate-500 text-[11px] pl-2">
                            <span>(-) Despesas Administrativas e de Vendas</span>
                            <span className="font-mono">({formatCurrency(demo.dre.despesasOperacionais)})</span>
                          </div>

                          <div className="flex justify-between font-bold text-slate-800 bg-slate-100/60 px-2 py-0.5 rounded text-[11px]">
                            <span>(=) EBITDA Gerado</span>
                            <span className="font-mono">{formatCurrency(demo.dre.ebitda)}</span>
                          </div>

                          <div className="flex justify-between text-slate-500 text-[11px] pl-2">
                            <span>(-) Depreciação e Amortização</span>
                            <span className="font-mono">({formatCurrency(demo.dre.depreciacaoAmortizacao)})</span>
                          </div>

                          <div className="flex justify-between font-bold text-slate-700 border-b border-slate-100 pb-1 text-[11px]">
                            <span>(=) EBIT (Lucro Operacional)</span>
                            <span className="font-mono">{formatCurrency(demo.dre.ebit)}</span>
                          </div>

                          <div className="flex justify-between text-slate-500 text-[11px] pl-2">
                            <span>(+/-) Resultado Financeiro Líquido</span>
                            <span className={`font-mono ${demo.dre.resultadoFinanceiro >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                              {demo.dre.resultadoFinanceiro >= 0 ? '+' : ''}{formatCurrency(demo.dre.resultadoFinanceiro)}
                            </span>
                          </div>

                          <div className="flex justify-between font-bold text-slate-800 border-b border-slate-100 pb-1 text-[11px]">
                            <span>(=) Lucro Antes dos Impostos (LAIR)</span>
                            <span className="font-mono">{formatCurrency(demo.dre.lucroAntesImpostos)}</span>
                          </div>

                          <div className="flex justify-between text-slate-500 text-[11px] pl-2">
                            <span>(-) Provisão s/ Lucro (IRPJ/CSLL)</span>
                            <span className="font-mono">({formatCurrency(demo.dre.impostos)})</span>
                          </div>

                          <div className="flex justify-between font-extrabold text-blue-700 bg-blue-50 border border-blue-100 px-2 py-1.5 rounded text-[11px]">
                            <span>(=) Lucro Líquido do Exercício</span>
                            <span className="font-mono">{formatCurrency(demo.dre.lucroLiquido)}</span>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                </div>

                {/* View Dupont callout */}
                <div className="mt-6 pt-4 border-t border-slate-100 flex justify-end">
                  <Link
                    to="/analises"
                    className="flex items-center space-x-1.5 text-xs font-bold text-emerald-600 hover:text-emerald-700 transition"
                  >
                    <span>Análise e Dupont desse exercício</span>
                    <ChevronRight className="w-4 h-4" />
                  </Link>
                </div>

              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Demonstracoes;

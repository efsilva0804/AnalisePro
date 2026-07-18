import React, { useState, useRef } from 'react';
import { Download, Sparkles, Calendar, Building2, TrendingUp, Info } from 'lucide-react';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import { toast } from './ui/toaster';

interface ReportExportButtonProps {
  empresa: {
    id: string;
    nome: string;
    cnpj?: string;
    setor?: string;
  };
  demo: {
    id: string;
    ano: number;
    periodo: string;
    balanco: {
      ativoCirculante: number;
      caixaEquivalentes: number;
      contasAReceber: number;
      estoques: number;
      ativoNaoCirculante: number;
      imobilizado: number;
      ativoTotal: number;
      passivoCirculante: number;
      fornecedores: number;
      emprestimosCurtoPrazo: number;
      passivoNaoCirculante: number;
      emprestimosLongoPrazo: number;
      patrimonioLiquido: number;
      lucrosAcumulados: number;
    };
    dre: {
      receitaBruta: number;
      deducoes: number;
      receitaLiquida: number;
      custosProdutosVendidos: number;
      lucroBruto: number;
      despesasOperacionais: number;
      depreciacaoAmortizacao: number;
      ebitda: number;
      resultadoFinanceiro: number;
      impostos: number;
      lucroLiquido: number;
    };
  };
  analysis: {
    roe: number;
    margemLiquida: number;
    diagnosticoIa?: string;
    dupont: {
      giroAtivo: number;
      alavancagemFinanceira: number;
    };
  };
}

export const ReportExportButton: React.FC<ReportExportButtonProps> = ({ empresa, demo, analysis }) => {
  const [exporting, setExporting] = useState(false);
  const [reportDetail, setReportDetail] = useState<'simplificado' | 'detalhado'>('simplificado');
  const page1Ref = useRef<HTMLDivElement>(null);
  const page2Ref = useRef<HTMLDivElement>(null);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 }).format(value);
  };

  const formatPercentage = (value: number) => {
    return (value * 100).toFixed(2) + '%';
  };

  const formatFactor = (value: number) => {
    return value.toFixed(2) + 'x';
  };

  const handleExportPdf = async () => {
    if (!page1Ref.current || !page2Ref.current) return;
    setExporting(true);

    try {
      toast({
        title: 'Gerando Parecer Executivo',
        description: 'Compilando e paginando o relatório contábil em 2 páginas...',
        type: 'info'
      });

      // Captured with high quality scale
      const canvas1 = await html2canvas(page1Ref.current, {
        scale: 2.5,
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#ffffff',
        logging: false
      });

      const canvas2 = await html2canvas(page2Ref.current, {
        scale: 2.5,
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#ffffff',
        logging: false
      });

      const img1Data = canvas1.toDataURL('image/png');
      const img2Data = canvas2.toDataURL('image/png');

      const pdf = new jsPDF('p', 'pt', 'a4');
      const pdfWidth = 595.28;
      const pdfHeight = 841.89;

      // Page 1: Relatório de Desempenho e DuPont
      pdf.addImage(img1Data, 'PNG', 0, 0, pdfWidth, pdfHeight, undefined, 'FAST');

      // Page 2: Parecer IA
      pdf.addPage();
      pdf.addImage(img2Data, 'PNG', 0, 0, pdfWidth, pdfHeight, undefined, 'FAST');

      const fileName = `Relatorio_e_Parecer_${empresa.nome.replace(/\s+/g, '_')}_${demo.ano}.pdf`;
      pdf.save(fileName);

      toast({
        title: 'Exportação concluída',
        description: 'O relatório e parecer de 2 páginas foram baixados com sucesso!',
        type: 'success'
      });
    } catch (error) {
      console.error('Erro ao gerar PDF:', error);
      toast({
        title: 'Erro na exportação',
        description: 'Houve um erro técnico ao compilar o PDF.',
        type: 'error'
      });
    } finally {
      setExporting(false);
    }
  };

  return (
    <>
      <div className="flex items-center space-x-2 bg-slate-100 p-1 rounded-xl border border-slate-250/80 shadow-sm">
      <select
        value={reportDetail}
        disabled={exporting}
        onChange={(e) => setReportDetail(e.target.value as 'simplificado' | 'detalhado')}
        className="text-[11px] font-bold text-slate-700 bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-emerald-500 cursor-pointer disabled:opacity-50"
      >
        <option value="simplificado">PDF Simplificado</option>
        <option value="detalhado">PDF Detalhado (Analítico)</option>
      </select>

      <button
        onClick={handleExportPdf}
        disabled={exporting}
        className="flex items-center space-x-1.5 px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-350 text-white font-bold rounded-lg text-[11px] transition shadow-sm cursor-pointer"
      >
        {exporting ? (
          <>
            <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            <span>Gerando...</span>
          </>
        ) : (
          <>
            <Download className="w-3.5 h-3.5" />
            <span>Exportar</span>
          </>
        )}
      </button>
    </div>

      {/* HIDDEN ELEMENT FOR PDF RENDER - Separated into 2 absolute high-fidelity A4 ratio pages */}
      <div style={{ position: 'absolute', left: '-9999px', top: '-9999px', overflow: 'hidden' }}>
        
        {/* ================= PAGE 1 ================= */}
        <div 
          ref={page1Ref} 
          style={{ 
            width: '800px', 
            height: '1130px', 
            padding: '48px', 
            backgroundColor: '#ffffff', 
            color: '#1e293b',
            fontFamily: 'system-ui, -apple-system, sans-serif', 
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            boxSizing: 'border-box'
          }}
        >
          {/* Main content block to support space-between */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            
            {/* Header */}
            <div 
              style={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'flex-start',
                borderBottom: '4px solid #059669',
                paddingBottom: '16px'
              }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <span 
                  style={{ 
                    fontSize: '9px', 
                    fontWeight: 'bold', 
                    textTransform: 'uppercase', 
                    letterSpacing: '1px', 
                    backgroundColor: '#ecfdf5', 
                    color: '#059669', 
                    padding: '3px 8px', 
                    borderRadius: '9999px',
                    alignSelf: 'flex-start'
                  }}
                >
                  Parte I · Diagnóstico DuPont de Desempenho
                </span>
                <h1 
                  style={{ 
                    fontSize: '22px', 
                    fontWeight: '900', 
                    letterSpacing: '-0.5px', 
                    margin: '6px 0 2px 0', 
                    textTransform: 'uppercase',
                    color: '#0f172a',
                    lineHeight: '1.2'
                  }}
                >
                  Relatório de Desempenho Financeiro
                </h1>
                <p style={{ fontSize: '11px', color: '#64748b', margin: '0', fontWeight: '500' }}>
                  Análise DuPont e Desdobramento de Rentabilidade Operacional
                </p>
              </div>
              <div style={{ textAlign: 'right', display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '3px' }}>
                <div style={{ fontSize: '15px', fontWeight: '900', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '5px' }}>
                  <TrendingUp style={{ width: '18px', height: '18px', color: '#059669' }} />
                  <span>FinAnálise IA</span>
                </div>
                <p style={{ fontSize: '8px', fontFamily: 'monospace', color: '#94a3b8', margin: '2px 0 0 0' }}>
                  EMISSÃO: {new Date().toLocaleDateString('pt-BR')} às {new Date().toLocaleTimeString('pt-BR')}
                </p>
              </div>
            </div>

            {/* Company Metadata Box */}
            <div 
              style={{ 
                backgroundColor: '#f8fafc', 
                border: '1px solid #e2e8f0', 
                borderRadius: '12px', 
                padding: '16px', 
                display: 'grid', 
                gridTemplateColumns: 'repeat(3, 1fr)', 
                gap: '12px'
              }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                <p style={{ fontSize: '9px', textTransform: 'uppercase', fontWeight: 'bold', color: '#94a3b8', margin: '0' }}>Empresa</p>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <Building2 style={{ width: '14px', height: '14px', color: '#475569' }} />
                  <p style={{ fontSize: '12px', fontWeight: 'bold', color: '#1e293b', margin: '0' }}>{empresa.nome}</p>
                </div>
                {empresa.cnpj && <p style={{ fontSize: '9px', fontFamily: 'monospace', color: '#64748b', margin: '1px 0 0 0' }}>CNPJ: {empresa.cnpj}</p>}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                <p style={{ fontSize: '9px', textTransform: 'uppercase', fontWeight: 'bold', color: '#94a3b8', margin: '0' }}>Exercício Social</p>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <Calendar style={{ width: '14px', height: '14px', color: '#475569' }} />
                  <p style={{ fontSize: '12px', fontWeight: 'bold', color: '#1e293b', margin: '0' }}>{demo.ano}</p>
                </div>
                <p style={{ fontSize: '9px', textTransform: 'uppercase', color: '#64748b', margin: '1px 0 0 0' }}>Período: {demo.periodo}</p>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                <p style={{ fontSize: '9px', textTransform: 'uppercase', fontWeight: 'bold', color: '#94a3b8', margin: '0' }}>Status do Relatório</p>
                <div 
                  style={{ 
                    display: 'inline-flex',
                    alignItems: 'center', 
                    gap: '4px', 
                    padding: '2px 8px', 
                    borderRadius: '9999px', 
                    fontSize: '8px', 
                    fontWeight: 'bold', 
                    textTransform: 'uppercase', 
                    backgroundColor: '#ecfdf5', 
                    color: '#047857', 
                    border: '1px solid #d1fae5',
                    marginTop: '2px',
                    alignSelf: 'flex-start'
                  }}
                >
                  <span style={{ width: '5px', height: '5px', borderRadius: '9999px', backgroundColor: '#10b981' }} />
                  <span>AUDITADO</span>
                </div>
              </div>
            </div>

            {/* DuPont executive metrics */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <h2 style={{ fontSize: '12px', fontWeight: '800', textTransform: 'uppercase', color: '#0f172a', margin: '0' }}>
                Decomposição DuPont (Indicadores Principais)
              </h2>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px' }}>
                <div style={{ padding: '14px', borderRadius: '12px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', backgroundColor: '#059669', color: '#ffffff' }}>
                  <div>
                    <h4 style={{ fontWeight: 'bold', fontSize: '11px', color: '#d1fae5', margin: '0' }}>ROE</h4>
                    <p style={{ fontSize: '8px', color: '#a7f3d0', margin: '1px 0 0 0' }}>Retorno s/ PL</p>
                  </div>
                  <div style={{ marginTop: '12px' }}>
                    <span style={{ fontSize: '20px', fontWeight: '900', fontFamily: 'monospace' }}>{formatPercentage(analysis.roe)}</span>
                  </div>
                </div>

                <div style={{ padding: '14px', borderRadius: '12px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', backgroundColor: '#f8fafc', border: '1px solid #e2e8f0' }}>
                  <div>
                    <h4 style={{ fontWeight: 'bold', fontSize: '11px', color: '#1e293b', margin: '0' }}>Margem Líquida</h4>
                    <p style={{ fontSize: '8px', color: '#94a3b8', margin: '1px 0 0 0' }}>Eficiência de Lucro</p>
                  </div>
                  <div style={{ marginTop: '12px' }}>
                    <span style={{ fontSize: '18px', fontWeight: '900', fontFamily: 'monospace', color: '#0f172a' }}>{formatPercentage(analysis.margemLiquida)}</span>
                  </div>
                </div>

                <div style={{ padding: '14px', borderRadius: '12px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', backgroundColor: '#f8fafc', border: '1px solid #e2e8f0' }}>
                  <div>
                    <h4 style={{ fontWeight: 'bold', fontSize: '11px', color: '#1e293b', margin: '0' }}>Giro do Ativo</h4>
                    <p style={{ fontSize: '8px', color: '#94a3b8', margin: '1px 0 0 0' }}>Uso de Ativos</p>
                  </div>
                  <div style={{ marginTop: '12px' }}>
                    <span style={{ fontSize: '18px', fontWeight: '900', fontFamily: 'monospace', color: '#0f172a' }}>{formatFactor(analysis.dupont.giroAtivo)}</span>
                  </div>
                </div>

                <div style={{ padding: '14px', borderRadius: '12px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', backgroundColor: '#f8fafc', border: '1px solid #e2e8f0' }}>
                  <div>
                    <h4 style={{ fontWeight: 'bold', fontSize: '11px', color: '#1e293b', margin: '0' }}>Multiplicador Alav.</h4>
                    <p style={{ fontSize: '8px', color: '#94a3b8', margin: '1px 0 0 0' }}>Cap. Terceiros</p>
                  </div>
                  <div style={{ marginTop: '12px' }}>
                    <span style={{ fontSize: '18px', fontWeight: '900', fontFamily: 'monospace', color: '#0f172a' }}>{formatFactor(analysis.dupont.alavancagemFinanceira)}</span>
                  </div>
                </div>
              </div>
              
              <div style={{ padding: '10px', borderRadius: '10px', display: 'flex', gap: '8px', alignItems: 'center', backgroundColor: '#f8fafc', border: '1px solid #e2e8f0' }}>
                <Info style={{ width: '14px', height: '14px', flexShrink: 0, color: '#059669' }} />
                <p style={{ fontSize: '9px', lineHeight: '1.4', color: '#475569', margin: '0' }}>
                  O ROE de {formatPercentage(analysis.roe)} é derivado do produto direto entre a Margem Líquida, o Giro do Ativo e a Alavancagem Financeira.
                </p>
              </div>
            </div>

            {/* Tables Side-By-Side */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <h2 style={{ fontSize: '12px', fontWeight: '800', textTransform: 'uppercase', color: '#0f172a', margin: '0' }}>
                Demonstrações Contábeis de Referência ({reportDetail === 'simplificado' ? 'Simplificado' : 'Detalhado'})
              </h2>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '16px' }}>
                {/* Balance table */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <h3 style={{ fontSize: '9px', textTransform: 'uppercase', fontWeight: 'bold', padding: '3px 6px', borderRadius: '4px', backgroundColor: '#f1f5f9', color: '#475569', margin: '0' }}>
                    Balanço Patrimonial {reportDetail === 'simplificado' ? 'Simplificado' : 'Analítico'}
                  </h3>
                  <div style={{ borderRadius: '8px', overflow: 'hidden', border: '1px solid #e2e8f0', fontSize: '8.5px' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                      <thead>
                        <tr style={{ backgroundColor: '#f8fafc', borderBottom: '1px solid #e2e8f0', color: '#334155', fontWeight: 'bold' }}>
                          <th style={{ padding: '5px' }}>Rubrica</th>
                          <th style={{ padding: '5px', textAlign: 'right' }}>Valor Nom.</th>
                        </tr>
                      </thead>
                      {reportDetail === 'simplificado' ? (
                        <tbody style={{ color: '#334155' }}>
                          <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                            <td style={{ padding: '5px' }}>Ativo Circulante (AC)</td>
                            <td style={{ padding: '5px', textAlign: 'right', fontFamily: 'monospace', fontWeight: '600' }}>{formatCurrency(demo.balanco.ativoCirculante)}</td>
                          </tr>
                          <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                            <td style={{ padding: '5px', paddingLeft: '10px', color: '#64748b' }}>· Caixa e Equiv.</td>
                            <td style={{ padding: '5px', textAlign: 'right', fontFamily: 'monospace', color: '#475569' }}>{formatCurrency(demo.balanco.caixaEquivalentes)}</td>
                          </tr>
                          <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                            <td style={{ padding: '5px', paddingLeft: '10px', color: '#64748b' }}>· Contas a Rec.</td>
                            <td style={{ padding: '5px', textAlign: 'right', fontFamily: 'monospace', color: '#475569' }}>{formatCurrency(demo.balanco.contasAReceber)}</td>
                          </tr>
                          <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                            <td style={{ padding: '5px', paddingLeft: '10px', color: '#64748b' }}>· Estoques</td>
                            <td style={{ padding: '5px', textAlign: 'right', fontFamily: 'monospace', color: '#475569' }}>{formatCurrency(demo.balanco.estoques)}</td>
                          </tr>
                          <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                            <td style={{ padding: '5px' }}>Ativo Não Circulante (ANC)</td>
                            <td style={{ padding: '5px', textAlign: 'right', fontFamily: 'monospace', fontWeight: '600' }}>{formatCurrency(demo.balanco.ativoNaoCirculante)}</td>
                          </tr>
                          <tr style={{ backgroundColor: '#f8fafc', borderBottom: '1px solid #e2e8f0', fontWeight: 'bold' }}>
                            <td style={{ padding: '5px' }}>ATIVO TOTAL (AT)</td>
                            <td style={{ padding: '5px', textAlign: 'right', fontFamily: 'monospace' }}>{formatCurrency(demo.balanco.ativoTotal)}</td>
                          </tr>
                          <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                            <td style={{ padding: '5px' }}>Passivo Circulante (PC)</td>
                            <td style={{ padding: '5px', textAlign: 'right', fontFamily: 'monospace', fontWeight: '600' }}>{formatCurrency(demo.balanco.passivoCirculante)}</td>
                          </tr>
                          <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                            <td style={{ padding: '5px' }}>Passivo Não Circulante (PNC)</td>
                            <td style={{ padding: '5px', textAlign: 'right', fontFamily: 'monospace', fontWeight: '600' }}>{formatCurrency(demo.balanco.passivoNaoCirculante)}</td>
                          </tr>
                          <tr style={{ backgroundColor: '#f0fdf4', fontWeight: 'bold' }}>
                            <td style={{ padding: '5px', color: '#14532d' }}>PATRIMÔNIO LÍQUIDO (PL)</td>
                            <td style={{ padding: '5px', textAlign: 'right', fontFamily: 'monospace', color: '#047857' }}>{formatCurrency(demo.balanco.patrimonioLiquido)}</td>
                          </tr>
                        </tbody>
                      ) : (
                        <tbody style={{ color: '#334155' }}>
                          <tr style={{ backgroundColor: '#f8fafc', borderBottom: '1.5px solid #cbd5e1', fontWeight: 'bold' }}>
                            <td style={{ padding: '5px 8px' }}>ATIVO TOTAL (AT)</td>
                            <td style={{ padding: '5px 8px', textAlign: 'right', fontFamily: 'monospace' }}>{formatCurrency(demo.balanco.ativoTotal)}</td>
                          </tr>
                          <tr style={{ borderBottom: '1px solid #f1f5f9', fontWeight: 'bold' }}>
                            <td style={{ padding: '4.5px 8px', paddingLeft: '12px', color: '#1e293b' }}>Ativo Circulante (AC)</td>
                            <td style={{ padding: '4.5px 8px', textAlign: 'right', fontFamily: 'monospace', color: '#1e293b' }}>{formatCurrency(demo.balanco.ativoCirculante)}</td>
                          </tr>
                          <tr style={{ borderBottom: '1px solid #f1f5f9', color: '#64748b' }}>
                            <td style={{ padding: '4px 8px', paddingLeft: '22px' }}>· Caixa e Equivalentes</td>
                            <td style={{ padding: '4px 8px', textAlign: 'right', fontFamily: 'monospace' }}>{formatCurrency(demo.balanco.caixaEquivalentes)}</td>
                          </tr>
                          <tr style={{ borderBottom: '1px solid #f1f5f9', color: '#64748b' }}>
                            <td style={{ padding: '4px 8px', paddingLeft: '22px' }}>· Contas a Receber</td>
                            <td style={{ padding: '4px 8px', textAlign: 'right', fontFamily: 'monospace' }}>{formatCurrency(demo.balanco.contasAReceber)}</td>
                          </tr>
                          <tr style={{ borderBottom: '1px solid #f1f5f9', color: '#64748b' }}>
                            <td style={{ padding: '4px 8px', paddingLeft: '22px' }}>· Estoques</td>
                            <td style={{ padding: '4px 8px', textAlign: 'right', fontFamily: 'monospace' }}>{formatCurrency(demo.balanco.estoques)}</td>
                          </tr>
                          <tr style={{ borderBottom: '1px solid #f1f5f9', fontWeight: 'bold' }}>
                            <td style={{ padding: '4.5px 8px', paddingLeft: '12px', color: '#1e293b' }}>Ativo Não Circulante (ANC)</td>
                            <td style={{ padding: '4.5px 8px', textAlign: 'right', fontFamily: 'monospace', color: '#1e293b' }}>{formatCurrency(demo.balanco.ativoNaoCirculante)}</td>
                          </tr>
                          <tr style={{ borderBottom: '1px solid #f1f5f9', color: '#64748b' }}>
                            <td style={{ padding: '4px 8px', paddingLeft: '22px' }}>· Imobilizado e Outros</td>
                            <td style={{ padding: '4px 8px', textAlign: 'right', fontFamily: 'monospace' }}>{formatCurrency(demo.balanco.imobilizado)}</td>
                          </tr>
                          <tr style={{ backgroundColor: '#f8fafc', borderBottom: '1.5px solid #cbd5e1', fontWeight: 'bold', borderTop: '1px solid #cbd5e1' }}>
                            <td style={{ padding: '5px 8px' }}>PASSIVO E PATRIMÔNIO LÍQUIDO</td>
                            <td style={{ padding: '5px 8px', textAlign: 'right', fontFamily: 'monospace' }}>{formatCurrency(demo.balanco.passivoTotalEPL || (demo.balanco.passivoCirculante + demo.balanco.passivoNaoCirculante + demo.balanco.patrimonioLiquido))}</td>
                          </tr>
                          <tr style={{ borderBottom: '1px solid #f1f5f9', fontWeight: 'bold' }}>
                            <td style={{ padding: '4.5px 8px', paddingLeft: '12px', color: '#1e293b' }}>Passivo Circulante (PC)</td>
                            <td style={{ padding: '4.5px 8px', textAlign: 'right', fontFamily: 'monospace', color: '#1e293b' }}>{formatCurrency(demo.balanco.passivoCirculante)}</td>
                          </tr>
                          <tr style={{ borderBottom: '1px solid #f1f5f9', color: '#64748b' }}>
                            <td style={{ padding: '4px 8px', paddingLeft: '22px' }}>· Fornecedores</td>
                            <td style={{ padding: '4px 8px', textAlign: 'right', fontFamily: 'monospace' }}>{formatCurrency(demo.balanco.fornecedores)}</td>
                          </tr>
                          <tr style={{ borderBottom: '1px solid #f1f5f9', color: '#64748b' }}>
                            <td style={{ padding: '4px 8px', paddingLeft: '22px' }}>· Empréstimos de Curto Prazo</td>
                            <td style={{ padding: '4px 8px', textAlign: 'right', fontFamily: 'monospace' }}>{formatCurrency(demo.balanco.emprestimosCurtoPrazo)}</td>
                          </tr>
                          <tr style={{ borderBottom: '1px solid #f1f5f9', fontWeight: 'bold' }}>
                            <td style={{ padding: '4.5px 8px', paddingLeft: '12px', color: '#1e293b' }}>Passivo Não Circulante (PNC)</td>
                            <td style={{ padding: '4.5px 8px', textAlign: 'right', fontFamily: 'monospace', color: '#1e293b' }}>{formatCurrency(demo.balanco.passivoNaoCirculante)}</td>
                          </tr>
                          <tr style={{ borderBottom: '1px solid #f1f5f9', color: '#64748b' }}>
                            <td style={{ padding: '4px 8px', paddingLeft: '22px' }}>· Financiamentos a Longo Prazo</td>
                            <td style={{ padding: '4px 8px', textAlign: 'right', fontFamily: 'monospace' }}>{formatCurrency(demo.balanco.emprestimosLongoPrazo)}</td>
                          </tr>
                          <tr style={{ backgroundColor: '#f0fdf4', fontWeight: 'bold', borderBottom: '1px solid #bbf7d0' }}>
                            <td style={{ padding: '5px 8px', paddingLeft: '12px', color: '#14532d' }}>Patrimônio Líquido (PL)</td>
                            <td style={{ padding: '5px 8px', textAlign: 'right', fontFamily: 'monospace', color: '#047857' }}>{formatCurrency(demo.balanco.patrimonioLiquido)}</td>
                          </tr>
                          <tr style={{ backgroundColor: '#f0fdf4', color: '#14532d' }}>
                            <td style={{ padding: '4px 8px', paddingLeft: '22px', fontSize: '7.5px' }}>· Lucros / Prejuízos Acumulados</td>
                            <td style={{ padding: '4px 8px', textAlign: 'right', fontFamily: 'monospace', fontSize: '7.5px' }}>{formatCurrency(demo.balanco.lucrosAcumulados)}</td>
                          </tr>
                        </tbody>
                      )}
                    </table>
                  </div>
                </div>

                {/* DRE table */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <h3 style={{ fontSize: '9px', textTransform: 'uppercase', fontWeight: 'bold', padding: '3px 6px', borderRadius: '4px', backgroundColor: '#f1f5f9', color: '#475569', margin: '0' }}>
                    Demonstração do Resultado (DRE)
                  </h3>
                  <div style={{ borderRadius: '8px', overflow: 'hidden', border: '1px solid #e2e8f0', fontSize: '8.5px' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                      <thead>
                        <tr style={{ backgroundColor: '#f8fafc', borderBottom: '1px solid #e2e8f0', color: '#334155', fontWeight: 'bold' }}>
                          <th style={{ padding: '5px' }}>Demonstração de Resultados</th>
                          <th style={{ padding: '5px', textAlign: 'right' }}>Valor Nom.</th>
                        </tr>
                      </thead>
                      {reportDetail === 'simplificado' ? (
                        <tbody style={{ color: '#334155' }}>
                          <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                            <td style={{ padding: '5px' }}>Receita Bruta</td>
                            <td style={{ padding: '5px', textAlign: 'right', fontFamily: 'monospace' }}>{formatCurrency(demo.dre.receitaBruta)}</td>
                          </tr>
                          <tr style={{ backgroundColor: '#f0fdf4', borderBottom: '1px solid #f1f5f9', fontWeight: '600' }}>
                            <td style={{ padding: '5px' }}>Receita Líquida (RL)</td>
                            <td style={{ padding: '5px', textAlign: 'right', fontFamily: 'monospace', color: '#047857' }}>{formatCurrency(demo.dre.receitaLiquida)}</td>
                          </tr>
                          <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                            <td style={{ padding: '5px' }}>Custos (CPV)</td>
                            <td style={{ padding: '5px', textAlign: 'right', fontFamily: 'monospace' }}>({formatCurrency(demo.dre.custosProdutosVendidos)})</td>
                          </tr>
                          <tr style={{ backgroundColor: '#f8fafc', borderBottom: '1px solid #f1f5f9', fontWeight: '600' }}>
                            <td style={{ padding: '5px' }}>Lucro Bruto</td>
                            <td style={{ padding: '5px', textAlign: 'right', fontFamily: 'monospace' }}>{formatCurrency(demo.dre.lucroBruto)}</td>
                          </tr>
                          <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                            <td style={{ padding: '5px' }}>Despesas Operacionais</td>
                            <td style={{ padding: '5px', textAlign: 'right', fontFamily: 'monospace' }}>({formatCurrency(demo.dre.despesasOperacionais)})</td>
                          </tr>
                          <tr style={{ backgroundColor: '#f8fafc', borderBottom: '1px solid #f1f5f9', fontWeight: '600' }}>
                            <td style={{ padding: '5px' }}>EBITDA Gerado</td>
                            <td style={{ padding: '5px', textAlign: 'right', fontFamily: 'monospace' }}>{formatCurrency(demo.dre.ebitda)}</td>
                          </tr>
                          <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                            <td style={{ padding: '5px' }}>Resultado Financeiro</td>
                            <td style={{ padding: '5px', textAlign: 'right', fontFamily: 'monospace' }}>{formatCurrency(demo.dre.resultadoFinanceiro)}</td>
                          </tr>
                          <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                            <td style={{ padding: '5px' }}>Impostos</td>
                            <td style={{ padding: '5px', textAlign: 'right', fontFamily: 'monospace' }}>({formatCurrency(demo.dre.impostos)})</td>
                          </tr>
                          <tr style={{ backgroundColor: '#059669', color: '#ffffff', fontWeight: 'bold' }}>
                            <td style={{ padding: '5px' }}>LUCRO LÍQUIDO EXERCÍCIO</td>
                            <td style={{ padding: '5px', textAlign: 'right', fontFamily: 'monospace' }}>{formatCurrency(demo.dre.lucroLiquido)}</td>
                          </tr>
                        </tbody>
                      ) : (
                        <tbody style={{ color: '#334155' }}>
                          <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                            <td style={{ padding: '4px 8px' }}>Receita Operacional Bruta</td>
                            <td style={{ padding: '4px 8px', textAlign: 'right', fontFamily: 'monospace' }}>{formatCurrency(demo.dre.receitaBruta)}</td>
                          </tr>
                          <tr style={{ borderBottom: '1px solid #f1f5f9', color: '#dc2626' }}>
                            <td style={{ padding: '4px 8px', paddingLeft: '14px' }}>(-) Deduções e Devoluções</td>
                            <td style={{ padding: '4px 8px', textAlign: 'right', fontFamily: 'monospace' }}>({formatCurrency(demo.dre.deducoes)})</td>
                          </tr>
                          <tr style={{ backgroundColor: '#f0fdf4', borderBottom: '1.5px solid #cbd5e1', fontWeight: 'bold' }}>
                            <td style={{ padding: '5px 8px', color: '#14532d' }}>Receita Líquida (RL)</td>
                            <td style={{ padding: '5px 8px', textAlign: 'right', fontFamily: 'monospace', color: '#047857' }}>{formatCurrency(demo.dre.receitaLiquida)}</td>
                          </tr>
                          <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                            <td style={{ padding: '4px 8px', paddingLeft: '14px' }}>(-) Custos dos Produtos Vendidos (CPV)</td>
                            <td style={{ padding: '4px 8px', textAlign: 'right', fontFamily: 'monospace' }}>({formatCurrency(demo.dre.custosProdutosVendidos)})</td>
                          </tr>
                          <tr style={{ backgroundColor: '#f8fafc', borderBottom: '1px solid #e2e8f0', fontWeight: 'bold' }}>
                            <td style={{ padding: '5px 8px' }}>Lucro Bruto</td>
                            <td style={{ padding: '5px 8px', textAlign: 'right', fontFamily: 'monospace' }}>{formatCurrency(demo.dre.lucroBruto)}</td>
                          </tr>
                          <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                            <td style={{ padding: '4px 8px', paddingLeft: '14px' }}>(-) Despesas Operacionais</td>
                            <td style={{ padding: '4px 8px', textAlign: 'right', fontFamily: 'monospace' }}>({formatCurrency(demo.dre.despesasOperacionais)})</td>
                          </tr>
                          <tr style={{ backgroundColor: '#f8fafc', borderBottom: '1px solid #e2e8f0', fontWeight: 'bold' }}>
                            <td style={{ padding: '5px 8px' }}>EBITDA Gerado</td>
                            <td style={{ padding: '5px 8px', textAlign: 'right', fontFamily: 'monospace' }}>{formatCurrency(demo.dre.ebitda)}</td>
                          </tr>
                          <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                            <td style={{ padding: '4px 8px', paddingLeft: '14px' }}>(-) Depreciação e Amortização</td>
                            <td style={{ padding: '4px 8px', textAlign: 'right', fontFamily: 'monospace' }}>({formatCurrency(demo.dre.depreciacaoAmortizacao)})</td>
                          </tr>
                          <tr style={{ backgroundColor: '#f8fafc', borderBottom: '1px solid #e2e8f0', fontWeight: 'bold' }}>
                            <td style={{ padding: '5px 8px' }}>EBIT (Lucro Operacional)</td>
                            <td style={{ padding: '5px 8px', textAlign: 'right', fontFamily: 'monospace' }}>{formatCurrency(demo.dre.ebit || (demo.dre.ebitda - demo.dre.depreciacaoAmortizacao))}</td>
                          </tr>
                          <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                            <td style={{ padding: '4px 8px', paddingLeft: '14px' }}>(+/-) Resultado Financeiro</td>
                            <td style={{ padding: '4px 8px', textAlign: 'right', fontFamily: 'monospace', color: demo.dre.resultadoFinanceiro >= 0 ? '#10b981' : '#ef4444' }}>
                              {demo.dre.resultadoFinanceiro >= 0 ? '+' : ''}{formatCurrency(demo.dre.resultadoFinanceiro)}
                            </td>
                          </tr>
                          <tr style={{ backgroundColor: '#f8fafc', borderBottom: '1px solid #e2e8f0', fontWeight: 'bold' }}>
                            <td style={{ padding: '5px 8px' }}>LAIR (Lucro Antes dos Impostos)</td>
                            <td style={{ padding: '5px 8px', textAlign: 'right', fontFamily: 'monospace' }}>{formatCurrency(demo.dre.lucroAntesImpostos || (demo.dre.ebitda - demo.dre.depreciacaoAmortizacao + demo.dre.resultadoFinanceiro))}</td>
                          </tr>
                          <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                            <td style={{ padding: '4px 8px', paddingLeft: '14px' }}>(-) Impostos sobre o Lucro</td>
                            <td style={{ padding: '4px 8px', textAlign: 'right', fontFamily: 'monospace' }}>({formatCurrency(demo.dre.impostos)})</td>
                          </tr>
                          <tr style={{ backgroundColor: '#059669', color: '#ffffff', fontWeight: 'bold' }}>
                            <td style={{ padding: '6px 8px' }}>LUCRO LÍQUIDO DO EXERCÍCIO</td>
                            <td style={{ padding: '6px 8px', textAlign: 'right', fontFamily: 'monospace' }}>{formatCurrency(demo.dre.lucroLiquido)}</td>
                          </tr>
                        </tbody>
                      )}
                    </table>
                  </div>
                </div>
              </div>
            </div>

          </div>

          {/* Footer Page 1 */}
          <div 
            style={{ 
              borderTop: '1px solid #e2e8f0', 
              paddingTop: '12px', 
              display: 'flex', 
              justifyContent: 'space-between', 
              fontSize: '8px', 
              color: '#94a3b8',
              alignItems: 'center'
            }}
          >
            <span>FinAnálise Inteligência CFO · Relatório de Desempenho e DuPont</span>
            <span style={{ fontWeight: 'bold' }}>PÁGINA 1 DE 2</span>
          </div>
        </div>

        {/* ================= PAGE 2 ================= */}
        <div 
          ref={page2Ref} 
          style={{ 
            width: '800px', 
            height: '1130px', 
            padding: '48px', 
            backgroundColor: '#ffffff', 
            color: '#1e293b',
            fontFamily: 'system-ui, -apple-system, sans-serif', 
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            boxSizing: 'border-box'
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            
            {/* Header Page 2 */}
            <div 
              style={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'flex-start',
                borderBottom: '4px solid #059669',
                paddingBottom: '16px'
              }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <span 
                  style={{ 
                    fontSize: '9px', 
                    fontWeight: 'bold', 
                    textTransform: 'uppercase', 
                    letterSpacing: '1px', 
                    backgroundColor: '#ecfdf5', 
                    color: '#059669', 
                    padding: '3px 8px', 
                    borderRadius: '9999px',
                    alignSelf: 'flex-start'
                  }}
                >
                  Parte II · Parecer e Laudo Técnico IA
                </span>
                <h1 
                  style={{ 
                    fontSize: '22px', 
                    fontWeight: '900', 
                    letterSpacing: '-0.5px', 
                    margin: '6px 0 2px 0', 
                    textTransform: 'uppercase',
                    color: '#0f172a',
                    lineHeight: '1.2'
                  }}
                >
                  Parecer IA Contábil e Financeiro
                </h1>
                <p style={{ fontSize: '11px', color: '#64748b', margin: '0', fontWeight: '500' }}>
                  Análise Qualitativa, Diagnóstico e Diretrizes de Crescimento Saudável
                </p>
              </div>
              <div style={{ textAlign: 'right', display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '3px' }}>
                <div style={{ fontSize: '15px', fontWeight: '900', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '5px' }}>
                  <Sparkles style={{ width: '18px', height: '18px', color: '#059669' }} />
                  <span>CFO Copilot</span>
                </div>
                <p style={{ fontSize: '8px', fontFamily: 'monospace', color: '#94a3b8', margin: '2px 0 0 0' }}>
                  ID DO PARECER: #PEC-{demo.ano}-{empresa.id.substring(0, 6).toUpperCase()}
                </p>
              </div>
            </div>

            {/* AI Diagnosis Text Block */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <h2 
                style={{ 
                  fontSize: '12px', 
                  fontWeight: '800', 
                  textTransform: 'uppercase', 
                  letterSpacing: '0.5px', 
                  color: '#0f172a',
                  borderBottom: '1px solid #e2e8f0',
                  paddingBottom: '6px',
                  margin: '0',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '5px'
                }}
              >
                <Sparkles style={{ width: '14px', height: '14px', color: '#059669' }} />
                <span>Parecer Executivo e Recomendações Estratégicas</span>
              </h2>
              
              {analysis.diagnosticoIa ? (
                <div 
                  style={{ 
                    borderRadius: '12px', 
                    padding: '20px', 
                    fontSize: '10px', 
                    lineHeight: '1.5', 
                    fontFamily: 'system-ui, -apple-system, sans-serif', 
                    textAlign: 'left',
                    backgroundColor: '#f8fafc', 
                    border: '1px solid #e2e8f0',
                    color: '#334155',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '10px'
                  }}
                >
                  {analysis.diagnosticoIa.split('\n').map((line, i) => {
                    if (line.startsWith('### ')) {
                      return (
                        <h4 
                          key={i} 
                          style={{ 
                            fontWeight: '800', 
                            fontSize: '10.5px', 
                            paddingTop: '8px', 
                            paddingBottom: '3px', 
                            textTransform: 'uppercase', 
                            letterSpacing: '0.5px', 
                            textAlign: 'left',
                            color: '#0f172a', 
                            borderBottom: '1px solid #e2e8f0',
                            margin: '0'
                          }}
                        >
                          {line.replace('### ', '')}
                        </h4>
                      );
                    }
                    if (line.startsWith('## ')) {
                      return (
                        <h3 
                          key={i} 
                          style={{ 
                            fontWeight: '900', 
                            fontSize: '11.5px', 
                            paddingTop: '12px', 
                            paddingBottom: '5px', 
                            textAlign: 'left',
                            color: '#0f172a', 
                            borderBottom: '2px solid #a7f3d0',
                            margin: '0'
                          }}
                        >
                          {line.replace('## ', '')}
                        </h3>
                      );
                    }
                    if (line.startsWith('* ') || line.startsWith('- ')) {
                      return (
                        <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '5px', textAlign: 'left', paddingLeft: '8px' }}>
                          <span style={{ color: '#059669', fontWeight: 'bold' }}>•</span>
                          <span style={{ color: '#334155' }}>{line.substring(2)}</span>
                        </div>
                      );
                    }
                    if (line.trim() === '') {
                      return null;
                    }
                    return <p key={i} style={{ color: '#334155', textAlign: 'left', margin: '0' }}>{line}</p>;
                  })}
                </div>
              ) : (
                <div 
                  style={{ 
                    padding: '32px', 
                    border: '1px dashed #cbd5e1', 
                    borderRadius: '12px', 
                    textAlign: 'center', 
                    fontSize: '11px',
                    backgroundColor: '#f8fafc', 
                    color: '#94a3b8'
                  }}
                >
                  Nenhum parecer gerado para este exercício. Solicite o diagnóstico IA no painel principal antes de exportar.
                </div>
              )}
            </div>

            {/* Methodology & Legal Notice */}
            <div 
              style={{ 
                padding: '16px', 
                borderRadius: '12px', 
                backgroundColor: '#f8fafc', 
                border: '1px solid #e2e8f0', 
                fontSize: '8.5px',
                color: '#64748b',
                display: 'flex',
                flexDirection: 'column',
                gap: '4px'
              }}
            >
              <p style={{ fontWeight: 'bold', textTransform: 'uppercase', color: '#334155', margin: '0' }}>Metodologia e Limitação de Responsabilidade</p>
              <p style={{ lineHeight: '1.4', margin: '0' }}>
                Este parecer analítico baseia-se na decomposição matemática do Retorno sobre o Patrimônio Líquido (metodologia DuPont) e em insights qualitativos gerados pela API de Inteligência Artificial Gemini com base nas informações contábeis fornecidas. Esta análise constitui ferramenta de suporte gerencial e não exime a administração da consulta a profissionais credenciados de auditoria.
              </p>
            </div>

            {/* Signatures Panel */}
            <div 
              style={{ 
                display: 'grid', 
                gridTemplateColumns: '1fr 1fr', 
                gap: '40px', 
                paddingTop: '20px',
                marginTop: '10px'
              }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '4px' }}>
                <div style={{ width: '200px', borderBottom: '1px solid #cbd5e1' }} />
                <p style={{ fontSize: '9px', fontWeight: 'bold', color: '#334155', margin: '0' }}>FinAnálise Inteligência CFO</p>
                <p style={{ fontSize: '8px', color: '#94a3b8', margin: '0' }}>Sistema de Análise e Emissão Digital</p>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '4px' }}>
                <div style={{ width: '200px', borderBottom: '1px solid #cbd5e1' }} />
                <p style={{ fontSize: '9px', fontWeight: 'bold', color: '#334155', margin: '0' }}>Validação Tecnológica</p>
                <p style={{ fontSize: '8px', color: '#94a3b8', margin: '0' }}>Gemini Advanced AI Financial Engine</p>
              </div>
            </div>

          </div>

          {/* Footer Page 2 */}
          <div 
            style={{ 
              borderTop: '1px solid #e2e8f0', 
              paddingTop: '12px', 
              display: 'flex', 
              justifyContent: 'space-between', 
              fontSize: '8px', 
              color: '#94a3b8',
              alignItems: 'center'
            }}
          >
            <span>FinAnálise Inteligência CFO · Parecer Contábil Avançado</span>
            <span style={{ fontWeight: 'bold' }}>PÁGINA 2 DE 2</span>
          </div>
        </div>

      </div>
    </>
  );
};


import React, { useState, useEffect, useMemo } from 'react';
import { useAuth } from '../lib/AuthContext';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { 
  ArrowLeft, 
  Save, 
  Calculator, 
  FileSpreadsheet, 
  Sparkles, 
  FileText, 
  AlertCircle,
  TrendingUp,
  Cpu,
  RefreshCw,
  Upload,
  Trash2,
  Paperclip
} from 'lucide-react';
import { toast } from '../components/ui/toaster';

const DemonstracaoForm: React.FC = () => {
  const { selectedEmpresa, demonstracoes, addDemonstracao, updateDemonstracao } = useAuth();
  const navigate = useNavigate();
  const { id } = useParams();

  const isEditMode = !!id;

  // Header metadata
  const [ano, setAno] = useState<number>(2025);
  const [periodo, setPeriodo] = useState<'Anual' | '1º Trimestre' | '2º Trimestre' | '3º Trimestre' | '4º Trimestre'>('Anual');
  const [status, setStatus] = useState<'Rascunho' | 'Publicado'>('Publicado');

  // Balanço Patrimonial Fields
  const [ativoCirculante, setAtivoCirculante] = useState<number>(0);
  const [caixaEquivalentes, setCaixaEquivalentes] = useState<number>(0);
  const [contasAReceber, setContasAReceber] = useState<number>(0);
  const [estoques, setEstoques] = useState<number>(0);
  const [ativoNaoCirculante, setAtivoNaoCirculante] = useState<number>(0);
  const [imobilizado, setImobilizado] = useState<number>(0);

  const [passivoCirculante, setPassivoCirculante] = useState<number>(0);
  const [fornecedores, setFornecedores] = useState<number>(0);
  const [emprestimosCurtoPrazo, setEmprestimosCurtoPrazo] = useState<number>(0);
  const [passivoNaoCirculante, setPassivoNaoCirculante] = useState<number>(0);
  const [emprestimosLongoPrazo, setEmprestimosLongoPrazo] = useState<number>(0);
  const [patrimonioLiquido, setPatrimonioLiquido] = useState<number>(0);
  const [lucrosAcumulados, setLucrosAcumulados] = useState<number>(0);

  // DRE Fields
  const [receitaBruta, setReceitaBruta] = useState<number>(0);
  const [deducoes, setDeducoes] = useState<number>(0);
  const [custosProdutosVendidos, setCustosProdutosVendidos] = useState<number>(0);
  const [despesasOperacionais, setDespesasOperacionais] = useState<number>(0);
  const [depreciacaoAmortizacao, setDepreciacaoAmortizacao] = useState<number>(0);
  const [resultadoFinanceiro, setResultadoFinanceiro] = useState<number>(0);
  const [impostos, setImpostos] = useState<number>(0);

  // AI Paste Modal State
  const [aiPasteOpen, setAiPasteOpen] = useState(false);
  const [pastedText, setPastedText] = useState('');
  const [aiParsing, setAiParsing] = useState(false);
  const [attachedFile, setAttachedFile] = useState<{ data: string; mimeType: string; name: string; size: number } | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  // Real-time calculated fields
  const calculatedAtivoTotal = useMemo(() => {
    return ativoCirculante + ativoNaoCirculante;
  }, [ativoCirculante, ativoNaoCirculante]);

  const calculatedPassivoTotalEPL = useMemo(() => {
    return passivoCirculante + passivoNaoCirculante + patrimonioLiquido;
  }, [passivoCirculante, passivoNaoCirculante, patrimonioLiquido]);

  const calculatedReceitaLiquida = useMemo(() => {
    return Math.max(0, receitaBruta - deducoes);
  }, [receitaBruta, deducoes]);

  const calculatedLucroBruto = useMemo(() => {
    return calculatedReceitaLiquida - custosProdutosVendidos;
  }, [calculatedReceitaLiquida, custosProdutosVendidos]);

  const calculatedEbitda = useMemo(() => {
    return calculatedLucroBruto - despesasOperacionais;
  }, [calculatedLucroBruto, despesasOperacionais]);

  const calculatedEbit = useMemo(() => {
    return calculatedEbitda - depreciacaoAmortizacao;
  }, [calculatedEbitda, depreciacaoAmortizacao]);

  const calculatedLair = useMemo(() => {
    return calculatedEbit + resultadoFinanceiro;
  }, [calculatedEbit, resultadoFinanceiro]);

  const calculatedLucroLiquido = useMemo(() => {
    return calculatedLair - impostos;
  }, [calculatedLair, impostos]);

  // Is Balanço Balanced?
  const isBalanced = useMemo(() => {
    return Math.abs(calculatedAtivoTotal - calculatedPassivoTotalEPL) < 1;
  }, [calculatedAtivoTotal, calculatedPassivoTotalEPL]);

  // Load existing data on Edit mode
  useEffect(() => {
    if (isEditMode && id) {
      const existing = demonstracoes.find(d => d.id === id);
      if (existing) {
        setAno(existing.ano);
        setPeriodo(existing.periodo);
        setStatus(existing.status);
        
        // BP
        setAtivoCirculante(existing.balanco.ativoCirculante);
        setCaixaEquivalentes(existing.balanco.caixaEquivalentes);
        setContasAReceber(existing.balanco.contasAReceber);
        setEstoques(existing.balanco.estoques);
        setAtivoNaoCirculante(existing.balanco.ativoNaoCirculante);
        setImobilizado(existing.balanco.imobilizado);
        
        setPassivoCirculante(existing.balanco.passivoCirculante);
        setFornecedores(existing.balanco.fornecedores);
        setEmprestimosCurtoPrazo(existing.balanco.emprestimosCurtoPrazo);
        setPassivoNaoCirculante(existing.balanco.passivoNaoCirculante);
        setEmprestimosLongoPrazo(existing.balanco.emprestimosLongoPrazo);
        setPatrimonioLiquido(existing.balanco.patrimonioLiquido);
        setLucrosAcumulados(existing.balanco.lucrosAcumulados);

        // DRE
        setReceitaBruta(existing.dre.receitaBruta);
        setDeducoes(existing.dre.deducoes);
        setCustosProdutosVendidos(existing.dre.custosProdutosVendidos);
        setDespesasOperacionais(existing.dre.despesasOperacionais);
        setDepreciacaoAmortizacao(existing.dre.depreciacaoAmortizacao);
        setResultadoFinanceiro(existing.dre.resultadoFinanceiro);
        setImpostos(existing.dre.impostos);
      }
    }
  }, [isEditMode, id, demonstracoes]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedEmpresa) {
      toast({ title: 'Erro de cadastro', description: 'Nenhuma empresa ativa selecionada.', type: 'error' });
      return;
    }

    // Validation
    if (!ano) {
      toast({ title: 'Ano obrigatório', description: 'Por favor, insira o ano do exercício contábil.', type: 'warning' });
      return;
    }

    if (!isBalanced) {
      const confirmForce = window.confirm("O Balanço Patrimonial está desequilibrado (Ativo Total diferente de Passivo + PL). Deseja salvar mesmo assim?");
      if (!confirmForce) return;
    }

    const payload = {
      empresaId: selectedEmpresa.id,
      ano,
      periodo,
      status,
      balanco: {
        ativoCirculante,
        caixaEquivalentes,
        contasAReceber,
        estoques,
        ativoNaoCirculante,
        imobilizado,
        ativoTotal: calculatedAtivoTotal,
        passivoCirculante,
        fornecedores,
        emprestimosCurtoPrazo,
        passivoNaoCirculante,
        emprestimosLongoPrazo,
        patrimonioLiquido,
        lucrosAcumulados,
        passivoTotalEPL: calculatedPassivoTotalEPL
      },
      dre: {
        receitaBruta,
        deducoes,
        receitaLiquida: calculatedReceitaLiquida,
        custosProdutosVendidos,
        lucroBruto: calculatedLucroBruto,
        despesasOperacionais,
        ebitda: calculatedEbitda,
        depreciacaoAmortizacao,
        ebit: calculatedEbit,
        resultadoFinanceiro,
        lucroAntesImpostos: calculatedLair,
        impostos,
        lucroLiquido: calculatedLucroLiquido
      }
    };

    if (isEditMode && id) {
      updateDemonstracao(id, payload);
      toast({
        title: 'Demonstração atualizada!',
        description: `Os dados do exercício contábil ${ano} foram gravados com sucesso.`,
        type: 'success'
      });
    } else {
      // Check duplicate
      const duplicate = demonstracoes.find(d => d.empresaId === selectedEmpresa.id && d.ano === ano && d.periodo === periodo);
      if (duplicate) {
        toast({
          title: 'Exercício já cadastrado',
          description: `Já existe uma demonstração para ${ano} (${periodo}). Edite a existente.`,
          type: 'warning'
        });
        return;
      }

      addDemonstracao(payload);
      toast({
        title: 'Demonstração cadastrada!',
        description: `Exercício contábil de ${ano} criado para ${selectedEmpresa.nome}.`,
        type: 'success'
      });
    }

    navigate('/demonstracoes');
  };

  // File processing and upload helper functions
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const processFile = (file: File) => {
    // Validate file size (e.g. max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      toast({
        title: 'Arquivo muito grande',
        description: 'O arquivo não deve exceder 10MB.',
        type: 'error'
      });
      return;
    }

    const reader = new FileReader();

    // If text or csv, read as text and put in pastedText
    if (file.type === 'text/plain' || file.name.endsWith('.csv') || file.name.endsWith('.txt')) {
      reader.onload = (event) => {
        const text = event.target?.result as string;
        setPastedText(text);
        toast({
          title: 'Texto importado',
          description: `Conteúdo de "${file.name}" copiado para a caixa de texto.`,
          type: 'success'
        });
      };
      reader.readAsText(file);
    } else if (
      file.type.startsWith('image/') || 
      file.type === 'application/pdf'
    ) {
      // Read as Base64 for PDF or Image
      reader.onload = (event) => {
        const result = event.target?.result as string;
        // Extract raw base64 after the comma
        const base64Data = result.split(',')[1];
        setAttachedFile({
          data: base64Data,
          mimeType: file.type,
          name: file.name,
          size: file.size
        });
        toast({
          title: 'Arquivo anexado',
          description: `"${file.name}" foi carregado e está pronto para análise.`,
          type: 'success'
        });
      };
      reader.readAsDataURL(file);
    } else {
      toast({
        title: 'Formato não suportado',
        description: 'Formatos suportados: .txt, .csv, imagens (PNG, JPG, WEBP) e PDFs.',
        type: 'error'
      });
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  // Connects with server-side AI API proxy for parsing raw statements
  const handleAiParse = async () => {
    if (!pastedText.trim() && !attachedFile) {
      toast({
        title: 'Entrada vazia',
        description: 'Por favor, cole um balanço ou anexe um arquivo (PDF, imagem, TXT/CSV).',
        type: 'warning'
      });
      return;
    }

    setAiParsing(true);
    try {
      const response = await fetch('/api/parse-statement', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          text: pastedText,
          file: attachedFile ? {
            data: attachedFile.data,
            mimeType: attachedFile.mimeType
          } : undefined
        })
      });

      if (!response.ok) {
        throw new Error("Erro na requisição para a Inteligência Artificial.");
      }

      const data = await response.json();
      const parsed = data.result;

      if (parsed) {
        // Set values
        if (parsed.ano) setAno(parsed.ano);
        
        // BP assets
        if (parsed.ativoCirculante !== undefined) setAtivoCirculante(parsed.ativoCirculante);
        if (parsed.caixaEquivalentes !== undefined) setCaixaEquivalentes(parsed.caixaEquivalentes);
        if (parsed.contasAReceber !== undefined) setContasAReceber(parsed.contasAReceber);
        if (parsed.estoques !== undefined) setEstoques(parsed.estoques);
        if (parsed.ativoNaoCirculante !== undefined) setAtivoNaoCirculante(parsed.ativoNaoCirculante);
        if (parsed.imobilizado !== undefined) setImobilizado(parsed.imobilizado);

        // BP liabilities
        if (parsed.passivoCirculante !== undefined) setPassivoCirculante(parsed.passivoCirculante);
        if (parsed.fornecedores !== undefined) setFornecedores(parsed.fornecedores);
        if (parsed.emprestimosCurtoPrazo !== undefined) setEmprestimosCurtoPrazo(parsed.emprestimosCurtoPrazo);
        if (parsed.passivoNaoCirculante !== undefined) setPassivoNaoCirculante(parsed.passivoNaoCirculante);
        if (parsed.emprestimosLongoPrazo !== undefined) setEmprestimosLongoPrazo(parsed.emprestimosLongoPrazo);
        if (parsed.patrimonioLiquido !== undefined) setPatrimonioLiquido(parsed.patrimonioLiquido);
        if (parsed.lucrosAcumulados !== undefined) setLucrosAcumulados(parsed.lucrosAcumulados);

        // DRE
        if (parsed.receitaBruta !== undefined) setReceitaBruta(parsed.receitaBruta);
        if (parsed.deducoes !== undefined) setDeducoes(parsed.deducoes);
        if (parsed.custosProdutosVendidos !== undefined) setCustosProdutosVendidos(parsed.custosProdutosVendidos);
        if (parsed.despesasOperacionais !== undefined) setDespesasOperacionais(parsed.despesasOperacionais);
        if (parsed.depreciacaoAmortizacao !== undefined) setDepreciacaoAmortizacao(parsed.depreciacaoAmortizacao);
        if (parsed.resultadoFinanceiro !== undefined) setResultadoFinanceiro(parsed.resultadoFinanceiro);
        if (parsed.impostos !== undefined) setImpostos(parsed.impostos);

        toast({
          title: 'Dados importados com sucesso!',
          description: 'A IA identificou as rubricas financeiras e preencheu o formulário de forma estruturada.',
          type: 'success'
        });
        setAiPasteOpen(false);
        setPastedText('');
        setAttachedFile(null);
      } else {
        throw new Error("Formato inválido retornado pela IA.");
      }
    } catch (err) {
      toast({
        title: 'Falha na importação por IA',
        description: 'Não conseguimos ler a estrutura do texto ou do arquivo. Tente outra abordagem.',
        type: 'error'
      });
    } finally {
      setAiParsing(false);
    }
  };

  if (!selectedEmpresa) {
    return (
      <div className="flex flex-col items-center justify-center py-20 px-4 text-center">
        <AlertCircle className="w-16 h-16 text-rose-500 mb-4 animate-pulse" />
        <h3 className="text-xl font-bold text-slate-800">Selecione uma Empresa Primeiro</h3>
        <p className="text-slate-500 max-w-sm mt-1 text-sm">Selecione ou cadastre uma empresa no painel de controle antes de inserir dados contábeis.</p>
        <Link to="/empresas" className="mt-6 px-4 py-2 bg-slate-800 text-white rounded-lg text-xs font-bold">Gerenciar Empresas</Link>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Page header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex items-center space-x-3">
          <Link
            to="/demonstracoes"
            className="p-2 border border-slate-200 hover:bg-slate-100 rounded-xl transition text-slate-500 hover:text-slate-850"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight leading-none">
              {isEditMode ? 'Editar Demonstração' : 'Inserir Nova Demonstração'}
            </h1>
            <p className="text-slate-500 text-xs mt-1.5">Lançamento de balanços patrimoniais e DRE estruturados.</p>
          </div>
        </div>

        {/* AI Assist button */}
        {!isEditMode && (
          <button
            onClick={() => setAiPasteOpen(true)}
            className="flex items-center space-x-2 px-5 py-3 bg-slate-900 text-white border border-slate-800 hover:bg-slate-800 font-bold rounded-xl transition text-xs shadow-md"
          >
            <Sparkles className="w-4.5 h-4.5 text-emerald-400" />
            <span>Preenchimento por IA (Colar Texto)</span>
          </button>
        )}
      </div>

      {/* Balance Indicator Status */}
      <div className={`p-4 rounded-2xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border ${
        isBalanced 
          ? 'bg-emerald-50/35 border-emerald-100 text-emerald-800' 
          : 'bg-rose-50/30 border-rose-100 text-rose-800'
      }`}>
        <div className="flex items-start gap-3">
          <Calculator className={`w-5 h-5 flex-shrink-0 mt-0.5 ${isBalanced ? 'text-emerald-600' : 'text-rose-500'}`} />
          <div>
            <p className="font-bold text-sm leading-snug">Equilíbrio Ativo vs. Passivo + PL</p>
            <p className="text-xs text-slate-500 mt-0.5">O Ativo Total deve ser rigorosamente idêntico à soma do Passivo com o Patrimônio Líquido.</p>
          </div>
        </div>
        <div className="flex flex-col sm:items-end font-mono text-xs">
          <div>Ativo Total: <span className="font-bold">{new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(calculatedAtivoTotal)}</span></div>
          <div className="mt-0.5">Passivo + PL: <span className="font-bold">{new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(calculatedPassivoTotalEPL)}</span></div>
          <div className={`mt-1 font-bold ${isBalanced ? 'text-emerald-700' : 'text-rose-600'}`}>
            Diferença: {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(calculatedAtivoTotal - calculatedPassivoTotalEPL)}
          </div>
        </div>
      </div>

      {/* Form Content */}
      <form onSubmit={handleSave} className="space-y-8">
        
        {/* Step 1: Metadata context */}
        <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm">
          <h3 className="font-bold text-slate-900 text-sm uppercase tracking-wider mb-4 border-b border-slate-50 pb-2">1. Identificação do Exercício</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Ano de Referência</label>
              <input
                type="number"
                value={ano}
                onChange={e => setAno(Number(e.target.value))}
                className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 focus:border-emerald-500 focus:bg-white focus:ring-1 focus:ring-emerald-500 rounded-xl text-xs font-semibold outline-none"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Período Contábil</label>
              <select
                value={periodo}
                onChange={e => setPeriodo(e.target.value as any)}
                className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 focus:border-emerald-500 focus:bg-white focus:ring-1 focus:ring-emerald-500 rounded-xl text-xs font-semibold outline-none"
              >
                <option value="Anual">Demonstração Anual</option>
                <option value="1º Trimestre">1º Trimestre (3M)</option>
                <option value="2º Trimestre">2º Trimestre (6M)</option>
                <option value="3º Trimestre">3º Trimestre (9M)</option>
                <option value="4º Trimestre">4º Trimestre (12M)</option>
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Status da Demonstração</label>
              <select
                value={status}
                onChange={e => setStatus(e.target.value as any)}
                className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 focus:border-emerald-500 focus:bg-white focus:ring-1 focus:ring-emerald-500 rounded-xl text-xs font-semibold outline-none"
              >
                <option value="Publicado">Publicado (Disponível p/ Dupont)</option>
                <option value="Rascunho">Rascunho</option>
              </select>
            </div>
          </div>
        </div>

        {/* Step 2: BP details */}
        <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm">
          <h3 className="font-bold text-slate-900 text-sm uppercase tracking-wider mb-4 border-b border-slate-50 pb-2">2. Balanço Patrimonial (Ativo e Passivo)</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* BP - Ativo Section */}
            <div className="space-y-4">
              <h4 className="font-bold text-emerald-800 text-xs bg-emerald-50 px-2.5 py-1.5 rounded-lg border border-emerald-100 flex justify-between items-center">
                <span>ATIVOS (Bens e Direitos)</span>
                <span className="font-mono font-black">{new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 }).format(calculatedAtivoTotal)}</span>
              </h4>
              
              <div className="space-y-3">
                <div>
                  <label className="block text-[10px] text-slate-500 uppercase tracking-wider font-semibold mb-1">Ativo Circulante (AC)</label>
                  <input
                    type="number"
                    value={ativoCirculante || ''}
                    onChange={e => setAtivoCirculante(Number(e.target.value))}
                    placeholder="R$ 0"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 focus:border-emerald-500 focus:bg-white focus:ring-1 focus:ring-emerald-500 rounded-xl text-xs outline-none font-mono"
                  />
                  <span className="text-[9px] text-slate-400 mt-0.5 block">Disponibilidades + Créditos + Estoques de curto prazo</span>
                </div>

                <div className="grid grid-cols-2 gap-4 pl-4 border-l-2 border-slate-100">
                  <div>
                    <label className="block text-[9px] text-slate-500 uppercase font-semibold mb-1">Caixa e Equivalentes</label>
                    <input
                      type="number"
                      value={caixaEquivalentes || ''}
                      onChange={e => setCaixaEquivalentes(Number(e.target.value))}
                      placeholder="R$ 0"
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 focus:border-emerald-500 focus:bg-white focus:ring-1 focus:ring-emerald-500 rounded-xl text-xs outline-none font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] text-slate-500 uppercase font-semibold mb-1">Estoques</label>
                    <input
                      type="number"
                      value={estoques || ''}
                      onChange={e => setEstoques(Number(e.target.value))}
                      placeholder="R$ 0"
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 focus:border-emerald-500 focus:bg-white focus:ring-1 focus:ring-emerald-500 rounded-xl text-xs outline-none font-mono"
                    />
                  </div>
                </div>

                <div className="pl-4 border-l-2 border-slate-100">
                  <label className="block text-[9px] text-slate-500 uppercase font-semibold mb-1">Contas a Receber (Clientes)</label>
                  <input
                    type="number"
                    value={contasAReceber || ''}
                    onChange={e => setContasAReceber(Number(e.target.value))}
                    placeholder="R$ 0"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 focus:border-emerald-500 focus:bg-white focus:ring-1 focus:ring-emerald-500 rounded-xl text-xs outline-none font-mono"
                  />
                </div>

                <div>
                  <label className="block text-[10px] text-slate-500 uppercase tracking-wider font-semibold mb-1">Ativo Não Circulante (ANC)</label>
                  <input
                    type="number"
                    value={ativoNaoCirculante || ''}
                    onChange={e => setAtivoNaoCirculante(Number(e.target.value))}
                    placeholder="R$ 0"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 focus:border-emerald-500 focus:bg-white focus:ring-1 focus:ring-emerald-500 rounded-xl text-xs outline-none font-mono"
                  />
                </div>

                <div className="pl-4 border-l-2 border-slate-100">
                  <label className="block text-[9px] text-slate-500 uppercase font-semibold mb-1">Ativo Imobilizado</label>
                  <input
                    type="number"
                    value={imobilizado || ''}
                    onChange={e => setImobilizado(Number(e.target.value))}
                    placeholder="R$ 0"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 focus:border-emerald-500 focus:bg-white focus:ring-1 focus:ring-emerald-500 rounded-xl text-xs outline-none font-mono"
                  />
                </div>
              </div>
            </div>

            {/* BP - Passivo e PL Section */}
            <div className="space-y-4">
              <h4 className="font-bold text-blue-800 text-xs bg-blue-50 px-2.5 py-1.5 rounded-lg border border-blue-100 flex justify-between items-center">
                <span>PASSIVOS E PL (Obrigações e Capital)</span>
                <span className="font-mono font-black">{new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 }).format(calculatedPassivoTotalEPL)}</span>
              </h4>

              <div className="space-y-3">
                <div>
                  <label className="block text-[10px] text-slate-500 uppercase tracking-wider font-semibold mb-1">Passivo Circulante (PC)</label>
                  <input
                    type="number"
                    value={passivoCirculante || ''}
                    onChange={e => setPassivoCirculante(Number(e.target.value))}
                    placeholder="R$ 0"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 focus:border-emerald-500 focus:bg-white focus:ring-1 focus:ring-emerald-500 rounded-xl text-xs outline-none font-mono"
                  />
                  <span className="text-[9px] text-slate-400 mt-0.5 block">Obrigações e dívidas com vencimento em até 12 meses</span>
                </div>

                <div className="grid grid-cols-2 gap-4 pl-4 border-l-2 border-slate-100">
                  <div>
                    <label className="block text-[9px] text-slate-500 uppercase font-semibold mb-1">Fornecedores</label>
                    <input
                      type="number"
                      value={fornecedores || ''}
                      onChange={e => setFornecedores(Number(e.target.value))}
                      placeholder="R$ 0"
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 focus:border-emerald-500 focus:bg-white focus:ring-1 focus:ring-emerald-500 rounded-xl text-xs outline-none font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] text-slate-500 uppercase font-semibold mb-1">Empréstimos CP</label>
                    <input
                      type="number"
                      value={emprestimosCurtoPrazo || ''}
                      onChange={e => setEmprestimosCurtoPrazo(Number(e.target.value))}
                      placeholder="R$ 0"
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 focus:border-emerald-500 focus:bg-white focus:ring-1 focus:ring-emerald-500 rounded-xl text-xs outline-none font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] text-slate-500 uppercase tracking-wider font-semibold mb-1">Passivo Não Circulante (PNC)</label>
                  <input
                    type="number"
                    value={passivoNaoCirculante || ''}
                    onChange={e => setPassivoNaoCirculante(Number(e.target.value))}
                    placeholder="R$ 0"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 focus:border-emerald-500 focus:bg-white focus:ring-1 focus:ring-emerald-500 rounded-xl text-xs outline-none font-mono"
                  />
                </div>

                <div className="pl-4 border-l-2 border-slate-100">
                  <label className="block text-[9px] text-slate-500 uppercase font-semibold mb-1">Financiamentos LP</label>
                  <input
                    type="number"
                    value={emprestimosLongoPrazo || ''}
                    onChange={e => setEmprestimosLongoPrazo(Number(e.target.value))}
                    placeholder="R$ 0"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 focus:border-emerald-500 focus:bg-white focus:ring-1 focus:ring-emerald-500 rounded-xl text-xs outline-none font-mono"
                  />
                </div>

                <div>
                  <label className="block text-[10px] text-slate-500 uppercase tracking-wider font-semibold mb-1">Patrimônio Líquido (PL)</label>
                  <input
                    type="number"
                    value={patrimonioLiquido || ''}
                    onChange={e => setPatrimonioLiquido(Number(e.target.value))}
                    placeholder="R$ 0"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 focus:border-emerald-500 focus:bg-white focus:ring-1 focus:ring-emerald-500 rounded-xl text-xs outline-none font-mono font-bold"
                  />
                </div>

                <div className="pl-4 border-l-2 border-slate-100">
                  <label className="block text-[9px] text-slate-500 uppercase font-semibold mb-1">Lucros ou Prejuízos Acumulados</label>
                  <input
                    type="number"
                    value={lucrosAcumulados || ''}
                    onChange={e => setLucrosAcumulados(Number(e.target.value))}
                    placeholder="R$ 0"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 focus:border-emerald-500 focus:bg-white focus:ring-1 focus:ring-emerald-500 rounded-xl text-xs outline-none font-mono"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Step 3: DRE details */}
        <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm">
          <h3 className="font-bold text-slate-900 text-sm uppercase tracking-wider mb-4 border-b border-slate-50 pb-2">3. Demonstração do Resultado do Exercício (DRE)</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div>
              <label className="block text-[10px] text-slate-500 uppercase tracking-wider font-semibold mb-1">Receita Bruta</label>
              <input
                type="number"
                value={receitaBruta || ''}
                onChange={e => setReceitaBruta(Number(e.target.value))}
                placeholder="R$ 0"
                className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 focus:border-emerald-500 focus:bg-white focus:ring-1 focus:ring-emerald-500 rounded-xl text-xs outline-none font-mono"
              />
            </div>

            <div>
              <label className="block text-[10px] text-slate-500 uppercase tracking-wider font-semibold mb-1">Deduções e Impostos s/ Vendas</label>
              <input
                type="number"
                value={deducoes || ''}
                onChange={e => setDeducoes(Number(e.target.value))}
                placeholder="R$ 0"
                className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 focus:border-emerald-500 focus:bg-white focus:ring-1 focus:ring-emerald-500 rounded-xl text-xs outline-none font-mono"
              />
            </div>

            <div className="bg-emerald-50/20 border border-emerald-100/50 p-2 rounded-xl flex flex-col justify-center">
              <span className="text-[10px] text-emerald-800 uppercase font-bold px-2">Receita Líquida (Calculado)</span>
              <span className="text-sm font-black text-emerald-600 font-mono mt-1 px-2">{new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(calculatedReceitaLiquida)}</span>
            </div>

            <div>
              <label className="block text-[10px] text-slate-500 uppercase tracking-wider font-semibold mb-1">Custos (CPV / COGS)</label>
              <input
                type="number"
                value={custosProdutosVendidos || ''}
                onChange={e => setCustosProdutosVendidos(Number(e.target.value))}
                placeholder="R$ 0"
                className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 focus:border-emerald-500 focus:bg-white focus:ring-1 focus:ring-emerald-500 rounded-xl text-xs outline-none font-mono"
              />
              <span className="text-[9px] text-slate-400 mt-1 block">Custo dos Produtos Vendidos ou Serviços Prestados</span>
            </div>

            <div className="bg-slate-50 border border-slate-100 p-2 rounded-xl flex flex-col justify-center">
              <span className="text-[10px] text-slate-500 uppercase font-bold px-2">Lucro Bruto (Calculado)</span>
              <span className="text-sm font-bold text-slate-800 font-mono mt-1 px-2">{new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(calculatedLucroBruto)}</span>
            </div>

            <div>
              <label className="block text-[10px] text-slate-500 uppercase tracking-wider font-semibold mb-1">Despesas Operacionais (Vendas, G&A)</label>
              <input
                type="number"
                value={despesasOperacionais || ''}
                onChange={e => setDespesasOperacionais(Number(e.target.value))}
                placeholder="R$ 0"
                className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 focus:border-emerald-500 focus:bg-white focus:ring-1 focus:ring-emerald-500 rounded-xl text-xs outline-none font-mono"
              />
            </div>

            <div className="bg-slate-50 border border-slate-100 p-2 rounded-xl flex flex-col justify-center">
              <span className="text-[10px] text-slate-500 uppercase font-bold px-2">EBITDA Gerado (Calculado)</span>
              <span className="text-sm font-bold text-slate-800 font-mono mt-1 px-2">{new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(calculatedEbitda)}</span>
            </div>

            <div>
              <label className="block text-[10px] text-slate-500 uppercase tracking-wider font-semibold mb-1">Depreciação & Amortização</label>
              <input
                type="number"
                value={depreciacaoAmortizacao || ''}
                onChange={e => setDepreciacaoAmortizacao(Number(e.target.value))}
                placeholder="R$ 0"
                className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 focus:border-emerald-500 focus:bg-white focus:ring-1 focus:ring-emerald-500 rounded-xl text-xs outline-none font-mono"
              />
            </div>

            <div className="bg-slate-50 border border-slate-100 p-2 rounded-xl flex flex-col justify-center">
              <span className="text-[10px] text-slate-500 uppercase font-bold px-2">EBIT (Lucro Operacional)</span>
              <span className="text-sm font-bold text-slate-800 font-mono mt-1 px-2">{new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(calculatedEbit)}</span>
            </div>

            <div>
              <label className="block text-[10px] text-slate-500 uppercase tracking-wider font-semibold mb-1">Resultado Financeiro</label>
              <input
                type="number"
                value={resultadoFinanceiro || ''}
                onChange={e => setResultadoFinanceiro(Number(e.target.value))}
                placeholder="R$ 0"
                className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 focus:border-emerald-500 focus:bg-white focus:ring-1 focus:ring-emerald-500 rounded-xl text-xs outline-none font-mono"
              />
              <span className="text-[9px] text-slate-400 mt-1 block">Receitas Financeiras menos Despesas Financeiras</span>
            </div>

            <div>
              <label className="block text-[10px] text-slate-500 uppercase tracking-wider font-semibold mb-1">Impostos s/ Lucro (IRPJ/CSLL)</label>
              <input
                type="number"
                value={impostos || ''}
                onChange={e => setImpostos(Number(e.target.value))}
                placeholder="R$ 0"
                className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 focus:border-emerald-500 focus:bg-white focus:ring-1 focus:ring-emerald-500 rounded-xl text-xs outline-none font-mono"
              />
            </div>

            <div className="bg-blue-50 border border-blue-100 p-2 rounded-xl flex flex-col justify-center">
              <span className="text-[10px] text-blue-800 uppercase font-bold px-2">LUCRO LÍQUIDO FINAL</span>
              <span className="text-sm font-black text-blue-600 font-mono mt-1 px-2">{new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(calculatedLucroLiquido)}</span>
            </div>
          </div>
        </div>

        {/* Action Button Strip */}
        <div className="flex items-center space-x-3 pt-2">
          <button
            type="submit"
            className="flex items-center space-x-2 px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl transition text-sm shadow-lg shadow-emerald-600/10 cursor-pointer"
          >
            <Save className="w-4.5 h-4.5" />
            <span>Salvar Demonstração</span>
          </button>
          
          <Link
            to="/demonstracoes"
            className="px-5 py-3 border border-slate-200 hover:bg-slate-100 text-slate-600 rounded-xl font-bold transition text-sm"
          >
            Cancelar
          </Link>
        </div>

      </form>

      {/* AI Paste Text Modal */}
      {aiPasteOpen && (
        <div className="fixed inset-0 bg-slate-900/60 z-50 flex items-center justify-center p-4">
          <div className="max-w-xl w-full bg-white rounded-2xl shadow-2xl overflow-hidden border border-slate-150 flex flex-col">
            <div className="bg-slate-900 text-white p-6 flex justify-between items-center">
              <div className="flex items-center space-x-2.5">
                <Cpu className="w-5 h-5 text-emerald-400" />
                <h3 className="font-bold text-sm tracking-tight uppercase">Importação por IA Gemini</h3>
              </div>
              <button 
                onClick={() => { setAiPasteOpen(false); setPastedText(''); setAttachedFile(null); }}
                className="text-slate-400 hover:text-white transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
              <p className="text-xs text-slate-500 leading-relaxed">
                Anexe um arquivo ou cole o texto bruto de uma Demonstração de Resultado (DRE) ou Balanço Patrimonial. O modelo <strong>Gemini 3.5 Flash</strong> analisará o conteúdo e preencherá as rubricas de forma automatizada.
              </p>

              {/* Drag and Drop Zone */}
              <div 
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                className={`border-2 border-dashed rounded-xl p-6 text-center transition ${
                  isDragging 
                    ? 'border-emerald-500 bg-emerald-50/25' 
                    : 'border-slate-200 hover:border-slate-300 bg-slate-50/50'
                }`}
              >
                <input 
                  type="file" 
                  id="file-upload" 
                  className="hidden" 
                  accept=".txt,.csv,image/*,application/pdf"
                  onChange={handleFileChange}
                />
                <label htmlFor="file-upload" className="cursor-pointer block space-y-2">
                  <div className="flex justify-center">
                    <Upload className="w-8 h-8 text-slate-400" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-700">Selecione ou Arraste um Arquivo</p>
                    <p className="text-[10px] text-slate-400 mt-1">Formatos suportados: PDF, Imagens (PNG/JPG/WEBP), TXT e CSV (Max 10MB)</p>
                  </div>
                </label>
              </div>

              {/* Show attached file card */}
              {attachedFile && (
                <div className="flex items-center justify-between p-3 bg-emerald-50/30 border border-emerald-100 rounded-xl">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-emerald-100/50 rounded-lg text-emerald-700">
                      <Paperclip className="w-4 h-4" />
                    </div>
                    <div className="text-left">
                      <p className="text-xs font-bold text-slate-800 truncate max-w-[220px]">{attachedFile.name}</p>
                      <p className="text-[10px] text-slate-500 font-mono">{(attachedFile.size / 1024 / 1024).toFixed(2)} MB</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => setAttachedFile(null)}
                    className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg transition"
                    title="Remover arquivo"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              )}

              {/* Divider */}
              <div className="relative flex py-2 items-center">
                <div className="flex-grow border-t border-slate-100"></div>
                <span className="flex-shrink mx-3 text-[10px] text-slate-400 uppercase font-semibold">Ou cole o texto bruto abaixo</span>
                <div className="flex-grow border-t border-slate-100"></div>
              </div>

              <div>
                <textarea
                  value={pastedText}
                  onChange={e => setPastedText(e.target.value)}
                  rows={6}
                  placeholder={`Cole aqui o conteúdo textual. Exemplo:\nBalanço Patrimonial 2025\nAtivo Circulante: 50.000\nCaixa e Equivalentes: 12.000\nImobilizado: 180.000\nPassivo Circulante: 40.000\nPatrimônio Líquido: 190.000`}
                  className="w-full px-3.5 py-3 bg-slate-50 border border-slate-250 focus:border-emerald-500 focus:bg-white focus:ring-1 focus:ring-emerald-500 rounded-xl text-xs outline-none font-mono resize-none leading-normal"
                />
              </div>
            </div>

            <div className="bg-slate-50 px-6 py-4 flex justify-end space-x-3 border-t border-slate-100">
              <button
                onClick={() => { setAiPasteOpen(false); setPastedText(''); setAttachedFile(null); }}
                className="px-4 py-2 border border-slate-200 hover:bg-slate-100 text-slate-600 rounded-xl text-xs font-bold transition"
              >
                Cancelar
              </button>
              <button
                onClick={handleAiParse}
                disabled={aiParsing}
                className="flex items-center space-x-1.5 px-5 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-400 text-white rounded-xl text-xs font-bold transition shadow-md cursor-pointer"
              >
                {aiParsing ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Lendo dados...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-emerald-300" />
                    <span>Analisar com IA</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

// Simple custom Cross component
const X: React.FC<{ className?: string }> = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
  </svg>
);

export default DemonstracaoForm;

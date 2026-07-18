/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface User {
  id: string;
  email: string;
  name: string;
  registeredAt: string;
}

export interface Empresa {
  id: string;
  nome: string;
  cnpj: string;
  setor: string;
  descricao?: string;
  createdAt: string;
}

export interface BalanceSheetData {
  ativoCirculante: number; // AC
  caixaEquivalentes: number;
  contasAReceber: number;
  estoques: number;
  ativoNaoCirculante: number; // ANC
  imobilizado: number;
  ativoTotal: number; // AT = AC + ANC
  passivoCirculante: number; // PC
  fornecedores: number;
  emprestimosCurtoPrazo: number;
  passivoNaoCirculante: number; // PNC
  emprestimosLongoPrazo: number;
  patrimonioLiquido: number; // PL
  lucrosAcumulados: number;
  passivoTotalEPL: number; // PT_PL = PC + PNC + PL
}

export interface IncomeStatementData {
  receitaBruta: number;
  deducoes: number;
  receitaLiquida: number; // RL = Receita Bruta - Deduções
  custosProdutosVendidos: number; // COGS
  lucroBruto: number; // LB = RL - Custos
  despesasOperacionais: number; // Despesas de Vendas, Gerais e Adm
  ebitda: number; // EBITDA = LB - Despesas Operacionais (sem depreciação se especificado, mas simplificado)
  depreciacaoAmortizacao: number;
  ebit: number; // EBIT = EBITDA - Depreciação
  resultadoFinanceiro: number; // Receitas - Despesas Financeiras
  lucroAntesImpostos: number; // LAIR = EBIT + Resultado Financeiro
  impostos: number; // IRPJ + CSLL
  lucroLiquido: number; // LL = LAIR - Impostos
}

export interface Demonstracao {
  id: string;
  empresaId: string;
  ano: number;
  periodo: 'Anual' | '1º Trimestre' | '2º Trimestre' | '3º Trimestre' | '4º Trimestre';
  status: 'Rascunho' | 'Publicado';
  balanco: BalanceSheetData;
  dre: IncomeStatementData;
  createdAt: string;
}

export interface AnaliseFinanceira {
  id: string;
  empresaId: string;
  demonstracaoId: string;
  ano: number;
  liquidezCorrente: number;
  liquidezGeral: number;
  liquidezSeca: number;
  grauEndividamento: number;
  margemBruta: number;
  margemOperacional: number;
  margemLiquida: number;
  roe: number;
  roa: number;
  dupont: {
    margemLiquida: number;
    giroAtivo: number;
    alavancagemFinanceira: number;
    roeCalculado: number;
  };
  diagnosticoIa?: string;
  createdAt: string;
}

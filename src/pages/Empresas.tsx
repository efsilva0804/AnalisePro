import React, { useState } from 'react';
import { useAuth } from '../lib/AuthContext';
import { Empresa } from '../types';
import { Building2, Plus, Edit, Trash2, Calendar, FileText, Check, X } from 'lucide-react';
import { toast } from '../components/ui/toaster';

const Empresas: React.FC = () => {
  const { empresas, addEmpresa, updateEmpresa, deleteEmpresa, selectedEmpresa, setSelectedEmpresa } = useAuth();
  
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form Fields
  const [nome, setNome] = useState('');
  const [cnpj, setCnpj] = useState('');
  const [setor, setSetor] = useState('');
  const [descricao, setDescricao] = useState('');

  const resetForm = () => {
    setNome('');
    setCnpj('');
    setSetor('');
    setDescricao('');
    setEditingId(null);
    setIsEditing(false);
  };

  const handleEditClick = (emp: Empresa) => {
    setEditingId(emp.id);
    setNome(emp.nome);
    setCnpj(emp.cnpj);
    setSetor(emp.setor);
    setDescricao(emp.descricao || '');
    setIsEditing(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nome || !cnpj || !setor) {
      toast({
        title: 'Campos obrigatórios',
        description: 'Por favor, informe o Nome, CNPJ e Setor de atividade.',
        type: 'warning'
      });
      return;
    }

    if (editingId) {
      updateEmpresa(editingId, nome, cnpj, setor, descricao);
      toast({
        title: 'Empresa atualizada',
        description: `Dados de "${nome}" atualizados com sucesso.`,
        type: 'success'
      });
    } else {
      const added = addEmpresa(nome, cnpj, setor, descricao);
      toast({
        title: 'Empresa criada!',
        description: `"${nome}" cadastrada. Ela foi ativada automaticamente no menu lateral.`,
        type: 'success'
      });
    }
    resetForm();
  };

  const handleDelete = (id: string, name: string) => {
    const confirm = window.confirm(`Deseja realmente remover a empresa "${name}"? Todos os balanços e demonstrações associados a ela serão apagados.`);
    if (confirm) {
      deleteEmpresa(id);
      toast({
        title: 'Empresa excluída',
        description: `"${name}" removida com sucesso.`,
        type: 'error'
      });
    }
  };

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight leading-none">Minhas Empresas</h1>
          <p className="text-slate-500 text-sm mt-2">Gerencie as entidades jurídicas e configure o cadastro corporativo.</p>
        </div>
        {!isEditing && (
          <button
            onClick={() => {
              resetForm();
              setIsEditing(true);
            }}
            className="flex items-center space-x-2 px-5 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl transition text-sm shadow-lg shadow-emerald-600/10 cursor-pointer"
          >
            <Plus className="w-4.5 h-4.5" />
            <span>Adicionar Empresa</span>
          </button>
        )}
      </div>

      {/* Grid Layout containing Form (if active) and List */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Form panel (shows on edit or create) */}
        {isEditing && (
          <div className="lg:col-span-1 bg-white border border-slate-100 rounded-2xl p-6 shadow-sm h-fit">
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-bold text-slate-900 text-base">
                {editingId ? 'Editar Empresa' : 'Adicionar Nova Empresa'}
              </h3>
              <button 
                onClick={resetForm}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                  Razão Social / Nome Fantasia
                </label>
                <input
                  type="text"
                  value={nome}
                  onChange={e => setNome(e.target.value)}
                  placeholder="Ex: Alimentos Sul S.A."
                  className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 focus:border-emerald-500 focus:bg-white focus:ring-1 focus:ring-emerald-500 rounded-xl text-xs transition outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                  CNPJ da Entidade
                </label>
                <input
                  type="text"
                  value={cnpj}
                  onChange={e => setCnpj(e.target.value)}
                  placeholder="Ex: 00.000.000/0001-00"
                  className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 focus:border-emerald-500 focus:bg-white focus:ring-1 focus:ring-emerald-500 rounded-xl text-xs transition outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                  Setor Econômico
                </label>
                <input
                  type="text"
                  value={setor}
                  onChange={e => setSetor(e.target.value)}
                  placeholder="Ex: Tecnologia, Indústria, Alimentos"
                  className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 focus:border-emerald-500 focus:bg-white focus:ring-1 focus:ring-emerald-500 rounded-xl text-xs transition outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                  Descrição (Opcional)
                </label>
                <textarea
                  value={descricao}
                  onChange={e => setDescricao(e.target.value)}
                  rows={3}
                  placeholder="Breve descrição sobre as atividades principais da empresa..."
                  className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 focus:border-emerald-500 focus:bg-white focus:ring-1 focus:ring-emerald-500 rounded-xl text-xs transition outline-none resize-none"
                />
              </div>

              <div className="flex space-x-3 pt-2">
                <button
                  type="submit"
                  className="flex-grow py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl transition text-xs shadow-md shadow-emerald-600/10 cursor-pointer"
                >
                  {editingId ? 'Salvar Alterações' : 'Criar Empresa'}
                </button>
                <button
                  type="button"
                  onClick={resetForm}
                  className="px-4 py-2.5 border border-slate-200 hover:bg-slate-50 text-slate-600 rounded-xl font-bold transition text-xs"
                >
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        )}

        {/* List of Companies */}
        <div className={`bg-white border border-slate-100 rounded-2xl p-6 shadow-sm ${
          isEditing ? 'lg:col-span-2' : 'lg:col-span-3'
        }`}>
          <h3 className="font-bold text-slate-900 text-base mb-6">Empresas Cadastradas</h3>
          
          {empresas.length === 0 ? (
            <div className="text-center py-12 text-slate-400">
              <Building2 className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p className="text-sm font-medium">Nenhuma empresa adicionada. Clique em Adicionar Empresa.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {empresas.map(emp => {
                const isActive = selectedEmpresa?.id === emp.id;
                return (
                  <div 
                    key={emp.id}
                    className={`flex flex-col sm:flex-row justify-between items-start sm:items-center p-5 rounded-2xl transition border ${
                      isActive 
                        ? 'bg-emerald-50/20 border-emerald-200 shadow-sm shadow-emerald-600/5' 
                        : 'bg-white border-slate-100 hover:border-slate-200'
                    }`}
                  >
                    <div className="flex items-start space-x-4 max-w-xl">
                      <div className={`p-3 rounded-xl border flex-shrink-0 ${
                        isActive ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-slate-50 text-slate-500 border-slate-100'
                      }`}>
                        <Building2 className="w-5 h-5" />
                      </div>
                      
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h4 className="font-bold text-slate-800 text-sm leading-snug">{emp.nome}</h4>
                          {isActive && (
                            <span className="bg-emerald-600 text-white text-[9px] font-extrabold uppercase px-2 py-0.5 rounded-full">
                              Ativa
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-400 font-mono mt-1">{emp.cnpj} • <span className="font-sans font-medium text-slate-500">{emp.setor}</span></p>
                        {emp.descricao && (
                          <p className="text-[11px] text-slate-500 mt-2 leading-relaxed italic line-clamp-2">
                            "{emp.descricao}"
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center space-x-2 mt-4 sm:mt-0 ml-auto sm:ml-0">
                      {!isActive && (
                        <button
                          onClick={() => setSelectedEmpresa(emp)}
                          className="px-3.5 py-2 bg-slate-50 hover:bg-slate-100 text-slate-700 font-bold rounded-xl transition text-[11px]"
                        >
                          Ativar
                        </button>
                      )}
                      <button
                        onClick={() => handleEditClick(emp)}
                        className="p-2 text-slate-400 hover:text-emerald-600 transition rounded-lg hover:bg-slate-50"
                        title="Editar cadastro"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(emp.id, emp.nome)}
                        className="p-2 text-slate-400 hover:text-rose-600 transition rounded-lg hover:bg-slate-50"
                        title="Remover empresa"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

      </div>
    </div>
  );
};

export default Empresas;

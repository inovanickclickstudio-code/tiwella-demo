import React, { useState } from 'react';
import { 
  Building2, 
  CheckCircle, 
  Clock, 
  DollarSign, 
  Plus, 
  Search, 
  Tag, 
  Trash2,
  X 
} from 'lucide-react';
import { useERP } from '../context/ERPContext';

export const EmpresasView: React.FC = () => {
  const { companies, addCompany, deleteCompany, showToast } = useERP();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form
  const [name, setName] = useState('');
  const [nif, setNif] = useState('');
  const [location, setLocation] = useState('Luanda');
  const [plan, setPlan] = useState<'BASIC' | 'PRO' | 'ENTERPRISE'>('PRO');
  const [expiresDays, setExpiresDays] = useState(365);

  const filteredCompanies = companies.filter(c => 
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.nif.includes(searchQuery) ||
    c.location.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleCreateCompany = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !nif) {
      showToast('Por favor preencha nome e NIF.', 'error');
      return;
    }

    addCompany({
      name,
      nif,
      location,
      plan,
      licenseStatus: 'ATIVA',
      expiresInDays: Number(expiresDays),
      status: 'ATIVA',
    });

    setIsModalOpen(false);
    setName('');
    setNif('');
  };

  return (
    <div className="p-6 lg:p-8 space-y-6 max-w-7xl mx-auto animate-in fade-in duration-200">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl lg:text-4xl font-black text-slate-900 dark:text-white tracking-tight uppercase">
            MULTIEMPRESA (SAAS)
          </h1>
          <p className="text-xs font-semibold text-slate-400 mt-1">
            Gestão centralizada de empresas e planos.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button 
            onClick={() => showToast('Módulo de gestão de planos SaaS ativo.')}
            className="px-5 py-3 rounded-2xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 font-extrabold text-xs flex items-center gap-2 transition-colors cursor-pointer"
          >
            <Tag className="w-4 h-4 text-slate-500" />
            <span>PLANOS</span>
          </button>

          <button 
            onClick={() => setIsModalOpen(true)}
            className="px-6 py-3 rounded-2xl bg-[#0f172a] hover:bg-slate-800 text-white font-extrabold text-xs flex items-center gap-2 shadow-md transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>NOVA EMPRESA</span>
          </button>
        </div>
      </div>

      {/* 4 Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Card 1 */}
        <div className="bg-blue-50/60 dark:bg-blue-950/20 p-6 rounded-3xl border border-blue-100 dark:border-blue-900/30 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] font-extrabold text-blue-500 uppercase tracking-widest block">
              TOTAL EMPRESAS
            </span>
            <p className="text-3xl font-black text-blue-900 dark:text-blue-300">
              {companies.length}
            </p>
          </div>
          <div className="w-10 h-10 rounded-2xl bg-blue-100 dark:bg-blue-900/50 text-blue-600 flex items-center justify-center font-bold">
            <Building2 className="w-5 h-5" />
          </div>
        </div>

        {/* Card 2 */}
        <div className="bg-emerald-50/60 dark:bg-emerald-950/20 p-6 rounded-3xl border border-emerald-100 dark:border-emerald-900/30 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] font-extrabold text-emerald-500 uppercase tracking-widest block">
              EMPRESAS ATIVAS
            </span>
            <p className="text-3xl font-black text-emerald-900 dark:text-emerald-300">
              {companies.filter(c => c.status === 'ATIVA').length}
            </p>
          </div>
          <div className="w-10 h-10 rounded-2xl bg-emerald-100 dark:bg-emerald-900/50 text-emerald-600 flex items-center justify-center font-bold">
            <CheckCircle className="w-5 h-5" />
          </div>
        </div>

        {/* Card 3 */}
        <div className="bg-amber-50/60 dark:bg-amber-950/20 p-6 rounded-3xl border border-amber-100 dark:border-amber-900/30 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] font-extrabold text-amber-500 uppercase tracking-widest block">
              LICENÇAS VENCENDO
            </span>
            <p className="text-3xl font-black text-amber-900 dark:text-amber-300">
              0
            </p>
          </div>
          <div className="w-10 h-10 rounded-2xl bg-amber-100 dark:bg-amber-900/50 text-amber-600 flex items-center justify-center font-bold">
            <Clock className="w-5 h-5" />
          </div>
        </div>

        {/* Card 4 (Dark Navy) */}
        <div className="bg-[#0f172a] text-white p-6 rounded-3xl shadow-xl flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block">
              RECEITA SAAS MENSAL
            </span>
            <p className="text-2xl font-black text-white">
              150.000,00 Kz
            </p>
          </div>
          <div className="w-10 h-10 rounded-2xl bg-slate-800 text-white flex items-center justify-center font-bold">
            <DollarSign className="w-5 h-5" />
          </div>
        </div>

      </div>

      {/* Main Container */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-6">
        
        {/* Search */}
        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Pesquisar por empresa, NIF ou responsável..."
            className="w-full pl-11 pr-4 py-3 bg-slate-50 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700 rounded-2xl text-xs font-medium text-slate-800 dark:text-white outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-800 text-[10px] font-extrabold text-slate-400 uppercase tracking-widest">
                <th className="py-4 px-4">EMPRESA</th>
                <th className="py-4 px-4">NIF / LOCALIZAÇÃO</th>
                <th className="py-4 px-4">PLANO</th>
                <th className="py-4 px-4">LICENÇA / EXPIRAÇÃO</th>
                <th className="py-4 px-4">STATUS</th>
                <th className="py-4 px-4 text-center">AÇÕES</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-xs">
              {filteredCompanies.map((comp) => (
                <tr key={comp.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition-colors">
                  <td className="py-4 px-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center font-black text-slate-700 dark:text-slate-300 text-sm shrink-0">
                        {comp.name.charAt(0)}
                      </div>
                      <div>
                        <p className="font-extrabold text-slate-900 dark:text-white text-sm">
                          {comp.name}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="py-4 px-4">
                    <p className="font-extrabold text-slate-800 dark:text-slate-200">
                      NIF: {comp.nif}
                    </p>
                    <span className="text-[11px] font-semibold text-slate-400">
                      {comp.location}
                    </span>
                  </td>

                  <td className="py-4 px-4">
                    <span className="px-3 py-1 rounded-full text-[10px] font-black bg-amber-500 text-white uppercase inline-block">
                      {comp.plan}
                    </span>
                  </td>

                  <td className="py-4 px-4">
                    <p className="font-extrabold text-slate-900 dark:text-white">
                      {comp.licenseStatus}
                    </p>
                    <span className="text-[10px] font-bold text-slate-400">
                      Expira em {comp.expiresInDays} dias
                    </span>
                  </td>

                  <td className="py-4 px-4">
                    <span className="px-3 py-1 rounded-full text-[10px] font-black bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400 uppercase">
                      {comp.status}
                    </span>
                  </td>

                  <td className="py-4 px-4 text-center">
                    <button
                      onClick={() => deleteCompany(comp.id)}
                      className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg transition-colors"
                      title="Eliminar empresa"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

      </div>

      {/* Modal New Company */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
            <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <h3 className="font-extrabold text-lg text-slate-900 dark:text-white">Cadastrar Nova Empresa Multi-Tenant</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateCompany} className="p-6 space-y-4 text-left">
              <div>
                <label className="text-[11px] font-bold text-slate-400 uppercase block mb-1">Nome da Empresa</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="ex: Clinica Sorriso, Farmacia X"
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border rounded-2xl text-xs font-bold outline-none"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-400 uppercase block mb-1">NIF</label>
                <input
                  type="text"
                  required
                  value={nif}
                  onChange={(e) => setNif(e.target.value)}
                  placeholder="541298711"
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border rounded-2xl text-xs font-bold outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[11px] font-bold text-slate-400 uppercase block mb-1">Província</label>
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border rounded-2xl text-xs font-bold outline-none"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-400 uppercase block mb-1">Plano SaaS</label>
                  <select
                    value={plan}
                    onChange={(e) => setPlan(e.target.value as any)}
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border rounded-2xl text-xs font-bold outline-none"
                  >
                    <option value="BASIC">BASIC</option>
                    <option value="PRO">PRO</option>
                    <option value="ENTERPRISE">ENTERPRISE</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-400 uppercase block mb-1">Validade Licença (Dias)</label>
                <input
                  type="number"
                  value={expiresDays}
                  onChange={(e) => setExpiresDays(Number(e.target.value))}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border rounded-2xl text-xs font-bold outline-none"
                />
              </div>

              <div className="pt-4 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-5 py-2.5 rounded-xl border text-xs font-bold text-slate-600"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-blue-500 text-white font-extrabold text-xs shadow-md"
                >
                  Criar Empresa
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

import React, { useState } from 'react';
import { 
  Users, 
  DollarSign, 
  History, 
  GraduationCap, 
  Download, 
  Plus, 
  Search, 
  Filter, 
  Calendar,
  X,
  Fingerprint
} from 'lucide-react';
import { useERP } from '../context/ERPContext';

export const RecursosHumanosView: React.FC = () => {
  const { employees, commissions, addEmployee, showToast, companyConfig, setActiveTab } = useERP();
  
  const [activeSubTab, setActiveSubTab] = useState<'funcionarios' | 'folha' | 'historico' | 'treinamentos'>('funcionarios');
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedProfileEmployee, setSelectedProfileEmployee] = useState<any | null>(null);

  // Form state
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [department, setDepartment] = useState('Vendas');
  const [role, setRole] = useState('Vendedor');
  const [salary, setSalary] = useState(150000);

  const filteredEmployees = employees.filter(e => {
    const q = searchQuery.toLowerCase();
    const empCode = (e.code || `EMP-${e.id}`).toLowerCase();
    return (
      e.name.toLowerCase().includes(q) ||
      e.email.toLowerCase().includes(q) ||
      e.department.toLowerCase().includes(q) ||
      e.role.toLowerCase().includes(q) ||
      empCode.includes(q)
    );
  });

  // Calculate commissions earned per employee
  const getEmployeeCommissions = (empName: string) => {
    return commissions
      .filter(c => c.sellerName.toLowerCase() === empName.toLowerCase() && c.status === 'AVAILABLE')
      .reduce((acc, c) => acc + c.commissionAmount, 0);
  };

  const handleCreateEmployee = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email) {
      showToast('Por favor preencha nome e email.', 'error');
      return;
    }

    const generatedCode = code.trim() || `EMP-${String(employees.length + 1).padStart(3, '0')}`;

    addEmployee({
      code: generatedCode,
      name,
      email,
      department,
      role,
      status: 'ATIVO',
      baseSalary: Number(salary),
      commissionRate: 5,
      hiredDate: new Date().toISOString().split('T')[0],
    });

    setIsModalOpen(false);
    setCode('');
    setName('');
    setEmail('');
  };


  return (
    <div className="p-6 lg:p-8 space-y-6 max-w-7xl mx-auto animate-in fade-in duration-200">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl lg:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
            Recursos Humanos
          </h1>
          <p className="text-xs font-semibold text-slate-400 mt-1">
            Gestão inteligente de capital humano e processamento salarial.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-800 px-4 py-3 rounded-2xl border border-slate-200/80 dark:border-slate-700 shadow-xs">
            <span>agosto de 2026</span>
            <Calendar className="w-4 h-4 text-slate-400" />
          </div>

          <button 
            onClick={() => setActiveTab('biometria')}
            className="px-5 py-3 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs flex items-center gap-2 shadow-md shadow-blue-500/20 transition-all cursor-pointer"
          >
            <Fingerprint className="w-4 h-4" />
            <span>Presença Biométrica</span>
          </button>

          <button 
            onClick={() => showToast('Relatório de RH em PDF exportado!')}
            className="px-5 py-3 rounded-2xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 font-extrabold text-xs flex items-center gap-2 transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4 text-slate-500" />
            <span>Exportar PDF</span>
          </button>

          <button
            onClick={() => setIsModalOpen(true)}
            className="px-6 py-3 rounded-2xl bg-[#0f172a] hover:bg-slate-800 text-white font-extrabold text-xs flex items-center gap-2 shadow-md transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Novo Funcionário</span>
          </button>
        </div>
      </div>

      {/* Navigation Sub Tabs */}
      <div className="bg-slate-100/80 dark:bg-slate-800/60 p-1.5 rounded-2xl inline-flex items-center gap-1.5">
        <button
          onClick={() => setActiveSubTab('funcionarios')}
          className={`px-5 py-2.5 rounded-xl font-extrabold text-xs flex items-center gap-2 transition-all cursor-pointer ${
            activeSubTab === 'funcionarios'
              ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
              : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Funcionários</span>
        </button>

        <button
          onClick={() => setActiveSubTab('folha')}
          className={`px-5 py-2.5 rounded-xl font-extrabold text-xs flex items-center gap-2 transition-all cursor-pointer ${
            activeSubTab === 'folha'
              ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
              : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <DollarSign className="w-4 h-4" />
          <span>Folha Salarial</span>
        </button>

        <button
          onClick={() => setActiveSubTab('historico')}
          className={`px-5 py-2.5 rounded-xl font-extrabold text-xs flex items-center gap-2 transition-all cursor-pointer ${
            activeSubTab === 'historico'
              ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
              : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <History className="w-4 h-4" />
          <span>Histórico</span>
        </button>

        <button
          onClick={() => setActiveSubTab('treinamentos')}
          className={`px-5 py-2.5 rounded-xl font-extrabold text-xs flex items-center gap-2 transition-all cursor-pointer ${
            activeSubTab === 'treinamentos'
              ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
              : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <GraduationCap className="w-4 h-4" />
          <span>Treinamentos</span>
        </button>
      </div>

      {/* Main Container */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-6">
        
        {/* Filter Bar */}
        <div className="flex items-center justify-between gap-4">
          <div className="flex-1 max-w-md relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Pesquisar funcionário..."
              className="w-full pl-11 pr-4 py-3 bg-slate-50 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700 rounded-2xl text-xs font-medium text-slate-800 dark:text-white outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <button className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-500 hover:bg-slate-100">
            <Filter className="w-4 h-4" />
          </button>
        </div>

        {/* Employees or Folha Table */}
        {activeSubTab === 'folha' ? (
          <div className="overflow-x-auto">
            <div className="mb-4 p-4 bg-blue-50 dark:bg-blue-950/40 rounded-2xl border border-blue-500/20 text-xs text-blue-900 dark:text-blue-200 font-bold flex items-center justify-between">
              <span>Folha Salarial integrada com Módulo de Comissões TIWELLA ERP (Agosto 2026)</span>
              <button 
                onClick={() => showToast('Processamento em lote de folha executado com sucesso!', 'success')}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-[11px] font-black uppercase tracking-wider cursor-pointer"
              >
                Processar Todas as Folhas
              </button>
            </div>

            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800 text-[10px] font-extrabold text-slate-400 uppercase tracking-widest">
                  <th className="py-4 px-4">CÓDIGO</th>
                  <th className="py-4 px-4">COLABORADOR</th>
                  <th className="py-4 px-4 text-right">SALÁRIO BASE</th>
                  <th className="py-4 px-4 text-right">COMISSÕES (KZ)</th>
                  <th className="py-4 px-4 text-right">INSS (3%)</th>
                  <th className="py-4 px-4 text-right font-black">SALÁRIO LÍQUIDO</th>
                  <th className="py-4 px-4 text-center">AÇÃO</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-xs">
                {filteredEmployees.map((emp) => {
                  const comm = getEmployeeCommissions(emp.name);
                  const gross = emp.baseSalary + comm;
                  const inss = gross * 0.03;
                  const netSalary = Math.max(0, gross - inss);
                  const empCode = emp.code || `EMP-${emp.id}`;

                  return (
                    <tr key={emp.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition-colors">
                      <td className="py-4 px-4 font-mono font-black text-slate-700 dark:text-slate-300">
                        <span className="px-2.5 py-1 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 text-[11px]">
                          {empCode}
                        </span>
                      </td>

                      <td className="py-4 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-blue-50 dark:bg-blue-900/40 text-blue-600 font-extrabold flex items-center justify-center shrink-0">
                            {emp.name.charAt(0)}
                          </div>
                          <div>
                            <p className="font-extrabold text-slate-900 dark:text-white text-sm">
                              {emp.name}
                            </p>
                            <span className="text-[10px] font-bold text-slate-400 block uppercase">
                              Taxa Comissão: {emp.commissionRate || 5}%
                            </span>
                          </div>
                        </div>
                      </td>

                      <td className="py-4 px-4 text-right font-bold text-slate-800 dark:text-slate-200">
                        {emp.baseSalary.toLocaleString('pt-AO')} Kz
                      </td>

                      <td className="py-4 px-4 text-right font-black text-emerald-600 dark:text-emerald-400">
                        +{comm.toLocaleString('pt-AO', { minimumFractionDigits: 2 })} Kz
                      </td>

                      <td className="py-4 px-4 text-right font-semibold text-rose-500">
                        -{inss.toLocaleString('pt-AO', { minimumFractionDigits: 2 })} Kz
                      </td>

                      <td className="py-4 px-4 text-right font-black text-slate-900 dark:text-white text-sm">
                        {netSalary.toLocaleString('pt-AO', { minimumFractionDigits: 2 })} Kz
                      </td>

                      <td className="py-4 px-4 text-center">
                        <button
                          onClick={() => showToast(`Recibo de salário de ${emp.name} [Código: ${empCode}] gerado!`, 'success')}
                          className="px-3 py-1.5 bg-slate-900 dark:bg-slate-800 text-white rounded-xl text-[10px] font-extrabold uppercase hover:bg-slate-800 cursor-pointer"
                        >
                          Emitir Recibo
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          /* Employees Table */
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800 text-[10px] font-extrabold text-slate-400 uppercase tracking-widest">
                  <th className="py-4 px-4">CÓDIGO</th>
                  <th className="py-4 px-4">COLABORADOR</th>
                  <th className="py-4 px-4">DEPARTAMENTO / CARGO</th>
                  <th className="py-4 px-4">STATUS</th>
                  <th className="py-4 px-4">SALÁRIO BASE</th>
                  <th className="py-4 px-4 text-right">AÇÕES</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-xs">
                {filteredEmployees.map((emp) => {
                  const empCode = emp.code || `EMP-${emp.id}`;
                  return (
                    <tr key={emp.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition-colors">
                      <td className="py-4 px-4 font-mono font-black">
                        <span className="px-2.5 py-1 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200/80 dark:border-blue-800 text-[11px] font-black">
                          {empCode}
                        </span>
                      </td>

                      <td className="py-4 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center font-extrabold text-slate-700 dark:text-slate-200 shrink-0">
                            {emp.name.charAt(0)}
                          </div>
                          <div>
                            <p className="font-extrabold text-slate-900 dark:text-white text-sm">
                              {emp.name}
                            </p>
                            <p className="text-[11px] font-medium text-slate-400">
                              {emp.email}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="py-4 px-4">
                        <p className="font-extrabold text-slate-800 dark:text-slate-200">
                          {emp.department}
                        </p>
                        <span className="text-[11px] font-bold text-slate-400 block">
                          {emp.role}
                        </span>
                      </td>

                      <td className="py-4 px-4">
                        <span className="px-3 py-1 rounded-full text-[10px] font-black bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400 uppercase">
                          {emp.status}
                        </span>
                      </td>

                      <td className="py-4 px-4">
                        <p className="font-extrabold text-slate-900 dark:text-white">
                          {emp.baseSalary.toLocaleString('pt-AO', { minimumFractionDigits: 2 })}
                        </p>
                        <span className="text-[10px] font-bold text-slate-400">Kz</span>
                      </td>

                      <td className="py-4 px-4 text-right">
                        <button
                          onClick={() => setSelectedProfileEmployee(emp)}
                          className="font-bold text-blue-500 hover:underline cursor-pointer"
                        >
                          Ver Perfil
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

      </div>

      {/* Modal Profile Details */}
      {selectedProfileEmployee && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
            <div className="p-6 bg-slate-900 text-white flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="px-2.5 py-1 rounded-xl bg-blue-500 text-white font-mono font-black text-xs">
                  {selectedProfileEmployee.code || `EMP-${selectedProfileEmployee.id}`}
                </span>
                <h3 className="font-extrabold text-base">Perfil do Colaborador</h3>
              </div>
              <button onClick={() => setSelectedProfileEmployee(null)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-left">
              <div className="flex items-center gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
                <div className="w-14 h-14 rounded-2xl bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-300 font-black text-2xl flex items-center justify-center">
                  {selectedProfileEmployee.name.charAt(0)}
                </div>
                <div>
                  <p className="text-lg font-black text-slate-900 dark:text-white">
                    {selectedProfileEmployee.name}
                  </p>
                  <p className="text-xs font-semibold text-slate-400">
                    {selectedProfileEmployee.email}
                  </p>
                  <span className="inline-block mt-1 px-2.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 text-[10px] font-black uppercase">
                    {selectedProfileEmployee.status}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 text-xs">
                <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-2xl">
                  <p className="text-[10px] font-black uppercase text-slate-400">Código Oficial RH</p>
                  <p className="font-mono font-black text-slate-900 dark:text-white text-sm mt-0.5">
                    {selectedProfileEmployee.code || `EMP-${selectedProfileEmployee.id}`}
                  </p>
                </div>

                <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-2xl">
                  <p className="text-[10px] font-black uppercase text-slate-400">Departamento</p>
                  <p className="font-black text-slate-900 dark:text-white text-sm mt-0.5">
                    {selectedProfileEmployee.department}
                  </p>
                </div>

                <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-2xl">
                  <p className="text-[10px] font-black uppercase text-slate-400">Cargo / Função</p>
                  <p className="font-black text-slate-900 dark:text-white text-sm mt-0.5">
                    {selectedProfileEmployee.role}
                  </p>
                </div>

                <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-2xl">
                  <p className="text-[10px] font-black uppercase text-slate-400">Taxa Comissão</p>
                  <p className="font-black text-purple-600 dark:text-purple-400 text-sm mt-0.5">
                    {selectedProfileEmployee.commissionRate || 5}%
                  </p>
                </div>

                <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-2xl col-span-2">
                  <p className="text-[10px] font-black uppercase text-slate-400">Salário Base Registado</p>
                  <p className="font-black text-emerald-600 dark:text-emerald-400 text-lg mt-0.5">
                    {selectedProfileEmployee.baseSalary?.toLocaleString('pt-AO')} Kz
                  </p>
                </div>
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  onClick={() => setSelectedProfileEmployee(null)}
                  className="px-6 py-2.5 rounded-xl bg-slate-900 dark:bg-slate-800 text-white font-extrabold text-xs cursor-pointer"
                >
                  Fechar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal New Employee */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
            <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <h3 className="font-extrabold text-lg text-slate-900 dark:text-white">Novo Funcionário</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateEmployee} className="p-6 space-y-4 text-left">
              <div>
                <label className="text-[11px] font-bold text-slate-400 uppercase block mb-1">
                  Código do Colaborador (RH)
                </label>
                <input
                  type="text"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder={`EMP-${String(employees.length + 1).padStart(3, '0')}`}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border rounded-2xl text-xs font-mono font-bold outline-none uppercase"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-400 uppercase block mb-1">Nome Completo</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Nome do funcionário"
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border rounded-2xl text-xs font-bold outline-none"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-400 uppercase block mb-1">Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="funcionario@empresa.com"
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border rounded-2xl text-xs font-bold outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[11px] font-bold text-slate-400 uppercase block mb-1">Departamento</label>
                  <input
                    type="text"
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border rounded-2xl text-xs font-bold outline-none"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-400 uppercase block mb-1">Cargo</label>
                  <input
                    type="text"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border rounded-2xl text-xs font-bold outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-400 uppercase block mb-1">Salário Base (Kz)</label>
                <input
                  type="number"
                  value={salary}
                  onChange={(e) => setSalary(Number(e.target.value))}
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
                  Salvar Funcionário
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

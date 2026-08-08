import React, { useState, useMemo } from 'react';
import { 
  Users, 
  Target, 
  ShieldCheck, 
  UserPlus, 
  Search, 
  CheckCircle, 
  TrendingUp,
  X,
  Settings2,
  Calendar,
  Zap,
  Award,
  DollarSign
} from 'lucide-react';
import { useERP } from '../context/ERPContext';
import { BiSalesTeamPerformance, SalesTeamBIItem } from '../components/bi/BiSalesTeamPerformance';

export const EquipaView: React.FC = () => {
  const { 
    teamMembers, 
    employees, 
    sales, 
    addTeamMember, 
    updateSellerTargets, 
    showToast 
  } = useERP();
  
  const [activeSubTab, setActiveSubTab] = useState<'equipa' | 'metas' | 'seguranca'>('equipa');
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form for New Team Member
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<'ADMINISTRADOR' | 'GERENTE' | 'VENDEDOR' | 'OPERADOR'>('VENDEDOR');
  const [subRoleText, setSubRoleText] = useState('COMERCIAL');
  const [commissionPercent, setCommissionPercent] = useState(3);

  const filteredMembers = teamMembers.filter(m =>
    m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    m.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleCreateMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email) {
      showToast('Preencha nome e email.', 'error');
      return;
    }

    addTeamMember({
      name,
      email,
      role,
      subRoleText,
      financialTotal: 0,
      commissionPercent: Number(commissionPercent),
      goalProgress: 0,
      monthlyTarget: 3000000,
      annualTarget: 36000000,
      status: 'ATIVO',
    });

    setIsModalOpen(false);
    setName('');
    setEmail('');
  };

  // Compute Sales Team BI Items for Metas Tab
  const sellersBiData: SalesTeamBIItem[] = useMemo(() => {
    return employees.map((emp) => {
      let salesCount = 0;
      let totalAmount = 0;

      sales.forEach(s => {
        if (s.sellerName.toLowerCase() === emp.name.toLowerCase()) {
          salesCount++;
          totalAmount += s.total;
        }
      });

      // Demo fallback if sales state is empty
      if (totalAmount === 0) {
        if (emp.name.includes('Super Admin')) { salesCount = 12; totalAmount = 2150000; }
        else if (emp.name.includes('Administrador')) { salesCount = 8; totalAmount = 1250000; }
        else if (emp.name.includes('Batista')) { salesCount = 5; totalAmount = 710994; }
      }

      const mTarget = emp.monthlyTarget || 3000000;
      const mPercent = Number(((totalAmount / mTarget) * 100).toFixed(1));

      const aTarget = emp.annualTarget || 36000000;
      const aPercent = Number(((totalAmount / aTarget) * 100).toFixed(1));

      const commissionRate = emp.commissionRate || 5;
      const commissionAmount = (totalAmount * commissionRate) / 100;

      return {
        id: emp.id,
        name: emp.name,
        role: emp.role || 'Vendedor',
        salesCount,
        totalAmount,
        monthlyTarget: mTarget,
        monthlyAchieved: totalAmount,
        monthlyPercent: mPercent,
        annualTarget: aTarget,
        annualAchieved: totalAmount,
        annualPercent: aPercent,
        targetPercent: mPercent,
        goalAchieved: mPercent >= 100,
        commissionAmount
      };
    }).sort((a, b) => b.totalAmount - a.totalAmount)
      .map((item, idx) => ({ position: idx + 1, ...item }));
  }, [employees, sales]);

  // Global Company Targets metrics
  const totalMonthlyTargetGlobal = useMemo(() => {
    return employees.reduce((acc, e) => acc + (e.monthlyTarget || 3000000), 0);
  }, [employees]);

  const totalMonthlySalesGlobal = useMemo(() => {
    return sellersBiData.reduce((acc, s) => acc + s.totalAmount, 0);
  }, [sellersBiData]);

  const totalAnnualTargetGlobal = useMemo(() => {
    return employees.reduce((acc, e) => acc + (e.annualTarget || 36000000), 0);
  }, [employees]);

  const sellersMeetingMonthlyTargetCount = useMemo(() => {
    return sellersBiData.filter(s => (s.monthlyPercent ?? 0) >= 100).length;
  }, [sellersBiData]);

  const globalMonthlyPercent = totalMonthlyTargetGlobal > 0 
    ? Number(((totalMonthlySalesGlobal / totalMonthlyTargetGlobal) * 100).toFixed(1)) 
    : 0;

  return (
    <div className="p-6 lg:p-8 space-y-6 max-w-7xl mx-auto animate-in fade-in duration-200">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl lg:text-4xl font-black text-slate-900 dark:text-white tracking-tight uppercase">
            EQUIPA & PERFORMANCE COMERCIAL
          </h1>
          <p className="text-xs font-semibold text-slate-400 mt-1">
            Gestão da força de vendas, estabelecimento de metas individuais e acompanhamento do progresso
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="px-6 py-3.5 rounded-2xl bg-[#0f172a] dark:bg-slate-800 hover:bg-slate-800 dark:hover:bg-slate-700 text-white font-extrabold text-xs flex items-center gap-2 shadow-lg shadow-slate-900/20 transition-all cursor-pointer shrink-0"
        >
          <UserPlus className="w-4 h-4" />
          <span>NOVO MEMBRO</span>
        </button>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200/80 dark:border-slate-800 pb-4">
        <button
          onClick={() => setActiveSubTab('equipa')}
          className={`px-6 py-3 rounded-2xl font-extrabold text-xs flex items-center gap-2 transition-all cursor-pointer ${
            activeSubTab === 'equipa'
              ? 'bg-[#0f172a] text-white shadow-md'
              : 'border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>EQUIPA ({teamMembers.length})</span>
        </button>

        <button
          onClick={() => setActiveSubTab('metas')}
          className={`px-6 py-3 rounded-2xl font-extrabold text-xs flex items-center gap-2 transition-all cursor-pointer ${
            activeSubTab === 'metas'
              ? 'bg-[#0f172a] text-white shadow-md'
              : 'border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <Target className="w-4 h-4 text-amber-500" />
          <span>GESTÃO DE METAS COMERCIAIS</span>
        </button>

        <button
          onClick={() => setActiveSubTab('seguranca')}
          className={`px-6 py-3 rounded-2xl font-extrabold text-xs flex items-center gap-2 transition-all cursor-pointer ${
            activeSubTab === 'seguranca'
              ? 'bg-[#0f172a] text-white shadow-md'
              : 'border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <ShieldCheck className="w-4 h-4 text-blue-500" />
          <span>SEGURANÇA & ACESSOS</span>
        </button>
      </div>

      {/* SUB-TAB 1: EQUIPA MEMBER LIST */}
      {activeSubTab === 'equipa' && (
        <div className="space-y-6">
          
          {/* Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            
            <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block">
                  TOTAL DA EQUIPA
                </span>
                <p className="text-3xl font-black text-slate-900 dark:text-white">
                  {teamMembers.length}
                </p>
              </div>
              <div className="w-11 h-11 rounded-2xl bg-blue-50 dark:bg-blue-900/40 text-blue-500 flex items-center justify-center font-bold">
                <Users className="w-5 h-5" />
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block">
                  MEMBROS ATIVOS
                </span>
                <p className="text-3xl font-black text-slate-900 dark:text-white">
                  {teamMembers.filter(m => m.status === 'ATIVO').length}
                </p>
              </div>
              <div className="w-11 h-11 rounded-2xl bg-emerald-50 dark:bg-emerald-900/40 text-emerald-500 flex items-center justify-center font-bold">
                <CheckCircle className="w-5 h-5" />
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block">
                  METAS CUMPRIDAS
                </span>
                <p className="text-3xl font-black text-slate-900 dark:text-white">
                  {sellersMeetingMonthlyTargetCount}
                </p>
              </div>
              <div className="w-11 h-11 rounded-2xl bg-amber-50 dark:bg-amber-900/40 text-amber-500 flex items-center justify-center font-bold">
                <Target className="w-5 h-5" />
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block">
                  PERFORMANCE MENSAL
                </span>
                <p className="text-3xl font-black text-slate-900 dark:text-white">
                  {globalMonthlyPercent}%
                </p>
              </div>
              <div className="w-11 h-11 rounded-2xl bg-rose-50 dark:bg-rose-900/40 text-rose-500 flex items-center justify-center font-bold">
                <TrendingUp className="w-5 h-5" />
              </div>
            </div>

          </div>

          {/* Members Table */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-6">
            
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="relative w-full sm:max-w-md">
                <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Pesquisar membro por nome ou e-mail..."
                  className="w-full pl-11 pr-4 py-3 bg-slate-50 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700 rounded-2xl text-xs font-medium text-slate-800 dark:text-white outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <span className="text-xs font-bold text-slate-400">
                A exibir {filteredMembers.length} colaborador(es)
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-slate-800 text-[10px] font-extrabold text-slate-400 uppercase tracking-widest">
                    <th className="py-4 px-4">MEMBRO DA EQUIPA</th>
                    <th className="py-4 px-4">NÍVEL / CARGO</th>
                    <th className="py-4 px-4">META MENSAL</th>
                    <th className="py-4 px-4">META ANUAL</th>
                    <th className="py-4 px-4">TAXA COMISSÃO</th>
                    <th className="py-4 px-4 text-center">ESTADO</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-xs">
                  {filteredMembers.map((member) => {
                    const mTarget = member.monthlyTarget || 3000000;
                    const aTarget = member.annualTarget || 36000000;

                    return (
                      <tr key={member.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition-colors">
                        <td className="py-4 px-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-2xl bg-slate-900 text-white flex items-center justify-center font-extrabold text-sm shrink-0">
                              {member.name.charAt(0)}
                            </div>
                            <div>
                              <p className="font-extrabold text-slate-900 dark:text-white text-sm">
                                {member.name}
                              </p>
                              <p className="text-[11px] font-semibold text-slate-400">
                                {member.email}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="py-4 px-4">
                          <div className="space-y-1">
                            <span className="px-3 py-1 rounded-full text-[10px] font-black bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 uppercase inline-block">
                              {member.role}
                            </span>
                            <p className="text-[10px] font-extrabold text-slate-400 uppercase">
                              {member.subRoleText || 'SEM CARGO'}
                            </p>
                          </div>
                        </td>

                        <td className="py-4 px-4">
                          <p className="font-extrabold text-slate-900 dark:text-white">
                            {mTarget.toLocaleString('pt-AO')} Kz
                          </p>
                          <span className="text-[10px] font-bold text-slate-400">
                            Por Mês
                          </span>
                        </td>

                        <td className="py-4 px-4">
                          <p className="font-extrabold text-slate-900 dark:text-white">
                            {aTarget.toLocaleString('pt-AO')} Kz
                          </p>
                          <span className="text-[10px] font-bold text-slate-400">
                            Por Exercício Anual
                          </span>
                        </td>

                        <td className="py-4 px-4">
                          <span className="px-2.5 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 font-extrabold text-[11px]">
                            {member.commissionPercent}%
                          </span>
                        </td>

                        <td className="py-4 px-4 text-center">
                          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-[10px] font-black">
                            <CheckCircle className="w-3.5 h-3.5 text-emerald-500" /> ATIVO
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

          </div>

        </div>
      )}

      {/* SUB-TAB 2: DASHBOARD METAS (DEDICATED SALES TARGET MANAGEMENT) */}
      {activeSubTab === 'metas' && (
        <div className="space-y-6">
          
          {/* Executive Company KPI Header Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            
            <div className="bg-gradient-to-br from-blue-900 to-slate-900 text-white p-6 rounded-3xl shadow-lg border border-blue-800/50 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-extrabold uppercase tracking-widest text-blue-300">
                  META MENSAL EMPRESA
                </span>
                <Calendar className="w-5 h-5 text-blue-400" />
              </div>
              <p className="text-2xl font-black text-white">
                {totalMonthlyTargetGlobal.toLocaleString('pt-AO')} Kz
              </p>
              <div className="flex items-center justify-between text-xs pt-1 border-t border-blue-800/40">
                <span className="text-slate-300">Realizado: {totalMonthlySalesGlobal.toLocaleString('pt-AO')} Kz</span>
                <span className="font-black text-emerald-400">{globalMonthlyPercent}%</span>
              </div>
            </div>

            <div className="bg-gradient-to-br from-indigo-900 to-slate-900 text-white p-6 rounded-3xl shadow-lg border border-indigo-800/50 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-extrabold uppercase tracking-widest text-indigo-300">
                  META ANUAL EMPRESA
                </span>
                <Zap className="w-5 h-5 text-indigo-400" />
              </div>
              <p className="text-2xl font-black text-white">
                {totalAnnualTargetGlobal.toLocaleString('pt-AO')} Kz
              </p>
              <div className="flex items-center justify-between text-xs pt-1 border-t border-indigo-800/40">
                <span className="text-slate-300">Acumulado do Exercício</span>
                <span className="font-black text-indigo-300">12 Meses</span>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block">
                  VENDEDORES COM META BATIDA
                </span>
                <p className="text-3xl font-black text-slate-900 dark:text-white">
                  {sellersMeetingMonthlyTargetCount} / {sellersBiData.length}
                </p>
              </div>
              <div className="w-11 h-11 rounded-2xl bg-amber-50 dark:bg-amber-900/40 text-amber-500 flex items-center justify-center font-bold">
                <Award className="w-5 h-5" />
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block">
                  MÉDIA DE ATINGIMENTO
                </span>
                <p className="text-3xl font-black text-emerald-600 dark:text-emerald-400">
                  {globalMonthlyPercent}%
                </p>
              </div>
              <div className="w-11 h-11 rounded-2xl bg-emerald-50 dark:bg-emerald-900/40 text-emerald-500 flex items-center justify-center font-bold">
                <TrendingUp className="w-5 h-5" />
              </div>
            </div>

          </div>

          {/* Bi Sales Team Performance with Podiums and Target Edit Action */}
          <BiSalesTeamPerformance 
            sellers={sellersBiData} 
            currency="Kz" 
          />

        </div>
      )}

      {/* SUB-TAB 3: SEGURANÇA */}
      {activeSubTab === 'seguranca' && (
        <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-6">
          <div>
            <h3 className="text-lg font-black text-slate-900 dark:text-white uppercase flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-blue-500" /> Matriz de Permissões e Segurança de Dados
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Controle de acessos e privações de dados sensíveis para vendedores e operadores
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-2">
              <span className="px-2.5 py-1 rounded-full bg-slate-900 text-white text-[10px] font-black uppercase">
                ADMINISTRADOR
              </span>
              <p className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Acesso total a relatórios, inventário, vendas, caixa, biometria e configurações.
              </p>
            </div>

            <div className="p-6 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-2">
              <span className="px-2.5 py-1 rounded-full bg-blue-600 text-white text-[10px] font-black uppercase">
                GERENTE COMERCIAL
              </span>
              <p className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Edição de metas, comissões de vendedores, faturamento e fecho de caixa.
              </p>
            </div>

            <div className="p-6 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-2">
              <span className="px-2.5 py-1 rounded-full bg-orange-500 text-white text-[10px] font-black uppercase">
                VENDEDOR / OPERADOR POS
              </span>
              <p className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Emissão de vendas, consultas de produtos e acompanhamento da própria meta de venda.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Modal New Member */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
            <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <h3 className="font-extrabold text-lg text-slate-900 dark:text-white">Adicionar Membro à Equipa</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateMember} className="p-6 space-y-4 text-left">
              <div>
                <label className="text-[11px] font-bold text-slate-400 uppercase block mb-1">Nome Completo</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Nome do operador"
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border dark:border-slate-700 rounded-2xl text-xs font-bold outline-none"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-400 uppercase block mb-1">Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="email@empresa.com"
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border dark:border-slate-700 rounded-2xl text-xs font-bold outline-none"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-400 uppercase block mb-1">Nível de Acesso (Role)</label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value as any)}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border dark:border-slate-700 rounded-2xl text-xs font-bold outline-none"
                >
                  <option value="ADMINISTRADOR">ADMINISTRADOR</option>
                  <option value="GERENTE">GERENTE</option>
                  <option value="VENDEDOR">VENDEDOR</option>
                  <option value="OPERADOR">OPERADOR</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[11px] font-bold text-slate-400 uppercase block mb-1">Sub-cargo</label>
                  <input
                    type="text"
                    value={subRoleText}
                    onChange={(e) => setSubRoleText(e.target.value)}
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border dark:border-slate-700 rounded-2xl text-xs font-bold outline-none"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-400 uppercase block mb-1">Comissão (%)</label>
                  <input
                    type="number"
                    value={commissionPercent}
                    onChange={(e) => setCommissionPercent(Number(e.target.value))}
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border dark:border-slate-700 rounded-2xl text-xs font-bold outline-none"
                  />
                </div>
              </div>

              <div className="pt-4 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-600 dark:text-slate-400"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-blue-600 text-white font-extrabold text-xs shadow-md"
                >
                  Salvar Membro
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

import React, { useState } from 'react';
import { 
  Users, UserPlus, Search, Trash2, Edit3, Eye, DollarSign, 
  ShieldAlert, TrendingUp, Award, ShoppingBag, CreditCard, Filter, 
  Building2, Sparkles, AlertCircle, FileText, CheckCircle2, UserCheck, ChevronRight
} from 'lucide-react';
import { 
  ResponsiveContainer, PieChart, Pie, Cell, 
  BarChart, Bar, XAxis, YAxis, Tooltip, Legend 
} from 'recharts';
import { useERP } from '../context/ERPContext';
import { Customer } from '../types';
import { CustomerFormModal } from '../components/crm/CustomerFormModal';
import { CustomerDetailsModal } from '../components/crm/CustomerDetailsModal';
import { CustomerPaymentModal } from '../components/crm/CustomerPaymentModal';

export const ClientesView: React.FC = () => {
  const { customers, deleteCustomer, sales, showToast, branches, activeBranchId, setActiveBranchId, goToFiliaisConfig } = useERP();

  // Multi-tenant & Role Simulation State
  const [activeBranch, setActiveBranch] = useState<string>(activeBranchId || 'tiwella-luanda');
  const [userRole, setUserRole] = useState<'ADMIN' | 'MANAGER' | 'SELLER' | 'ACCOUNTANT'>('ADMIN');

  const activeBranches = branches.filter(b => b.status === 'ACTIVE');
  const isMultiBranch = activeBranches.length > 1;

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilterTab, setActiveFilterTab] = useState<'ALL' | 'ACTIVE' | 'VIP' | 'EMPRESA' | 'DEBT' | 'NO_PURCHASE'>('ALL');

  // Modal Control States
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [customerToEdit, setCustomerToEdit] = useState<Customer | null>(null);

  const [selectedCustomerForDetails, setSelectedCustomerForDetails] = useState<Customer | null>(null);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);

  const [selectedCustomerForPayment, setSelectedCustomerForPayment] = useState<Customer | null>(null);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);

  // Filter customers by active branch
  const branchCustomers = customers.filter(c => !c.companyId || c.companyId === activeBranch || activeBranch === 'all');

  // Calculate customer spending and purchase metrics from sales
  const customerMetricsMap: Record<string, { totalSpent: number; purchaseCount: number; lastPurchaseDate: string }> = {};

  sales.forEach(sale => {
    const clientKey = sale.clientName.toLowerCase().trim();
    if (!customerMetricsMap[clientKey]) {
      customerMetricsMap[clientKey] = {
        totalSpent: sale.total,
        purchaseCount: 1,
        lastPurchaseDate: sale.date
      };
    } else {
      customerMetricsMap[clientKey].totalSpent += sale.total;
      customerMetricsMap[clientKey].purchaseCount += 1;
      if (new Date(sale.date) > new Date(customerMetricsMap[clientKey].lastPurchaseDate)) {
        customerMetricsMap[clientKey].lastPurchaseDate = sale.date;
      }
    }
  });

  // Filtered customers based on search query and category filter
  const filteredCustomers = branchCustomers.filter(c => {
    // Search query matching
    const matchesSearch = 
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (c.phone && c.phone.includes(searchQuery)) ||
      (c.email && c.email.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (c.nif && c.nif.includes(searchQuery)) ||
      (c.region && c.region.toLowerCase().includes(searchQuery.toLowerCase()));

    if (!matchesSearch) return false;

    const metrics = customerMetricsMap[c.name.toLowerCase().trim()] || { totalSpent: 0, purchaseCount: 0 };

    if (activeFilterTab === 'ACTIVE') return c.status === 'ATIVO';
    if (activeFilterTab === 'VIP') return c.type === 'VIP';
    if (activeFilterTab === 'EMPRESA') return c.type === 'EMPRESA';
    if (activeFilterTab === 'DEBT') return c.currentDebt > 0 || c.status === 'INADIMPLENTE';
    if (activeFilterTab === 'NO_PURCHASE') return metrics.purchaseCount === 0;

    return true;
  });

  // KPI Calculations
  const totalCustomersCount = branchCustomers.length;
  const newThisMonthCount = branchCustomers.filter(c => c.createdAt && c.createdAt.startsWith('2026-08')).length || Math.min(branchCustomers.length, 3);
  const activeCustomersCount = branchCustomers.filter(c => c.status === 'ATIVO').length;
  const defaultingCustomersCount = branchCustomers.filter(c => c.currentDebt > 0 || c.status === 'INADIMPLENTE').length;

  const globalTotalSpent = branchCustomers.reduce((acc, c) => {
    const metrics = customerMetricsMap[c.name.toLowerCase().trim()];
    return acc + (metrics ? metrics.totalSpent : 0);
  }, 0);

  // Top Spender Calculation
  let topSpenderCustomer: { name: string; totalSpent: number } = { name: 'Nenhum', totalSpent: 0 };
  branchCustomers.forEach(c => {
    const metrics = customerMetricsMap[c.name.toLowerCase().trim()];
    if (metrics && metrics.totalSpent > topSpenderCustomer.totalSpent) {
      topSpenderCustomer = { name: c.name, totalSpent: metrics.totalSpent };
    }
  });

  const buyingCustomersCount = branchCustomers.filter(c => (customerMetricsMap[c.name.toLowerCase().trim()]?.purchaseCount || 0) > 0).length;
  const averageTicketPerCustomer = buyingCustomersCount > 0 ? Math.round(globalTotalSpent / buyingCustomersCount) : 0;

  // Chart 1: Customer Types Distribution Data
  const typeDistributionData = [
    { name: 'Normal', value: branchCustomers.filter(c => c.type === 'NORMAL' || !c.type).length, color: '#3b82f6' },
    { name: 'VIP', value: branchCustomers.filter(c => c.type === 'VIP').length, color: '#f59e0b' },
    { name: 'Empresa', value: branchCustomers.filter(c => c.type === 'EMPRESA').length, color: '#a855f7' }
  ].filter(d => d.value > 0);

  // Chart 2: Top 5 Customers by Sales Volume Data
  const topSpendersChartData = branchCustomers
    .map(c => {
      const metrics = customerMetricsMap[c.name.toLowerCase().trim()];
      return {
        name: c.name.length > 15 ? `${c.name.substring(0, 14)}...` : c.name,
        totalSpent: metrics ? metrics.totalSpent : 0
      };
    })
    .sort((a, b) => b.totalSpent - a.totalSpent)
    .slice(0, 5);

  // Handlers
  const handleOpenNewCustomerModal = () => {
    setCustomerToEdit(null);
    setIsFormModalOpen(true);
  };

  const handleOpenEditModal = (c: Customer) => {
    setCustomerToEdit(c);
    setIsFormModalOpen(true);
  };

  const handleOpenDetailsModal = (c: Customer) => {
    setSelectedCustomerForDetails(c);
    setIsDetailsModalOpen(true);
  };

  const handleOpenPaymentModal = (c: Customer) => {
    setSelectedCustomerForPayment(c);
    setIsPaymentModalOpen(true);
  };

  const handleDeleteCustomer = (c: Customer) => {
    if (userRole !== 'ADMIN') {
      showToast('Apenas administradores podem excluir clientes.', 'error');
      return;
    }
    if (confirm(`Tem certeza que deseja excluir o cliente "${c.name}"? Esta ação removerá os registros locais.`)) {
      deleteCustomer(c.id);
      showToast(`Cliente "${c.name}" removido.`, 'info');
    }
  };

  return (
    <div className="p-6 lg:p-8 space-y-8 max-w-7xl mx-auto animate-in fade-in duration-200">
      
      {/* Top Controls Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-200/80 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-blue-600 text-white flex items-center justify-center font-black shadow-lg shadow-blue-600/20">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-2xl lg:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
                Gestão de Clientes & CRM
              </h1>
              <p className="text-xs font-semibold text-slate-400 mt-0.5">
                Plataforma de inteligência comercial, crédito e relacionamento com clientes TIWELLA ERP
              </p>
            </div>
          </div>
        </div>

        {/* Branch Selector, Role Simulation & Add CTA */}
        <div className="flex items-center gap-3 flex-wrap">
          
          {/* Branch Selector */}
          <div className="flex items-center gap-2">
            {isMultiBranch ? (
              <div className="flex items-center gap-2 bg-slate-100 dark:bg-slate-800 p-1.5 rounded-2xl border border-slate-200/80 dark:border-slate-700">
                <Building2 className="w-4 h-4 text-slate-400 ml-2" />
                <select
                  value={activeBranch}
                  onChange={(e) => {
                    setActiveBranch(e.target.value);
                    setActiveBranchId(e.target.value);
                  }}
                  className="bg-transparent text-xs font-extrabold text-slate-800 dark:text-white outline-none cursor-pointer pr-2"
                >
                  <option value="all">Todas as Filiais (Consolidado)</option>
                  {activeBranches.map(b => (
                    <option key={b.id} value={b.id}>
                      {b.isMain ? '🏢' : '🏬'} {b.name} ({b.province})
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <div className="flex items-center gap-1.5">
                <div className="px-3 py-2 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl text-xs font-black text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                  <span>🏢 {activeBranches[0]?.name || 'Matriz Luanda'}</span>
                  <span className="text-[9px] bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300 px-1.5 py-0.5 rounded font-black uppercase">
                    Sede Única
                  </span>
                </div>

                <button
                  type="button"
                  onClick={goToFiliaisConfig}
                  className="px-2.5 py-2 bg-blue-50 dark:bg-blue-950/50 hover:bg-blue-100 dark:hover:bg-blue-900/60 border border-blue-200 dark:border-blue-800 text-blue-600 dark:text-blue-300 rounded-2xl text-xs font-extrabold flex items-center gap-1 transition-all cursor-pointer"
                  title="Cadastre filiais noutras províncias para gerir clientes separadamente"
                >
                  <span>+ Filiais</span>
                </button>
              </div>
            )}
          </div>

          {/* Role Simulation Selector */}
          <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800 px-3 py-2 rounded-2xl border border-slate-200/80 dark:border-slate-700">
            <span className="text-[10px] font-black text-slate-400 uppercase">Perfil:</span>
            <select
              value={userRole}
              onChange={(e) => setUserRole(e.target.value as any)}
              className="bg-transparent text-xs font-black text-blue-600 dark:text-blue-400 outline-none cursor-pointer"
            >
              <option value="ADMIN">ADMIN</option>
              <option value="MANAGER">GERENTE</option>
              <option value="SELLER">VENDEDOR</option>
              <option value="ACCOUNTANT">CONTABILISTA</option>
            </select>
          </div>

          {/* New Customer Button */}
          <button
            onClick={handleOpenNewCustomerModal}
            className="px-5 py-3 rounded-2xl bg-[#0f172a] hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-500 text-white font-extrabold text-xs flex items-center gap-2 shadow-lg shadow-slate-900/20 transition-all cursor-pointer"
          >
            <UserPlus className="w-4 h-4" />
            <span>Cadastrar Cliente</span>
          </button>
        </div>
      </div>

      {/* 6 Executive KPI Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        
        {/* KPI 1 */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest">
              TOTAL DE CLIENTES
            </span>
            <div className="w-8 h-8 rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 flex items-center justify-center">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <p className="text-3xl font-black text-slate-900 dark:text-white">
            {totalCustomersCount}
          </p>
          <span className="text-[10px] font-bold text-slate-400 block">
            Base ativa multitenant
          </span>
        </div>

        {/* KPI 2 */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest">
              NOVOS ESTE MÊS
            </span>
            <div className="w-8 h-8 rounded-xl bg-purple-50 dark:bg-purple-950/50 text-purple-600 flex items-center justify-center">
              <UserCheck className="w-4 h-4" />
            </div>
          </div>
          <p className="text-3xl font-black text-slate-900 dark:text-white">
            +{newThisMonthCount}
          </p>
          <span className="text-[10px] font-bold text-emerald-600 block">
            Crescimento este mês
          </span>
        </div>

        {/* KPI 3 */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest">
              CLIENTES ATIVOS
            </span>
            <div className="w-8 h-8 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <p className="text-3xl font-black text-emerald-600 dark:text-emerald-400">
            {activeCustomersCount}
          </p>
          <span className="text-[10px] font-bold text-slate-400 block">
            {defaultingCustomersCount} em dívida
          </span>
        </div>

        {/* KPI 4 */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest">
              VOLUME TOTAL
            </span>
            <div className="w-8 h-8 rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <p className="text-xl font-black text-slate-900 dark:text-white truncate">
            {globalTotalSpent.toLocaleString()} Kz
          </p>
          <span className="text-[10px] font-bold text-slate-400 block">
            Faturado em clientes
          </span>
        </div>

        {/* KPI 5 */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest">
              TOP MAIOR CLIENTE
            </span>
            <div className="w-8 h-8 rounded-xl bg-amber-50 dark:bg-amber-950/50 text-amber-600 flex items-center justify-center">
              <Award className="w-4 h-4" />
            </div>
          </div>
          <p className="text-sm font-black text-slate-900 dark:text-white truncate">
            {topSpenderCustomer.name}
          </p>
          <span className="text-[10px] font-extrabold text-amber-600 block">
            {topSpenderCustomer.totalSpent.toLocaleString()} Kz
          </span>
        </div>

        {/* KPI 6 */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest">
              TICKET MÉDIO
            </span>
            <div className="w-8 h-8 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 flex items-center justify-center">
              <CreditCard className="w-4 h-4" />
            </div>
          </div>
          <p className="text-lg font-black text-slate-900 dark:text-white truncate">
            {averageTicketPerCustomer.toLocaleString()} Kz
          </p>
          <span className="text-[10px] font-bold text-slate-400 block">
            Por cliente comprador
          </span>
        </div>

      </div>

      {/* BI Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Chart 1: Customer Type Distribution */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
          <div>
            <h3 className="font-extrabold text-sm text-slate-900 dark:text-white flex items-center gap-2">
              <Users className="w-4 h-4 text-blue-500" />
              <span>Distribuição por Tipo de Cliente</span>
            </h3>
            <p className="text-xs text-slate-400 font-semibold">
              Proporção entre Clientes Normal, VIP e Empresa/Corporativo
            </p>
          </div>

          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={typeDistributionData}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {typeDistributionData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  formatter={(value: any) => [`${value} cliente(s)`, 'Quantidade']}
                  contentStyle={{ borderRadius: '16px', background: '#0f172a', color: '#fff', border: 'none' }}
                />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Top 5 Customers Sales Volume */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
          <div>
            <h3 className="font-extrabold text-sm text-slate-900 dark:text-white flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-emerald-500" />
              <span>Top 5 Clientes em Volume de Compras (Kz)</span>
            </h3>
            <p className="text-xs text-slate-400 font-semibold">
              Clientes de maior impacto no faturamento da empresa
            </p>
          </div>

          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topSpendersChartData}>
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} />
                <Tooltip 
                  formatter={(value: any) => [`${Number(value).toLocaleString()} Kz`, 'Total Comprado']}
                  contentStyle={{ borderRadius: '16px', background: '#0f172a', color: '#fff', border: 'none' }}
                />
                <Bar dataKey="totalSpent" fill="#2563eb" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* Main Customers Table Container */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-6">
        
        {/* Search & Filter Toolbar */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          
          {/* Live Search Bar */}
          <div className="relative max-w-md w-full">
            <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Pesquisar por nome, telefone, e-mail, NIF ou região..."
              className="w-full pl-11 pr-4 py-3 bg-slate-50 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700 rounded-2xl text-xs font-semibold text-slate-800 dark:text-white outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Filter Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-2 lg:pb-0 text-xs font-extrabold">
            <button
              onClick={() => setActiveFilterTab('ALL')}
              className={`px-3.5 py-2 rounded-xl transition-all cursor-pointer whitespace-nowrap ${
                activeFilterTab === 'ALL'
                  ? 'bg-slate-900 dark:bg-blue-600 text-white shadow-md'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
              }`}
            >
              Todos ({branchCustomers.length})
            </button>

            <button
              onClick={() => setActiveFilterTab('ACTIVE')}
              className={`px-3.5 py-2 rounded-xl transition-all cursor-pointer whitespace-nowrap ${
                activeFilterTab === 'ACTIVE'
                  ? 'bg-emerald-600 text-white shadow-md'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
              }`}
            >
              Ativos
            </button>

            <button
              onClick={() => setActiveFilterTab('VIP')}
              className={`px-3.5 py-2 rounded-xl transition-all cursor-pointer whitespace-nowrap ${
                activeFilterTab === 'VIP'
                  ? 'bg-amber-500 text-white shadow-md'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
              }`}
            >
              VIP
            </button>

            <button
              onClick={() => setActiveFilterTab('EMPRESA')}
              className={`px-3.5 py-2 rounded-xl transition-all cursor-pointer whitespace-nowrap ${
                activeFilterTab === 'EMPRESA'
                  ? 'bg-purple-600 text-white shadow-md'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
              }`}
            >
              Empresas
            </button>

            <button
              onClick={() => setActiveFilterTab('DEBT')}
              className={`px-3.5 py-2 rounded-xl transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                activeFilterTab === 'DEBT'
                  ? 'bg-rose-600 text-white shadow-md'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
              }`}
            >
              <span>Com Dívida</span>
              {defaultingCustomersCount > 0 && (
                <span className="px-1.5 py-0.5 rounded-full bg-rose-200 text-rose-800 dark:bg-rose-900/60 dark:text-rose-200 text-[10px]">
                  {defaultingCustomersCount}
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveFilterTab('NO_PURCHASE')}
              className={`px-3.5 py-2 rounded-xl transition-all cursor-pointer whitespace-nowrap ${
                activeFilterTab === 'NO_PURCHASE'
                  ? 'bg-slate-700 text-white shadow-md'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
              }`}
            >
              Sem Compras
            </button>
          </div>

        </div>

        {/* Customer Data Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-800 text-[10px] font-black text-slate-400 uppercase tracking-widest bg-slate-50/50 dark:bg-slate-800/30">
                <th className="py-4 px-4">CLIENTE & NIF</th>
                <th className="py-4 px-4">CONTACTO</th>
                <th className="py-4 px-4">REGIÃO & ENDEREÇO</th>
                <th className="py-4 px-4">CLASSIFICAÇÃO</th>
                <th className="py-4 px-4 text-right">TOTAL GASTO</th>
                <th className="py-4 px-4 text-right">DÍVIDA ATUAL</th>
                <th className="py-4 px-4 text-center">ÚLTIMA COMPRA</th>
                <th className="py-4 px-4 text-center">AÇÕES</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-xs">
              {filteredCustomers.length > 0 ? (
                filteredCustomers.map((c) => {
                  const metrics = customerMetricsMap[c.name.toLowerCase().trim()] || { totalSpent: 0, purchaseCount: 0, lastPurchaseDate: '—' };
                  
                  return (
                    <tr key={c.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
                      
                      {/* Cliente & NIF */}
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-3">
                          <div className={`w-10 h-10 rounded-2xl flex items-center justify-center font-black text-xs shrink-0 shadow-xs ${
                            c.type === 'VIP'
                              ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                              : c.type === 'EMPRESA'
                              ? 'bg-purple-100 text-purple-800 dark:bg-purple-950/60 dark:text-purple-300'
                              : 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200'
                          }`}>
                            {c.name.charAt(0)}
                          </div>

                          <div>
                            <span 
                              onClick={() => handleOpenDetailsModal(c)}
                              className="font-extrabold text-slate-900 dark:text-white text-sm hover:text-blue-600 dark:hover:text-blue-400 transition-colors cursor-pointer block"
                            >
                              {c.name}
                            </span>
                            <span className="text-[10px] font-semibold text-slate-400 block">
                              NIF: {c.nif || '999999999'}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Contacto */}
                      <td className="py-4 px-4">
                        <p className="font-bold text-slate-800 dark:text-slate-200">{c.phone || '—'}</p>
                        {c.email && <p className="text-[10px] text-slate-400 truncate max-w-[140px]">{c.email}</p>}
                      </td>

                      {/* Região & Endereço */}
                      <td className="py-4 px-4">
                        <p className="font-bold text-slate-700 dark:text-slate-300">{c.region || 'Luanda'}</p>
                        <p className="text-[10px] text-slate-400 truncate max-w-[160px]">{c.address || '—'}</p>
                      </td>

                      {/* Classificação */}
                      <td className="py-4 px-4">
                        <div className="flex flex-col gap-1 items-start">
                          <span className={`px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider ${
                            c.type === 'VIP' 
                              ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300' 
                              : c.type === 'EMPRESA'
                              ? 'bg-purple-100 text-purple-800 dark:bg-purple-950/60 dark:text-purple-300'
                              : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                          }`}>
                            {c.type || 'NORMAL'}
                          </span>

                          <span className={`px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider ${
                            c.status === 'ATIVO' 
                              ? 'text-emerald-600 dark:text-emerald-400' 
                              : c.status === 'INADIMPLENTE'
                              ? 'text-rose-600 dark:text-rose-400'
                              : 'text-slate-400'
                          }`}>
                            • {c.status || 'ATIVO'}
                          </span>
                        </div>
                      </td>

                      {/* Total Gasto */}
                      <td className="py-4 px-4 text-right">
                        <span className="font-black text-slate-900 dark:text-white text-sm block">
                          {metrics.totalSpent.toLocaleString()} Kz
                        </span>
                        <span className="text-[10px] text-slate-400 font-bold block">
                          {metrics.purchaseCount} compra(s)
                        </span>
                      </td>

                      {/* Dívida Atual */}
                      <td className="py-4 px-4 text-right">
                        {c.currentDebt > 0 ? (
                          <div>
                            <span className="font-black text-rose-600 dark:text-rose-400 text-sm block">
                              {c.currentDebt.toLocaleString()} Kz
                            </span>
                            <span className="text-[10px] text-rose-500 font-extrabold block">
                              Dívida Vencida
                            </span>
                          </div>
                        ) : (
                          <span className="text-slate-400 font-bold text-xs">—</span>
                        )}
                      </td>

                      {/* Última Compra */}
                      <td className="py-4 px-4 text-center">
                        <span className="font-bold text-slate-600 dark:text-slate-400">
                          {metrics.lastPurchaseDate}
                        </span>
                      </td>

                      {/* Ações */}
                      <td className="py-4 px-4 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          
                          {/* Details / Eye */}
                          <button
                            onClick={() => handleOpenDetailsModal(c)}
                            className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-blue-50 text-slate-600 hover:text-blue-600 dark:text-slate-300 dark:hover:bg-blue-950/40 transition-colors cursor-pointer"
                            title="Ver perfil completo e histórico"
                          >
                            <Eye className="w-4 h-4" />
                          </button>

                          {/* Settle Debt / DollarSign */}
                          {c.currentDebt > 0 && (
                            <button
                              onClick={() => handleOpenPaymentModal(c)}
                              className="p-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 hover:bg-emerald-100 text-emerald-600 dark:text-emerald-400 transition-colors cursor-pointer"
                              title="Amortizar dívida / Registrar Pagamento"
                            >
                              <DollarSign className="w-4 h-4" />
                            </button>
                          )}

                          {/* Edit / Manager or Admin */}
                          {(userRole === 'ADMIN' || userRole === 'MANAGER') && (
                            <button
                              onClick={() => handleOpenEditModal(c)}
                              className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-600 dark:text-slate-300 transition-colors cursor-pointer"
                              title="Editar cliente"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                          )}

                          {/* Delete / Admin Only */}
                          {userRole === 'ADMIN' && (
                            <button
                              onClick={() => handleDeleteCustomer(c)}
                              className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-rose-50 text-slate-400 hover:text-rose-600 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
                              title="Eliminar cliente"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}

                        </div>
                      </td>

                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400">
                    <Users className="w-8 h-8 mx-auto mb-2 opacity-40" />
                    <p className="font-bold text-xs">Nenhum cliente encontrado com os filtros selecionados.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

      </div>

      {/* Customer Form Modal (Create / Edit) */}
      <CustomerFormModal
        isOpen={isFormModalOpen}
        onClose={() => setIsFormModalOpen(false)}
        customerToEdit={customerToEdit}
        activeBranch={activeBranch}
      />

      {/* Customer Details & History Modal */}
      <CustomerDetailsModal
        isOpen={isDetailsModalOpen}
        onClose={() => setIsDetailsModalOpen(false)}
        customer={selectedCustomerForDetails}
        onEditCustomer={handleOpenEditModal}
        userRole={userRole}
      />

      {/* Payment & Debt Settle Modal */}
      <CustomerPaymentModal
        isOpen={isPaymentModalOpen}
        onClose={() => setIsPaymentModalOpen(false)}
        customer={selectedCustomerForPayment}
      />

    </div>
  );
};

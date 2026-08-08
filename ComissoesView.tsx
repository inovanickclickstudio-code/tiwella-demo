import React, { useState, useMemo } from 'react';
import { 
  Award, 
  DollarSign, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  Filter, 
  Search, 
  Download, 
  Printer, 
  UserCheck, 
  TrendingUp, 
  ShieldAlert, 
  Plus, 
  Sliders, 
  FileSpreadsheet, 
  ChevronRight,
  Sparkles,
  ArrowUpDown,
  RefreshCw,
  Building,
  Check,
  AlertCircle
} from 'lucide-react';
import { useERP } from '../context/ERPContext';
import { Commission } from '../types';

export const ComissoesView: React.FC = () => {
  const { 
    commissions, 
    employees, 
    auditLogs,
    companyConfig, 
    payCommissions, 
    updateEmployeeCommissionRate, 
    cancelCommission,
    showToast 
  } = useERP();

  // Active sub-tab state
  const [activeSubTab, setActiveSubTab] = useState<'historico' | 'ranking' | 'regras' | 'auditoria'>('historico');

  // Filters state
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'PENDING' | 'AVAILABLE' | 'PAID' | 'CANCELLED'>('ALL');
  const [sellerFilter, setSellerFilter] = useState<string>('ALL');

  // Selection state for batch payment
  const [selectedCommIds, setSelectedCommIds] = useState<string[]>([]);

  // Payment Modal state
  const [isPayModalOpen, setIsPayModalOpen] = useState(false);
  const [modalSeller, setModalSeller] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState<'TRANSFERENCIA' | 'DINHEIRO' | 'MULTICAIXA'>('TRANSFERENCIA');
  const [paymentNotes, setPaymentNotes] = useState('');
  const [paidBy, setPaidBy] = useState('Administrador');

  // Rate Config Modal State
  const [editingEmployeeId, setEditingEmployeeId] = useState<string | null>(null);
  const [newRateValue, setNewRateValue] = useState<number>(5);

  // PDF Print Modal State
  const [isPdfModalOpen, setIsPdfModalOpen] = useState(false);

  // Filtered Commissions
  const filteredCommissions = useMemo(() => {
    return commissions.filter(comm => {
      const matchesSearch = 
        comm.sellerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        comm.saleNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
        comm.productName.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesStatus = statusFilter === 'ALL' || comm.status === statusFilter;
      const matchesSeller = sellerFilter === 'ALL' || comm.sellerName === sellerFilter;

      return matchesSearch && matchesStatus && matchesSeller;
    });
  }, [commissions, searchTerm, statusFilter, sellerFilter]);

  // Metrics Calculation
  const totalAccumulated = useMemo(() => {
    return commissions
      .filter(c => c.status !== 'CANCELLED')
      .reduce((acc, c) => acc + c.commissionAmount, 0);
  }, [commissions]);

  const totalAvailable = useMemo(() => {
    return commissions
      .filter(c => c.status === 'AVAILABLE')
      .reduce((acc, c) => acc + c.commissionAmount, 0);
  }, [commissions]);

  const totalPending = useMemo(() => {
    return commissions
      .filter(c => c.status === 'PENDING')
      .reduce((acc, c) => acc + c.commissionAmount, 0);
  }, [commissions]);

  const totalPaid = useMemo(() => {
    return commissions
      .filter(c => c.status === 'PAID')
      .reduce((acc, c) => acc + c.commissionAmount, 0);
  }, [commissions]);

  // Sellers List for filters
  const uniqueSellers = useMemo(() => {
    const set = new Set<string>();
    commissions.forEach(c => set.add(c.sellerName));
    return Array.from(set);
  }, [commissions]);

  // Ranking data calculation
  const sellerRanking = useMemo(() => {
    const map = new Map<string, {
      sellerName: string;
      totalSalesVolume: number;
      totalCommission: number;
      availableCommission: number;
      salesCount: number;
      itemsCount: number;
    }>();

    commissions.forEach(c => {
      if (c.status === 'CANCELLED') return;
      const existing = map.get(c.sellerName) || {
        sellerName: c.sellerName,
        totalSalesVolume: 0,
        totalCommission: 0,
        availableCommission: 0,
        salesCount: 0,
        itemsCount: 0
      };

      existing.totalSalesVolume += c.saleAmount;
      existing.totalCommission += c.commissionAmount;
      if (c.status === 'AVAILABLE') {
        existing.availableCommission += c.commissionAmount;
      }
      existing.itemsCount += c.quantity;
      existing.salesCount += 1;

      map.set(c.sellerName, existing);
    });

    return Array.from(map.values()).sort((a, b) => b.totalCommission - a.totalCommission);
  }, [commissions]);

  // Batch Selection Handler
  const toggleSelectAllAvailable = () => {
    const availableIds = filteredCommissions.filter(c => c.status === 'AVAILABLE').map(c => c.id);
    if (selectedCommIds.length === availableIds.length && availableIds.length > 0) {
      setSelectedCommIds([]);
    } else {
      setSelectedCommIds(availableIds);
    }
  };

  const toggleSelectOne = (id: string) => {
    setSelectedCommIds(prev => 
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  // Open Payment Modal
  const handleOpenPayModal = (sellerName?: string) => {
    if (sellerName) {
      setModalSeller(sellerName);
      const sellerAvailableIds = commissions
        .filter(c => c.sellerName === sellerName && c.status === 'AVAILABLE')
        .map(c => c.id);
      setSelectedCommIds(sellerAvailableIds);
    } else {
      setModalSeller('ALL');
    }

    if (selectedCommIds.length === 0 && !sellerName) {
      // Auto select all available
      const allAvailable = commissions.filter(c => c.status === 'AVAILABLE').map(c => c.id);
      if (allAvailable.length === 0) {
        showToast('Não existem comissões no estado DISPONÍVEL para pagamento.', 'info');
        return;
      }
      setSelectedCommIds(allAvailable);
    }

    setIsPayModalOpen(true);
  };

  // Process Batch Payment Submission
  const handleConfirmPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedCommIds.length === 0) {
      showToast('Selecione pelo menos uma comissão disponível.', 'error');
      return;
    }

    payCommissions(selectedCommIds, paymentMethod, paymentNotes, paidBy);
    setIsPayModalOpen(false);
    setSelectedCommIds([]);
    setPaymentNotes('');
  };

  // Export CSV
  const handleExportCSV = () => {
    const headers = ['Vendedor', 'Factura', 'Produto', 'Qtd', 'Valor Venda (Kz)', 'Taxa (%)', 'Comissão (Kz)', 'Estado', 'Data'];
    const rows = filteredCommissions.map(c => [
      `"${c.sellerName}"`,
      `"${c.saleNumber}"`,
      `"${c.productName}"`,
      c.quantity,
      c.saleAmount,
      c.commissionRate,
      c.commissionAmount,
      c.status,
      `"${new Date(c.createdAt).toLocaleDateString()}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Comissoes_TIWELLA_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Relatório CSV exportado com sucesso!', 'success');
  };

  // Modal target commissions total
  const selectedCommissionsTotal = useMemo(() => {
    return commissions
      .filter(c => selectedCommIds.includes(c.id))
      .reduce((acc, c) => acc + c.commissionAmount, 0);
  }, [commissions, selectedCommIds]);

  return (
    <div className="p-6 lg:p-8 space-y-8 max-w-7xl mx-auto animate-in fade-in duration-200">
      
      {/* Top Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#ff5722] to-amber-500 text-white flex items-center justify-center font-black shadow-lg shadow-orange-500/20">
              <Award className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-3xl lg:text-4xl font-black text-slate-900 dark:text-white tracking-tight uppercase">
                GESTÃO DE COMISSÕES
              </h1>
              <p className="text-xs font-semibold text-slate-400 mt-0.5">
                Regras de incentivo, cálculo em tempo real, liquidação e integração com RH.
              </p>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => handleOpenPayModal()}
            className="px-5 py-3 rounded-2xl bg-[#ff5722] hover:bg-[#e64a19] text-white font-extrabold text-xs uppercase tracking-wider flex items-center gap-2 shadow-lg shadow-orange-500/20 cursor-pointer transition-all active:scale-95"
          >
            <DollarSign className="w-4 h-4" />
            <span>Processar Pagamento</span>
          </button>

          <button
            onClick={() => setActiveSubTab('regras')}
            className="px-4 py-3 rounded-2xl bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 text-white font-extrabold text-xs uppercase tracking-wider flex items-center gap-2 shadow-sm cursor-pointer transition-all"
          >
            <Sliders className="w-4 h-4 text-amber-400" />
            <span>Configurar Regras</span>
          </button>

          <button
            onClick={() => setIsPdfModalOpen(true)}
            className="px-4 py-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 font-extrabold text-xs uppercase tracking-wider flex items-center gap-2 shadow-sm cursor-pointer transition-all"
          >
            <Printer className="w-4 h-4 text-blue-500" />
            <span>Imprimir PDF</span>
          </button>
        </div>
      </div>

      {/* Metric Cards - 4 Columns Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        
        {/* Total Acumulado */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm relative overflow-hidden flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-extrabold text-slate-400 uppercase tracking-widest">
              TOTAL ACUMULADO
            </span>
            <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 flex items-center justify-center font-bold">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <div>
            <h3 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
              {totalAccumulated.toLocaleString('pt-AO', { minimumFractionDigits: 2 })} <span className="text-sm text-slate-400">Kz</span>
            </h3>
            <p className="text-[11px] font-semibold text-slate-400 mt-1">
              Volume total de comissões geradas
            </p>
          </div>
        </div>

        {/* Disponível para Pagamento */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-emerald-500/30 dark:border-emerald-500/20 shadow-sm relative overflow-hidden flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-extrabold text-emerald-600 dark:text-emerald-400 uppercase tracking-widest flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5" /> DISPONÍVEL
            </span>
            <div className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 flex items-center justify-center font-bold">
              <DollarSign className="w-5 h-5" />
            </div>
          </div>
          <div>
            <h3 className="text-2xl font-black text-emerald-600 dark:text-emerald-400 tracking-tight">
              {totalAvailable.toLocaleString('pt-AO', { minimumFractionDigits: 2 })} <span className="text-sm text-slate-400">Kz</span>
            </h3>
            <p className="text-[11px] font-semibold text-slate-400 mt-1">
              Liberadas após fatura liquidada
            </p>
          </div>
        </div>

        {/* Pendente */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-amber-500/30 dark:border-amber-500/20 shadow-sm relative overflow-hidden flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-extrabold text-amber-600 dark:text-amber-400 uppercase tracking-widest flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" /> PENDENTE
            </span>
            <div className="w-9 h-9 rounded-xl bg-amber-50 dark:bg-amber-950/50 text-amber-600 flex items-center justify-center font-bold">
              <Clock className="w-5 h-5" />
            </div>
          </div>
          <div>
            <h3 className="text-2xl font-black text-amber-600 dark:text-amber-400 tracking-tight">
              {totalPending.toLocaleString('pt-AO', { minimumFractionDigits: 2 })} <span className="text-sm text-slate-400">Kz</span>
            </h3>
            <p className="text-[11px] font-semibold text-slate-400 mt-1">
              Aguardando liquidação da venda
            </p>
          </div>
        </div>

        {/* Pago (Liquidado) */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm relative overflow-hidden flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-extrabold text-blue-600 dark:text-blue-400 uppercase tracking-widest">
              TOTAL PAGO
            </span>
            <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-900/40 text-blue-600 flex items-center justify-center font-bold">
              <UserCheck className="w-5 h-5" />
            </div>
          </div>
          <div>
            <h3 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
              {totalPaid.toLocaleString('pt-AO', { minimumFractionDigits: 2 })} <span className="text-sm text-slate-400">Kz</span>
            </h3>
            <p className="text-[11px] font-semibold text-slate-400 mt-1">
              Entregue aos funcionários
            </p>
          </div>
        </div>

      </div>

      {/* Sub-Tab Navigation Header */}
      <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-2 overflow-x-auto">
        <button
          onClick={() => setActiveSubTab('historico')}
          className={`px-5 py-3 rounded-2xl text-xs font-extrabold tracking-wider uppercase transition-all flex items-center gap-2 cursor-pointer ${
            activeSubTab === 'historico'
              ? 'bg-[#3b82f6] text-white shadow-md shadow-blue-500/20'
              : 'text-slate-500 hover:text-slate-900 dark:hover:text-white bg-white/50 dark:bg-slate-900/50'
          }`}
        >
          <Award className="w-4 h-4" />
          <span>Histórico de Comissões</span>
          <span className="ml-1 px-2 py-0.5 rounded-full text-[10px] bg-white/20 font-black">
            {commissions.length}
          </span>
        </button>

        <button
          onClick={() => setActiveSubTab('ranking')}
          className={`px-5 py-3 rounded-2xl text-xs font-extrabold tracking-wider uppercase transition-all flex items-center gap-2 cursor-pointer ${
            activeSubTab === 'ranking'
              ? 'bg-[#3b82f6] text-white shadow-md shadow-blue-500/20'
              : 'text-slate-500 hover:text-slate-900 dark:hover:text-white bg-white/50 dark:bg-slate-900/50'
          }`}
        >
          <Sparkles className="w-4 h-4 text-amber-300" />
          <span>Ranking de Vendedores</span>
        </button>

        <button
          onClick={() => setActiveSubTab('regras')}
          className={`px-5 py-3 rounded-2xl text-xs font-extrabold tracking-wider uppercase transition-all flex items-center gap-2 cursor-pointer ${
            activeSubTab === 'regras'
              ? 'bg-[#3b82f6] text-white shadow-md shadow-blue-500/20'
              : 'text-slate-500 hover:text-slate-900 dark:hover:text-white bg-white/50 dark:bg-slate-900/50'
          }`}
        >
          <Sliders className="w-4 h-4" />
          <span>Regras por Vendedor</span>
        </button>

        <button
          onClick={() => setActiveSubTab('auditoria')}
          className={`px-5 py-3 rounded-2xl text-xs font-extrabold tracking-wider uppercase transition-all flex items-center gap-2 cursor-pointer ${
            activeSubTab === 'auditoria'
              ? 'bg-[#3b82f6] text-white shadow-md shadow-blue-500/20'
              : 'text-slate-500 hover:text-slate-900 dark:hover:text-white bg-white/50 dark:bg-slate-900/50'
          }`}
        >
          <ShieldAlert className="w-4 h-4 text-emerald-400" />
          <span>Auditoria & Registos</span>
        </button>
      </div>

      {/* SUB-TAB 1: HISTÓRICO DE COMISSÕES */}
      {activeSubTab === 'historico' && (
        <div className="space-y-6">
          
          {/* Search & Filter Bar */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200/80 dark:border-slate-800 shadow-sm flex flex-col lg:flex-row items-center justify-between gap-4">
            
            {/* Search Box */}
            <div className="relative w-full lg:w-80">
              <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Pesquisar por vendedor, factura, produto..."
                className="w-full pl-11 pr-4 py-3 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-2xl text-xs font-semibold text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Filter Dropdowns */}
            <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto justify-end">
              
              {/* Status Filter */}
              <div className="flex items-center gap-2">
                <Filter className="w-4 h-4 text-slate-400" />
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as any)}
                  className="px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl text-xs font-extrabold text-slate-700 dark:text-slate-200 outline-none"
                >
                  <option value="ALL">TODOS OS ESTADOS</option>
                  <option value="AVAILABLE">DISPONÍVEL</option>
                  <option value="PENDING">PENDENTE</option>
                  <option value="PAID">PAGO</option>
                  <option value="CANCELLED">CANCELADO</option>
                </select>
              </div>

              {/* Seller Filter */}
              <select
                value={sellerFilter}
                onChange={(e) => setSellerFilter(e.target.value)}
                className="px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl text-xs font-extrabold text-slate-700 dark:text-slate-200 outline-none"
              >
                <option value="ALL">TODOS OS VENDEDORES</option>
                {uniqueSellers.map(s => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>

              {/* Export CSV Button */}
              <button
                onClick={handleExportCSV}
                className="px-4 py-3 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-200 rounded-2xl font-extrabold text-xs flex items-center gap-2 cursor-pointer transition-all"
              >
                <Download className="w-4 h-4" />
                <span>CSV</span>
              </button>

            </div>

          </div>

          {/* Batch Actions Bar when items selected */}
          {selectedCommIds.length > 0 && (
            <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl flex items-center justify-between text-xs animate-in fade-in duration-200">
              <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400 font-extrabold">
                <Check className="w-4 h-4" />
                <span>{selectedCommIds.length} comissão(ões) selecionada(s) — Total: <strong>{selectedCommissionsTotal.toLocaleString()} Kz</strong></span>
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={() => handleOpenPayModal()}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-extrabold uppercase tracking-wider text-[11px] shadow-sm cursor-pointer"
                >
                  PAGAR SELECIONADAS ({selectedCommissionsTotal.toLocaleString()} Kz)
                </button>
                <button
                  onClick={() => setSelectedCommIds([])}
                  className="text-slate-500 hover:text-slate-700 font-bold text-[11px]"
                >
                  Limpar Seleção
                </button>
              </div>
            </div>
          )}

          {/* Table Container */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-[10px] font-black uppercase text-slate-400 tracking-wider">
                    <th className="p-4 w-10 text-center">
                      <input
                        type="checkbox"
                        onChange={toggleSelectAllAvailable}
                        checked={
                          selectedCommIds.length > 0 &&
                          selectedCommIds.length === filteredCommissions.filter(c => c.status === 'AVAILABLE').length
                        }
                        className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                      />
                    </th>
                    <th className="p-4">VENDEDOR</th>
                    <th className="p-4">FACTURA</th>
                    <th className="p-4">PRODUTO & QTD</th>
                    <th className="p-4 text-right">VALOR VENDA</th>
                    <th className="p-4 text-center">TAXA</th>
                    <th className="p-4 text-right">COMISSÃO</th>
                    <th className="p-4 text-center">ESTADO</th>
                    <th className="p-4 text-center">ACÇÕES</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-semibold text-slate-700 dark:text-slate-200">
                  {filteredCommissions.length === 0 ? (
                    <tr>
                      <td colSpan={9} className="p-8 text-center text-slate-400 font-bold">
                        Nenhuma comissão encontrada com os filtros selecionados.
                      </td>
                    </tr>
                  ) : (
                    filteredCommissions.map((comm) => {
                      const isSelected = selectedCommIds.includes(comm.id);

                      return (
                        <tr 
                          key={comm.id}
                          className={`hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors ${
                            isSelected ? 'bg-emerald-50/40 dark:bg-emerald-950/20' : ''
                          }`}
                        >
                          <td className="p-4 text-center">
                            {comm.status === 'AVAILABLE' ? (
                              <input
                                type="checkbox"
                                checked={isSelected}
                                onChange={() => toggleSelectOne(comm.id)}
                                className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500 cursor-pointer"
                              />
                            ) : (
                              <span className="text-slate-300 dark:text-slate-700">-</span>
                            )}
                          </td>

                          <td className="p-4 font-black text-slate-900 dark:text-white">
                            {comm.sellerName}
                          </td>

                          <td className="p-4 font-mono font-bold text-blue-600 dark:text-blue-400">
                            {comm.saleNumber}
                          </td>

                          <td className="p-4">
                            <span className="font-bold text-slate-900 dark:text-white block truncate max-w-[200px]">
                              {comm.productName}
                            </span>
                            <span className="text-[10px] text-slate-400 font-semibold">
                              {comm.quantity} unidade(s)
                            </span>
                          </td>

                          <td className="p-4 text-right font-bold text-slate-900 dark:text-white">
                            {comm.saleAmount.toLocaleString('pt-AO')} Kz
                          </td>

                          <td className="p-4 text-center">
                            <span className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-[11px] font-black text-slate-700 dark:text-slate-300">
                              {comm.commissionRate}%
                            </span>
                          </td>

                          <td className="p-4 text-right font-black text-emerald-600 dark:text-emerald-400">
                            +{comm.commissionAmount.toLocaleString('pt-AO', { minimumFractionDigits: 2 })} Kz
                          </td>

                          <td className="p-4 text-center">
                            {comm.status === 'AVAILABLE' && (
                              <span className="px-3 py-1 rounded-full text-[10px] font-extrabold bg-emerald-500/10 text-emerald-600 border border-emerald-500/30 uppercase tracking-wider">
                                DISPONÍVEL
                              </span>
                            )}
                            {comm.status === 'PENDING' && (
                              <span className="px-3 py-1 rounded-full text-[10px] font-extrabold bg-amber-500/10 text-amber-600 border border-amber-500/30 uppercase tracking-wider">
                                PENDENTE
                              </span>
                            )}
                            {comm.status === 'PAID' && (
                              <span className="px-3 py-1 rounded-full text-[10px] font-extrabold bg-blue-500/10 text-blue-600 border border-blue-500/30 uppercase tracking-wider">
                                PAGO
                              </span>
                            )}
                            {comm.status === 'CANCELLED' && (
                              <span className="px-3 py-1 rounded-full text-[10px] font-extrabold bg-rose-500/10 text-rose-600 border border-rose-500/30 uppercase tracking-wider">
                                CANCELADO
                              </span>
                            )}
                          </td>

                          <td className="p-4 text-center space-x-1">
                            {comm.status === 'AVAILABLE' && (
                              <button
                                onClick={() => handleOpenPayModal(comm.sellerName)}
                                className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-[10px] font-extrabold uppercase tracking-wider cursor-pointer shadow-sm"
                              >
                                Pagar
                              </button>
                            )}

                            {comm.status !== 'CANCELLED' && comm.status !== 'PAID' && (
                              <button
                                onClick={() => cancelCommission(comm.id, 'Anulado pelo gestor')}
                                className="p-1.5 text-slate-400 hover:text-rose-600 transition-colors"
                                title="Cancelar comissão"
                              >
                                <XCircle className="w-4 h-4" />
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      )}

      {/* SUB-TAB 2: RANKING DE VENDEDORES */}
      {activeSubTab === 'ranking' && (
        <div className="space-y-8 animate-in fade-in duration-200">
          
          {/* Top 3 Podium Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* 1st Place */}
            {sellerRanking[0] && (
              <div className="bg-gradient-to-br from-amber-500/10 via-amber-500/5 to-transparent border-2 border-amber-500/40 rounded-3xl p-6 text-center relative overflow-hidden shadow-xl space-y-4">
                <div className="absolute top-3 right-3 px-3 py-1 bg-amber-500 text-slate-950 font-black text-[10px] rounded-full uppercase tracking-wider">
                  🥇 1º LUGAR
                </div>

                <div className="w-16 h-16 rounded-full bg-amber-500 text-slate-950 font-black text-2xl flex items-center justify-center mx-auto shadow-lg shadow-amber-500/30">
                  {sellerRanking[0].sellerName.charAt(0)}
                </div>

                <div>
                  <h3 className="text-xl font-black text-slate-900 dark:text-white">
                    {sellerRanking[0].sellerName}
                  </h3>
                  <span className="text-xs font-bold text-amber-600 dark:text-amber-400 uppercase">
                    Líder de Vendas
                  </span>
                </div>

                <div className="pt-4 border-t border-amber-500/20 grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase block">Total Vendido</span>
                    <p className="font-black text-slate-900 dark:text-white">{sellerRanking[0].totalSalesVolume.toLocaleString()} Kz</p>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase block">Comissão Gerada</span>
                    <p className="font-black text-emerald-600 dark:text-emerald-400">{sellerRanking[0].totalCommission.toLocaleString()} Kz</p>
                  </div>
                </div>
              </div>
            )}

            {/* 2nd Place */}
            {sellerRanking[1] && (
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 text-center relative overflow-hidden shadow-sm space-y-4">
                <div className="absolute top-3 right-3 px-3 py-1 bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-black text-[10px] rounded-full uppercase tracking-wider">
                  🥈 2º LUGAR
                </div>

                <div className="w-14 h-14 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-black text-xl flex items-center justify-center mx-auto">
                  {sellerRanking[1].sellerName.charAt(0)}
                </div>

                <div>
                  <h3 className="text-lg font-black text-slate-900 dark:text-white">
                    {sellerRanking[1].sellerName}
                  </h3>
                  <span className="text-xs font-bold text-slate-400 uppercase">
                    Segundo Colocado
                  </span>
                </div>

                <div className="pt-4 border-t border-slate-100 dark:border-slate-800 grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase block">Total Vendido</span>
                    <p className="font-black text-slate-900 dark:text-white">{sellerRanking[1].totalSalesVolume.toLocaleString()} Kz</p>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase block">Comissão</span>
                    <p className="font-black text-emerald-600 dark:text-emerald-400">{sellerRanking[1].totalCommission.toLocaleString()} Kz</p>
                  </div>
                </div>
              </div>
            )}

            {/* 3rd Place */}
            {sellerRanking[2] && (
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 text-center relative overflow-hidden shadow-sm space-y-4">
                <div className="absolute top-3 right-3 px-3 py-1 bg-orange-100 dark:bg-orange-950/50 text-orange-700 dark:text-orange-400 font-black text-[10px] rounded-full uppercase tracking-wider">
                  🥉 3º LUGAR
                </div>

                <div className="w-14 h-14 rounded-full bg-orange-100 dark:bg-orange-950/50 text-orange-700 dark:text-orange-400 font-black text-xl flex items-center justify-center mx-auto">
                  {sellerRanking[2].sellerName.charAt(0)}
                </div>

                <div>
                  <h3 className="text-lg font-black text-slate-900 dark:text-white">
                    {sellerRanking[2].sellerName}
                  </h3>
                  <span className="text-xs font-bold text-slate-400 uppercase">
                    Terceiro Colocado
                  </span>
                </div>

                <div className="pt-4 border-t border-slate-100 dark:border-slate-800 grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase block">Total Vendido</span>
                    <p className="font-black text-slate-900 dark:text-white">{sellerRanking[2].totalSalesVolume.toLocaleString()} Kz</p>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase block">Comissão</span>
                    <p className="font-black text-emerald-600 dark:text-emerald-400">{sellerRanking[2].totalCommission.toLocaleString()} Kz</p>
                  </div>
                </div>
              </div>
            )}

          </div>

          {/* Full Leaderboard Table */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-slate-100 dark:border-slate-800">
              <h3 className="font-black text-lg text-slate-900 dark:text-white uppercase tracking-tight">
                Tabela de Desempenho dos Vendedores
              </h3>
              <p className="text-xs font-semibold text-slate-400">
                Ordenado por maior volume de comissões geradas no período
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-[10px] font-black uppercase text-slate-400 tracking-wider">
                    <th className="p-4 w-12 text-center">POS.</th>
                    <th className="p-4">VENDEDOR</th>
                    <th className="p-4 text-center">ITENS VENDIDOS</th>
                    <th className="p-4 text-right">TOTAL EM VENDAS</th>
                    <th className="p-4 text-right">COMISSÃO GERADA</th>
                    <th className="p-4 text-right">DISPONÍVEL PARA SAQUE</th>
                    <th className="p-4 text-center">ACÇÃO</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-semibold text-slate-700 dark:text-slate-200">
                  {sellerRanking.map((rank, index) => (
                    <tr key={`${rank.sellerName}-${index}`} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="p-4 text-center font-black text-slate-900 dark:text-white">
                        {index === 0 ? '🥇 1' : index === 1 ? '🥈 2' : index === 2 ? '🥉 3' : `#${index + 1}`}
                      </td>
                      <td className="p-4 font-extrabold text-slate-900 dark:text-white">
                        {rank.sellerName}
                      </td>
                      <td className="p-4 text-center font-bold">
                        {rank.itemsCount} un
                      </td>
                      <td className="p-4 text-right font-bold text-slate-900 dark:text-white">
                        {rank.totalSalesVolume.toLocaleString('pt-AO')} Kz
                      </td>
                      <td className="p-4 text-right font-black text-emerald-600 dark:text-emerald-400">
                        {rank.totalCommission.toLocaleString('pt-AO')} Kz
                      </td>
                      <td className="p-4 text-right font-black text-blue-600 dark:text-blue-400">
                        {rank.availableCommission.toLocaleString('pt-AO')} Kz
                      </td>
                      <td className="p-4 text-center">
                        <button
                          onClick={() => handleOpenPayModal(rank.sellerName)}
                          disabled={rank.availableCommission <= 0}
                          className="px-3 py-1.5 bg-[#ff5722] disabled:opacity-40 hover:bg-[#e64a19] text-white rounded-xl text-[10px] font-extrabold uppercase tracking-wider cursor-pointer"
                        >
                          Processar Pago
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      )}

      {/* SUB-TAB 3: REGRAS DE COMISSÃO POR FUNCIONÁRIO */}
      {activeSubTab === 'regras' && (
        <div className="space-y-6 animate-in fade-in duration-200">
          
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-2">
            <h3 className="font-black text-lg text-slate-900 dark:text-white uppercase tracking-tight">
              Configuração Individual de Percentagem (%)
            </h3>
            <p className="text-xs font-semibold text-slate-400">
              Defina a percentagem padrão de comissão aplicada automaticamente nas vendas feitas por cada vendedor no POS.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {employees.map((emp) => (
              <div 
                key={emp.id}
                className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4 flex flex-col justify-between"
              >
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-2xl bg-blue-50 dark:bg-blue-900/40 text-blue-600 font-extrabold flex items-center justify-center">
                    {emp.name.charAt(0)}
                  </div>
                  <span className="px-3 py-1 rounded-full text-[10px] font-black bg-blue-500/10 text-blue-600 uppercase">
                    {emp.role || 'VENDEDOR'}
                  </span>
                </div>

                <div>
                  <h4 className="font-extrabold text-base text-slate-900 dark:text-white">{emp.name}</h4>
                  <p className="text-xs text-slate-400">{emp.email}</p>
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
                  <span className="text-[10px] font-extrabold text-slate-400 uppercase block">
                    TAXA DE COMISSÃO ATUAL
                  </span>

                  {editingEmployeeId === emp.id ? (
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min="0"
                        max="100"
                        step="0.5"
                        value={newRateValue}
                        onChange={(e) => setNewRateValue(Number(e.target.value))}
                        className="w-24 px-3 py-2 bg-slate-50 dark:bg-slate-800 border rounded-xl text-xs font-black text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500"
                      />
                      <span className="font-bold text-xs">%</span>

                      <button
                        onClick={() => {
                          updateEmployeeCommissionRate(emp.id, newRateValue);
                          setEditingEmployeeId(null);
                        }}
                        className="px-3 py-2 bg-emerald-600 text-white rounded-xl font-bold text-xs cursor-pointer"
                      >
                        Salvar
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between">
                      <span className="text-2xl font-black text-[#ff5722]">
                        {emp.commissionRate || 5}%
                      </span>
                      <button
                        onClick={() => {
                          setEditingEmployeeId(emp.id);
                          setNewRateValue(emp.commissionRate || 5);
                        }}
                        className="text-xs font-extrabold text-blue-600 hover:underline cursor-pointer"
                      >
                        Alterar Taxa
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

        </div>
      )}

      {/* SUB-TAB 4: AUDITORIA */}
      {activeSubTab === 'auditoria' && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm overflow-hidden animate-in fade-in duration-200">
          <div className="p-6 border-b border-slate-100 dark:border-slate-800">
            <h3 className="font-black text-lg text-slate-900 dark:text-white uppercase tracking-tight">
              Registo de Auditoria de Comissões
            </h3>
            <p className="text-xs font-semibold text-slate-400">
              Rastreabilidade total das alterações, pagamentos e cálculos efetuados no sistema
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-[10px] font-black uppercase text-slate-400 tracking-wider">
                  <th className="p-4">DATA & HORA</th>
                  <th className="p-4">UTILIZADOR RESPON SÁVEL</th>
                  <th className="p-4">ACÇÃO</th>
                  <th className="p-4">DETALHES DO EVENTO</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-semibold text-slate-700 dark:text-slate-200">
                {auditLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="p-4 font-mono font-bold text-slate-500">
                      {log.timestamp}
                    </td>
                    <td className="p-4 font-black text-slate-900 dark:text-white">
                      {log.user}
                    </td>
                    <td className="p-4">
                      <span className="px-2.5 py-1 rounded-lg bg-blue-500/10 text-blue-600 font-extrabold text-[10px] uppercase">
                        {log.action}
                      </span>
                    </td>
                    <td className="p-4 text-slate-600 dark:text-slate-300">
                      {log.details}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MODAL: PROCESSAR PAGAMENTO */}
      {isPayModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 lg:p-8 max-w-lg w-full shadow-2xl space-y-6 text-left">
            
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center font-bold">
                  <DollarSign className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-black text-lg text-slate-900 dark:text-white uppercase tracking-tight">
                    Liquidar Comissões
                  </h3>
                  <p className="text-xs text-slate-400">Confirmação de pagamento e emissão de despesa</p>
                </div>
              </div>

              <button
                onClick={() => setIsPayModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleConfirmPayment} className="space-y-4">
              
              <div className="p-4 bg-emerald-50 dark:bg-emerald-950/40 rounded-2xl border border-emerald-500/30 text-center space-y-1">
                <span className="text-[10px] font-black text-emerald-600 uppercase tracking-widest block">
                  VALOR TOTAL A PAGAR
                </span>
                <p className="text-3xl font-black text-emerald-600 dark:text-emerald-400">
                  {selectedCommissionsTotal.toLocaleString('pt-AO', { minimumFractionDigits: 2 })} Kz
                </p>
                <p className="text-[11px] font-semibold text-slate-500">
                  Referente a {selectedCommIds.length} item(ns) de comissão selecionado(s)
                </p>
              </div>

              <div>
                <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block mb-1">
                  MÉTODO DE PAGAMENTO
                </label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value as any)}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border rounded-2xl text-xs font-bold text-slate-900 dark:text-white outline-none"
                >
                  <option value="TRANSFERENCIA">Transferência Bancária (Multicaixa Express)</option>
                  <option value="DINHEIRO">Dinheiro Vivo (Caixa)</option>
                  <option value="MULTICAIXA">Cartão Multicaixa / TPA</option>
                </select>
              </div>

              <div>
                <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block mb-1">
                  RESPONSÁVEL PELO PAGAMENTO
                </label>
                <input
                  type="text"
                  value={paidBy}
                  onChange={(e) => setPaidBy(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border rounded-2xl text-xs font-bold text-slate-900 dark:text-white outline-none"
                />
              </div>

              <div>
                <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block mb-1">
                  OBSERVAÇÃO / NOTA DE RECIBO
                </label>
                <textarea
                  rows={2}
                  value={paymentNotes}
                  onChange={(e) => setPaymentNotes(e.target.value)}
                  placeholder="Ex: Liquidação de comissões da 1ª quinzena de Agosto..."
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border rounded-2xl text-xs font-semibold text-slate-900 dark:text-white outline-none"
                />
              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsPayModalOpen(false)}
                  className="px-5 py-3 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-extrabold text-xs uppercase cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs uppercase tracking-wider cursor-pointer shadow-lg shadow-emerald-500/20"
                >
                  Confirmar e Registrar Pago
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

      {/* MODAL: RELATÓRIO PDF DE COMISSÕES */}
      {isPdfModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-md animate-in fade-in duration-200">
          <div className="bg-white text-slate-900 rounded-3xl p-8 max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl space-y-6 text-left">
            
            {/* Header for print */}
            <div className="flex items-center justify-between border-b-2 border-slate-900 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-[#ff5722] text-white flex items-center justify-center font-black text-2xl">
                  T
                </div>
                <div>
                  <h2 className="text-xl font-black uppercase tracking-tight">{companyConfig.name}</h2>
                  <p className="text-xs text-slate-600">NIF: {companyConfig.nif} | {companyConfig.address}</p>
                </div>
              </div>

              <div className="text-right">
                <span className="text-xs font-bold uppercase tracking-widest text-slate-500">RELATÓRIO OFICIAL</span>
                <h3 className="text-lg font-black text-slate-900 uppercase">EXTRATO DE COMISSÕES</h3>
                <p className="text-xs text-slate-500">Emissão: {new Date().toLocaleDateString()}</p>
              </div>
            </div>

            {/* Summary Box */}
            <div className="grid grid-cols-3 gap-4 p-4 bg-slate-100 rounded-2xl text-center text-xs">
              <div>
                <span className="font-bold text-slate-500 uppercase block">Total Acumulado</span>
                <p className="text-base font-black text-slate-900">{totalAccumulated.toLocaleString()} Kz</p>
              </div>
              <div>
                <span className="font-bold text-slate-500 uppercase block">Total Disponível</span>
                <p className="text-base font-black text-emerald-600">{totalAvailable.toLocaleString()} Kz</p>
              </div>
              <div>
                <span className="font-bold text-slate-500 uppercase block">Total Pago</span>
                <p className="text-base font-black text-blue-600">{totalPaid.toLocaleString()} Kz</p>
              </div>
            </div>

            {/* Detailed Table */}
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b-2 border-slate-900 text-[10px] font-black uppercase">
                  <th className="py-2">Vendedor</th>
                  <th className="py-2">Factura</th>
                  <th className="py-2">Produto</th>
                  <th className="py-2 text-right">Venda (Kz)</th>
                  <th className="py-2 text-center">Taxa</th>
                  <th className="py-2 text-right">Comissão (Kz)</th>
                  <th className="py-2 text-center">Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filteredCommissions.map((c) => (
                  <tr key={c.id}>
                    <td className="py-2.5 font-bold">{c.sellerName}</td>
                    <td className="py-2.5 font-mono">{c.saleNumber}</td>
                    <td className="py-2.5">{c.productName}</td>
                    <td className="py-2.5 text-right">{c.saleAmount.toLocaleString()} Kz</td>
                    <td className="py-2.5 text-center">{c.commissionRate}%</td>
                    <td className="py-2.5 text-right font-black">{c.commissionAmount.toLocaleString()} Kz</td>
                    <td className="py-2.5 text-center font-bold text-[10px]">{c.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Signature Area */}
            <div className="pt-12 grid grid-cols-2 gap-12 text-center text-xs font-bold text-slate-600">
              <div className="border-t border-slate-400 pt-2">
                Assinatura do Vendedor / Beneficiário
              </div>
              <div className="border-t border-slate-400 pt-2">
                Aprovação da Direcção Financeira
              </div>
            </div>

            <p className="text-[10px] text-center text-slate-400 font-semibold pt-4">
              Documento processado por computador via TIWELLA ERP.
            </p>

            {/* Modal Footer Controls */}
            <div className="pt-4 border-t border-slate-200 flex items-center justify-end gap-3 print:hidden">
              <button
                onClick={() => setIsPdfModalOpen(false)}
                className="px-5 py-2.5 rounded-xl bg-slate-200 text-slate-800 font-bold text-xs uppercase"
              >
                Fechar
              </button>
              <button
                onClick={() => window.print()}
                className="px-6 py-2.5 rounded-xl bg-[#ff5722] text-white font-extrabold text-xs uppercase tracking-wider flex items-center gap-2 shadow-lg"
              >
                <Printer className="w-4 h-4" />
                <span>Imprimir Documento</span>
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};

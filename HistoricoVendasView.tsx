import React, { useState, useMemo } from 'react';
import { 
  History, 
  Search, 
  Filter, 
  Calendar, 
  User, 
  Download, 
  FileSpreadsheet, 
  FileText, 
  ChevronRight, 
  Eye, 
  Printer, 
  CheckCircle2, 
  Clock, 
  XCircle, 
  CreditCard, 
  DollarSign, 
  ShoppingBag, 
  Users, 
  Sparkles,
  ArrowUpDown,
  Tag
} from 'lucide-react';
import { useERP } from '../context/ERPContext';
import { Sale } from '../types';
import { exportSalesHistoryPDF, exportInvoicePDF } from '../utils/pdfExport';
import { POSReceiptModal } from '../components/POSReceiptModal';
import * as XLSX from 'xlsx';

export const HistoricoVendasView: React.FC = () => {
  const { sales, companyConfig, customers, setActiveTab, showToast } = useERP();

  // Primary Tab: 'facturas' | 'clientes'
  const [viewMode, setViewMode] = useState<'facturas' | 'clientes'>('facturas');

  // Filter & Search States
  const [searchQuery, setSearchQuery] = useState('');
  const [dateFilter, setDateFilter] = useState<'tudo' | 'hoje' | '7d' | '30d' | 'mes_atual' | 'ano_atual'>('tudo');
  const [selectedDocType, setSelectedDocType] = useState<string>('TODOS');
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<string>('TODAS');
  const [selectedStatus, setSelectedStatus] = useState<string>('TODOS');
  const [selectedCustomerFilter, setSelectedCustomerFilter] = useState<string>('TODOS');

  // Modal State for viewing single sale detail
  const [selectedSaleDetail, setSelectedSaleDetail] = useState<Sale | null>(null);

  // Customer expansion state in 'clientes' tab
  const [expandedCustomerName, setExpandedCustomerName] = useState<string | null>(null);

  // Filter Logic
  const filteredSales = useMemo(() => {
    return sales.filter(s => {
      // Search query (invoice #, customer, seller, product name)
      const matchesSearch = 
        s.invoiceNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.clientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.sellerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.items.some(i => i.product.name.toLowerCase().includes(searchQuery.toLowerCase()));

      if (!matchesSearch) return false;

      // Document type filter
      if (selectedDocType !== 'TODOS' && (s.docType || 'FR') !== selectedDocType) {
        return false;
      }

      // Payment method filter
      if (selectedPaymentMethod !== 'TODAS' && !s.paymentMethod.toUpperCase().includes(selectedPaymentMethod.toUpperCase())) {
        return false;
      }

      // Status filter
      if (selectedStatus !== 'TODOS' && s.status.toUpperCase() !== selectedStatus.toUpperCase()) {
        return false;
      }

      // Customer filter
      if (selectedCustomerFilter !== 'TODOS' && s.clientName.toLowerCase() !== selectedCustomerFilter.toLowerCase()) {
        return false;
      }

      // Date filter
      if (dateFilter === 'hoje') {
        const todayStr = '2026-08-04'; // current sim date
        if (s.date !== todayStr && !s.date.startsWith(todayStr)) return false;
      } else if (dateFilter === '7d') {
        const saleTime = new Date(s.date).getTime();
        const nowTime = new Date('2026-08-04').getTime();
        if (nowTime - saleTime > 7 * 24 * 60 * 60 * 1000) return false;
      } else if (dateFilter === '30d') {
        const saleTime = new Date(s.date).getTime();
        const nowTime = new Date('2026-08-04').getTime();
        if (nowTime - saleTime > 30 * 24 * 60 * 60 * 1000) return false;
      } else if (dateFilter === 'mes_atual') {
        if (!s.date.startsWith('2026-08')) return false;
      } else if (dateFilter === 'ano_atual') {
        if (!s.date.startsWith('2026')) return false;
      }

      return true;
    });
  }, [sales, searchQuery, dateFilter, selectedPaymentMethod, selectedStatus, selectedCustomerFilter]);

  // Aggregate KPI Calculations
  const kpiTotalSales = filteredSales.length;
  const kpiTotalRevenue = filteredSales.reduce((acc, s) => acc + s.total, 0);
  const kpiAverageTicket = kpiTotalSales > 0 ? Math.round(kpiTotalRevenue / kpiTotalSales) : 0;
  const kpiTotalItems = filteredSales.reduce((acc, s) => acc + s.items.reduce((iAcc, item) => iAcc + item.quantity, 0), 0);

  // Grouped Sales by Customer for 'clientes' view ("Ver o cliente que comprou tudo")
  const groupedByCustomer = useMemo(() => {
    const map = new Map<string, {
      clientName: string;
      totalSpent: number;
      totalPurchases: number;
      sales: Sale[];
      topProductsBought: { name: string; qty: number }[];
    }>();

    filteredSales.forEach(s => {
      const nameKey = s.clientName.trim() || 'CONSUMIDOR FINAL';
      const existing = map.get(nameKey) || {
        clientName: nameKey,
        totalSpent: 0,
        totalPurchases: 0,
        sales: [],
        topProductsBought: []
      };

      existing.totalSpent += s.total;
      existing.totalPurchases += 1;
      existing.sales.push(s);

      map.set(nameKey, existing);
    });

    // Compute top products for each customer
    map.forEach((custData) => {
      const prodMap = new Map<string, number>();
      custData.sales.forEach(s => {
        s.items.forEach(item => {
          const prevQty = prodMap.get(item.product.name) || 0;
          prodMap.set(item.product.name, prevQty + item.quantity);
        });
      });

      const sortedProds = Array.from(prodMap.entries())
        .map(([name, qty]) => ({ name, qty }))
        .sort((a, b) => b.qty - a.qty);

      custData.topProductsBought = sortedProds.slice(0, 5);
    });

    return Array.from(map.values()).sort((a, b) => b.totalSpent - a.totalSpent);
  }, [filteredSales]);

  // Unique client names list for dropdown filter
  const uniqueClientNames = useMemo(() => {
    const set = new Set<string>();
    sales.forEach(s => {
      if (s.clientName) set.add(s.clientName);
    });
    return Array.from(set).sort();
  }, [sales]);

  // Export handlers
  const handleExportPDF = () => {
    exportSalesHistoryPDF(filteredSales, companyConfig, `Filtro: ${dateFilter.toUpperCase()}`);
    showToast('Histórico de Vendas exportado em PDF com sucesso!');
  };

  const handleExportExcel = () => {
    const dataForExcel = filteredSales.map(s => ({
      'Factura #': s.invoiceNumber,
      'Data': s.date,
      'Cliente': s.clientName,
      'Vendedor': s.sellerName,
      'Forma de Pagamento': s.paymentMethod,
      'Quantidade Itens': s.items.reduce((acc, i) => acc + i.quantity, 0),
      'Subtotal (Kz)': s.subtotal,
      'Desconto (Kz)': s.globalDiscount,
      'Total Pago (Kz)': s.total,
      'Estado': s.status
    }));

    const worksheet = XLSX.utils.json_to_sheet(dataForExcel);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Historico_Vendas');
    XLSX.writeFile(workbook, `Historico_Vendas_TIWELLA_${new Date().toISOString().slice(0, 10)}.xlsx`);
    showToast('Histórico de Vendas exportado para Excel com sucesso!');
  };

  return (
    <div className="p-6 lg:p-8 space-y-8 max-w-7xl mx-auto animate-in fade-in duration-200">
      
      {/* Header Title & Top Navigation Actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 bg-blue-500/10 text-blue-600 dark:text-blue-400 rounded-xl">
              <History className="w-6 h-6" />
            </span>
            <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
              Histórico Geral de Vendas & Comprovativos
            </h1>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Consulte todas as operações do POS, pesquise por cliente, filtre por período e descarregue comprovativos oficiais em PDF.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => setActiveTab('vendas')}
            className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs rounded-xl shadow-md shadow-blue-500/20 transition-all flex items-center gap-2 cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Nova Venda POS</span>
          </button>

          <button
            onClick={handleExportPDF}
            className="px-4 py-2.5 bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 dark:hover:bg-slate-700 text-white font-extrabold text-xs rounded-xl shadow-sm transition-all flex items-center gap-2 cursor-pointer border border-slate-700"
          >
            <FileText className="w-4 h-4 text-blue-400" />
            <span>Exportar PDF</span>
          </button>

          <button
            onClick={handleExportExcel}
            className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs rounded-xl shadow-sm transition-all flex items-center gap-2 cursor-pointer"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>Excel</span>
          </button>
        </div>
      </div>

      {/* KPI Cards Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200/80 dark:border-slate-800 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
            <ShoppingBag className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">
              Total de Facturas
            </span>
            <span className="text-xl font-black text-slate-900 dark:text-white">
              {kpiTotalSales} <span className="text-xs font-semibold text-slate-400">venda(s)</span>
            </span>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200/80 dark:border-slate-800 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <DollarSign className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">
              Faturamento Total
            </span>
            <span className="text-xl font-black text-emerald-600 dark:text-emerald-400">
              {kpiTotalRevenue.toLocaleString('pt-AO')} <span className="text-xs font-semibold text-slate-400">Kz</span>
            </span>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200/80 dark:border-slate-800 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
            <CreditCard className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">
              Ticket Médio
            </span>
            <span className="text-xl font-black text-slate-900 dark:text-white">
              {kpiAverageTicket.toLocaleString('pt-AO')} <span className="text-xs font-semibold text-slate-400">Kz</span>
            </span>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200/80 dark:border-slate-800 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">
              Produtos Saídos
            </span>
            <span className="text-xl font-black text-slate-900 dark:text-white">
              {kpiTotalItems} <span className="text-xs font-semibold text-slate-400">unidades</span>
            </span>
          </div>
        </div>

      </div>

      {/* Main Container Card */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm p-6 space-y-6">
        
        {/* Switch Mode Tabs: Visão por Factura vs Visão por Cliente */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
          
          <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-2xl w-full sm:w-auto">
            <button
              onClick={() => setViewMode('facturas')}
              className={`flex-1 sm:flex-none px-5 py-2.5 rounded-xl font-extrabold text-xs transition-all cursor-pointer flex items-center gap-2 justify-center ${
                viewMode === 'facturas'
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <FileText className="w-4 h-4" />
              <span>Lista de Facturas ({filteredSales.length})</span>
            </button>

            <button
              onClick={() => setViewMode('clientes')}
              className={`flex-1 sm:flex-none px-5 py-2.5 rounded-xl font-extrabold text-xs transition-all cursor-pointer flex items-center gap-2 justify-center ${
                viewMode === 'clientes'
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Users className="w-4 h-4" />
              <span>Visão por Cliente ({groupedByCustomer.length})</span>
            </button>
          </div>

          <div className="text-xs font-semibold text-slate-500">
            A exibir <strong className="text-slate-900 dark:text-white">{filteredSales.length}</strong> de <strong className="text-slate-900 dark:text-white">{sales.length}</strong> registos
          </div>

        </div>

        {/* Filter Controls Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 bg-slate-50 dark:bg-slate-800/40 p-4 rounded-2xl border border-slate-200/60 dark:border-slate-700/50">
          
          {/* Search bar */}
          <div className="lg:col-span-1 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Pesquisar por N.º, Cliente, Vendedor..."
              className="w-full pl-10 pr-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Document Type Filter */}
          <div>
            <select
              value={selectedDocType}
              onChange={(e) => setSelectedDocType(e.target.value)}
              className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs font-bold text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="TODOS">Tipo de Fatura (Todas)</option>
              <option value="FR">Fatura Recibo (FR)</option>
              <option value="FT">Fatura A Prazo (FT)</option>
              <option value="FP">Fatura Proforma (FP)</option>
              <option value="POS">Recibo Térmico POS</option>
            </select>
          </div>

          {/* Date Filter */}
          <div>
            <select
              value={dateFilter}
              onChange={(e: any) => setDateFilter(e.target.value)}
              className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs font-bold text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="tudo">Todo o Histórico</option>
              <option value="hoje">Vendas de Hoje</option>
              <option value="7d">Últimos 7 dias</option>
              <option value="30d">Últimos 30 dias</option>
              <option value="mes_atual">Este Mês (Agosto 2026)</option>
              <option value="ano_atual">Ano de 2026</option>
            </select>
          </div>

          {/* Payment Method Filter */}
          <div>
            <select
              value={selectedPaymentMethod}
              onChange={(e) => setSelectedPaymentMethod(e.target.value)}
              className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs font-bold text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="TODAS">Forma Pagamento (Todas)</option>
              <option value="MULTICAIXA / TPA">Multicaixa / TPA</option>
              <option value="NUMERÁRIO (CASH)">Numerário (Cash)</option>
              <option value="TRANSFERÊNCIA">Transferência BANCÁRIA</option>
              <option value="CRÉDITO / A PRAZO">Crédito / A Prazo</option>
            </select>
          </div>

          {/* Customer Dropdown Filter */}
          <div>
            <select
              value={selectedCustomerFilter}
              onChange={(e) => setSelectedCustomerFilter(e.target.value)}
              className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs font-bold text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="TODOS">Filtrar por Cliente (Todos)</option>
              {uniqueClientNames.map(cName => (
                <option key={cName} value={cName}>{cName}</option>
              ))}
            </select>
          </div>

        </div>

        {/* VIEW MODE 1: LISTA DE FACTURAS */}
        {viewMode === 'facturas' && (
          <div className="overflow-x-auto rounded-2xl border border-slate-200/80 dark:border-slate-800">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 font-extrabold uppercase text-[10px] tracking-wider border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="py-3.5 px-4">Factura N.º</th>
                  <th className="py-3.5 px-4">Data / Hora</th>
                  <th className="py-3.5 px-4">Cliente</th>
                  <th className="py-3.5 px-4">Vendedor</th>
                  <th className="py-3.5 px-4">Pagamento</th>
                  <th className="py-3.5 px-4 text-center">Qtd Itens</th>
                  <th className="py-3.5 px-4 text-right">Valor Total</th>
                  <th className="py-3.5 px-4 text-center">Estado</th>
                  <th className="py-3.5 px-4 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-medium">
                {filteredSales.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="py-12 text-center text-slate-400">
                      Nenhuma venda encontrada com os filtros selecionados.
                    </td>
                  </tr>
                ) : (
                  filteredSales.map((sale) => (
                    <tr 
                      key={sale.id}
                      className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      <td className="py-3.5 px-4 font-black text-blue-600 dark:text-blue-400">
                        {sale.invoiceNumber}
                      </td>
                      <td className="py-3.5 px-4 text-slate-500 whitespace-nowrap">
                        {sale.date}
                      </td>
                      <td className="py-3.5 px-4 font-bold text-slate-900 dark:text-white">
                        {sale.clientName}
                      </td>
                      <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300">
                        {sale.sellerName}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                          <CreditCard className="w-3 h-3 text-blue-500" />
                          {sale.paymentMethod}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-center font-bold">
                        {sale.items.reduce((acc, i) => acc + i.quantity, 0)} un
                      </td>
                      <td className="py-3.5 px-4 text-right font-black text-slate-900 dark:text-white text-sm">
                        {sale.total.toLocaleString('pt-AO')} Kz
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-extrabold ${
                          sale.status === 'PAGO' 
                            ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400'
                            : 'bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-400'
                        }`}>
                          <CheckCircle2 className="w-3 h-3" />
                          {sale.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right space-x-2 whitespace-nowrap">
                        <button
                          onClick={() => setSelectedSaleDetail(sale)}
                          className="px-2.5 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 rounded-lg text-xs font-bold transition-colors cursor-pointer inline-flex items-center gap-1"
                          title="Ver Detalhes"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Ver</span>
                        </button>
                        <button
                          onClick={() => exportInvoicePDF(sale, companyConfig)}
                          className="px-2.5 py-1.5 bg-blue-50 dark:bg-blue-950 hover:bg-blue-100 text-blue-600 dark:text-blue-300 rounded-lg text-xs font-bold transition-colors cursor-pointer inline-flex items-center gap-1"
                          title="Descarregar PDF"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>PDF</span>
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* VIEW MODE 2: VISÃO AGRUPADA POR CLIENTE ("Ver o cliente que comprou tudo") */}
        {viewMode === 'clientes' && (
          <div className="space-y-4">
            {groupedByCustomer.length === 0 ? (
              <div className="p-12 text-center text-slate-400">
                Nenhum cliente encontrado para os filtros selecionados.
              </div>
            ) : (
              groupedByCustomer.map((custGroup) => {
                const isExpanded = expandedCustomerName === custGroup.clientName;
                const matchedCustProfile = customers.find(c => c.name.toLowerCase() === custGroup.clientName.toLowerCase());

                return (
                  <div 
                    key={custGroup.clientName}
                    className="bg-slate-50/60 dark:bg-slate-800/40 rounded-2xl border border-slate-200/80 dark:border-slate-800 overflow-hidden transition-all"
                  >
                    {/* Header Card for Customer */}
                    <div 
                      onClick={() => setExpandedCustomerName(isExpanded ? null : custGroup.clientName)}
                      className="p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 cursor-pointer hover:bg-slate-100/50 dark:hover:bg-slate-800/80 transition-colors"
                    >
                      <div className="flex items-center gap-3.5">
                        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white flex items-center justify-center font-black text-lg shadow-sm shrink-0">
                          {custGroup.clientName.substring(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="font-extrabold text-base text-slate-900 dark:text-white">
                              {custGroup.clientName}
                            </h3>
                            {matchedCustProfile && (
                              <span className="text-[10px] font-extrabold bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300 px-2 py-0.5 rounded-full">
                                {matchedCustProfile.type}
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                            NIF: <strong className="text-slate-700 dark:text-slate-300">{matchedCustProfile?.nif || 'Consumidor Final'}</strong> • Telefone: <strong className="text-slate-700 dark:text-slate-300">{matchedCustProfile?.phone || 'N/A'}</strong>
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between w-full md:w-auto gap-6 border-t md:border-t-0 pt-3 md:pt-0 border-slate-200 dark:border-slate-700">
                        <div className="text-left md:text-right">
                          <span className="text-[10px] font-bold text-slate-400 uppercase block">Total Comprado</span>
                          <span className="text-lg font-black text-emerald-600 dark:text-emerald-400">
                            {custGroup.totalSpent.toLocaleString('pt-AO')} Kz
                          </span>
                        </div>

                        <div className="text-left md:text-right">
                          <span className="text-[10px] font-bold text-slate-400 uppercase block">Total de Compras</span>
                          <span className="text-base font-black text-slate-800 dark:text-slate-200">
                            {custGroup.totalPurchases} factura(s)
                          </span>
                        </div>

                        <button className="p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-blue-50 transition-colors">
                          <ChevronRight className={`w-5 h-5 transition-transform duration-300 ${isExpanded ? 'rotate-90' : ''}`} />
                        </button>
                      </div>
                    </div>

                    {/* Expandable Section showing ALL items purchased by this customer */}
                    {isExpanded && (
                      <div className="p-6 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 space-y-6 animate-in slide-in-from-top-2">
                        
                        {/* Top Favorite Products Bought Badge Bar */}
                        {custGroup.topProductsBought.length > 0 && (
                          <div className="p-3.5 bg-blue-50/50 dark:bg-blue-950/30 rounded-xl border border-blue-100 dark:border-blue-900/40">
                            <span className="text-[10px] font-extrabold uppercase tracking-wider text-blue-600 dark:text-blue-400 block mb-2">
                              ⭐ Produtos Mais Adquiridos por este Cliente:
                            </span>
                            <div className="flex flex-wrap gap-2">
                              {custGroup.topProductsBought.map(p => (
                                <span key={p.name} className="px-3 py-1 bg-white dark:bg-slate-800 rounded-lg text-xs font-extrabold text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 shadow-2xs">
                                  {p.name} <strong className="text-blue-600 dark:text-blue-400">({p.qty} un)</strong>
                                </span>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* List of Invoices for this customer */}
                        <div className="space-y-3">
                          <h4 className="font-extrabold text-xs uppercase tracking-wider text-slate-400">
                            Histórico de Facturas Emitidas:
                          </h4>

                          <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
                            {custGroup.sales.map((sale) => (
                              <div key={sale.id} className="p-4 bg-slate-50/30 dark:bg-slate-950/20 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors flex flex-col md:flex-row items-start md:items-center justify-between gap-3 text-xs">
                                <div>
                                  <div className="flex items-center gap-2">
                                    <span className="font-extrabold text-blue-600 dark:text-blue-400 text-sm">{sale.invoiceNumber}</span>
                                    <span className="text-slate-400">•</span>
                                    <span className="text-slate-500 font-medium">{sale.date}</span>
                                    <span className="text-slate-400">•</span>
                                    <span className="font-semibold text-slate-700 dark:text-slate-300">Vendedor: {sale.sellerName}</span>
                                  </div>
                                  <p className="text-[11px] text-slate-500 mt-1">
                                    Itens: {sale.items.map(i => `${i.product.name} (${i.quantity}x)`).join(', ')}
                                  </p>
                                </div>

                                <div className="flex items-center justify-between w-full md:w-auto gap-4">
                                  <span className="font-black text-slate-900 dark:text-white text-base">
                                    {sale.total.toLocaleString('pt-AO')} Kz
                                  </span>
                                  <div className="flex items-center gap-2">
                                    <button
                                      onClick={() => setSelectedSaleDetail(sale)}
                                      className="px-3 py-1.5 bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-white font-bold rounded-lg hover:bg-slate-300 cursor-pointer"
                                    >
                                      Detalhes
                                    </button>
                                    <button
                                      onClick={() => exportInvoicePDF(sale, companyConfig)}
                                      className="px-3 py-1.5 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-700 cursor-pointer"
                                    >
                                      PDF
                                    </button>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        )}

      </div>

      {/* DETAILED SALE MODAL PREVIEW & REPRINT */}
      {selectedSaleDetail && (
        <POSReceiptModal 
          sale={selectedSaleDetail} 
          onClose={() => setSelectedSaleDetail(null)} 
        />
      )}

    </div>
  );
};

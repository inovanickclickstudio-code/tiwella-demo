import React, { useState } from 'react';
import { 
  X, User, Phone, Mail, MapPin, Building2, CreditCard, ShieldAlert, 
  ShoppingBag, Calendar, Receipt, FileText, PlusCircle, ArrowUpRight, 
  CheckCircle2, DollarSign, Package, AlertCircle, Edit3, Trash2
} from 'lucide-react';
import { Customer, Sale } from '../../types';
import { useERP } from '../../context/ERPContext';
import { CustomerPaymentModal } from './CustomerPaymentModal';
import { CustomerStatementModal } from './CustomerStatementModal';

interface CustomerDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  customer: Customer | null;
  onEditCustomer: (customer: Customer) => void;
  userRole?: string;
}

export const CustomerDetailsModal: React.FC<CustomerDetailsModalProps> = ({
  isOpen,
  onClose,
  customer,
  onEditCustomer,
  userRole = 'ADMIN'
}) => {
  const { sales, setActiveTab, setCartClientName, showToast } = useERP();
  
  const [activeTab, setActiveTabInternal] = useState<'OVERVIEW' | 'PURCHASES' | 'TOP_PRODUCTS' | 'FINANCE'>('OVERVIEW');
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [isStatementModalOpen, setIsStatementModalOpen] = useState(false);
  const [expandedSaleId, setExpandedSaleId] = useState<string | null>(null);

  if (!isOpen || !customer) return null;

  // Filter sales for this customer
  const customerSales = sales.filter(s => 
    s.clientName.toLowerCase() === customer.name.toLowerCase()
  );

  const totalSpent = customerSales.reduce((acc, s) => acc + s.total, 0);
  const totalPurchaseCount = customerSales.length;
  const lastPurchase = customerSales.length > 0 ? customerSales[0] : null;

  // Calculate top products purchased by this customer
  const productAggregation: Record<string, { id: string; name: string; totalQty: number; totalSpent: number; lastDate: string }> = {};

  customerSales.forEach(sale => {
    sale.items.forEach(item => {
      const pId = item.product.id;
      const itemSpent = (item.product.sellPrice * item.quantity) - (item.unitDiscount * item.quantity);
      if (!productAggregation[pId]) {
        productAggregation[pId] = {
          id: pId,
          name: item.product.name,
          totalQty: item.quantity,
          totalSpent: itemSpent,
          lastDate: sale.date
        };
      } else {
        productAggregation[pId].totalQty += item.quantity;
        productAggregation[pId].totalSpent += itemSpent;
      }
    });
  });

  const topProducts = Object.values(productAggregation).sort((a, b) => b.totalSpent - a.totalSpent);

  // Credit Usage Percentage
  const creditUsagePercent = customer.creditLimit > 0 
    ? Math.min(100, Math.round((customer.currentDebt / customer.creditLimit) * 100))
    : 0;

  const handleStartNewSale = () => {
    setCartClientName(customer.name);
    setActiveTab('vendas');
    showToast(`Cliente "${customer.name}" selecionado no Terminal POS.`, 'info');
    onClose();
  };

  return (
    <>
      <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto animate-in fade-in duration-200">
        <div className="bg-white dark:bg-slate-900 w-full max-w-4xl rounded-3xl shadow-2xl border border-slate-200/80 dark:border-slate-800 overflow-hidden my-6">
          
          {/* Top Banner Header */}
          <div className="p-6 bg-[#0f172a] text-white relative overflow-hidden">
            <div className="absolute top-0 right-0 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />
            
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 flex items-center justify-center font-black text-2xl text-white shadow-lg border border-white/10 shrink-0">
                  {customer.name.charAt(0)}
                </div>

                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="text-xl md:text-2xl font-black text-white">{customer.name}</h2>
                    
                    {/* Customer Type Badge */}
                    <span className={`px-2.5 py-0.5 rounded-lg text-[10px] font-black uppercase tracking-wider ${
                      customer.type === 'VIP' 
                        ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' 
                        : customer.type === 'EMPRESA' 
                        ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
                        : 'bg-slate-700 text-slate-300'
                    }`}>
                      {customer.type || 'NORMAL'}
                    </span>

                    {/* Customer Status Badge */}
                    <span className={`px-2.5 py-0.5 rounded-lg text-[10px] font-black uppercase tracking-wider ${
                      customer.status === 'ATIVO' 
                        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' 
                        : customer.status === 'INADIMPLENTE'
                        ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                        : 'bg-slate-800 text-slate-400'
                    }`}>
                      {customer.status || 'ATIVO'}
                    </span>
                  </div>

                  <p className="text-xs text-slate-400 font-semibold flex items-center gap-3 flex-wrap">
                    <span>NIF: <strong className="text-slate-200">{customer.nif || '999999999'}</strong></span>
                    <span>•</span>
                    <span>Tel: <strong className="text-slate-200">{customer.phone || '—'}</strong></span>
                    <span>•</span>
                    <span>Região: <strong className="text-slate-200">{customer.region || 'Luanda'}</strong></span>
                  </p>
                </div>
              </div>

              {/* Quick Actions Toolbar */}
              <div className="flex items-center gap-2 flex-wrap shrink-0">
                <button
                  onClick={handleStartNewSale}
                  className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-xs flex items-center gap-1.5 shadow-md transition-all cursor-pointer"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>Nova Venda</span>
                </button>

                {customer.currentDebt > 0 && (
                  <button
                    onClick={() => setIsPaymentModalOpen(true)}
                    className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs flex items-center gap-1.5 shadow-md transition-all cursor-pointer"
                  >
                    <DollarSign className="w-4 h-4" />
                    <span>Amortizar Dívida</span>
                  </button>
                )}

                <button
                  onClick={() => setIsStatementModalOpen(true)}
                  className="px-3 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white font-extrabold text-xs flex items-center gap-1.5 transition-all cursor-pointer"
                >
                  <FileText className="w-4 h-4" />
                  <span className="hidden sm:inline">Extrato</span>
                </button>

                {(userRole === 'ADMIN' || userRole === 'MANAGER') && (
                  <button
                    onClick={() => { onClose(); onEditCustomer(customer); }}
                    className="px-3 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white font-extrabold text-xs flex items-center gap-1.5 transition-all cursor-pointer"
                  >
                    <Edit3 className="w-4 h-4" />
                    <span className="hidden sm:inline">Editar</span>
                  </button>
                )}

                <button
                  onClick={onClose}
                  className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Navigation Tab Bar */}
            <div className="flex items-center gap-2 mt-6 pt-4 border-t border-slate-800 text-xs font-black overflow-x-auto">
              <button
                onClick={() => setActiveTabInternal('OVERVIEW')}
                className={`px-4 py-2 rounded-xl transition-all cursor-pointer whitespace-nowrap ${
                  activeTab === 'OVERVIEW'
                    ? 'bg-white text-slate-900 shadow-md'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800'
                }`}
              >
                Visão Geral
              </button>

              <button
                onClick={() => setActiveTabInternal('PURCHASES')}
                className={`px-4 py-2 rounded-xl transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                  activeTab === 'PURCHASES'
                    ? 'bg-white text-slate-900 shadow-md'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800'
                }`}
              >
                <span>Histórico de Compras</span>
                <span className="px-1.5 py-0.5 rounded-md bg-blue-500/30 text-blue-300 text-[10px]">
                  {customerSales.length}
                </span>
              </button>

              <button
                onClick={() => setActiveTabInternal('TOP_PRODUCTS')}
                className={`px-4 py-2 rounded-xl transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                  activeTab === 'TOP_PRODUCTS'
                    ? 'bg-white text-slate-900 shadow-md'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800'
                }`}
              >
                <span>Produtos Mais Comprados</span>
                <span className="px-1.5 py-0.5 rounded-md bg-purple-500/30 text-purple-300 text-[10px]">
                  {topProducts.length}
                </span>
              </button>

              <button
                onClick={() => setActiveTabInternal('FINANCE')}
                className={`px-4 py-2 rounded-xl transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                  activeTab === 'FINANCE'
                    ? 'bg-white text-slate-900 shadow-md'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800'
                }`}
              >
                <span>Conta Corrente & Financeiro</span>
                {customer.currentDebt > 0 && (
                  <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
                )}
              </button>
            </div>
          </div>

          {/* Modal Content Body */}
          <div className="p-6 max-h-[70vh] overflow-y-auto space-y-6">
            
            {/* TAB 1: VISÃO GERAL */}
            {activeTab === 'OVERVIEW' && (
              <div className="space-y-6">
                
                {/* 4 Financial KPI Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  
                  <div className="bg-slate-50 dark:bg-slate-800/60 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800">
                    <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">
                      TOTAL GASTO
                    </span>
                    <p className="text-xl font-black text-slate-900 dark:text-white mt-1">
                      {totalSpent.toLocaleString()} Kz
                    </p>
                    <span className="text-[10px] font-bold text-slate-400 block mt-0.5">
                      {totalPurchaseCount} compra(s) realizada(s)
                    </span>
                  </div>

                  <div className="bg-slate-50 dark:bg-slate-800/60 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800">
                    <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">
                      LIMITE DE CRÉDITO
                    </span>
                    <p className="text-xl font-black text-blue-600 dark:text-blue-400 mt-1">
                      {customer.creditLimit.toLocaleString()} Kz
                    </p>
                    <span className="text-[10px] font-bold text-slate-400 block mt-0.5">
                      Faturamento a prazo
                    </span>
                  </div>

                  <div className={`p-4 rounded-2xl border ${
                    customer.currentDebt > 0 
                      ? 'bg-rose-50 dark:bg-rose-950/30 border-rose-200 dark:border-rose-900/40' 
                      : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200/80 dark:border-slate-800'
                  }`}>
                    <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">
                      DÍVIDA ATUAL
                    </span>
                    <p className={`text-xl font-black mt-1 ${
                      customer.currentDebt > 0 ? 'text-rose-600 dark:text-rose-400' : 'text-slate-900 dark:text-white'
                    }`}>
                      {customer.currentDebt.toLocaleString()} Kz
                    </p>
                    <span className="text-[10px] font-bold text-slate-400 block mt-0.5">
                      {customer.currentDebt > 0 ? 'Pendente de pagamento' : 'Sem saldo devedor'}
                    </span>
                  </div>

                  <div className="bg-slate-50 dark:bg-slate-800/60 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800">
                    <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">
                      CRÉDITO DISPONÍVEL
                    </span>
                    <p className="text-xl font-black text-emerald-600 dark:text-emerald-400 mt-1">
                      {Math.max(0, customer.creditLimit - customer.currentDebt).toLocaleString()} Kz
                    </p>
                    <span className="text-[10px] font-bold text-slate-400 block mt-0.5">
                      Para novas compras a prazo
                    </span>
                  </div>

                </div>

                {/* Credit Limit Usage Gauge Bar */}
                {customer.creditLimit > 0 && (
                  <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800 space-y-2">
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-extrabold text-slate-700 dark:text-slate-300">
                        Uso do Limite de Crédito
                      </span>
                      <span className="font-black text-slate-900 dark:text-white">
                        {customer.currentDebt.toLocaleString()} Kz de {customer.creditLimit.toLocaleString()} Kz ({creditUsagePercent}%)
                      </span>
                    </div>
                    <div className="w-full h-3 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                      <div 
                        className={`h-full rounded-full transition-all duration-500 ${
                          creditUsagePercent > 90 ? 'bg-rose-500' : creditUsagePercent > 60 ? 'bg-amber-500' : 'bg-blue-600'
                        }`}
                        style={{ width: `${creditUsagePercent}%` }}
                      />
                    </div>
                  </div>
                )}

                {/* Detailed Information Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  
                  {/* Cadastral Info */}
                  <div className="bg-white dark:bg-slate-800/40 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 space-y-3">
                    <h4 className="text-xs font-black uppercase tracking-wider text-slate-800 dark:text-slate-200 pb-2 border-b border-slate-100 dark:border-slate-700 flex items-center gap-2">
                      <User className="w-4 h-4 text-blue-500" />
                      <span>Ficha Cadastral</span>
                    </h4>

                    <div className="space-y-2.5 text-xs">
                      <div className="flex justify-between">
                        <span className="text-slate-400 font-medium">Nome Completo:</span>
                        <span className="font-bold text-slate-900 dark:text-white">{customer.name}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400 font-medium">NIF / BI:</span>
                        <span className="font-bold text-slate-800 dark:text-slate-200">{customer.nif || '—'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400 font-medium">Data de Nascimento/Fundação:</span>
                        <span className="font-bold text-slate-800 dark:text-slate-200">{customer.birthDate || '—'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400 font-medium">Data de Cadastro no ERP:</span>
                        <span className="font-bold text-slate-800 dark:text-slate-200">{customer.createdAt}</span>
                      </div>
                    </div>
                  </div>

                  {/* Contact & Location Info */}
                  <div className="bg-white dark:bg-slate-800/40 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 space-y-3">
                    <h4 className="text-xs font-black uppercase tracking-wider text-slate-800 dark:text-slate-200 pb-2 border-b border-slate-100 dark:border-slate-700 flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-emerald-500" />
                      <span>Contactos & Localização</span>
                    </h4>

                    <div className="space-y-2.5 text-xs">
                      <div className="flex justify-between">
                        <span className="text-slate-400 font-medium">Telefone:</span>
                        <span className="font-bold text-slate-900 dark:text-white">{customer.phone || '—'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400 font-medium">Email:</span>
                        <span className="font-bold text-slate-800 dark:text-slate-200">{customer.email || '—'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400 font-medium">Região / Zona:</span>
                        <span className="font-bold text-slate-800 dark:text-slate-200">{customer.region || 'Luanda'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400 font-medium">Endereço Completo:</span>
                        <span className="font-bold text-slate-800 dark:text-slate-200">{customer.address || '—'}</span>
                      </div>
                    </div>
                  </div>

                </div>

                {/* Notes Block */}
                {customer.notes && (
                  <div className="bg-amber-50/60 dark:bg-amber-950/20 p-4 rounded-2xl border border-amber-200/80 dark:border-amber-900/30 text-xs space-y-1">
                    <span className="font-black text-amber-800 dark:text-amber-400 uppercase text-[10px] tracking-wider block">
                      Observações & Contratos
                    </span>
                    <p className="text-slate-700 dark:text-slate-300 font-medium leading-relaxed">
                      {customer.notes}
                    </p>
                  </div>
                )}

              </div>
            )}

            {/* TAB 2: HISTÓRICO DE COMPRAS */}
            {activeTab === 'PURCHASES' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-black uppercase tracking-wider text-slate-800 dark:text-slate-200">
                    Todas as Faturas e Compras Registradas ({customerSales.length})
                  </h4>
                  <button
                    onClick={handleStartNewSale}
                    className="text-xs font-extrabold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <span>+ Iniciar Nova Venda POS</span>
                  </button>
                </div>

                {customerSales.length > 0 ? (
                  <div className="space-y-3">
                    {customerSales.map((sale) => {
                      const isExpanded = expandedSaleId === sale.id;
                      return (
                        <div 
                          key={sale.id}
                          className="bg-white dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4 transition-all hover:shadow-sm"
                        >
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-900/30 text-blue-600 flex items-center justify-center font-black text-xs shrink-0">
                                <Receipt className="w-5 h-5" />
                              </div>
                              <div>
                                <div className="flex items-center gap-2">
                                  <span className="font-black text-sm text-slate-900 dark:text-white">
                                    {sale.invoiceNumber}
                                  </span>
                                  <span className="px-2 py-0.5 rounded-md bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 text-[10px] font-extrabold">
                                    {sale.status}
                                  </span>
                                </div>
                                <p className="text-[11px] font-semibold text-slate-400">
                                  {sale.date} • Vendedor: <strong className="text-slate-600 dark:text-slate-300">{sale.sellerName}</strong>
                                </p>
                              </div>
                            </div>

                            <div className="flex items-center justify-between sm:justify-end gap-4">
                              <div className="sm:text-right">
                                <span className="text-[10px] font-extrabold text-slate-400 block">TOTAL DA FATURA</span>
                                <span className="font-black text-sm text-slate-900 dark:text-white">
                                  {sale.total.toLocaleString()} Kz
                                </span>
                              </div>

                              <button
                                onClick={() => setExpandedSaleId(isExpanded ? null : sale.id)}
                                className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold hover:bg-slate-200 transition-colors cursor-pointer"
                              >
                                {isExpanded ? 'Ocultar' : 'Ver Itens'}
                              </button>
                            </div>
                          </div>

                          {/* Accordion Item Breakdown */}
                          {isExpanded && (
                            <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-700/60 space-y-2">
                              <span className="text-[10px] font-black uppercase text-slate-400 block">
                                ITENS DA COMPRA:
                              </span>
                              <div className="divide-y divide-slate-100 dark:divide-slate-700/40 text-xs">
                                {sale.items.map((it, idx) => (
                                  <div key={idx} className="py-2 flex justify-between items-center">
                                    <div>
                                      <p className="font-bold text-slate-800 dark:text-slate-200">{it.product.name}</p>
                                      <p className="text-[10px] text-slate-400">
                                        Categoria: {it.product.category}
                                      </p>
                                    </div>
                                    <div className="text-right">
                                      <p className="font-extrabold text-slate-900 dark:text-white">
                                        {it.quantity} un × {it.product.sellPrice.toLocaleString()} Kz
                                      </p>
                                      <p className="text-[10px] text-emerald-600 font-bold">
                                        = {((it.product.sellPrice * it.quantity) - (it.unitDiscount * it.quantity)).toLocaleString()} Kz
                                      </p>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="p-8 text-center bg-slate-50 dark:bg-slate-800/30 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800">
                    <ShoppingBag className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                    <p className="text-xs font-bold text-slate-500">Nenhuma compra registrada para este cliente ainda.</p>
                  </div>
                )}
              </div>
            )}

            {/* TAB 3: PRODUTOS MAIS COMPRADOS */}
            {activeTab === 'TOP_PRODUCTS' && (
              <div className="space-y-4">
                <h4 className="text-xs font-black uppercase tracking-wider text-slate-800 dark:text-slate-200">
                  Agrupamento de Produtos Mais Adquiridos ({topProducts.length})
                </h4>

                {topProducts.length > 0 ? (
                  <div className="border border-slate-200/80 dark:border-slate-800 rounded-2xl overflow-hidden bg-white dark:bg-slate-800/40">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="bg-slate-100 dark:bg-slate-800 text-[10px] font-black text-slate-400 uppercase tracking-wider border-b border-slate-200 dark:border-slate-700">
                          <th className="p-3.5">PRODUTO</th>
                          <th className="p-3.5 text-center">QUANTIDADE TOTAL</th>
                          <th className="p-3.5 text-right">TOTAL GASTO</th>
                          <th className="p-3.5 text-center">ÚLTIMA COMPRA</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-medium">
                        {topProducts.map((p, idx) => (
                          <tr key={p.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                            <td className="p-3.5">
                              <div className="flex items-center gap-2.5">
                                <span className="w-6 h-6 rounded-lg bg-purple-100 dark:bg-purple-900/40 text-purple-700 dark:text-purple-300 font-extrabold text-[11px] flex items-center justify-center">
                                  #{idx + 1}
                                </span>
                                <span className="font-extrabold text-slate-900 dark:text-white">
                                  {p.name}
                                </span>
                              </div>
                            </td>
                            <td className="p-3.5 text-center font-extrabold text-slate-800 dark:text-slate-200">
                              {p.totalQty} un
                            </td>
                            <td className="p-3.5 text-right font-black text-emerald-600 dark:text-emerald-400">
                              {p.totalSpent.toLocaleString()} Kz
                            </td>
                            <td className="p-3.5 text-center text-slate-400 font-bold">
                              {p.lastDate}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="p-8 text-center bg-slate-50 dark:bg-slate-800/30 rounded-2xl">
                    <Package className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                    <p className="text-xs font-bold text-slate-500">Nenhum produto consolidado ainda.</p>
                  </div>
                )}
              </div>
            )}

            {/* TAB 4: CONTA CORRENTE & FINANCEIRO */}
            {activeTab === 'FINANCE' && (
              <div className="space-y-6">
                
                {/* Balance & Amortization Bar */}
                <div className="bg-gradient-to-r from-slate-900 to-slate-800 text-white p-6 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <span className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400 block">
                      SALDO DEVEDOR EM ABERTO
                    </span>
                    <p className="text-3xl font-black text-amber-400 mt-1">
                      {customer.currentDebt.toLocaleString()} Kz
                    </p>
                    <p className="text-xs text-slate-300 font-medium mt-1">
                      Limite de Crédito Disponível: {Math.max(0, customer.creditLimit - customer.currentDebt).toLocaleString()} Kz
                    </p>
                  </div>

                  {customer.currentDebt > 0 ? (
                    <button
                      onClick={() => setIsPaymentModalOpen(true)}
                      className="px-6 py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs shadow-lg shadow-emerald-500/20 cursor-pointer flex items-center gap-2"
                    >
                      <DollarSign className="w-4 h-4" />
                      <span>Registrar Pagamento / Amortização</span>
                    </button>
                  ) : (
                    <div className="flex items-center gap-2 text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-4 py-2 rounded-xl text-xs font-bold">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Conta sem dívidas pendentes!</span>
                    </div>
                  )}
                </div>

                {/* Account Statement Button & Summary */}
                <div className="flex justify-between items-center pt-2">
                  <h4 className="text-xs font-black uppercase tracking-wider text-slate-800 dark:text-slate-200">
                    Histórico da Conta Corrente
                  </h4>
                  <button
                    onClick={() => setIsStatementModalOpen(true)}
                    className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-800 dark:text-slate-200 text-xs font-extrabold flex items-center gap-2 cursor-pointer"
                  >
                    <FileText className="w-4 h-4 text-blue-500" />
                    <span>Ver Extrato Completo em PDF</span>
                  </button>
                </div>

              </div>
            )}

          </div>

        </div>
      </div>

      {/* Payment Modal */}
      <CustomerPaymentModal
        isOpen={isPaymentModalOpen}
        onClose={() => setIsPaymentModalOpen(false)}
        customer={customer}
      />

      {/* Account Statement Modal */}
      <CustomerStatementModal
        isOpen={isStatementModalOpen}
        onClose={() => setIsStatementModalOpen(false)}
        customer={customer}
      />
    </>
  );
};

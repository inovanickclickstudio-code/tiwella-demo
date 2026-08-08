import React from 'react';
import { 
  Package, 
  AlertTriangle, 
  DollarSign, 
  TrendingUp, 
  Boxes, 
  ShieldAlert,
  PieChart,
  ArrowUpRight,
  Sparkles
} from 'lucide-react';
import { Product, InventoryAccessRole } from '../../types';

interface InventoryDashboardProps {
  products: Product[];
  role: InventoryAccessRole;
  selectedCompanyId: string;
  onFilterLowStock: () => void;
  onResetFilters: () => void;
  activeFilterLowStock: boolean;
}

export const InventoryDashboard: React.FC<InventoryDashboardProps> = ({
  products,
  role,
  selectedCompanyId,
  onFilterLowStock,
  onResetFilters,
  activeFilterLowStock
}) => {
  // Calculations
  const totalProducts = products.length;
  const totalUnits = products.reduce((acc, p) => acc + (p.stock || 0), 0);
  
  const lowStockProducts = products.filter(p => p.stock <= p.minStock);
  const criticalStockProducts = products.filter(p => p.stock <= 0 || p.stock <= p.minStock * 0.3);

  const totalInvested = products.reduce((acc, p) => acc + (p.costPrice * p.stock), 0);
  const totalPotentialProfit = products.reduce((acc, p) => acc + ((p.sellPrice - p.costPrice) * p.stock), 0);
  const totalPotentialRevenue = totalInvested + totalPotentialProfit;
  
  const avgMargin = products.length > 0 
    ? (products.reduce((acc, p) => acc + p.marginPercent, 0) / products.length).toFixed(1)
    : '0.0';

  const formatMoney = (val: number) => {
    return new Intl.NumberFormat('pt-AO', {
      style: 'currency',
      currency: 'AOA',
      maximumFractionDigits: 0
    }).format(val).replace('AOA', 'Kz');
  };

  const showFinancials = role === 'ADMIN' || role === 'MANAGER' || role === 'ACCOUNTANT';

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      
      {/* Bento Card 1: Total Products & Units */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200/80 dark:border-slate-800 shadow-sm relative overflow-hidden group hover:border-blue-500/50 transition-all">
        <div className="flex items-center justify-between">
          <span className="text-xs font-black uppercase text-slate-400 tracking-wider">Produtos & Unidades</span>
          <div className="p-2.5 rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400">
            <Package className="w-5 h-5" />
          </div>
        </div>

        <div className="mt-4">
          <div className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">
            {totalProducts} <span className="text-sm font-bold text-slate-400">itens</span>
          </div>
          <div className="mt-1 flex items-center gap-2 text-xs font-bold text-slate-500">
            <Boxes className="w-3.5 h-3.5 text-blue-500" />
            <span>{totalUnits.toLocaleString('pt-AO')} unidades totais em stock</span>
          </div>
        </div>

        <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px]">
          <span className="text-slate-400 font-medium">Categorias Ativas</span>
          <span className="font-extrabold text-slate-700 dark:text-slate-300">
            {new Set(products.map(p => p.category)).size} categorias
          </span>
        </div>
      </div>

      {/* Bento Card 2: Stock Crítico / Alerta */}
      <div 
        onClick={activeFilterLowStock ? onResetFilters : onFilterLowStock}
        className={`rounded-3xl p-5 border transition-all cursor-pointer relative overflow-hidden group ${
          activeFilterLowStock 
            ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-500 shadow-md ring-2 ring-rose-500/20' 
            : 'bg-white dark:bg-slate-900 border-slate-200/80 dark:border-slate-800 shadow-sm hover:border-rose-400'
        }`}
      >
        <div className="flex items-center justify-between">
          <span className="text-xs font-black uppercase text-rose-500 tracking-wider">Alertas de Stock</span>
          <div className="p-2.5 rounded-2xl bg-rose-100 dark:bg-rose-950 text-rose-600 dark:text-rose-400">
            <AlertTriangle className="w-5 h-5 animate-bounce" />
          </div>
        </div>

        <div className="mt-4">
          <div className="text-3xl font-black text-rose-600 dark:text-rose-400 tracking-tight flex items-center gap-2">
            <span>{lowStockProducts.length}</span>
            <span className="text-xs font-black px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 dark:bg-rose-900 dark:text-rose-300">
              {criticalStockProducts.length} Críticos
            </span>
          </div>
          <div className="mt-1 text-xs font-bold text-slate-500 flex items-center gap-1">
            <ShieldAlert className="w-3.5 h-3.5 text-rose-500" />
            <span>{activeFilterLowStock ? 'Filtro ativado (clique para limpar)' : 'Produtos abaixo do nível mínimo'}</span>
          </div>
        </div>

        <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px]">
          <span className="text-slate-400 font-medium">Estado do Stock</span>
          <span className="font-extrabold text-rose-600 dark:text-rose-400 flex items-center gap-1">
            {activeFilterLowStock ? 'A Exibir Apenas Alertas' : 'Clique para filtrar'}
            <ArrowUpRight className="w-3 h-3" />
          </span>
        </div>
      </div>

      {/* Bento Card 3: Valor Investido (Custo Total) */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200/80 dark:border-slate-800 shadow-sm relative overflow-hidden group hover:border-emerald-500/50 transition-all">
        <div className="flex items-center justify-between">
          <span className="text-xs font-black uppercase text-slate-400 tracking-wider">Investimento em Stock</span>
          <div className="p-2.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400">
            <DollarSign className="w-5 h-5" />
          </div>
        </div>

        <div className="mt-4">
          <div className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
            {showFinancials ? formatMoney(totalInvested) : '•••••••• Kz'}
          </div>
          <div className="mt-1 text-xs font-bold text-slate-500 flex items-center gap-1">
            <PieChart className="w-3.5 h-3.5 text-emerald-500" />
            <span>(Preço Custo × Quantidade Stock)</span>
          </div>
        </div>

        <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px]">
          <span className="text-slate-400 font-medium">Margem Média Geral</span>
          <span className="font-extrabold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
            <TrendingUp className="w-3 h-3" /> {avgMargin}%
          </span>
        </div>
      </div>

      {/* Bento Card 4: Lucro & Faturamento Potencial */}
      <div className="bg-gradient-to-br from-slate-900 to-slate-800 dark:from-slate-900 dark:to-blue-950 text-white rounded-3xl p-5 border border-slate-800 shadow-md relative overflow-hidden group">
        <div className="flex items-center justify-between">
          <span className="text-xs font-black uppercase text-amber-400 tracking-wider flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" /> Lucro Potencial
          </span>
          <div className="p-2.5 rounded-2xl bg-amber-400/20 text-amber-300">
            <TrendingUp className="w-5 h-5" />
          </div>
        </div>

        <div className="mt-4">
          <div className="text-2xl sm:text-3xl font-black text-amber-300 tracking-tight">
            {showFinancials ? formatMoney(totalPotentialProfit) : '•••••••• Kz'}
          </div>
          <div className="mt-1 text-xs font-medium text-slate-300">
            Faturamento Estimado: <strong className="text-white">{showFinancials ? formatMoney(totalPotentialRevenue) : '•••••••• Kz'}</strong>
          </div>
        </div>

        <div className="mt-4 pt-3 border-t border-slate-700/60 flex items-center justify-between text-[11px]">
          <span className="text-slate-400 font-medium">Retorno do Capital</span>
          <span className="font-extrabold text-emerald-400">
            +{totalInvested > 0 ? ((totalPotentialProfit / totalInvested) * 100).toFixed(0) : 0}% ROI
          </span>
        </div>
      </div>

    </div>
  );
};

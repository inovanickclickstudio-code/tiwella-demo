import React, { useState } from 'react';
import { 
  Package, 
  Search, 
  AlertTriangle, 
  Trophy, 
  Clock, 
  DollarSign, 
  TrendingUp,
  Layers
} from 'lucide-react';

export interface ProductBIItem {
  id: string;
  name: string;
  category: string;
  brand?: string;
  qtySold: number;
  revenue: number;
  profit: number;
  profitMargin: number;
  stock: number;
  minStock: number;
  costPrice: number;
  sellPrice: number;
  isTopSeller: boolean;
  isLowStock: boolean;
  isZeroSales: boolean;
}

interface BiProductIntelligenceProps {
  products: ProductBIItem[];
  currency: string;
}

export const BiProductIntelligence: React.FC<BiProductIntelligenceProps> = ({
  products,
  currency
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('TODAS');
  const [statusFilter, setStatusFilter] = useState<'TODOS' | 'CAMPEOES' | 'STOCK_BAIXO' | 'SEM_GIRO'>('TODOS');

  const fmt = (val: number) => `${val.toLocaleString('pt-AO')} ${currency}`;

  // Unique categories
  const categories = ['TODAS', ...Array.from(new Set(products.map(p => p.category || 'Geral')))];

  // Filter products
  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          (p.brand && p.brand.toLowerCase().includes(searchTerm.toLowerCase())) ||
                          p.category.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesCategory = selectedCategory === 'TODAS' || p.category === selectedCategory;

    let matchesStatus = true;
    if (statusFilter === 'CAMPEOES') matchesStatus = p.isTopSeller;
    if (statusFilter === 'STOCK_BAIXO') matchesStatus = p.isLowStock;
    if (statusFilter === 'SEM_GIRO') matchesStatus = p.isZeroSales;

    return matchesSearch && matchesCategory && matchesStatus;
  });

  // Calculate totals
  const totalRevenue = filteredProducts.reduce((acc, p) => acc + p.revenue, 0);
  const totalProfit = filteredProducts.reduce((acc, p) => acc + p.profit, 0);
  const lowStockCount = products.filter(p => p.isLowStock).length;
  const zeroSalesCount = products.filter(p => p.isZeroSales).length;

  return (
    <div className="space-y-6">
      
      {/* Top Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
            <Package className="w-6 h-6" />
          </div>
          <div className="min-w-0 flex-1">
            <span className="text-[10px] font-extrabold uppercase text-slate-400 block truncate">Total de Produtos</span>
            <p className="text-xl font-black text-slate-900 dark:text-white truncate">{products.length} Cadastrados</p>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
            <Trophy className="w-6 h-6" />
          </div>
          <div className="min-w-0 flex-1">
            <span className="text-[10px] font-extrabold uppercase text-slate-400 block truncate">Receita de Produtos</span>
            <p className="text-xl font-black text-emerald-600 dark:text-emerald-400 truncate">{fmt(totalRevenue)}</p>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div className="min-w-0 flex-1">
            <span className="text-[10px] font-extrabold uppercase text-slate-400 block truncate">Stock Baixo Crítico</span>
            <p className="text-xl font-black text-rose-600 dark:text-rose-400 truncate">{lowStockCount} Produtos</p>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 flex items-center justify-center shrink-0">
            <Clock className="w-6 h-6" />
          </div>
          <div className="min-w-0 flex-1">
            <span className="text-[10px] font-extrabold uppercase text-slate-400 block truncate">Sem Giro / Parados</span>
            <p className="text-xl font-black text-slate-700 dark:text-slate-300 truncate">{zeroSalesCount} Produtos</p>
          </div>
        </div>

      </div>

      {/* Main Table Container */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm overflow-hidden">
        
        {/* Table Header Controls */}
        <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-black text-slate-900 dark:text-white uppercase tracking-tight flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-blue-500" /> Ranking Inteligente de Produtos & Lucratividade
            </h3>
            <p className="text-xs font-medium text-slate-400 mt-0.5">
              Análise de giro de inventário, margens reais e alertas automáticos de stock
            </p>
          </div>

          {/* Search & Filters */}
          <div className="flex flex-wrap items-center gap-3">
            
            {/* Search */}
            <div className="relative min-w-[200px]">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Pesquisar produto..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-xs font-semibold bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-900 dark:text-white"
              />
            </div>

            {/* Category Select */}
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-3 py-2 text-xs font-bold bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-700 dark:text-slate-300 focus:outline-none"
            >
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>

            {/* Status Filter Buttons */}
            <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
              <button
                onClick={() => setStatusFilter('TODOS')}
                className={`px-3 py-1 rounded-lg text-xs font-extrabold transition-colors ${
                  statusFilter === 'TODOS' ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs' : 'text-slate-500'
                }`}
              >
                Todos
              </button>
              <button
                onClick={() => setStatusFilter('CAMPEOES')}
                className={`px-3 py-1 rounded-lg text-xs font-extrabold transition-colors ${
                  statusFilter === 'CAMPEOES' ? 'bg-amber-500 text-white shadow-xs' : 'text-slate-500'
                }`}
              >
                🏆 Campeões
              </button>
              <button
                onClick={() => setStatusFilter('STOCK_BAIXO')}
                className={`px-3 py-1 rounded-lg text-xs font-extrabold transition-colors ${
                  statusFilter === 'STOCK_BAIXO' ? 'bg-rose-500 text-white shadow-xs' : 'text-slate-500'
                }`}
              >
                🔴 Stock Baixo
              </button>
            </div>

          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40 text-[10px] font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                <th className="py-3.5 px-6">Produto / Marca</th>
                <th className="py-3.5 px-4">Categoria</th>
                <th className="py-3.5 px-4 text-center">Qtd Vendida</th>
                <th className="py-3.5 px-4 text-right">Preço Venda</th>
                <th className="py-3.5 px-4 text-right">Receita Total</th>
                <th className="py-3.5 px-4 text-right">Lucro Real</th>
                <th className="py-3.5 px-4 text-center">Stock Atual</th>
                <th className="py-3.5 px-6 text-center">Status / Alerta BI</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
              {filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400 font-medium">
                    Nenhum produto encontrado com os filtros selecionados.
                  </td>
                </tr>
              ) : (
                filteredProducts.map((p, idx) => (
                  <tr 
                    key={p.id}
                    className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="py-4 px-6 font-bold text-slate-900 dark:text-white">
                      <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-xl font-black text-xs flex items-center justify-center shrink-0 ${
                          idx === 0 ? 'bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300 border border-amber-300' :
                          idx === 1 ? 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-300' :
                          idx === 2 ? 'bg-amber-900/20 text-amber-800 dark:text-amber-400 border border-amber-800/30' :
                          'bg-slate-100 dark:bg-slate-800 text-slate-500'
                        }`}>
                          {idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `#${idx + 1}`}
                        </div>
                        <div>
                          <p className="font-bold text-slate-900 dark:text-white">{p.name}</p>
                          <span className="text-[10px] font-semibold text-slate-400 uppercase">{p.brand || 'Geral'}</span>
                        </div>
                      </div>
                    </td>

                    <td className="py-4 px-4 font-semibold text-slate-600 dark:text-slate-300">
                      <span className="px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-[11px] font-bold text-slate-600 dark:text-slate-400">
                        {p.category}
                      </span>
                    </td>

                    <td className="py-4 px-4 text-center font-black text-slate-900 dark:text-white">
                      {p.qtySold} un
                    </td>

                    <td className="py-4 px-4 text-right font-semibold text-slate-700 dark:text-slate-300">
                      {fmt(p.sellPrice)}
                    </td>

                    <td className="py-4 px-4 text-right font-black text-slate-900 dark:text-white">
                      {fmt(p.revenue)}
                    </td>

                    <td className="py-4 px-4 text-right">
                      <span className="font-black text-emerald-600 dark:text-emerald-400 block">
                        {fmt(p.profit)}
                      </span>
                      <span className="text-[10px] font-bold text-slate-400">
                        ({p.profitMargin}% margem)
                      </span>
                    </td>

                    <td className="py-4 px-4 text-center font-bold">
                      <span className={`px-2.5 py-1 rounded-lg text-xs font-black ${
                        p.stock <= p.minStock 
                          ? 'bg-rose-100 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400'
                          : 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400'
                      }`}>
                        {p.stock} un
                      </span>
                    </td>

                    <td className="py-4 px-6 text-center">
                      <div className="flex items-center justify-center gap-1">
                        {p.isTopSeller && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 text-[10px] font-black">
                            <Trophy className="w-3 h-3 text-amber-500" /> Campeão Vendas
                          </span>
                        )}
                        {p.isLowStock && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 text-[10px] font-black">
                            <AlertTriangle className="w-3 h-3 text-rose-500" /> Stock Baixo
                          </span>
                        )}
                        {p.isZeroSales && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 text-[10px] font-bold">
                            <Clock className="w-3 h-3" /> Sem Giro
                          </span>
                        )}
                        {!p.isTopSeller && !p.isLowStock && !p.isZeroSales && (
                          <span className="px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 text-[10px] font-bold">
                            Saudável
                          </span>
                        )}
                      </div>
                    </td>

                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

      </div>

    </div>
  );
};

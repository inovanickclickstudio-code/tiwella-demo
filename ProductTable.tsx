import React from 'react';
import { 
  Edit2, 
  Trash2, 
  History, 
  SlidersHorizontal, 
  Eye, 
  Tag, 
  Barcode, 
  TrendingUp, 
  AlertCircle,
  PackageCheck,
  Building,
  DollarSign
} from 'lucide-react';
import { Product, InventoryAccessRole } from '../../types';

interface ProductTableProps {
  products: Product[];
  role: InventoryAccessRole;
  onViewDetails: (product: Product) => void;
  onEditProduct: (product: Product) => void;
  onDeleteProduct: (product: Product) => void;
  onAdjustStock: (product: Product) => void;
  onViewHistory: (product: Product) => void;
}

export const ProductTable: React.FC<ProductTableProps> = ({
  products,
  role,
  onViewDetails,
  onEditProduct,
  onDeleteProduct,
  onAdjustStock,
  onViewHistory
}) => {
  const formatMoney = (val: number) => {
    return new Intl.NumberFormat('pt-AO', {
      style: 'currency',
      currency: 'AOA',
      maximumFractionDigits: 0
    }).format(val).replace('AOA', 'Kz');
  };

  const getStockAlertBadge = (stock: number, minStock: number) => {
    if (stock <= 0) {
      return (
        <span className="px-2.5 py-1 rounded-full text-[10px] font-black bg-rose-100 text-rose-700 dark:bg-rose-950/80 dark:text-rose-400 uppercase tracking-wide border border-rose-300 dark:border-rose-800">
          🔴 CRÍTICO (0)
        </span>
      );
    }
    if (stock <= minStock * 0.3) {
      return (
        <span className="px-2.5 py-1 rounded-full text-[10px] font-black bg-rose-100 text-rose-700 dark:bg-rose-950/80 dark:text-rose-400 uppercase tracking-wide border border-rose-300 dark:border-rose-800 animate-pulse">
          ⚠️ CRÍTICO ({stock})
        </span>
      );
    }
    if (stock <= minStock) {
      return (
        <span className="px-2.5 py-1 rounded-full text-[10px] font-black bg-amber-100 text-amber-800 dark:bg-amber-950/80 dark:text-amber-400 uppercase tracking-wide border border-amber-300 dark:border-amber-800">
          🟡 ALERTA ({stock})
        </span>
      );
    }
    if (stock <= minStock * 1.5) {
      return (
        <span className="px-2.5 py-1 rounded-full text-[10px] font-black bg-blue-100 text-blue-800 dark:bg-blue-950/80 dark:text-blue-400 uppercase tracking-wide border border-blue-300 dark:border-blue-800">
          🔵 MÉDIO ({stock})
        </span>
      );
    }
    return (
      <span className="px-2.5 py-1 rounded-full text-[10px] font-black bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-400 uppercase tracking-wide border border-emerald-300 dark:border-emerald-800">
        🟢 EXCELENTE ({stock})
      </span>
    );
  };

  const showFinancials = role === 'ADMIN' || role === 'MANAGER' || role === 'ACCOUNTANT';
  const canEdit = role === 'ADMIN' || role === 'MANAGER';

  if (products.length === 0) {
    return (
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-12 border border-slate-200/80 dark:border-slate-800 text-center space-y-3">
        <div className="w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 flex items-center justify-center mx-auto">
          <PackageCheck className="w-8 h-8" />
        </div>
        <h3 className="text-lg font-black text-slate-800 dark:text-slate-200">Nenhum produto encontrado</h3>
        <p className="text-xs text-slate-500 max-w-sm mx-auto">
          Tente ajustar os filtros de pesquisa por nome, categoria ou cadastrar um novo produto.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200/80 dark:border-slate-800 text-[11px] font-black uppercase text-slate-400 tracking-wider">
              <th className="py-4 px-4 sm:px-6">Produto & Identificação</th>
              <th className="py-4 px-4">Categoria & Marca</th>
              <th className="py-4 px-4">Stock & Estado</th>
              {showFinancials && (
                <>
                  <th className="py-4 px-4 text-right">Preço Venda</th>
                  <th className="py-4 px-4 text-right">Margem %</th>
                  <th className="py-4 px-4 text-right">Lucro Estimado</th>
                </>
              )}
              <th className="py-4 px-4 text-center">Comissão</th>
              <th className="py-4 px-4 sm:px-6 text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-xs">
            {products.map((p) => {
              const maxGauge = Math.max(p.minStock * 3, p.stock, 1);
              const progressPct = Math.min(100, Math.round((p.stock / maxGauge) * 100));
              const estimatedProfit = (p.sellPrice - p.costPrice) * p.stock;

              return (
                <tr 
                  key={p.id} 
                  className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors group"
                >
                  {/* Product Info */}
                  <td className="py-4 px-4 sm:px-6">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 border border-slate-200/60 dark:border-slate-700 overflow-hidden flex-shrink-0 flex items-center justify-center">
                        {p.image && p.image.startsWith('http') ? (
                          <img 
                            src={p.image} 
                            alt={p.name} 
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                          />
                        ) : (
                          <span className="text-lg font-black text-blue-600 dark:text-blue-400">
                            {p.name.substring(0, 2).toUpperCase()}
                          </span>
                        )}
                      </div>

                      <div className="space-y-0.5 min-w-0">
                        <button
                          onClick={() => onViewDetails(p)}
                          className="font-black text-slate-900 dark:text-white hover:text-blue-600 dark:hover:text-blue-400 text-sm text-left truncate block max-w-xs transition-colors cursor-pointer"
                        >
                          {p.name}
                        </button>

                        <div className="flex flex-wrap items-center gap-2 text-[10px] text-slate-400 font-mono">
                          {p.sku && (
                            <span className="bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded text-slate-600 dark:text-slate-300 font-bold">
                              {p.sku}
                            </span>
                          )}
                          {p.barcode && (
                            <span className="flex items-center gap-0.5 text-slate-400">
                              <Barcode className="w-3 h-3 text-slate-400" /> {p.barcode}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </td>

                  {/* Category & Brand */}
                  <td className="py-4 px-4">
                    <div className="space-y-1">
                      <span className="inline-block px-2.5 py-0.5 rounded-lg text-[10px] font-black bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300 border border-blue-100 dark:border-blue-900">
                        {p.category}
                      </span>
                      <div className="text-[11px] font-bold text-slate-500">
                        Marca: <strong className="text-slate-700 dark:text-slate-300">{p.brand || 'GERAL'}</strong>
                      </div>
                    </div>
                  </td>

                  {/* Stock Level & Visual Bar */}
                  <td className="py-4 px-4 min-w-[160px]">
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        {getStockAlertBadge(p.stock, p.minStock)}
                        <span className="text-[10px] font-bold text-slate-400">
                          Mín: {p.minStock}
                        </span>
                      </div>

                      {/* Stock Progress Bar */}
                      <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                        <div 
                          className={`h-full rounded-full transition-all duration-500 ${
                            p.stock <= 0 
                              ? 'bg-rose-500'
                              : p.stock <= p.minStock 
                              ? 'bg-amber-500' 
                              : 'bg-emerald-500'
                          }`}
                          style={{ width: `${progressPct}%` }}
                        />
                      </div>
                    </div>
                  </td>

                  {/* Financial Info */}
                  {showFinancials && (
                    <>
                      <td className="py-4 px-4 text-right">
                        <div className="font-black text-slate-900 dark:text-white text-sm">
                          {formatMoney(p.sellPrice)}
                        </div>
                        <div className="text-[10px] text-slate-400">
                          Custo: {formatMoney(p.costPrice)}
                        </div>
                      </td>

                      <td className="py-4 px-4 text-right font-black">
                        <span className={`px-2 py-0.5 rounded-lg text-[11px] ${
                          p.marginPercent >= 35 
                            ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400' 
                            : 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-400'
                        }`}>
                          {p.marginPercent}%
                        </span>
                      </td>

                      <td className="py-4 px-4 text-right">
                        <div className="font-extrabold text-emerald-600 dark:text-emerald-400">
                          {formatMoney(estimatedProfit)}
                        </div>
                        <div className="text-[10px] text-slate-400">
                          Inv: {formatMoney(p.costPrice * p.stock)}
                        </div>
                      </td>
                    </>
                  )}

                  {/* Commission */}
                  <td className="py-4 px-4 text-center">
                    <span className="px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 font-bold text-slate-700 dark:text-slate-300 text-[11px]">
                      {p.commissionAmount ? formatMoney(p.commissionAmount) : 'Isento'}
                    </span>
                  </td>

                  {/* Actions */}
                  <td className="py-4 px-4 sm:px-6 text-right">
                    <div className="flex items-center justify-end gap-1">
                      
                      {/* View details */}
                      <button
                        onClick={() => onViewDetails(p)}
                        className="p-2 text-slate-500 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-all cursor-pointer"
                        title="Ver Detalhes do Produto"
                      >
                        <Eye className="w-4 h-4" />
                      </button>

                      {/* Stock Adjust button */}
                      {canEdit && (
                        <button
                          onClick={() => onAdjustStock(p)}
                          className="p-2 text-slate-500 hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-all cursor-pointer"
                          title="Ajustar Stock (Entrada / Saída)"
                        >
                          <SlidersHorizontal className="w-4 h-4" />
                        </button>
                      )}

                      {/* View Movement History */}
                      <button
                        onClick={() => onViewHistory(p)}
                        className="p-2 text-slate-500 hover:text-purple-600 dark:hover:text-purple-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-all cursor-pointer"
                        title="Histórico de Movimentações"
                      >
                        <History className="w-4 h-4" />
                      </button>

                      {/* Edit */}
                      {canEdit && (
                        <button
                          onClick={() => onEditProduct(p)}
                          className="p-2 text-slate-500 hover:text-amber-600 dark:hover:text-amber-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-all cursor-pointer"
                          title="Editar Produto"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                      )}

                      {/* Delete */}
                      {role === 'ADMIN' && (
                        <button
                          onClick={() => onDeleteProduct(p)}
                          className="p-2 text-slate-500 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-all cursor-pointer"
                          title="Excluir Produto"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}

                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

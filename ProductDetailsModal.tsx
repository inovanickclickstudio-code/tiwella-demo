import React from 'react';
import { 
  X, 
  Package, 
  Tag, 
  DollarSign, 
  Barcode, 
  TrendingUp, 
  History, 
  SlidersHorizontal,
  Edit2,
  CheckCircle2,
  AlertTriangle,
  Building,
  Sparkles
} from 'lucide-react';
import { Product, StockMovement, InventoryAccessRole } from '../../types';

interface ProductDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  product: Product | null;
  movements: StockMovement[];
  role: InventoryAccessRole;
  onEdit: (product: Product) => void;
  onAdjustStock: (product: Product) => void;
}

export const ProductDetailsModal: React.FC<ProductDetailsModalProps> = ({
  isOpen,
  onClose,
  product,
  movements,
  role,
  onEdit,
  onAdjustStock
}) => {
  if (!isOpen || !product) return null;

  const productMovements = movements.filter(m => m.productId === product.id);
  const totalValuationCost = product.costPrice * product.stock;
  const totalValuationSell = product.sellPrice * product.stock;
  const totalPotentialProfit = (product.sellPrice - product.costPrice) * product.stock;
  const showFinancials = role === 'ADMIN' || role === 'MANAGER' || role === 'ACCOUNTANT';
  const canEdit = role === 'ADMIN' || role === 'MANAGER';

  const formatMoney = (val: number) => {
    return new Intl.NumberFormat('pt-AO', {
      style: 'currency',
      currency: 'AOA',
      maximumFractionDigits: 0
    }).format(val).replace('AOA', 'Kz');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-2xl max-w-3xl w-full my-8 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="p-6 bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-blue-600 text-white flex items-center justify-center font-black text-lg overflow-hidden flex-shrink-0">
              {product.image && product.image.startsWith('http') ? (
                <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
              ) : (
                <Package className="w-6 h-6" />
              )}
            </div>

            <div>
              <h2 className="text-xl font-black text-slate-900 dark:text-white leading-tight">
                {product.name}
              </h2>
              <div className="flex items-center gap-2 text-xs font-bold text-slate-500 mt-0.5">
                <span>Marca: <strong className="text-slate-800 dark:text-slate-200">{product.brand || 'GERAL'}</strong></span>
                <span>•</span>
                <span>Categoria: <strong className="text-blue-600 dark:text-blue-400">{product.category}</strong></span>
              </div>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-white rounded-xl hover:bg-slate-200 dark:hover:bg-slate-700 transition-all cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
          
          {/* Bento Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            
            {/* Stock Level Card */}
            <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200/80 dark:border-slate-700 space-y-2">
              <span className="text-[10px] font-black uppercase text-slate-400 block">Stock Atual & Mínimo</span>
              <div className="text-2xl font-black text-slate-900 dark:text-white flex items-center justify-between">
                <span>{product.stock} un.</span>
                <span className={`text-xs px-2.5 py-0.5 rounded-full ${
                  product.stock <= product.minStock ? 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300' : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                }`}>
                  {product.stock <= product.minStock ? 'ABAIXO DO MÍNIMO' : 'NORMAL'}
                </span>
              </div>
              <div className="text-[11px] text-slate-500 font-medium">
                Alerta configurado em: <strong>{product.minStock} unidades</strong>
              </div>
            </div>

            {/* Price & Margin */}
            {showFinancials && (
              <>
                <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200/80 dark:border-slate-700 space-y-2">
                  <span className="text-[10px] font-black uppercase text-slate-400 block">Preço de Venda</span>
                  <div className="text-2xl font-black text-blue-600 dark:text-blue-400">
                    {formatMoney(product.sellPrice)}
                  </div>
                  <div className="text-[11px] text-slate-500 font-medium">
                    Preço Custo: <strong>{formatMoney(product.costPrice)}</strong>
                  </div>
                </div>

                <div className="p-4 bg-emerald-50 dark:bg-emerald-950/40 rounded-2xl border border-emerald-200 dark:border-emerald-800/60 space-y-2">
                  <span className="text-[10px] font-black uppercase text-emerald-700 dark:text-emerald-300 block">Margem & Lucro Unitário</span>
                  <div className="text-2xl font-black text-emerald-700 dark:text-emerald-400 flex items-center justify-between">
                    <span>{product.marginPercent}%</span>
                    <span className="text-xs font-black px-2 py-0.5 rounded-md bg-emerald-600 text-white">
                      +{formatMoney(product.sellPrice - product.costPrice)}
                    </span>
                  </div>
                  <div className="text-[11px] text-emerald-800 dark:text-emerald-300 font-bold">
                    Lucro Potencial Total: {formatMoney(totalPotentialProfit)}
                  </div>
                </div>
              </>
            )}

          </div>

          {/* Barcodes & SKUs */}
          <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4 text-xs font-mono">
            <div className="space-y-0.5">
              <span className="text-[10px] font-sans font-black uppercase text-slate-400 block">Código Interno (SKU)</span>
              <span className="font-extrabold text-slate-800 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded">
                {product.sku || 'SKU-INDEL-001'}
              </span>
            </div>

            <div className="space-y-0.5">
              <span className="text-[10px] font-sans font-black uppercase text-slate-400 block">Código de Barras</span>
              <span className="font-extrabold text-slate-800 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded flex items-center gap-1">
                <Barcode className="w-4 h-4 text-slate-500" /> {product.barcode || '5601234567890'}
              </span>
            </div>

            <div className="space-y-0.5">
              <span className="text-[10px] font-sans font-black uppercase text-slate-400 block">Comissão por Venda</span>
              <span className="font-extrabold text-purple-600 dark:text-purple-400 bg-purple-50 dark:bg-purple-950/60 px-2 py-1 rounded">
                {product.commissionAmount ? formatMoney(product.commissionAmount) : 'Sem comissão'}
              </span>
            </div>
          </div>

          {/* Product Movements Mini-Log */}
          <div className="space-y-3">
            <h4 className="text-xs font-black uppercase text-slate-400 flex items-center gap-1.5">
              <History className="w-4 h-4 text-purple-500" /> Histórico Recente deste Produto
            </h4>

            {productMovements.length === 0 ? (
              <p className="text-xs text-slate-400 italic">Nenhum movimento registrado para este produto ainda.</p>
            ) : (
              <div className="space-y-2">
                {productMovements.slice(0, 5).map((m) => (
                  <div 
                    key={m.id}
                    className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200/60 dark:border-slate-800 flex items-center justify-between text-xs"
                  >
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase ${
                        m.type === 'ENTRADA' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300' : 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
                      }`}>
                        {m.type} • {m.reason}
                      </span>
                      <span className="font-bold text-slate-700 dark:text-slate-300">{m.userName}</span>
                    </div>

                    <div className="flex items-center gap-3 font-mono font-bold">
                      <span className="text-slate-400">{m.date}</span>
                      <span className={m.type === 'ENTRADA' ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}>
                        {m.type === 'ENTRADA' ? `+${m.quantity}` : `-${m.quantity}`} un
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

        {/* Footer Actions */}
        <div className="p-4 bg-slate-50 dark:bg-slate-800/60 border-t border-slate-200/80 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            {canEdit && (
              <button
                onClick={() => {
                  onClose();
                  onAdjustStock(product);
                }}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs rounded-xl flex items-center gap-1.5 cursor-pointer"
              >
                <SlidersHorizontal className="w-4 h-4" />
                <span>Ajustar Stock</span>
              </button>
            )}

            {canEdit && (
              <button
                onClick={() => {
                  onClose();
                  onEdit(product);
                }}
                className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white font-black text-xs rounded-xl flex items-center gap-1.5 cursor-pointer"
              >
                <Edit2 className="w-4 h-4" />
                <span>Editar Produto</span>
              </button>
            )}
          </div>

          <button
            onClick={onClose}
            className="px-5 py-2 bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-200 font-black text-xs rounded-xl cursor-pointer"
          >
            Fechar
          </button>
        </div>

      </div>
    </div>
  );
};

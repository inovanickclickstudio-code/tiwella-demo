import React, { useState } from 'react';
import { 
  X, 
  SlidersHorizontal, 
  ArrowUpRight, 
  ArrowDownRight, 
  CheckCircle2,
  Package,
  User,
  FileText
} from 'lucide-react';
import { Product, StockMovement } from '../../types';

interface StockAdjustmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  product: Product | null;
  onConfirmMovement: (movementData: {
    productId: string;
    type: 'ENTRADA' | 'SAIDA';
    reason: StockMovement['reason'];
    quantity: number;
    userName: string;
    notes?: string;
  }) => void;
}

export const StockAdjustmentModal: React.FC<StockAdjustmentModalProps> = ({
  isOpen,
  onClose,
  product,
  onConfirmMovement
}) => {
  const [movementType, setMovementType] = useState<'ENTRADA' | 'SAIDA'>('ENTRADA');
  const [reason, setReason] = useState<StockMovement['reason']>('Reposição');
  const [quantity, setQuantity] = useState<number | ''>(10);
  const [userName, setUserName] = useState('Carlos Silva (Gerente)');
  const [notes, setNotes] = useState('');

  if (!isOpen || !product) return null;

  const numQty = Number(quantity) || 0;
  const currentStock = product.stock;
  const newStock = movementType === 'ENTRADA' 
    ? currentStock + numQty 
    : Math.max(0, currentStock - numQty);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (numQty <= 0) return;

    onConfirmMovement({
      productId: product.id,
      type: movementType,
      reason,
      quantity: numQty,
      userName: userName.trim() || 'Usuário Responsável',
      notes: notes.trim()
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-2xl max-w-lg w-full my-8 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="p-6 bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`p-3 text-white rounded-2xl shadow-md ${
              movementType === 'ENTRADA' ? 'bg-emerald-600' : 'bg-rose-600'
            }`}>
              <SlidersHorizontal className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-black text-slate-900 dark:text-white">
                Ajustar Stock Manual
              </h2>
              <p className="text-xs text-slate-500 font-medium">
                Registar entrada ou saída no inventário.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-white rounded-xl hover:bg-slate-200 dark:hover:bg-slate-700 transition-all cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          
          {/* Selected Product Card */}
          <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700 flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 overflow-hidden flex items-center justify-center flex-shrink-0">
              {product.image && product.image.startsWith('http') ? (
                <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
              ) : (
                <Package className="w-6 h-6 text-blue-500" />
              )}
            </div>

            <div className="min-w-0">
              <h4 className="font-black text-slate-900 dark:text-white text-sm truncate">{product.name}</h4>
              <p className="text-xs text-slate-500 font-medium">
                Stock Atual: <strong className="text-blue-600 dark:text-blue-400 font-black">{product.stock} unidades</strong> (Mín: {product.minStock})
              </p>
            </div>
          </div>

          {/* Movement Type Selector */}
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => {
                setMovementType('ENTRADA');
                setReason('Reposição');
              }}
              className={`p-3.5 rounded-2xl border font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer ${
                movementType === 'ENTRADA'
                  ? 'bg-emerald-600 text-white border-emerald-600 shadow-md shadow-emerald-500/20'
                  : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:bg-slate-100'
              }`}
            >
              <ArrowUpRight className="w-4 h-4" />
              <span>ENTRADA (+ Stock)</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setMovementType('SAIDA');
                setReason('Venda');
              }}
              className={`p-3.5 rounded-2xl border font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer ${
                movementType === 'SAIDA'
                  ? 'bg-rose-600 text-white border-rose-600 shadow-md shadow-rose-500/20'
                  : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:bg-slate-100'
              }`}
            >
              <ArrowDownRight className="w-4 h-4" />
              <span>SAÍDA (- Stock)</span>
            </button>
          </div>

          {/* Reason Selector */}
          <div className="space-y-1">
            <label className="text-xs font-extrabold text-slate-700 dark:text-slate-300">
              Motivo do Movimento
            </label>
            <select
              value={reason}
              onChange={(e) => setReason(e.target.value as StockMovement['reason'])}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-bold outline-none focus:ring-2 focus:ring-blue-500"
            >
              {movementType === 'ENTRADA' ? (
                <>
                  <option value="Compra">📦 Compra a Fornecedor</option>
                  <option value="Reposição">🔄 Reposição de Stock</option>
                  <option value="Devolução">↩️ Devolução de Cliente</option>
                </>
              ) : (
                <>
                  <option value="Venda">🛒 Venda Direta / Balcão</option>
                  <option value="Perda">⚠️ Perda / Quebra / Avaria</option>
                  <option value="Ajuste Manual">🛠️ Ajuste Manual de Inventário</option>
                </>
              )}
            </select>
          </div>

          {/* Quantity & Result Preview */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-extrabold text-slate-700 dark:text-slate-300">
                Quantidade
              </label>
              <input
                type="number"
                min="1"
                required
                value={quantity}
                onChange={(e) => setQuantity(e.target.value === '' ? '' : Number(e.target.value))}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-bold outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="p-3 bg-slate-100 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 flex flex-col justify-center">
              <span className="text-[10px] font-bold text-slate-400 uppercase">Novo Stock Estimado</span>
              <span className={`text-lg font-black ${
                newStock <= product.minStock ? 'text-amber-600 dark:text-amber-400' : 'text-emerald-600 dark:text-emerald-400'
              }`}>
                {newStock} un.
              </span>
            </div>
          </div>

          {/* Responsible User */}
          <div className="space-y-1">
            <label className="text-xs font-extrabold text-slate-700 dark:text-slate-300 flex items-center gap-1">
              <User className="w-3.5 h-3.5 text-blue-500" /> Usuário Responsável
            </label>
            <input
              type="text"
              required
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-bold outline-none"
            />
          </div>

          {/* Notes */}
          <div className="space-y-1">
            <label className="text-xs font-extrabold text-slate-700 dark:text-slate-300 flex items-center gap-1">
              <FileText className="w-3.5 h-3.5 text-slate-400" /> Notas / Observações
            </label>
            <input
              type="text"
              placeholder="Ex: Fatura Fornecedor #1204 / Armazém B"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-medium outline-none"
            />
          </div>

          {/* Footer Action Buttons */}
          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-black cursor-pointer"
            >
              Cancelar
            </button>

            <button
              type="submit"
              className={`px-6 py-2.5 text-white rounded-xl text-xs font-black uppercase tracking-wider shadow-md flex items-center gap-2 cursor-pointer transition-all ${
                movementType === 'ENTRADA' ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-rose-600 hover:bg-rose-700'
              }`}
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Confirmar Movimento</span>
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};

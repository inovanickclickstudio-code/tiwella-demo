import React, { useState } from 'react';
import { 
  X, 
  History, 
  ArrowUpRight, 
  ArrowDownRight, 
  Search, 
  Filter, 
  Calendar, 
  User, 
  Package, 
  FileSpreadsheet,
  Layers
} from 'lucide-react';
import { StockMovement, Product } from '../../types';

interface StockHistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  movements: StockMovement[];
  productFilter?: Product | null;
}

export const StockHistoryModal: React.FC<StockHistoryModalProps> = ({
  isOpen,
  onClose,
  movements,
  productFilter
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<'TODOS' | 'ENTRADA' | 'SAIDA'>('TODOS');
  const [reasonFilter, setReasonFilter] = useState<string>('TODOS');

  if (!isOpen) return null;

  const filteredMovements = movements.filter(m => {
    if (productFilter && m.productId !== productFilter.id) return false;
    
    const matchesSearch = m.productName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          m.userName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          (m.notes && m.notes.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesType = typeFilter === 'TODOS' || m.type === typeFilter;
    const matchesReason = reasonFilter === 'TODOS' || m.reason === reasonFilter;

    return matchesSearch && matchesType && matchesReason;
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-2xl max-w-4xl w-full my-8 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="p-6 bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-purple-600 text-white rounded-2xl shadow-md">
              <History className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-black text-slate-900 dark:text-white flex items-center gap-2">
                <span>Histórico de Movimentações de Stock</span>
                {productFilter && (
                  <span className="text-xs px-2.5 py-0.5 rounded-full bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300 font-bold">
                    {productFilter.name}
                  </span>
                )}
              </h2>
              <p className="text-xs text-slate-500 font-medium">
                Registo de auditoria de entradas, saídas, vendas e ajustes manuais.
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

        {/* Toolbar & Filters */}
        <div className="p-4 bg-white dark:bg-slate-900 border-b border-slate-200/80 dark:border-slate-800 flex flex-col md:flex-row items-center justify-between gap-3">
          
          {/* Search */}
          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Pesquisar produto, usuário ou nota..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-800 dark:text-slate-200 outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>

          {/* Type Filter Buttons */}
          <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto">
            {(['TODOS', 'ENTRADA', 'SAIDA'] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTypeFilter(t)}
                className={`px-3 py-1.5 rounded-xl text-xs font-black uppercase transition-all cursor-pointer ${
                  typeFilter === t 
                    ? 'bg-purple-600 text-white shadow-xs' 
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900'
                }`}
              >
                {t}
              </button>
            ))}

            <select
              value={reasonFilter}
              onChange={(e) => setReasonFilter(e.target.value)}
              className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold text-slate-800 dark:text-slate-200 outline-none"
            >
              <option value="TODOS">Todos os Motivos</option>
              <option value="Compra">Compra</option>
              <option value="Reposição">Reposição</option>
              <option value="Devolução">Devolução</option>
              <option value="Venda">Venda</option>
              <option value="Perda">Perda</option>
              <option value="Ajuste Manual">Ajuste Manual</option>
            </select>
          </div>

        </div>

        {/* Movements Table */}
        <div className="p-6 max-h-[60vh] overflow-y-auto">
          {filteredMovements.length === 0 ? (
            <div className="text-center py-12 space-y-2 text-slate-400">
              <History className="w-10 h-10 mx-auto text-slate-300 dark:text-slate-700" />
              <p className="text-xs font-bold">Nenhuma movimentação encontrada para estes filtros.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredMovements.map((m) => (
                <div 
                  key={m.id}
                  className="p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 hover:bg-slate-100/60 dark:hover:bg-slate-800/70 transition-all flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="flex items-start gap-3">
                    <div className={`p-2.5 rounded-xl text-white flex-shrink-0 mt-0.5 ${
                      m.type === 'ENTRADA' ? 'bg-emerald-600' : 'bg-rose-600'
                    }`}>
                      {m.type === 'ENTRADA' ? (
                        <ArrowUpRight className="w-5 h-5" />
                      ) : (
                        <ArrowDownRight className="w-5 h-5" />
                      )}
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-black text-slate-900 dark:text-white text-sm">
                          {m.productName}
                        </span>
                        <span className={`px-2 py-0.5 rounded-md text-[10px] font-black uppercase ${
                          m.type === 'ENTRADA' 
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300' 
                            : 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
                        }`}>
                          {m.type} • {m.reason}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 font-medium">
                        <span className="flex items-center gap-1">
                          <User className="w-3.5 h-3.5 text-purple-500" /> {m.userName}
                        </span>
                        <span>•</span>
                        <span className="flex items-center gap-1 text-slate-400">
                          <Calendar className="w-3.5 h-3.5" /> {m.date}
                        </span>
                      </div>

                      {m.notes && (
                        <p className="text-[11px] text-slate-500 bg-white dark:bg-slate-900 px-2.5 py-1 rounded-lg border border-slate-200/60 dark:border-slate-700 font-mono inline-block">
                          Nota: {m.notes}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Stock Quantities Before/After */}
                  <div className="flex items-center gap-4 bg-white dark:bg-slate-900 p-3 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 self-end md:self-auto">
                    <div className="text-center">
                      <span className="text-[10px] font-bold text-slate-400 block uppercase">Anterior</span>
                      <span className="text-xs font-black text-slate-600 dark:text-slate-400">{m.previousStock} un</span>
                    </div>

                    <div className="text-center font-black text-slate-400">
                      ➔
                    </div>

                    <div className="text-center">
                      <span className="text-[10px] font-bold text-slate-400 block uppercase">Variação</span>
                      <span className={`text-xs font-black ${
                        m.type === 'ENTRADA' ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                      }`}>
                        {m.type === 'ENTRADA' ? `+${m.quantity}` : `-${m.quantity}`} un
                      </span>
                    </div>

                    <div className="text-center font-black text-slate-400">
                      =
                    </div>

                    <div className="text-center">
                      <span className="text-[10px] font-bold text-blue-600 dark:text-blue-400 block uppercase">Novo Stock</span>
                      <span className="text-sm font-black text-slate-900 dark:text-white">{m.newStock} un</span>
                    </div>
                  </div>

                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 dark:bg-slate-800/60 border-t border-slate-200/80 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 font-medium">
          <span>Total de Registo: <strong className="text-slate-900 dark:text-white">{filteredMovements.length} movimentos</strong></span>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-200 font-black rounded-xl cursor-pointer"
          >
            Fechar
          </button>
        </div>

      </div>
    </div>
  );
};

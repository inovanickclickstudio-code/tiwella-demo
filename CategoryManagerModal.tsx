import React, { useState } from 'react';
import { 
  X, 
  Tag, 
  Plus, 
  Trash2, 
  Edit2, 
  Package, 
  FolderPlus, 
  CheckCircle2,
  Boxes
} from 'lucide-react';
import { ProductCategory, Product } from '../../types';

interface CategoryManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  categories: ProductCategory[];
  products: Product[];
  onCreateCategory: (cat: { name: string; description?: string }) => void;
  onDeleteCategory: (id: string) => void;
}

export const CategoryManagerModal: React.FC<CategoryManagerModalProps> = ({
  isOpen,
  onClose,
  categories,
  products,
  onCreateCategory,
  onDeleteCategory
}) => {
  const [newCatName, setNewCatName] = useState('');
  const [newCatDesc, setNewCatDesc] = useState('');

  if (!isOpen) return null;

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;

    onCreateCategory({
      name: newCatName.trim(),
      description: newCatDesc.trim()
    });

    setNewCatName('');
    setNewCatDesc('');
  };

  const formatMoney = (val: number) => {
    return new Intl.NumberFormat('pt-AO', {
      style: 'currency',
      currency: 'AOA',
      maximumFractionDigits: 0
    }).format(val).replace('AOA', 'Kz');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-2xl max-w-2xl w-full my-8 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="p-6 bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-blue-600 text-white rounded-2xl shadow-md">
              <Tag className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-black text-slate-900 dark:text-white">
                Gestão de Categorias de Produtos
              </h2>
              <p className="text-xs text-slate-500 font-medium">
                Organize e analise o portfólio de inventário por grupos estratégicos.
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

        {/* Modal Body */}
        <div className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">
          
          {/* Create Form */}
          <form onSubmit={handleAdd} className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200/80 dark:border-slate-700 space-y-3">
            <h4 className="text-xs font-black uppercase text-blue-600 dark:text-blue-400 flex items-center gap-1.5">
              <FolderPlus className="w-4 h-4" /> Adicionar Nova Categoria
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                required
                placeholder="Nome da Categoria (Ex: Eletrónicos)"
                value={newCatName}
                onChange={(e) => setNewCatName(e.target.value)}
                className="px-4 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500"
              />

              <input
                type="text"
                placeholder="Descrição (opcional)"
                value={newCatDesc}
                onChange={(e) => setNewCatDesc(e.target.value)}
                className="px-4 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-black text-xs rounded-xl flex items-center gap-1.5 cursor-pointer shadow-xs"
              >
                <Plus className="w-4 h-4" />
                <span>Salvar Categoria</span>
              </button>
            </div>
          </form>

          {/* Categories Grid / List */}
          <div className="space-y-3">
            <h4 className="text-xs font-black uppercase text-slate-400">Categorias Existentes ({categories.length})</h4>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {categories.map((cat) => {
                const catProducts = products.filter(p => p.category.toLowerCase() === cat.name.toLowerCase());
                const productCount = catProducts.length;
                const totalStockUnits = catProducts.reduce((acc, p) => acc + p.stock, 0);
                const totalValuation = catProducts.reduce((acc, p) => acc + (p.sellPrice * p.stock), 0);

                return (
                  <div 
                    key={cat.id}
                    className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-2 flex flex-col justify-between"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <span className="font-black text-slate-900 dark:text-white text-sm block">{cat.name}</span>
                        {cat.description && (
                          <span className="text-[11px] text-slate-400 line-clamp-1">{cat.description}</span>
                        )}
                      </div>

                      <button
                        onClick={() => onDeleteCategory(cat.id)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/60 transition-all cursor-pointer"
                        title="Excluir Categoria"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="pt-2 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-[11px] text-slate-500 font-bold">
                      <span className="flex items-center gap-1">
                        <Package className="w-3.5 h-3.5 text-blue-500" /> {productCount} produtos ({totalStockUnits} un.)
                      </span>
                      <span className="text-emerald-600 dark:text-emerald-400 font-black">
                        {formatMoney(totalValuation)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 dark:bg-slate-800/60 border-t border-slate-200/80 dark:border-slate-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-200 font-black text-xs rounded-xl cursor-pointer"
          >
            Concluído
          </button>
        </div>

      </div>
    </div>
  );
};

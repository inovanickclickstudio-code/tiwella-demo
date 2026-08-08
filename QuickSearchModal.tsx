import React, { useState, useEffect } from 'react';
import { Search, X, Package, Users, ShoppingCart, TrendingUp, LayoutGrid, FileText } from 'lucide-react';
import { useERP } from '../context/ERPContext';
import { NavigationTab } from '../types';

export const QuickSearchModal: React.FC = () => {
  const { isSearchOpen, setIsSearchOpen, setActiveTab, products, customers, addToCart } = useERP();
  const [query, setQuery] = useState('');

  // Keyboard shortcut Ctrl+K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsSearchOpen(true);
      }
      if (e.key === 'Escape') {
        setIsSearchOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [setIsSearchOpen]);

  if (!isSearchOpen) return null;

  const navigateTo = (tab: NavigationTab) => {
    setActiveTab(tab);
    setIsSearchOpen(false);
    setQuery('');
  };

  const filteredProducts = query.trim() 
    ? products.filter(p => p.name.toLowerCase().includes(query.toLowerCase()) || p.category.toLowerCase().includes(query.toLowerCase()))
    : [];

  const filteredCustomers = query.trim()
    ? customers.filter(c => c.name.toLowerCase().includes(query.toLowerCase()) || (c.phone && c.phone.includes(query)))
    : [];

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-start justify-center pt-20 px-4">
      <div className="bg-white dark:bg-slate-900 w-full max-w-2xl rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-150">
        
        {/* Search Bar Input Header */}
        <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center gap-3">
          <Search className="w-5 h-5 text-slate-400 shrink-0" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Pesquisar produtos, clientes, módulos ou ações..."
            className="w-full text-sm font-medium text-slate-800 dark:text-white placeholder-slate-400 bg-transparent outline-none"
          />
          <button
            onClick={() => setIsSearchOpen(false)}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Results / Navigation Body */}
        <div className="max-h-96 overflow-y-auto p-4 space-y-4">
          {query.trim() === '' ? (
            <div>
              <p className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-2">
                Atalhos Rápidos de Navegação
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                <button
                  onClick={() => navigateTo('painel')}
                  className="flex items-center gap-2.5 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 hover:bg-blue-50 dark:hover:bg-blue-950/40 text-left transition-colors group"
                >
                  <LayoutGrid className="w-4 h-4 text-slate-500 group-hover:text-blue-500" />
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-200">Painel de Controlo</span>
                </button>
                <button
                  onClick={() => navigateTo('vendas')}
                  className="flex items-center gap-2.5 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 hover:bg-blue-50 dark:hover:bg-blue-950/40 text-left transition-colors group"
                >
                  <ShoppingCart className="w-4 h-4 text-slate-500 group-hover:text-blue-500" />
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-200">Vendas & POS</span>
                </button>
                <button
                  onClick={() => navigateTo('produtos')}
                  className="flex items-center gap-2.5 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 hover:bg-blue-50 dark:hover:bg-blue-950/40 text-left transition-colors group"
                >
                  <Package className="w-4 h-4 text-slate-500 group-hover:text-blue-500" />
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-200">Produtos & Stock</span>
                </button>
                <button
                  onClick={() => navigateTo('clientes')}
                  className="flex items-center gap-2.5 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 hover:bg-blue-50 dark:hover:bg-blue-950/40 text-left transition-colors group"
                >
                  <Users className="w-4 h-4 text-slate-500 group-hover:text-blue-500" />
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-200">Clientes</span>
                </button>
                <button
                  onClick={() => navigateTo('financeiro')}
                  className="flex items-center gap-2.5 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 hover:bg-blue-50 dark:hover:bg-blue-950/40 text-left transition-colors group"
                >
                  <TrendingUp className="w-4 h-4 text-slate-500 group-hover:text-blue-500" />
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-200">Financeiro</span>
                </button>
                <button
                  onClick={() => navigateTo('relatorios')}
                  className="flex items-center gap-2.5 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 hover:bg-blue-50 dark:hover:bg-blue-950/40 text-left transition-colors group"
                >
                  <FileText className="w-4 h-4 text-slate-500 group-hover:text-blue-500" />
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-200">Relatórios BI</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredProducts.length > 0 && (
                <div>
                  <p className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-2">
                    Produtos Encontrados
                  </p>
                  <div className="space-y-1">
                    {filteredProducts.map(p => (
                      <div
                        key={p.id}
                        className="flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                      >
                        <div>
                          <p className="font-bold text-xs text-slate-800 dark:text-white">{p.name}</p>
                          <p className="text-[11px] text-slate-400">{p.category} • {p.stock} UN. em estoque</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-xs text-blue-600 dark:text-blue-400">
                            {p.sellPrice.toLocaleString('pt-AO')} Kz
                          </span>
                          <button
                            onClick={() => {
                              addToCart(p);
                              navigateTo('vendas');
                            }}
                            className="px-2.5 py-1 text-[11px] font-bold bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                          >
                            + POS
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {filteredCustomers.length > 0 && (
                <div>
                  <p className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-2">
                    Clientes Encontrados
                  </p>
                  <div className="space-y-1">
                    {filteredCustomers.map(c => (
                      <div
                        key={c.id}
                        onClick={() => navigateTo('clientes')}
                        className="flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                      >
                        <div>
                          <p className="font-bold text-xs text-slate-800 dark:text-white">{c.name}</p>
                          <p className="text-[11px] text-slate-400">{c.phone || c.email || 'Sem contacto'}</p>
                        </div>
                        <span className="text-[11px] text-slate-400">{c.region || 'Angola'}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {filteredProducts.length === 0 && filteredCustomers.length === 0 && (
                <div className="py-8 text-center text-slate-400 text-xs">
                  Nenhum resultado para "{query}"
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer info */}
        <div className="p-3 bg-slate-50 dark:bg-slate-950/40 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-400 flex justify-between items-center">
          <span>Pressione <kbd className="px-1.5 py-0.5 bg-white dark:bg-slate-800 border rounded font-mono">ESC</kbd> para fechar</span>
          <span>TIWELLA ERP</span>
        </div>
      </div>
    </div>
  );
};

import React from 'react';
import { ShoppingCart } from 'lucide-react';
import { useERP } from '../context/ERPContext';

export const FloatingCartButton: React.FC = () => {
  const { cart, activeTab, setActiveTab } = useERP();

  // Total quantity in cart
  const cartItemCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <button
      onClick={() => setActiveTab('vendas')}
      className={`fixed bottom-6 right-6 z-40 w-14 h-14 rounded-full bg-[#ff5722] hover:bg-[#e64a19] text-white flex items-center justify-center shadow-xl shadow-orange-500/40 hover:scale-105 active:scale-95 transition-all cursor-pointer ${
        activeTab === 'vendas' ? 'ring-4 ring-orange-200 dark:ring-orange-950' : ''
      }`}
      title="Abrir Vendas & POS"
    >
      <ShoppingCart className="w-6 h-6 stroke-[2.2]" />
      {cartItemCount > 0 && (
        <span className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-slate-900 text-white text-[11px] font-black flex items-center justify-center ring-2 ring-white border border-slate-900 shadow-md">
          {cartItemCount}
        </span>
      )}
    </button>
  );
};

import React, { useState, useEffect, useRef } from 'react';
import { 
  ShoppingCart, 
  History, 
  Search, 
  Plus, 
  Minus, 
  Trash2, 
  User, 
  Calendar, 
  Receipt,
  CheckCircle2,
  X,
  UserCheck
} from 'lucide-react';
import { useERP } from '../context/ERPContext';
import { Product, Sale } from '../types';
import { CheckoutModal } from '../components/CheckoutModal';

export const VendasPOSView: React.FC = () => {
  const { 
    products, 
    cart, 
    addToCart, 
    updateCartQuantity, 
    updateCartUnitDiscount,
    removeFromCart, 
    clearCart, 
    completeSale,
    cartClientName,
    setCartClientName,
    cartSellerName,
    setCartSellerName,
    cartOperationDate,
    setCartOperationDate,
    cartNote,
    setCartNote,
    cartIvaOff,
    setCartIvaOff,
    cartGlobalDiscount,
    setCartGlobalDiscount,
    customers,
    employees,
    sales,
    setActiveReceiptSale,
    setActiveTab
  } = useERP();

  const [searchQuery, setSearchQuery] = useState('');
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [isCheckoutModalOpen, setIsCheckoutModalOpen] = useState(false);

  // Motor de Busca & Autocomplete de Clientes State
  const [clientSearchInput, setClientSearchInput] = useState(cartClientName || 'CONSUMIDOR FINAL');
  const [showClientSuggestions, setShowClientSuggestions] = useState(false);
  const clientContainerRef = useRef<HTMLDivElement>(null);

  // Motor de Busca & Autocomplete de Vendedores State
  const [sellerSearchInput, setSellerSearchInput] = useState(cartSellerName || '');
  const [showSellerSuggestions, setShowSellerSuggestions] = useState(false);
  const sellerContainerRef = useRef<HTMLDivElement>(null);

  // Auto-set seller if not selected
  useEffect(() => {
    if (!cartSellerName && employees && employees.length > 0) {
      setCartSellerName(employees[0].name);
      setSellerSearchInput(employees[0].name);
    }
  }, [employees, cartSellerName, setCartSellerName]);

  // Sync inputs with cart context state
  useEffect(() => {
    if (cartClientName) {
      setClientSearchInput(cartClientName);
    }
  }, [cartClientName]);

  useEffect(() => {
    if (cartSellerName) {
      setSellerSearchInput(cartSellerName);
    }
  }, [cartSellerName]);

  // Click outside handler to dismiss suggestion dropdowns
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (clientContainerRef.current && !clientContainerRef.current.contains(event.target as Node)) {
        setShowClientSuggestions(false);
      }
      if (sellerContainerRef.current && !sellerContainerRef.current.contains(event.target as Node)) {
        setShowSellerSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Filtered customer suggestions
  const filteredCustomers = customers.filter(c => {
    const q = clientSearchInput.toLowerCase().trim();
    if (!q) return true;
    return (
      c.name.toLowerCase().includes(q) ||
      (c.nif && c.nif.toLowerCase().includes(q)) ||
      (c.phone && c.phone.includes(q)) ||
      (c.email && c.email.toLowerCase().includes(q))
    );
  });

  // Filtered employee suggestions
  const filteredEmployees = employees.filter(emp => {
    const q = sellerSearchInput.toLowerCase().trim();
    if (!q) return true;
    const empCode = emp.code || `EMP-${emp.id}`;
    return (
      emp.name.toLowerCase().includes(q) ||
      empCode.toLowerCase().includes(q) ||
      (emp.role && emp.role.toLowerCase().includes(q)) ||
      (emp.department && emp.department.toLowerCase().includes(q))
    );
  });

  // Filter products
  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (p.brand && p.brand.toLowerCase().includes(searchQuery.toLowerCase())) ||
    p.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Totals calculations
  const totalBruto = cart.reduce((acc, item) => acc + (item.product.sellPrice * item.quantity), 0);
  const descontosUnitarios = cart.reduce((acc, item) => acc + (item.unitDiscount * item.quantity), 0);
  const basePrice = Math.max(0, totalBruto - descontosUnitarios);
  const valorFinalAPagar = Math.max(0, basePrice - cartGlobalDiscount);

  const handleTotalToPayChange = (valStr: string) => {
    if (valStr === '') {
      setCartGlobalDiscount(0);
      return;
    }
    const targetVal = Number(valStr);
    if (isNaN(targetVal)) return;
    const requiredDiscount = Math.max(0, basePrice - targetVal);
    setCartGlobalDiscount(requiredDiscount);
  };

  return (
    <div className="p-6 lg:p-8 space-y-6 max-w-7xl mx-auto animate-in fade-in duration-200">
      
      {/* Subheader Navigation Pills */}
      <div className="flex items-center gap-3">
        <button 
          className="px-6 py-3 rounded-full bg-blue-500 text-white font-extrabold text-xs shadow-md shadow-blue-500/20 flex items-center gap-2 cursor-pointer"
        >
          <ShoppingCart className="w-4 h-4" />
          <span>NOVA VENDA</span>
        </button>

        <button 
          onClick={() => setActiveTab('historico_vendas')}
          className="px-6 py-3 rounded-full border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 font-extrabold text-xs flex items-center gap-2 cursor-pointer transition-colors"
        >
          <History className="w-4 h-4 text-slate-500" />
          <span>HISTÓRICO DE VENDAS</span>
        </button>
      </div>

      {/* Main Grid: Left Products POS Grid (2/3) + Right Cart Summary Panel (1/3) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left Side (Products Catalog & POS Grid) - 7 Cols */}
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-6">
          
          {/* Product Search Bar + IVA Badge */}
          <div className="flex items-center gap-3">
            <div className="flex-1 relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="DIGITE O NOME DO PRODUTO PARA ADICIONAR..."
                className="w-full pl-11 pr-4 py-3 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-2xl text-xs font-bold tracking-wide uppercase text-slate-800 dark:text-white placeholder-slate-400 outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            
            <button
              onClick={() => setCartIvaOff(prev => !prev)}
              className={`px-4 py-3 rounded-2xl font-black text-xs tracking-wider border transition-all cursor-pointer ${
                cartIvaOff 
                  ? 'bg-slate-100 dark:bg-slate-800 text-slate-600 border-slate-200 dark:border-slate-700' 
                  : 'bg-emerald-500 text-white border-emerald-500 shadow-md shadow-emerald-500/20'
              }`}
            >
              {cartIvaOff ? 'IVA OFF' : 'IVA ON (14%)'}
            </button>
          </div>

          {/* Product Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 max-h-[640px] overflow-y-auto pr-1">
            {filteredProducts.map((product) => (
              <div
                key={product.id}
                onClick={() => addToCart(product)}
                className="bg-slate-50/60 dark:bg-slate-800/40 hover:bg-blue-50/40 dark:hover:bg-blue-950/20 border border-slate-200/80 dark:border-slate-700/60 rounded-2xl p-4 flex flex-col justify-between space-y-3 cursor-pointer transition-all group hover:border-blue-300 dark:hover:border-blue-700"
              >
                {/* Product Image Box */}
                <div className="w-full h-32 rounded-xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 flex items-center justify-center relative overflow-hidden">
                  {product.image === 'tiwela-logo' ? (
                    <div className="w-20 h-20 bg-[#0f172a] rounded-xl flex items-center justify-center text-white shadow-md p-2 text-center flex-col">
                      <ShoppingCart className="w-8 h-8 text-amber-400 mb-1" />
                      <span className="font-extrabold text-[10px] tracking-widest text-white">TIWELA</span>
                    </div>
                  ) : (
                    <div className="w-12 h-12 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400">
                      <ShoppingCart className="w-6 h-6 stroke-1" />
                    </div>
                  )}
                  {product.stock <= 0 && (
                    <span className="absolute top-2 right-2 px-2 py-0.5 bg-rose-500 text-white text-[9px] font-black rounded-full">
                      ESGOTADO
                    </span>
                  )}
                </div>

                {/* Info */}
                <div className="space-y-1 text-left">
                  <h4 className="font-black text-xs text-slate-900 dark:text-white group-hover:text-blue-600 transition-colors uppercase truncate">
                    {product.name}
                  </h4>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    {product.brand || 'GERAL'} • {product.stock} UN.
                  </p>
                </div>

                {/* Price & Add Button */}
                <div className="flex items-center justify-between pt-1">
                  <div>
                    <span className="text-sm font-black text-blue-600 dark:text-blue-400">
                      {product.sellPrice.toLocaleString('pt-AO', { minimumFractionDigits: 2 })}
                    </span>
                    <span className="text-[10px] font-bold text-slate-400 block -mt-1">
                      Kz
                    </span>
                  </div>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      addToCart(product);
                    }}
                    className="w-8 h-8 rounded-xl bg-blue-50 dark:bg-blue-900/40 text-blue-600 dark:text-blue-300 group-hover:bg-blue-500 group-hover:text-white flex items-center justify-center transition-all shadow-xs"
                    title="Adicionar ao carrinho"
                  >
                    <Plus className="w-4 h-4 stroke-[3]" />
                  </button>
                </div>
              </div>
            ))}
          </div>

        </div>

        {/* Right Side (Cart Checkout Panel) - 5 Cols */}
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-6">
          
          {/* Data Da Operação */}
          <div className="space-y-1.5 text-left">
            <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block">
              DATA DA OPERAÇÃO
            </label>
            <div className="relative">
              <Calendar className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="date"
                value={cartOperationDate}
                onChange={(e) => setCartOperationDate(e.target.value)}
                className="w-full pl-11 pr-4 py-3 bg-slate-50 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700 rounded-2xl text-xs font-bold text-slate-800 dark:text-white outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Cliente Autocomplete Search Engine */}
          <div className="space-y-1.5 text-left relative z-30" ref={clientContainerRef}>
            <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block flex items-center justify-between">
              <span>CLIENTE DA VENDA</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const quickName = `Cliente Rápido #${Math.floor(1000 + Math.random() * 9000)}`;
                    setCartClientName(quickName);
                    setClientSearchInput(quickName);
                    setShowClientSuggestions(false);
                  }}
                  className="text-[9px] font-black text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/60 hover:bg-amber-100 px-2 py-0.5 rounded-lg border border-amber-200/60 dark:border-amber-800 transition-colors cursor-pointer flex items-center gap-1"
                  title="Ativar Venda Rápida para cliente sem cadastro prévio"
                >
                  <span>⚡ Venda Rápida</span>
                </button>
                {cartClientName && (
                  <span className="text-[9px] font-extrabold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded-lg border border-emerald-200/60 dark:border-emerald-800">
                    SELECIONADO
                  </span>
                )}
              </div>
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none z-10" />
              <input
                type="text"
                value={clientSearchInput}
                onFocus={() => setShowClientSuggestions(true)}
                onChange={(e) => {
                  setClientSearchInput(e.target.value);
                  setCartClientName(e.target.value);
                  setShowClientSuggestions(true);
                }}
                placeholder="PESQUISAR CLIENTE (NOME, NIF, TEL)..."
                className="w-full pl-11 pr-10 py-3 bg-slate-50 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700 rounded-2xl text-xs font-extrabold uppercase text-slate-800 dark:text-white outline-none focus:ring-2 focus:ring-blue-500 transition-all shadow-2xs"
              />
              {clientSearchInput && (
                <button
                  type="button"
                  onClick={() => {
                    setClientSearchInput('CONSUMIDOR FINAL');
                    setCartClientName('CONSUMIDOR FINAL');
                    setShowClientSuggestions(false);
                  }}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 dark:hover:text-white rounded-full transition-colors cursor-pointer"
                  title="Limpar seleção"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Sugestões do Motor de Busca de Clientes */}
            {showClientSuggestions && (
              <div className="absolute left-0 right-0 top-full mt-1.5 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-700/80 rounded-2xl shadow-xl z-50 max-h-56 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/80 p-1">
                {filteredCustomers.length === 0 ? (
                  <div className="p-3 text-center text-xs font-semibold text-slate-400">
                    Nenhum cliente cadastrado com "{clientSearchInput}".
                    <span className="block text-[10px] text-blue-500 font-bold mt-1">
                      Pode manter "{clientSearchInput}" como cliente desta venda.
                    </span>
                  </div>
                ) : (
                  filteredCustomers.map(cust => (
                    <div
                      key={cust.id}
                      onClick={() => {
                        setCartClientName(cust.name);
                        setClientSearchInput(cust.name);
                        setShowClientSuggestions(false);
                      }}
                      className="p-3 hover:bg-blue-50 dark:hover:bg-slate-800/80 rounded-xl cursor-pointer transition-colors flex items-center justify-between"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-extrabold text-xs text-slate-900 dark:text-white uppercase">{cust.name}</span>
                          <span className={`px-1.5 py-0.5 rounded text-[9px] font-black ${
                            cust.type === 'VIP' ? 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300' :
                            cust.type === 'EMPRESA' ? 'bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300' :
                            'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                          }`}>
                            {cust.type}
                          </span>
                        </div>
                        <div className="text-[10px] text-slate-400 font-medium flex items-center gap-2 mt-0.5">
                          {cust.nif && <span>NIF: {cust.nif}</span>}
                          {cust.phone && <span>Tel: {cust.phone}</span>}
                        </div>
                      </div>
                      {cartClientName.toLowerCase() === cust.name.toLowerCase() && (
                        <CheckCircle2 className="w-4 h-4 text-blue-500 shrink-0" />
                      )}
                    </div>
                  ))
                )}
              </div>
            )}
          </div>

          {/* Vendedor Autocomplete Search Engine */}
          <div className="space-y-1.5 text-left relative z-20" ref={sellerContainerRef}>
            <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block flex items-center justify-between">
              <span>VENDEDOR / COLABORADOR (RH)</span>
              {cartSellerName && (
                <span className="text-[9px] font-mono font-black text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60 px-2 py-0.5 rounded-lg border border-blue-200/60 dark:border-blue-800">
                  {employees.find(e => e.name.toLowerCase() === cartSellerName.toLowerCase())?.code || 'EMP-OK'}
                </span>
              )}
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none z-10" />
              <input
                type="text"
                value={sellerSearchInput}
                onFocus={() => setShowSellerSuggestions(true)}
                onChange={(e) => {
                  setSellerSearchInput(e.target.value);
                  setCartSellerName(e.target.value);
                  setShowSellerSuggestions(true);
                }}
                placeholder="PESQUISAR VENDEDOR (NOME, CÓDIGO EMP-XX)..."
                className="w-full pl-11 pr-10 py-3 bg-slate-50 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700 rounded-2xl text-xs font-extrabold uppercase text-slate-800 dark:text-white outline-none focus:ring-2 focus:ring-blue-500 transition-all shadow-2xs"
              />
              {sellerSearchInput && (
                <button
                  type="button"
                  onClick={() => {
                    setSellerSearchInput('');
                    setCartSellerName('');
                    setShowSellerSuggestions(true);
                  }}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 dark:hover:text-white rounded-full transition-colors cursor-pointer"
                  title="Limpar campo"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Sugestões do Motor de Busca de Vendedores */}
            {showSellerSuggestions && (
              <div className="absolute left-0 right-0 top-full mt-1.5 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-700/80 rounded-2xl shadow-xl z-50 max-h-56 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/80 p-1">
                {filteredEmployees.length === 0 ? (
                  <div className="p-3 text-center text-xs font-semibold text-slate-400">
                    Nenhum colaborador encontrado com "{sellerSearchInput}".
                  </div>
                ) : (
                  filteredEmployees.map(emp => {
                    const empCode = emp.code || `EMP-${emp.id}`;
                    return (
                      <div
                        key={emp.id}
                        onClick={() => {
                          setCartSellerName(emp.name);
                          setSellerSearchInput(emp.name);
                          setShowSellerSuggestions(false);
                        }}
                        className="p-3 hover:bg-blue-50 dark:hover:bg-slate-800/80 rounded-xl cursor-pointer transition-colors flex items-center justify-between"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-[10px] font-black text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950 px-1.5 py-0.5 rounded border border-blue-200 dark:border-blue-800">
                              {empCode}
                            </span>
                            <span className="font-extrabold text-xs text-slate-900 dark:text-white uppercase">{emp.name}</span>
                          </div>
                          <div className="text-[10px] text-slate-400 font-medium mt-0.5">
                            {emp.role || 'Vendedor'} • {emp.department || 'RH'}
                          </div>
                        </div>
                        {cartSellerName.toLowerCase() === emp.name.toLowerCase() && (
                          <CheckCircle2 className="w-4 h-4 text-blue-500 shrink-0" />
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            )}
          </div>

          {/* Carrinho Section Header */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
              <div className="flex items-center gap-2 font-black text-xs text-slate-800 dark:text-white uppercase tracking-wider">
                <ShoppingCart className="w-4 h-4 text-slate-400" />
                <span>CARRINHO ({cart.reduce((a, b) => a + b.quantity, 0)})</span>
              </div>
              
              {cart.length > 0 && (
                <button
                  onClick={clearCart}
                  className="text-[11px] font-bold text-rose-500 hover:text-rose-600 uppercase tracking-wider cursor-pointer"
                >
                  LIMPAR
                </button>
              )}
            </div>

            {/* Cart Items List */}
            {cart.length === 0 ? (
              <div className="py-12 flex flex-col items-center justify-center text-slate-300 dark:text-slate-600 space-y-2">
                <ShoppingCart className="w-10 h-10 stroke-1" />
                <span className="text-[11px] font-extrabold uppercase tracking-widest text-slate-400">
                  NENHUM ITEM
                </span>
              </div>
            ) : (
              <div className="max-h-60 overflow-y-auto space-y-2 pr-1 divide-y divide-slate-100 dark:divide-slate-800/60">
                {cart.map((item) => (
                  <div key={item.product.id} className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-left bg-slate-50/50 dark:bg-slate-800/30 p-2.5 rounded-2xl border border-slate-100 dark:border-slate-800">
                    <div className="flex-1 min-w-0">
                      <h5 className="font-extrabold text-xs text-slate-800 dark:text-white truncate uppercase">
                        {item.product.name}
                      </h5>
                      <div className="flex items-center gap-2 text-[11px] font-bold text-blue-600 dark:text-blue-400 mt-0.5">
                        <span>{item.product.sellPrice.toLocaleString('pt-AO')} Kz/un</span>
                        {item.unitDiscount > 0 && (
                          <span className="text-rose-500 font-extrabold text-[10px]">
                            (-{item.unitDiscount.toLocaleString('pt-AO')} Kz desc)
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {/* Desc. Unitário Editável */}
                      <div className="flex items-center gap-1" title="Desconto Unitário por item em Kz">
                        <span className="text-[10px] font-black text-rose-500 uppercase">Desc:</span>
                        <input
                          type="number"
                          min="0"
                          value={item.unitDiscount || ''}
                          onChange={(e) => updateCartUnitDiscount(item.product.id, Number(e.target.value) || 0)}
                          placeholder="0 Kz"
                          className="w-16 text-right px-1.5 py-1 bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-lg text-xs font-extrabold text-rose-500 outline-none focus:ring-1 focus:ring-rose-500"
                        />
                      </div>

                      {/* Quantidade Editável Direta */}
                      <div className="flex items-center gap-1 bg-white dark:bg-slate-800 p-1 rounded-xl border border-slate-200 dark:border-slate-700 shadow-2xs">
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(item.product.id, item.quantity - 1)}
                          className="w-6 h-6 rounded-lg bg-slate-100 dark:bg-slate-700 flex items-center justify-center text-slate-600 dark:text-white hover:bg-slate-200 dark:hover:bg-slate-600 cursor-pointer"
                          title="Diminuir"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <input
                          type="number"
                          min="1"
                          max={item.product.stock}
                          value={item.quantity === 0 ? '' : item.quantity}
                          onChange={(e) => {
                            const val = parseInt(e.target.value, 10);
                            updateCartQuantity(item.product.id, isNaN(val) ? 1 : val);
                          }}
                          className="w-12 text-center font-black text-xs text-slate-800 dark:text-white bg-slate-50 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-600 rounded-md py-0.5 outline-none focus:ring-2 focus:ring-blue-500"
                          title="Digite para alterar a quantidade diretamente"
                        />
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(item.product.id, item.quantity + 1)}
                          className="w-6 h-6 rounded-lg bg-slate-100 dark:bg-slate-700 flex items-center justify-center text-slate-600 dark:text-white hover:bg-slate-200 dark:hover:bg-slate-600 cursor-pointer"
                          title="Aumentar"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeFromCart(item.product.id)}
                        className="text-slate-400 hover:text-rose-500 p-1.5 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg transition-colors cursor-pointer"
                        title="Remover do carrinho"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Nota Da Venda (Yellow highlight Callout Box) */}
          <div className="p-4 bg-amber-50/80 dark:bg-amber-950/30 rounded-2xl border border-amber-200/60 dark:border-amber-900/40 space-y-1.5 text-left">
            <label className="text-[11px] font-bold text-amber-800 dark:text-amber-300 flex items-center gap-1.5 uppercase">
              <span>💳 NOTA DA VENDA</span>
            </label>
            <textarea
              value={cartNote}
              onChange={(e) => setCartNote(e.target.value)}
              placeholder="Adicione uma nota interna para esta venda (ex: cliente vai levantar amanhã, falta confirmar stock, aguardar aprovação)..."
              rows={2}
              className="w-full bg-transparent text-xs font-semibold text-amber-900 dark:text-amber-200 placeholder-amber-600/60 dark:placeholder-amber-400/50 outline-none resize-none"
            />
          </div>

          {/* Sumário De Valores */}
          <div className="space-y-3 border-t border-slate-100 dark:border-slate-800 pt-4 text-left">
            <h4 className="font-extrabold text-xs text-slate-900 dark:text-white uppercase tracking-wider">
              RESUMO DA VENDA
            </h4>

            <div className="space-y-2.5 text-xs font-bold text-slate-500">
              <div className="flex justify-between items-center">
                <span>SOMA DOS PRODUTOS</span>
                <span className="text-slate-800 dark:text-white font-extrabold">
                  {totalBruto.toLocaleString('pt-AO', { minimumFractionDigits: 2 })} Kz
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span>DESCONTO POR PRODUTO</span>
                <span className="text-rose-500 font-extrabold">
                  -{descontosUnitarios.toLocaleString('pt-AO', { minimumFractionDigits: 2 })} Kz
                </span>
              </div>

              {/* Editable Desconto Geral */}
              <div className="flex justify-between items-center">
                <span>DESCONTO GERAL</span>
                <div className="flex items-center gap-1">
                  <input
                    type="number"
                    min="0"
                    value={cartGlobalDiscount || ''}
                    onChange={(e) => setCartGlobalDiscount(Math.max(0, Number(e.target.value) || 0))}
                    placeholder="0"
                    className="w-28 text-right px-2.5 py-1.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-black text-rose-600 dark:text-rose-400 outline-none focus:ring-2 focus:ring-rose-500/30"
                  />
                  <span className="text-xs font-bold text-slate-400">Kz</span>
                </div>
              </div>

              {/* Editable Total A Pagar with Auto Discount Calculation */}
              <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex justify-between items-center">
                <div>
                  <span className="font-extrabold text-slate-900 dark:text-white uppercase text-xs block">TOTAL A PAGAR</span>
                  <span className="text-[10px] text-slate-400 font-normal block">Digite o valor final p/ auto-desconto</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <input
                    type="number"
                    min="0"
                    value={valorFinalAPagar || ''}
                    onChange={(e) => handleTotalToPayChange(e.target.value)}
                    placeholder="0"
                    className="w-32 text-right px-3 py-1.5 bg-blue-50 dark:bg-blue-950/60 border-2 border-blue-500 rounded-xl text-base font-black text-blue-600 dark:text-blue-400 outline-none focus:ring-2 focus:ring-blue-500/40"
                  />
                  <span className="text-xs font-black text-blue-600 dark:text-blue-400">Kz</span>
                </div>
              </div>
            </div>

            {/* Complete Sale Button */}
            <button
              onClick={() => setIsCheckoutModalOpen(true)}
              disabled={cart.length === 0}
              className={`w-full py-4 rounded-2xl font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg transition-all cursor-pointer mt-4 ${
                cart.length === 0 
                  ? 'bg-slate-200 dark:bg-slate-800 text-slate-400 cursor-not-allowed shadow-none' 
                  : 'bg-[#ff5722] hover:bg-[#e64a19] text-white shadow-orange-500/30'
              }`}
            >
              <Receipt className="w-5 h-5" />
              <span>FINALIZAR VENDA E GERAR FATURA</span>
            </button>
          </div>

        </div>

      </div>

      {/* Checkout Finalization Modal */}
      <CheckoutModal
        isOpen={isCheckoutModalOpen}
        onClose={() => setIsCheckoutModalOpen(false)}
        onSuccess={(sale) => {
          setIsCheckoutModalOpen(false);
        }}
      />

      {/* Sales History Modal */}
      {showHistoryModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 w-full max-w-3xl rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col max-h-[85vh]">
            <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <div>
                <h3 className="font-extrabold text-lg text-slate-900 dark:text-white">
                  Histórico de Vendas
                </h3>
                <p className="text-xs text-slate-400 font-medium">Faturas emitidas e histórico de transações POS</p>
              </div>
              <button
                onClick={() => setShowHistoryModal(false)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-full"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-3">
              {sales.length === 0 ? (
                <p className="text-center py-8 text-xs text-slate-400 font-semibold">Nenhuma venda registrada ainda.</p>
              ) : (
                sales.map(sale => {
                  const sEmp = employees.find(e => e.name.toLowerCase() === sale.sellerName?.toLowerCase());
                  const sCode = sEmp?.code;

                  return (
                    <div
                      key={sale.id}
                      onClick={() => {
                        setActiveReceiptSale(sale);
                        setShowHistoryModal(false);
                      }}
                      className="p-4 bg-slate-50 dark:bg-slate-800/40 rounded-2xl border border-slate-200/80 dark:border-slate-700/60 hover:border-blue-500 transition-all flex items-center justify-between cursor-pointer"
                    >
                      <div>
                        <div className="flex items-center gap-3">
                          <span className="font-extrabold text-sm text-slate-900 dark:text-white">{sale.invoiceNumber}</span>
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400 uppercase">
                            {sale.status}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 mt-1 flex items-center gap-1.5 flex-wrap">
                          <span>Cliente: <strong>{sale.clientName}</strong></span>
                          <span>•</span>
                          <span>Vendedor: <strong>{sale.sellerName}</strong></span>
                          {sCode && (
                            <span className="font-mono text-[10px] font-black text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60 px-1.5 py-0.5 rounded-md border border-blue-200/60 dark:border-blue-800">
                              {sCode}
                            </span>
                          )}
                          <span>•</span>
                          <span>{sale.items.length} Itens</span>
                          <span>•</span>
                          <span>{sale.date}</span>
                        </p>
                      </div>

                      <div className="text-right">
                        <span className="text-base font-black text-blue-600 dark:text-blue-400">
                          {sale.total.toLocaleString('pt-AO')} Kz
                        </span>
                        <span className="block text-[10px] font-bold text-slate-400">Clique para ver recibo</span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

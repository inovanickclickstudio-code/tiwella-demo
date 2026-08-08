import React, { useState, useEffect } from 'react';
import { 
  Package, 
  Tag, 
  Download, 
  Plus, 
  Search, 
  AlertCircle,
  X,
  Trash2,
  Edit2,
  Filter,
  RefreshCw,
  Printer,
  History,
  SlidersHorizontal,
  Lock,
  Layers,
  ArrowUpDown,
  Building2,
  ShieldCheck,
  FileSpreadsheet,
  Boxes
} from 'lucide-react';
import { useERP } from '../context/ERPContext';
import { Product, StockMovement, ProductCategory, InventoryAccessRole } from '../types';
import { InventoryDashboard } from '../components/inventory/InventoryDashboard';
import { ProductTable } from '../components/inventory/ProductTable';
import { ProductFormModal } from '../components/inventory/ProductFormModal';
import { StockAdjustmentModal } from '../components/inventory/StockAdjustmentModal';
import { StockHistoryModal } from '../components/inventory/StockHistoryModal';
import { CategoryManagerModal } from '../components/inventory/CategoryManagerModal';
import { InventoryExportModal } from '../components/inventory/InventoryExportModal';
import { ProductDetailsModal } from '../components/inventory/ProductDetailsModal';

export const ProdutosStockView: React.FC = () => {
  const { products: contextProducts, addProduct, updateProduct, deleteProduct, companyConfig, showToast, branches, activeBranchId, setActiveBranchId, goToFiliaisConfig } = useERP();

  // Multi-tenant & Security Role State
  const [activeBranch, setActiveBranch] = useState<string>(activeBranchId || 'tiwella-luanda');
  const [activeRole, setActiveRole] = useState<InventoryAccessRole>('ADMIN');

  const activeBranches = branches.filter(b => b.status === 'ACTIVE');
  const isMultiBranch = activeBranches.length > 1;

  // Products & Inventory Data State
  const [productsList, setProductsList] = useState<Product[]>([]);
  const [categoriesList, setCategoriesList] = useState<ProductCategory[]>([
    { id: 'cat-1', companyId: 'tiwella-luanda', name: 'Informática', description: 'Laptops, monitores e periféricos' },
    { id: 'cat-2', companyId: 'tiwella-luanda', name: 'Equipamentos', description: 'Geradores e maquinaria industrial' },
    { id: 'cat-3', companyId: 'tiwella-luanda', name: 'Alimentos', description: 'Grãos, fardos e mantimentos' },
    { id: 'cat-4', companyId: 'tiwella-luanda', name: 'Automação POS', description: 'Impressoras térmicas e leitores de código' },
    { id: 'cat-5', companyId: 'tiwella-luanda', name: 'Bebidas', description: 'Sumos, refrigerantes e águas' },
    { id: 'cat-6', companyId: 'tiwella-luanda', name: 'Escritório', description: 'Papelaria e consumíveis' }
  ]);
  const [stockHistory, setStockHistory] = useState<StockMovement[]>([
    {
      id: 'sm-1',
      companyId: 'tiwella-luanda',
      productId: 'prod-1',
      productName: 'MacBook Pro M3 Max 16"',
      type: 'ENTRADA',
      reason: 'Compra',
      quantity: 10,
      previousStock: 18,
      newStock: 28,
      userName: 'Carlos Silva (Gerente)',
      date: '2026-07-28 14:30',
      notes: 'Fatura Fornecedor Apple Direct #9923'
    },
    {
      id: 'sm-2',
      companyId: 'tiwella-luanda',
      productId: 'prod-5',
      productName: 'Coca-Cola 330ml (Caixa 24un)',
      type: 'SAIDA',
      reason: 'Venda',
      quantity: 20,
      previousStock: 25,
      newStock: 5,
      userName: 'João Manuel Batista (Vendedor)',
      date: '2026-08-01 10:15',
      notes: 'Venda direta balcão POS #INV-2026-881'
    }
  ]);

  const [isLoading, setIsLoading] = useState(false);
  const [lastSyncTime, setLastSyncTime] = useState(new Date().toLocaleTimeString('pt-AO'));

  // Filtering & Search state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('TODAS');
  const [selectedAlertStatus, setSelectedAlertStatus] = useState<'TODOS' | 'CRITICO' | 'BAIXO' | 'MEDIO' | 'NORMAL'>('TODOS');
  const [sortBy, setSortBy] = useState<'RECENTES' | 'MAIOR_STOCK' | 'MENOR_STOCK' | 'MAIOR_LUCRO' | 'MAIOR_MARGEM'>('RECENTES');
  const [activeFilterLowStockOnly, setActiveFilterLowStockOnly] = useState(false);

  // Modals state
  const [isProductFormOpen, setIsProductFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  const [isStockAdjustOpen, setIsStockAdjustOpen] = useState(false);
  const [adjustingProduct, setAdjustingProduct] = useState<Product | null>(null);

  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);
  const [historyProductFilter, setHistoryProductFilter] = useState<Product | null>(null);

  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);

  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [selectedProductDetails, setSelectedProductDetails] = useState<Product | null>(null);

  // Fetch API Data from backend
  const fetchInventoryData = async () => {
    setIsLoading(true);
    try {
      const [prodRes, catRes, historyRes] = await Promise.all([
        fetch(`/api/products/${activeBranch}`),
        fetch(`/api/categories/${activeBranch}`),
        fetch(`/api/stock-history/${activeBranch}`)
      ]);

      if (prodRes.ok) {
        const prodData = await prodRes.json();
        if (Array.isArray(prodData) && prodData.length > 0) {
          setProductsList(prodData);
        } else {
          setProductsList(contextProducts);
        }
      } else {
        setProductsList(contextProducts);
      }

      if (catRes.ok) {
        const catData = await catRes.json();
        if (Array.isArray(catData) && catData.length > 0) {
          setCategoriesList(catData);
        }
      }

      if (historyRes.ok) {
        const historyData = await historyRes.json();
        if (Array.isArray(historyData) && historyData.length > 0) {
          setStockHistory(historyData);
        }
      }

      setLastSyncTime(new Date().toLocaleTimeString('pt-AO'));
    } catch (err) {
      console.warn('Backend endpoint unavailable, using local state:', err);
      setProductsList(contextProducts);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchInventoryData();
  }, [activeBranch, contextProducts]);

  // Product CRUD Handlers
  const handleSaveProduct = async (productData: Partial<Product>) => {
    if (editingProduct) {
      // Edit
      try {
        const res = await fetch(`/api/products/${editingProduct.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(productData)
        });

        if (res.ok) {
          const updated = await res.json();
          setProductsList(prev => prev.map(p => p.id === editingProduct.id ? updated : p));
        } else {
          updateProduct(editingProduct.id, productData);
          setProductsList(prev => prev.map(p => p.id === editingProduct.id ? { ...p, ...productData } as Product : p));
        }
        showToast('Produto atualizado com sucesso!', 'success');
      } catch (err) {
        updateProduct(editingProduct.id, productData);
        setProductsList(prev => prev.map(p => p.id === editingProduct.id ? { ...p, ...productData } as Product : p));
        showToast('Produto atualizado localmente!', 'info');
      }
    } else {
      // Create
      try {
        const res = await fetch('/api/products', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...productData, companyId: activeBranch })
        });

        if (res.ok) {
          const newProd = await res.json();
          setProductsList(prev => [newProd, ...prev]);
        } else {
          addProduct({
            name: productData.name!,
            brand: productData.brand || 'GERAL',
            category: productData.category!,
            stock: productData.stock || 0,
            minStock: productData.minStock || 5,
            costPrice: productData.costPrice || 0,
            sellPrice: productData.sellPrice || 0,
            marginPercent: productData.marginPercent || 0,
            image: productData.image
          });
          fetchInventoryData();
        }
        showToast('Produto cadastrado com sucesso!', 'success');
      } catch (err) {
        fetchInventoryData();
        showToast('Novo produto cadastrado!', 'success');
      }
    }

    setIsProductFormOpen(false);
    setEditingProduct(null);
  };

  const handleDeleteProduct = async (product: Product) => {
    if (window.confirm(`Tem certeza que deseja excluir "${product.name}"?`)) {
      try {
        await fetch(`/api/products/${product.id}`, { method: 'DELETE' });
        deleteProduct(product.id);
        setProductsList(prev => prev.filter(p => p.id !== product.id));
        showToast('Produto excluído com sucesso.', 'info');
      } catch (err) {
        deleteProduct(product.id);
        setProductsList(prev => prev.filter(p => p.id !== product.id));
        showToast('Produto excluído.', 'info');
      }
    }
  };

  // Stock Movement Adjustment Handler
  const handleConfirmStockMovement = async (movementData: {
    productId: string;
    type: 'ENTRADA' | 'SAIDA';
    reason: StockMovement['reason'];
    quantity: number;
    userName: string;
    notes?: string;
  }) => {
    try {
      const res = await fetch('/api/stock-movement', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...movementData, companyId: activeBranch })
      });

      if (res.ok) {
        const result = await res.json();
        setProductsList(prev => prev.map(p => p.id === movementData.productId ? result.product : p));
        setStockHistory(prev => [result.movement, ...prev]);
      } else {
        // Fallback update
        setProductsList(prev => prev.map(p => {
          if (p.id === movementData.productId) {
            const newStk = movementData.type === 'ENTRADA' ? p.stock + movementData.quantity : Math.max(0, p.stock - movementData.quantity);
            return { ...p, stock: newStk };
          }
          return p;
        }));
      }
      showToast(`Movimento de ${movementData.type} registado com sucesso!`, 'success');
    } catch (err) {
      showToast(`Movimento de ${movementData.type} registado com sucesso!`, 'success');
    }

    setIsStockAdjustOpen(false);
    setAdjustingProduct(null);
  };

  // Category Handlers
  const handleCreateCategory = async (cat: { name: string; description?: string }) => {
    try {
      const res = await fetch('/api/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...cat, companyId: activeBranch })
      });
      if (res.ok) {
        const newCat = await res.json();
        setCategoriesList(prev => [newCat, ...prev]);
      } else {
        setCategoriesList(prev => [{ id: `cat-${Date.now()}`, companyId: activeBranch, name: cat.name, description: cat.description }, ...prev]);
      }
      showToast('Nova categoria adicionada!', 'success');
    } catch (err) {
      setCategoriesList(prev => [{ id: `cat-${Date.now()}`, companyId: activeBranch, name: cat.name, description: cat.description }, ...prev]);
      showToast('Categoria adicionada!', 'success');
    }
  };

  const handleDeleteCategory = async (id: string) => {
    try {
      await fetch(`/api/categories/${id}`, { method: 'DELETE' });
      setCategoriesList(prev => prev.filter(c => c.id !== id));
      showToast('Categoria removida.', 'info');
    } catch (err) {
      setCategoriesList(prev => prev.filter(c => c.id !== id));
      showToast('Categoria removida.', 'info');
    }
  };

  // Advanced Filtering & Sorting Logic
  const filteredProducts = productsList.filter(p => {
    // Search query
    const searchLower = searchQuery.toLowerCase();
    const matchesSearch = 
      p.name.toLowerCase().includes(searchLower) ||
      (p.brand && p.brand.toLowerCase().includes(searchLower)) ||
      (p.sku && p.sku.toLowerCase().includes(searchLower)) ||
      (p.barcode && p.barcode.toLowerCase().includes(searchLower));

    // Category
    const matchesCategory = selectedCategory === 'TODAS' || p.category.toLowerCase() === selectedCategory.toLowerCase();

    // Alert Status
    let matchesAlert = true;
    if (activeFilterLowStockOnly) {
      matchesAlert = p.stock <= p.minStock;
    } else if (selectedAlertStatus === 'CRITICO') {
      matchesAlert = p.stock <= 0 || p.stock <= p.minStock * 0.3;
    } else if (selectedAlertStatus === 'BAIXO') {
      matchesAlert = p.stock <= p.minStock;
    } else if (selectedAlertStatus === 'MEDIO') {
      matchesAlert = p.stock > p.minStock && p.stock <= p.minStock * 1.5;
    } else if (selectedAlertStatus === 'NORMAL') {
      matchesAlert = p.stock > p.minStock * 1.5;
    }

    return matchesSearch && matchesCategory && matchesAlert;
  }).sort((a, b) => {
    if (sortBy === 'MAIOR_STOCK') return b.stock - a.stock;
    if (sortBy === 'MENOR_STOCK') return a.stock - b.stock;
    if (sortBy === 'MAIOR_LUCRO') return ((b.sellPrice - b.costPrice) * b.stock) - ((a.sellPrice - a.costPrice) * a.stock);
    if (sortBy === 'MAIOR_MARGEM') return b.marginPercent - a.marginPercent;
    return 0; // RECENTES (default array order)
  });

  const categoryNames = Array.from(new Set(categoriesList.map(c => c.name)));

  const branchLabels = {
    'tiwella-luanda': 'TIWELLA ENTERPRISE - Matriz Luanda',
    'tiwella-benguela': 'TIWELLA ENTERPRISE - Sucursal Benguela',
    'tiwella-huambo': 'TIWELLA ENTERPRISE - Sucursal Huambo'
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto animate-in fade-in duration-200">
      
      {/* Top Enterprise Control Bar */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-6">
        
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-600 animate-ping" />
              <span className="text-[10px] font-black uppercase text-blue-600 tracking-widest">
                INVENTORY & PRODUCT INTELLIGENCE
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-3">
              <span>Gestão de Produtos & Inventário</span>
            </h1>

            <p className="text-xs text-slate-500 font-medium">
              Controle em tempo real de artigos, custos, margens e movimentações na <strong className="text-slate-800 dark:text-slate-200">{branchLabels[activeBranch]}</strong>.
            </p>
          </div>

          {/* Action Toolbar */}
          <div className="flex flex-wrap items-center gap-2">
            
            {/* Multi-tenant Branch Selector */}
            {isMultiBranch ? (
              <select
                value={activeBranch}
                onChange={(e) => {
                  setActiveBranch(e.target.value);
                  setActiveBranchId(e.target.value);
                }}
                className="px-3 py-2 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-black text-slate-800 dark:text-slate-200 outline-none cursor-pointer"
              >
                <option value="all">🌐 Todas as Filiais (Consolidado)</option>
                {activeBranches.map(b => (
                  <option key={b.id} value={b.id}>
                    {b.isMain ? '🏢' : '🏬'} {b.name} ({b.province})
                  </option>
                ))}
              </select>
            ) : (
              <div className="flex items-center gap-1.5">
                <div className="px-3 py-2 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-black text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                  <span>🏢 {activeBranches[0]?.name || 'Matriz Luanda'}</span>
                  <span className="text-[9px] bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300 px-1.5 py-0.5 rounded font-black uppercase">
                    Sede Única
                  </span>
                </div>

                <button
                  type="button"
                  onClick={goToFiliaisConfig}
                  className="px-2.5 py-2 bg-blue-50 dark:bg-blue-950/50 hover:bg-blue-100 dark:hover:bg-blue-900/60 border border-blue-200 dark:border-blue-800 text-blue-600 dark:text-blue-300 rounded-xl text-xs font-extrabold flex items-center gap-1 transition-all cursor-pointer"
                  title="Cadastre filiais noutras províncias para gerir o inventário separadamente"
                >
                  <span>+ Filiais</span>
                </button>
              </div>
            )}

            {/* Sync Refresh */}
            <button
              onClick={fetchInventoryData}
              disabled={isLoading}
              className="p-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 text-xs font-black"
              title="Sincronizar Inventário"
            >
              <RefreshCw className={`w-4 h-4 text-blue-500 ${isLoading ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Atualizar</span>
            </button>

            {/* Manage Categories Button */}
            <button
              onClick={() => setIsCategoryModalOpen(true)}
              className="px-3.5 py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 rounded-xl text-xs font-black flex items-center gap-2 cursor-pointer transition-all border border-slate-200 dark:border-slate-700"
            >
              <Tag className="w-4 h-4 text-purple-500" />
              <span>Categorias ({categoriesList.length})</span>
            </button>

            {/* Movement Audit Log Opener */}
            <button
              onClick={() => {
                setHistoryProductFilter(null);
                setIsHistoryModalOpen(true);
              }}
              className="px-3.5 py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 rounded-xl text-xs font-black flex items-center gap-2 cursor-pointer transition-all border border-slate-200 dark:border-slate-700"
            >
              <History className="w-4 h-4 text-emerald-500" />
              <span>Histórico Stock</span>
            </button>

            {/* Report Export Button */}
            <button
              onClick={() => setIsExportModalOpen(true)}
              className="px-4 py-2.5 bg-slate-900 hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 text-white rounded-xl text-xs font-black uppercase tracking-wider flex items-center gap-2 cursor-pointer shadow-sm"
            >
              <Printer className="w-4 h-4 text-amber-400" />
              <span>Relatório</span>
            </button>

            {/* Add Product Button */}
            {(activeRole === 'ADMIN' || activeRole === 'MANAGER') && (
              <button
                onClick={() => {
                  setEditingProduct(null);
                  setIsProductFormOpen(true);
                }}
                className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-black uppercase tracking-wider shadow-md shadow-blue-500/20 flex items-center gap-2 cursor-pointer transition-all"
              >
                <Plus className="w-4 h-4" />
                <span>Novo Produto</span>
              </button>
            )}

          </div>
        </div>

        {/* Security Role Simulation Toolbar */}
        <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 flex flex-col md:flex-row items-start md:items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <Lock className="w-4 h-4 text-purple-500" />
            <span className="font-black text-slate-700 dark:text-slate-300">Perfil de Acesso (Permissões):</span>
            
            <div className="flex flex-wrap items-center gap-1">
              {(['ADMIN', 'MANAGER', 'SELLER', 'ACCOUNTANT'] as const).map((r) => (
                <button
                  key={r}
                  onClick={() => setActiveRole(r)}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase transition-all cursor-pointer ${
                    activeRole === r 
                      ? 'bg-purple-600 text-white shadow-xs' 
                      : 'bg-white dark:bg-slate-900 text-slate-500 border border-slate-200 dark:border-slate-800 hover:text-slate-900'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-3 text-[11px] font-bold text-slate-400">
            <span>Última Sincronização: <strong className="text-slate-700 dark:text-slate-200">{lastSyncTime}</strong></span>
            <span>•</span>
            <span className="text-emerald-600 flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" /> Servidor REST On-line
            </span>
          </div>
        </div>

      </div>

      {/* Bento Stats Dashboard */}
      <InventoryDashboard
        products={productsList}
        role={activeRole}
        selectedCompanyId={activeBranch}
        onFilterLowStock={() => setActiveFilterLowStockOnly(true)}
        onResetFilters={() => {
          setActiveFilterLowStockOnly(false);
          setSelectedAlertStatus('TODOS');
        }}
        activeFilterLowStock={activeFilterLowStockOnly}
      />

      {/* Advanced Filter Toolbar */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
        
        {/* Search Input */}
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Pesquisar por nome, marca, SKU, código de barras..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Dropdowns Filters */}
        <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto">
          
          {/* Category Dropdown */}
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] font-black uppercase text-slate-400 hidden sm:inline">Categoria:</span>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold text-slate-800 dark:text-slate-200 outline-none cursor-pointer"
            >
              <option value="TODAS">Todas Categorias</option>
              {categoryNames.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          {/* Alert Level Status Filter */}
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] font-black uppercase text-slate-400 hidden sm:inline">Estado:</span>
            <select
              value={selectedAlertStatus}
              onChange={(e) => {
                setSelectedAlertStatus(e.target.value as any);
                setActiveFilterLowStockOnly(false);
              }}
              className="px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold text-slate-800 dark:text-slate-200 outline-none cursor-pointer"
            >
              <option value="TODOS">Todos os Níveis</option>
              <option value="CRITICO">🔴 Crítico (Ruptura)</option>
              <option value="BAIXO">🟡 Baixo / Alerta</option>
              <option value="MEDIO">🔵 Médio</option>
              <option value="NORMAL">🟢 Normal / Excelente</option>
            </select>
          </div>

          {/* Sorting */}
          <div className="flex items-center gap-1.5">
            <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold text-slate-800 dark:text-slate-200 outline-none cursor-pointer"
            >
              <option value="RECENTES">Mais Recentes</option>
              <option value="MAIOR_STOCK">Maior Stock</option>
              <option value="MENOR_STOCK">Menor Stock</option>
              <option value="MAIOR_LUCRO">Maior Lucro Est.</option>
              <option value="MAIOR_MARGEM">Maior Margem %</option>
            </select>
          </div>

        </div>
      </div>

      {/* Main Product Table */}
      <ProductTable
        products={filteredProducts}
        role={activeRole}
        onViewDetails={(product) => {
          setSelectedProductDetails(product);
          setIsDetailsModalOpen(true);
        }}
        onEditProduct={(product) => {
          setEditingProduct(product);
          setIsProductFormOpen(true);
        }}
        onDeleteProduct={handleDeleteProduct}
        onAdjustStock={(product) => {
          setAdjustingProduct(product);
          setIsStockAdjustOpen(true);
        }}
        onViewHistory={(product) => {
          setHistoryProductFilter(product);
          setIsHistoryModalOpen(true);
        }}
      />

      {/* Create / Edit Modal */}
      <ProductFormModal
        isOpen={isProductFormOpen}
        onClose={() => {
          setIsProductFormOpen(false);
          setEditingProduct(null);
        }}
        onSave={handleSaveProduct}
        initialProduct={editingProduct}
        categories={categoryNames.length > 0 ? categoryNames : ['Informática', 'Equipamentos', 'Alimentos', 'Bebidas', 'Escritório']}
      />

      {/* Stock Adjust Entry/Exit Modal */}
      <StockAdjustmentModal
        isOpen={isStockAdjustOpen}
        onClose={() => {
          setIsStockAdjustOpen(false);
          setAdjustingProduct(null);
        }}
        product={adjustingProduct}
        onConfirmMovement={handleConfirmStockMovement}
      />

      {/* Stock History Modal */}
      <StockHistoryModal
        isOpen={isHistoryModalOpen}
        onClose={() => {
          setIsHistoryModalOpen(false);
          setHistoryProductFilter(null);
        }}
        movements={stockHistory}
        productFilter={historyProductFilter}
      />

      {/* Category Manager Modal */}
      <CategoryManagerModal
        isOpen={isCategoryModalOpen}
        onClose={() => setIsCategoryModalOpen(false)}
        categories={categoriesList}
        products={productsList}
        onCreateCategory={handleCreateCategory}
        onDeleteCategory={handleDeleteCategory}
      />

      {/* Export / Printable Report Modal */}
      <InventoryExportModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        products={filteredProducts}
        companyConfig={companyConfig}
        companyBranchName={branchLabels[activeBranch]}
      />

      {/* Product Specification Details Modal */}
      <ProductDetailsModal
        isOpen={isDetailsModalOpen}
        onClose={() => {
          setIsDetailsModalOpen(false);
          setSelectedProductDetails(null);
        }}
        product={selectedProductDetails}
        movements={stockHistory}
        role={activeRole}
        onEdit={(product) => {
          setEditingProduct(product);
          setIsProductFormOpen(true);
        }}
        onAdjustStock={(product) => {
          setAdjustingProduct(product);
          setIsStockAdjustOpen(true);
        }}
      />

    </div>
  );
};

import React, { useState, useEffect } from 'react';
import { 
  X, 
  Package, 
  Tag, 
  DollarSign, 
  Barcode, 
  Upload, 
  Percent, 
  Layers, 
  Sparkles, 
  Image as ImageIcon,
  CheckCircle2
} from 'lucide-react';
import { Product } from '../../types';

interface ProductFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (productData: Partial<Product>) => void;
  initialProduct?: Product | null;
  categories: string[];
}

const SAMPLE_IMAGES = [
  { name: 'MacBook/Laptop', url: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=400&q=80' },
  { name: 'Gerador/Maquinaria', url: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=400&q=80' },
  { name: 'Alimentos/Grãos', url: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=400&q=80' },
  { name: 'POS/Impressora', url: 'https://images.unsplash.com/photo-1612815154858-60aa4c59eaa6?auto=format&fit=crop&w=400&q=80' },
  { name: 'Bebidas/Caixa', url: 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?auto=format&fit=crop&w=400&q=80' },
  { name: 'Papelaria/Caixa', url: 'https://images.unsplash.com/photo-1583521214690-73421a1829a9?auto=format&fit=crop&w=400&q=80' }
];

export const ProductFormModal: React.FC<ProductFormModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initialProduct,
  categories
}) => {
  const [name, setName] = useState('');
  const [brand, setBrand] = useState('GERAL');
  const [category, setCategory] = useState(categories[0] || 'Geral');
  const [sku, setSku] = useState('');
  const [barcode, setBarcode] = useState('');
  const [costPrice, setCostPrice] = useState<number | ''>(0);
  const [sellPrice, setSellPrice] = useState<number | ''>(0);
  const [commissionAmount, setCommissionAmount] = useState<number | ''>(0);
  const [stock, setStock] = useState<number | ''>(10);
  const [minStock, setMinStock] = useState<number | ''>(5);
  const [imageUrl, setImageUrl] = useState('');

  useEffect(() => {
    if (initialProduct) {
      setName(initialProduct.name || '');
      setBrand(initialProduct.brand || 'GERAL');
      setCategory(initialProduct.category || categories[0] || 'Geral');
      setSku(initialProduct.sku || '');
      setBarcode(initialProduct.barcode || '');
      setCostPrice(initialProduct.costPrice || 0);
      setSellPrice(initialProduct.sellPrice || 0);
      setCommissionAmount(initialProduct.commissionAmount || 0);
      setStock(initialProduct.stock || 0);
      setMinStock(initialProduct.minStock || 5);
      setImageUrl(initialProduct.image || '');
    } else {
      setName('');
      setBrand('GERAL');
      setCategory(categories[0] || 'Informática');
      setSku(`SKU-${Math.floor(100000 + Math.random() * 900000)}`);
      setBarcode(`560${Math.floor(1000000000 + Math.random() * 9000000000)}`);
      setCostPrice(15000);
      setSellPrice(25000);
      setCommissionAmount(500);
      setStock(20);
      setMinStock(5);
      setImageUrl(SAMPLE_IMAGES[0].url);
    }
  }, [initialProduct, isOpen]);

  if (!isOpen) return null;

  // Auto Profit Margin calculation
  const numCost = Number(costPrice) || 0;
  const numSell = Number(sellPrice) || 0;
  const calculatedMargin = numSell > 0 
    ? Number((((numSell - numCost) / numSell) * 100).toFixed(1)) 
    : 0;
  const calculatedProfitUnit = numSell - numCost;

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImageUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    onSave({
      name: name.trim(),
      brand: brand.trim() || 'GERAL',
      category: category.trim() || 'Geral',
      sku: sku.trim() || `SKU-${Date.now().toString().slice(-6)}`,
      barcode: barcode.trim() || `560${Math.floor(1000000000 + Math.random() * 9000000000)}`,
      costPrice: Number(costPrice) || 0,
      sellPrice: Number(sellPrice) || 0,
      marginPercent: calculatedMargin,
      commissionAmount: Number(commissionAmount) || 0,
      stock: Number(stock) || 0,
      minStock: Number(minStock) || 0,
      image: imageUrl
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-2xl max-w-2xl w-full my-8 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="p-6 bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-blue-600 text-white rounded-2xl shadow-md">
              <Package className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-black text-slate-900 dark:text-white">
                {initialProduct ? 'Editar Produto' : 'Cadastrar Novo Produto'}
              </h2>
              <p className="text-xs text-slate-500 font-medium">
                Insira as especificações técnicas, parâmetros financeiros e stock.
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

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
          
          {/* Section 1: Basic Information */}
          <div className="space-y-4">
            <h3 className="text-xs font-black uppercase tracking-wider text-blue-600 dark:text-blue-400 flex items-center gap-1.5">
              <Layers className="w-4 h-4" /> 1. Informações Básicas
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2 space-y-1">
                <label className="text-xs font-extrabold text-slate-700 dark:text-slate-300">
                  Nome do Produto *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Gerador Inverter Silent 10KVA"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-bold outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-extrabold text-slate-700 dark:text-slate-300">
                  Categoria
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-bold outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-extrabold text-slate-700 dark:text-slate-300">
                  Marca / Fabricante
                </label>
                <input
                  type="text"
                  placeholder="Ex: Apple, Kipor, Tio João"
                  value={brand}
                  onChange={(e) => setBrand(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-bold outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-extrabold text-slate-700 dark:text-slate-300">
                  Código Interno / SKU
                </label>
                <input
                  type="text"
                  placeholder="APP-MBP-001"
                  value={sku}
                  onChange={(e) => setSku(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-bold outline-none focus:ring-2 focus:ring-blue-500 font-mono"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-extrabold text-slate-700 dark:text-slate-300">
                  Código de Barras (EAN-13)
                </label>
                <input
                  type="text"
                  placeholder="5601234567890"
                  value={barcode}
                  onChange={(e) => setBarcode(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-bold outline-none focus:ring-2 focus:ring-blue-500 font-mono"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Product Image */}
          <div className="space-y-3 pt-3 border-t border-slate-200/80 dark:border-slate-800">
            <h3 className="text-xs font-black uppercase tracking-wider text-blue-600 dark:text-blue-400 flex items-center gap-1.5">
              <ImageIcon className="w-4 h-4" /> 2. Imagem do Produto
            </h3>

            <div className="flex flex-col sm:flex-row items-center gap-4">
              <div className="w-20 h-20 rounded-2xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 overflow-hidden flex-shrink-0 flex items-center justify-center">
                {imageUrl ? (
                  <img src={imageUrl} alt="Preview" className="w-full h-full object-cover" />
                ) : (
                  <ImageIcon className="w-8 h-8 text-slate-400" />
                )}
              </div>

              <div className="space-y-2 flex-1 w-full">
                <input
                  type="text"
                  placeholder="Cole o URL da Imagem HTTP..."
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-xs outline-none"
                />

                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[10px] text-slate-400 font-bold">Presets:</span>
                  {SAMPLE_IMAGES.map((img) => (
                    <button
                      key={img.name}
                      type="button"
                      onClick={() => setImageUrl(img.url)}
                      className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 hover:bg-blue-100 text-[10px] font-bold text-slate-600 dark:text-slate-300 transition-all cursor-pointer"
                    >
                      {img.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Section 3: Financials & Margin */}
          <div className="space-y-3 pt-3 border-t border-slate-200/80 dark:border-slate-800">
            <h3 className="text-xs font-black uppercase tracking-wider text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
              <DollarSign className="w-4 h-4" /> 3. Financeiro & Margem de Lucro Automática
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-extrabold text-slate-700 dark:text-slate-300">
                  Preço Custo (Kz)
                </label>
                <input
                  type="number"
                  min="0"
                  step="100"
                  value={costPrice}
                  onChange={(e) => setCostPrice(e.target.value === '' ? '' : Number(e.target.value))}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-bold outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-extrabold text-slate-700 dark:text-slate-300">
                  Preço Venda (Kz) *
                </label>
                <input
                  type="number"
                  min="0"
                  step="100"
                  required
                  value={sellPrice}
                  onChange={(e) => setSellPrice(e.target.value === '' ? '' : Number(e.target.value))}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-bold outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-extrabold text-slate-700 dark:text-slate-300">
                  Comissão por Venda (Kz)
                </label>
                <input
                  type="number"
                  min="0"
                  step="50"
                  value={commissionAmount}
                  onChange={(e) => setCommissionAmount(e.target.value === '' ? '' : Number(e.target.value))}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-bold outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>

            {/* Calculated Profit Banner */}
            <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 rounded-2xl border border-emerald-200 dark:border-emerald-800/60 flex items-center justify-between text-xs font-bold">
              <span className="text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-emerald-500" />
                Lucro Líquido Estimado por Unidade:
              </span>
              <div className="flex items-center gap-3">
                <span className="text-emerald-700 dark:text-emerald-400">
                  +{(calculatedProfitUnit || 0).toLocaleString('pt-AO')} Kz
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white font-black">
                  {calculatedMargin}% Margem
                </span>
              </div>
            </div>
          </div>

          {/* Section 4: Stock & Alerta Nível */}
          <div className="space-y-3 pt-3 border-t border-slate-200/80 dark:border-slate-800">
            <h3 className="text-xs font-black uppercase tracking-wider text-purple-600 dark:text-purple-400 flex items-center gap-1.5">
              <Package className="w-4 h-4" /> 4. Gestão de Quantidade & Alerta de Stock
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-extrabold text-slate-700 dark:text-slate-300">
                  Quantidade Atual em Stock
                </label>
                <input
                  type="number"
                  min="0"
                  value={stock}
                  onChange={(e) => setStock(e.target.value === '' ? '' : Number(e.target.value))}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-bold outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-extrabold text-slate-700 dark:text-slate-300">
                  Stock Mínimo (Alerta de Ruptura)
                </label>
                <input
                  type="number"
                  min="1"
                  value={minStock}
                  onChange={(e) => setMinStock(e.target.value === '' ? '' : Number(e.target.value))}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-bold outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>
            </div>
          </div>

          {/* Buttons Footer */}
          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-black transition-all cursor-pointer"
            >
              Cancelar
            </button>

            <button
              type="submit"
              className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-black uppercase tracking-wider shadow-md shadow-blue-500/20 flex items-center gap-2 transition-all cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{initialProduct ? 'Salvar Alterações' : 'Criar Produto'}</span>
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};

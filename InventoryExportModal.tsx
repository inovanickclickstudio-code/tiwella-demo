import React from 'react';
import { 
  X, 
  Printer, 
  Download, 
  FileSpreadsheet, 
  Building2, 
  Calendar, 
  CheckCircle2,
  Boxes,
  DollarSign
} from 'lucide-react';
import { Product, CompanyConfig } from '../../types';

interface InventoryExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  products: Product[];
  companyConfig: CompanyConfig;
  companyBranchName: string;
}

export const InventoryExportModal: React.FC<InventoryExportModalProps> = ({
  isOpen,
  onClose,
  products,
  companyConfig,
  companyBranchName
}) => {
  if (!isOpen) return null;

  const totalProducts = products.length;
  const totalUnits = products.reduce((acc, p) => acc + p.stock, 0);
  const totalInvested = products.reduce((acc, p) => acc + (p.costPrice * p.stock), 0);
  const totalPotentialProfit = products.reduce((acc, p) => acc + ((p.sellPrice - p.costPrice) * p.stock), 0);
  const totalPotentialRevenue = totalInvested + totalPotentialProfit;
  const currentDate = new Date().toLocaleDateString('pt-AO', {
    day: '2-digit',
    month: 'long',
    year: 'numeric'
  });

  const formatMoney = (val: number) => {
    return new Intl.NumberFormat('pt-AO', {
      style: 'currency',
      currency: 'AOA',
      maximumFractionDigits: 0
    }).format(val).replace('AOA', 'Kz');
  };

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadCSV = () => {
    const headers = ['SKU', 'Codigo de Barras', 'Produto', 'Marca', 'Categoria', 'Stock Atual', 'Stock Minimo', 'Preco Custo (Kz)', 'Preco Venda (Kz)', 'Margem (%)', 'Comissao (Kz)', 'Valor Investido (Kz)', 'Lucro Potencial (Kz)'];
    
    const rows = products.map(p => [
      `"${p.sku || ''}"`,
      `"${p.barcode || ''}"`,
      `"${p.name.replace(/"/g, '""')}"`,
      `"${p.brand || 'GERAL'}"`,
      `"${p.category}"`,
      p.stock,
      p.minStock,
      p.costPrice,
      p.sellPrice,
      p.marginPercent,
      p.commissionAmount || 0,
      p.costPrice * p.stock,
      (p.sellPrice - p.costPrice) * p.stock
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + 
      [headers.join(';'), ...rows.map(r => r.join(';'))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Relatorio_Inventario_TIWELLA_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto print:p-0 print:bg-white print:static">
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-2xl max-w-4xl w-full my-8 overflow-hidden print:shadow-none print:border-none print:max-w-none print:rounded-none">
        
        {/* Modal Header Controls (Hidden on Print) */}
        <div className="p-6 bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between print:hidden">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-slate-900 text-amber-400 rounded-2xl shadow-md">
              <Printer className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-black text-slate-900 dark:text-white">
                Relatório de Inventário & Exportação
              </h2>
              <p className="text-xs text-slate-500 font-medium">
                Imprima ou descarregue em formato auditável CSV / Excel.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleDownloadCSV}
              className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs rounded-xl flex items-center gap-2 cursor-pointer shadow-xs"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>Exportar Excel (.csv)</span>
            </button>

            <button
              onClick={handlePrint}
              className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-black text-xs rounded-xl flex items-center gap-2 cursor-pointer shadow-xs"
            >
              <Printer className="w-4 h-4" />
              <span>Imprimir / PDF</span>
            </button>

            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-white rounded-xl hover:bg-slate-200 dark:hover:bg-slate-700 transition-all cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Document Sheet */}
        <div className="p-8 space-y-6 max-h-[75vh] overflow-y-auto print:max-h-none print:overflow-visible">
          
          {/* Company Letterhead */}
          <div className="p-6 bg-slate-50 dark:bg-slate-800/40 rounded-3xl border border-slate-200/80 dark:border-slate-700 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Building2 className="w-5 h-5 text-blue-600" />
                <h3 className="text-lg font-black text-slate-900 dark:text-white uppercase tracking-tight">
                  {companyBranchName || companyConfig.name}
                </h3>
              </div>
              <p className="text-xs text-slate-500 font-medium">
                NIF: <strong>{companyConfig.nif}</strong> • Telef: {companyConfig.phone} • Email: {companyConfig.email}
              </p>
              <p className="text-xs text-slate-400">
                {companyConfig.address}
              </p>
            </div>

            <div className="text-right space-y-1 self-end sm:self-auto">
              <span className="px-3 py-1 rounded-full text-[10px] font-black uppercase bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300">
                AUDITORIA DE INVENTÁRIO
              </span>
              <div className="text-xs font-bold text-slate-600 dark:text-slate-300 flex items-center gap-1 justify-end">
                <Calendar className="w-3.5 h-3.5 text-blue-500" />
                Data de Emissão: {currentDate}
              </div>
            </div>
          </div>

          {/* Financial Summary Bento Box */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 text-center">
              <span className="text-[10px] font-black uppercase text-slate-400 block">Total Produtos</span>
              <span className="text-xl font-black text-slate-900 dark:text-white">{totalProducts}</span>
            </div>

            <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 text-center">
              <span className="text-[10px] font-black uppercase text-slate-400 block">Unidades Stock</span>
              <span className="text-xl font-black text-blue-600 dark:text-blue-400">{totalUnits.toLocaleString('pt-AO')}</span>
            </div>

            <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 text-center">
              <span className="text-[10px] font-black uppercase text-slate-400 block">Capital Investido</span>
              <span className="text-lg font-black text-slate-900 dark:text-white">{formatMoney(totalInvested)}</span>
            </div>

            <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 text-center">
              <span className="text-[10px] font-black uppercase text-slate-400 block">Lucro Potencial</span>
              <span className="text-lg font-black text-emerald-600 dark:text-emerald-400">{formatMoney(totalPotentialProfit)}</span>
            </div>
          </div>

          {/* Table */}
          <div className="border border-slate-200 dark:border-slate-700 rounded-2xl overflow-hidden">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-100 dark:bg-slate-800 font-black uppercase text-[10px] text-slate-500 border-b border-slate-200 dark:border-slate-700">
                  <th className="p-3">SKU</th>
                  <th className="p-3">Produto</th>
                  <th className="p-3">Categoria</th>
                  <th className="p-3 text-center">Stock</th>
                  <th className="p-3 text-right">P. Custo</th>
                  <th className="p-3 text-right">P. Venda</th>
                  <th className="p-3 text-right">Valor Stock</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {products.map((p) => (
                  <tr key={p.id}>
                    <td className="p-3 font-mono text-slate-500 text-[11px]">{p.sku || '-'}</td>
                    <td className="p-3 font-extrabold text-slate-900 dark:text-white">{p.name}</td>
                    <td className="p-3 text-slate-500 font-medium">{p.category}</td>
                    <td className="p-3 text-center font-black">
                      <span className={p.stock <= p.minStock ? 'text-rose-600 font-black' : 'text-slate-700 dark:text-slate-300'}>
                        {p.stock}
                      </span>
                    </td>
                    <td className="p-3 text-right text-slate-500">{formatMoney(p.costPrice)}</td>
                    <td className="p-3 text-right font-bold text-slate-800 dark:text-slate-200">{formatMoney(p.sellPrice)}</td>
                    <td className="p-3 text-right font-black text-emerald-600 dark:text-emerald-400">
                      {formatMoney(p.sellPrice * p.stock)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Signatures Footer */}
          <div className="pt-8 grid grid-cols-2 gap-8 text-center text-xs text-slate-400 font-medium">
            <div className="border-t border-slate-300 dark:border-slate-700 pt-2">
              Responsável pelo Armazém & Inventário
            </div>
            <div className="border-t border-slate-300 dark:border-slate-700 pt-2">
              Direção Financeira & Contabilidade
            </div>
          </div>

        </div>

        {/* Modal Footer Controls */}
        <div className="p-4 bg-slate-50 dark:bg-slate-800/60 border-t border-slate-200/80 dark:border-slate-800 flex justify-end print:hidden">
          <button
            onClick={onClose}
            className="px-5 py-2 bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-200 font-black text-xs rounded-xl cursor-pointer"
          >
            Fechar Relatório
          </button>
        </div>

      </div>
    </div>
  );
};

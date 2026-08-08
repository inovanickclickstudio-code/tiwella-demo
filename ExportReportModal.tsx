import React from 'react';
import { Printer, Download, X, Building2, CheckCircle2, ShieldCheck, FileSpreadsheet } from 'lucide-react';
import { DashboardData } from './types';

interface Props {
  data: DashboardData;
  isOpen: boolean;
  onClose: () => void;
}

export const ExportReportModal: React.FC<Props> = ({ data, isOpen, onClose }) => {
  if (!isOpen) return null;

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadCSV = () => {
    const csvRows = [
      ['RELATORIO EXECUTIVO BI - TIWELLA ERP 2026'],
      ['Empresa', data.companyName],
      ['Data de Emissao', new Date().toLocaleDateString('pt-AO')],
      [''],
      ['INDICADOR', 'VALOR (Kz)'],
      ['Receita Total', data.revenue],
      ['Lucro Bruto', data.grossProfit],
      ['Lucro Liquido', data.netProfit],
      ['Tesouraria', data.treasuryBalance],
      ['Total Clientes', data.customers.total],
      [''],
      ['RANKING VENDEDORES'],
      ['Vendedor', 'Volume Vendas (Kz)', 'Meta (%)', 'Comissao (Kz)'],
      ...data.sellerRanking.map(s => [s.name, s.salesVolume, `${s.achievementPercent}%`, s.commission]),
      [''],
      ['PRODUTOS MAIS RENTAVEIS'],
      ['Produto', 'Qtd Vendida', 'Receita (Kz)', 'Lucro (Kz)'],
      ...data.topProducts.map(p => [p.name, p.soldQty, p.revenue, p.profit])
    ];

    const csvContent = "data:text/csv;charset=utf-8," + csvRows.map(e => e.join(",")).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `TIWELLA_ERP_Relatorio_BI_${data.companyId}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-4xl w-full border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden flex flex-col my-8">
        
        {/* Modal Header */}
        <div className="p-6 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-blue-500/20 text-blue-400 flex items-center justify-center font-bold">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-black text-lg uppercase tracking-tight">
                Relatório Executivo de Business Intelligence
              </h2>
              <p className="text-xs text-slate-400">{data.companyName} • Posição Oficial BI</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleDownloadCSV}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black uppercase flex items-center gap-2 cursor-pointer shadow-sm"
            >
              <FileSpreadsheet className="w-4 h-4" /> Exportar CSV
            </button>
            <button
              onClick={handlePrint}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-black uppercase flex items-center gap-2 cursor-pointer shadow-sm"
            >
              <Printer className="w-4 h-4" /> Imprimir / PDF
            </button>
            <button
              onClick={onClose}
              className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Report Body */}
        <div className="p-8 space-y-8 bg-white text-slate-900 text-xs font-sans print:p-0 print:bg-white">
          
          {/* Company & Document Header */}
          <div className="flex justify-between items-start border-b-2 border-slate-900 pb-6">
            <div>
              <h1 className="text-2xl font-black uppercase text-slate-900 tracking-tight">
                TIWELLA ERP ENTERPRISE BI
              </h1>
              <p className="text-sm font-bold text-slate-600 mt-1">{data.companyName}</p>
              <p className="text-xs text-slate-500">NIF: 5418092300 • Luanda, Angola</p>
            </div>

            <div className="text-right">
              <span className="px-3 py-1 bg-slate-900 text-white font-black text-[10px] uppercase rounded-md tracking-widest inline-block">
                DOCUMENTO OFICIAL
              </span>
              <p className="text-xs font-bold text-slate-500 mt-2">
                Data de Emissão: {new Date().toLocaleDateString('pt-AO')}
              </p>
              <p className="text-xs font-mono text-slate-400">HASH: TW-BI-2026-X99</p>
            </div>
          </div>

          {/* DRE Executive Summary */}
          <div className="space-y-3">
            <h3 className="font-black text-sm uppercase text-slate-900 border-b border-slate-200 pb-1">
              1. Demonstrativo de Resultados do Exercício (DRE Sintético)
            </h3>

            <div className="grid grid-cols-3 gap-4">
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200">
                <span className="text-[10px] font-black text-slate-500 uppercase">Faturamento Bruto</span>
                <p className="text-lg font-black text-slate-900 mt-1">
                  {data.revenue.toLocaleString('pt-AO')} Kz
                </p>
              </div>

              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200">
                <span className="text-[10px] font-black text-slate-500 uppercase">Lucro Bruto (Margem 60%)</span>
                <p className="text-lg font-black text-emerald-600 mt-1">
                  {data.grossProfit.toLocaleString('pt-AO')} Kz
                </p>
              </div>

              <div className="p-4 bg-slate-900 text-white rounded-2xl">
                <span className="text-[10px] font-black text-slate-300 uppercase">Lucro Líquido Final</span>
                <p className="text-lg font-black text-emerald-400 mt-1">
                  {data.netProfit.toLocaleString('pt-AO')} Kz
                </p>
              </div>
            </div>
          </div>

          {/* Sellers Table */}
          <div className="space-y-3">
            <h3 className="font-black text-sm uppercase text-slate-900 border-b border-slate-200 pb-1">
              2. Consolidação Comercial por Vendedor
            </h3>

            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-100 border-b border-slate-300 text-[10px] font-black uppercase text-slate-600">
                  <th className="p-2.5">VENDEDOR</th>
                  <th className="p-2.5 text-right">VOLUME VENDIDO</th>
                  <th className="p-2.5 text-center">META (%)</th>
                  <th className="p-2.5 text-right">COMISSÃO APURADA</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 font-semibold text-slate-800">
                {data.sellerRanking.map(s => (
                  <tr key={s.name}>
                    <td className="p-2.5 font-bold">{s.name}</td>
                    <td className="p-2.5 text-right font-mono">{s.salesVolume.toLocaleString('pt-AO')} Kz</td>
                    <td className="p-2.5 text-center">{s.achievementPercent}%</td>
                    <td className="p-2.5 text-right font-mono text-blue-700">{s.commission.toLocaleString('pt-AO')} Kz</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Signature Block */}
          <div className="pt-12 grid grid-cols-2 gap-12 text-center border-t border-slate-200">
            <div>
              <div className="border-b border-slate-400 w-48 mx-auto mb-2" />
              <p className="font-black text-slate-800">Direção Financeira</p>
              <p className="text-[10px] text-slate-500">TIWELLA ENTERPRISE LDA</p>
            </div>
            <div>
              <div className="border-b border-slate-400 w-48 mx-auto mb-2" />
              <p className="font-black text-slate-800">Auditoria & BI</p>
              <p className="text-[10px] text-slate-500">Sistema TIWELLA ERP 2026</p>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};

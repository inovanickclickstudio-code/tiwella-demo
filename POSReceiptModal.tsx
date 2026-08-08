import React, { useState } from 'react';
import { X, Printer, Download, CheckCircle, FileText, Receipt, Building2, CreditCard, Clock, AlertCircle } from 'lucide-react';
import { useERP } from '../context/ERPContext';
import { Sale } from '../types';
import { exportInvoicePDF } from '../utils/pdfExport';

interface POSReceiptModalProps {
  sale: Sale | null;
  onClose: () => void;
}

export const POSReceiptModal: React.FC<POSReceiptModalProps> = ({ sale, onClose }) => {
  const { companyConfig, employees, customers } = useERP();
  const [printFormat, setPrintFormat] = useState<'A4' | 'POS80'>('A4');

  if (!sale) return null;

  const sellerEmp = employees?.find(e => e.name.toLowerCase() === sale.sellerName?.toLowerCase());
  const sellerCode = sellerEmp?.code || '';
  const customerObj = customers?.find(c => c.name.toLowerCase() === sale.clientName?.toLowerCase());

  const handlePrint = () => {
    window.print();
  };

  const handleExportPDF = () => {
    exportInvoicePDF(sale, companyConfig);
  };

  const getDocTypeTitle = (docType?: string) => {
    switch (docType) {
      case 'FR': return 'FATURA RECIBO';
      case 'FT': return 'FATURA DE CRÉDITO (A PRAZO)';
      case 'FP': return 'FATURA PROFORMA';
      case 'POS': return 'RECIBO TÉRMICO DE CAIXA';
      case 'RC': return 'RECIBO DE CAIXA';
      default: return 'FATURA RECIBO';
    }
  };

  const paidVal = sale.paidAmount ?? sale.total;
  const changeVal = sale.changeAmount ?? 0;
  const debtVal = sale.remainingDebt ?? 0;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 w-full max-w-3xl rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col max-h-[92vh] animate-in fade-in zoom-in-95 my-4">
        
        {/* Modal Top Header with View Switcher */}
        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 bg-slate-50 dark:bg-slate-950/60">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold">
              <CheckCircle className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-sm text-slate-900 dark:text-white uppercase tracking-wide">
                {getDocTypeTitle(sale.docType)}
              </h3>
              <p className="text-[11px] font-mono font-bold text-blue-600 dark:text-blue-400">
                {sale.invoiceNumber}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Format Toggle Buttons */}
            <div className="bg-slate-200/80 dark:bg-slate-800 p-1 rounded-2xl flex items-center gap-1 text-xs font-extrabold">
              <button
                type="button"
                onClick={() => setPrintFormat('A4')}
                className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 ${
                  printFormat === 'A4'
                    ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Documento A4</span>
              </button>

              <button
                type="button"
                onClick={() => setPrintFormat('POS80')}
                className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 ${
                  printFormat === 'POS80'
                    ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                }`}
              >
                <Receipt className="w-3.5 h-3.5" />
                <span>Talão 80mm</span>
              </button>
            </div>

            <button
              onClick={onClose}
              className="p-1.5 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Printable Content Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 text-left print:p-0">
          
          {printFormat === 'A4' ? (
            /* =========================================================================
               A4 FORMAL INVOICE VIEW
               ========================================================================= */
            <div id="printable-a4-doc" className="bg-white text-slate-900 p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-xs font-sans space-y-6">
              
              {/* Top Banner Header */}
              <div className="flex flex-wrap justify-between items-start gap-4 pb-6 border-b border-slate-200">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-slate-900 text-amber-400 font-black flex items-center justify-center text-sm">
                      TW
                    </div>
                    <h2 className="font-extrabold text-lg text-slate-900 tracking-tight">
                      {companyConfig.name}
                    </h2>
                  </div>
                  <p className="text-xs text-slate-500 font-medium">NIF: {companyConfig.nif || '5000982310'}</p>
                  <p className="text-xs text-slate-500 font-medium">{companyConfig.address || 'Avenida 21 de Janeiro, Talatona, Luanda'}</p>
                  <p className="text-xs text-slate-500 font-medium">Tel: {companyConfig.phone} | {companyConfig.email}</p>
                </div>

                <div className="text-right space-y-1">
                  <div className="inline-block bg-blue-600 text-white font-black text-xs px-3 py-1 rounded-lg uppercase tracking-wider">
                    {getDocTypeTitle(sale.docType)}
                  </div>
                  <h3 className="font-mono text-xl font-black text-slate-900 pt-1">
                    {sale.invoiceNumber}
                  </h3>
                  <p className="text-xs text-slate-500 font-bold">
                    Data da Emissão: <span className="text-slate-900">{sale.date}</span>
                  </p>
                  {sale.dueDate && (
                    <p className="text-xs font-bold text-rose-600">
                      Vencimento: <span>{sale.dueDate}</span>
                    </p>
                  )}
                </div>
              </div>

              {/* Client & Metadata Cards Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-medium">
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-1">
                  <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider block">
                    DADOS DO ADQUIRENTE / CLIENTE
                  </span>
                  <p className="font-extrabold text-sm text-slate-900 uppercase">
                    {sale.clientName}
                  </p>
                  {customerObj?.nif && <p className="text-slate-600">NIF: <strong>{customerObj.nif}</strong></p>}
                  {customerObj?.phone && <p className="text-slate-600">Tel: <strong>{customerObj.phone}</strong></p>}
                  {customerObj?.address && <p className="text-slate-600">{customerObj.address}</p>}
                </div>

                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-1">
                  <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider block">
                    DETALHES DA OPERAÇÃO POS
                  </span>
                  <p className="text-slate-700">
                    Vendedor: <strong>{sale.sellerName}</strong> {sellerCode ? `[${sellerCode}]` : ''}
                  </p>
                  <p className="text-slate-700">
                    Forma de Pagamento: <strong className="text-blue-600">{sale.paymentMethod}</strong>
                  </p>
                  <p className="text-slate-700">
                    Regime de Imposto: <strong>{sale.ivaEnabled ? 'Com IVA (14%)' : 'Isento Art. 12º (Regime Geral AGT)'}</strong>
                  </p>
                  <p className="text-slate-700">
                    Estado do Pagamento: <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase ${
                      sale.status === 'PAGO' ? 'bg-emerald-100 text-emerald-800' :
                      sale.status === 'PARCIAL' ? 'bg-amber-100 text-amber-800' : 'bg-rose-100 text-rose-800'
                    }`}>{sale.status}</span>
                  </p>
                </div>
              </div>

              {/* Line Items Table */}
              <div className="overflow-x-auto rounded-2xl border border-slate-200">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-900 text-white font-bold uppercase text-[10px] tracking-wider">
                    <tr>
                      <th className="p-3">#</th>
                      <th className="p-3">Descrição do Produto / Serviço</th>
                      <th className="p-3 text-center">Qtd</th>
                      <th className="p-3 text-right">Preço Unit.</th>
                      <th className="p-3 text-right">Desc. Unit.</th>
                      <th className="p-3 text-right">Total Liquido</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium">
                    {sale.items.map((item, idx) => {
                      const lineTotal = (item.product.sellPrice - item.unitDiscount) * item.quantity;
                      return (
                        <tr key={idx} className="hover:bg-slate-50">
                          <td className="p-3 font-bold text-slate-400">{idx + 1}</td>
                          <td className="p-3 font-bold text-slate-900">{item.product.name}</td>
                          <td className="p-3 text-center font-bold text-slate-700">{item.quantity} un</td>
                          <td className="p-3 text-right">{item.product.sellPrice.toLocaleString('pt-AO')} Kz</td>
                          <td className="p-3 text-right text-rose-500 font-semibold">
                            {item.unitDiscount > 0 ? `-${item.unitDiscount.toLocaleString('pt-AO')} Kz` : '0,00 Kz'}
                          </td>
                          <td className="p-3 text-right font-black text-slate-900">
                            {lineTotal.toLocaleString('pt-AO')} Kz
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Financial Totals & Payments Summary */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
                
                {/* Note / Bank Accounts info */}
                <div className="space-y-3 text-xs">
                  {sale.note && (
                    <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-amber-900 font-medium space-y-1">
                      <span className="font-extrabold uppercase text-[10px] block text-amber-700">Observações:</span>
                      <p>{sale.note}</p>
                    </div>
                  )}

                  {sale.mixedDetails && (
                    <div className="p-3 bg-blue-50 rounded-xl border border-blue-200 text-blue-900 text-xs font-semibold space-y-1">
                      <span className="font-extrabold uppercase text-[10px] block text-blue-700">Discriminação de Pagamento Misto:</span>
                      <p>• Dinheiro Vivo: {sale.mixedDetails.cashAmount?.toLocaleString('pt-AO')} Kz</p>
                      <p>• TPA / Cartão: {sale.mixedDetails.cardAmount?.toLocaleString('pt-AO')} Kz</p>
                      <p>• Transferência: {sale.mixedDetails.transferAmount?.toLocaleString('pt-AO')} Kz</p>
                    </div>
                  )}

                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1 text-[11px] text-slate-600">
                    <span className="font-black text-slate-900 uppercase block">Coordenadas Bancárias da Empresa:</span>
                    <p>Banco BAI: <strong>AO06 0040 0000 1234 5678 1012 3</strong></p>
                    <p>Banco BFA: <strong>AO06 0006 0000 8765 4321 1019 8</strong></p>
                  </div>
                </div>

                {/* Right Totals Box */}
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2 text-xs font-bold text-slate-600">
                  <div className="flex justify-between">
                    <span>Subtotal Bruto:</span>
                    <span className="text-slate-900">{sale.subtotal.toLocaleString('pt-AO')} Kz</span>
                  </div>

                  {(sale.unitDiscounts > 0 || sale.globalDiscount > 0) && (
                    <div className="flex justify-between text-rose-500">
                      <span>Descontos Comerciais:</span>
                      <span>-{(sale.unitDiscounts + sale.globalDiscount).toLocaleString('pt-AO')} Kz</span>
                    </div>
                  )}

                  <div className="flex justify-between">
                    <span>Imposto IVA (0%):</span>
                    <span className="text-slate-900">0,00 Kz</span>
                  </div>

                  <div className="flex justify-between text-sm font-black pt-2 border-t border-slate-300 text-slate-900">
                    <span>VALOR TOTAL DA FATURA:</span>
                    <span className="text-blue-600">{sale.total.toLocaleString('pt-AO')} Kz</span>
                  </div>

                  <div className="flex justify-between pt-1 border-t border-dashed border-slate-300 text-slate-700">
                    <span>Valor Efetivamente Pago:</span>
                    <span className="text-emerald-600 font-extrabold">{paidVal.toLocaleString('pt-AO')} Kz</span>
                  </div>

                  {changeVal > 0 && (
                    <div className="flex justify-between text-emerald-600 font-black">
                      <span>Troco Devolvido:</span>
                      <span>+{changeVal.toLocaleString('pt-AO')} Kz</span>
                    </div>
                  )}

                  {debtVal > 0 && (
                    <div className="flex justify-between text-rose-600 font-black">
                      <span>Saldo Devedor Pendente:</span>
                      <span>{debtVal.toLocaleString('pt-AO')} Kz</span>
                    </div>
                  )}
                </div>

              </div>

              {/* Legal Certificate Footer Notice */}
              <div className="pt-6 border-t border-slate-200 text-center text-[10px] text-slate-400 space-y-1 font-medium">
                <p>Processado por programa certificado n.º 00/AGT/2026 TIWELLA ERP • Os bens/serviços foram colocados à disposição do adquirente.</p>
                <p className="font-bold text-slate-600">Obrigado pela sua preferência!</p>
              </div>

            </div>
          ) : (
            /* =========================================================================
               POS 80mm THERMAL RECEIPT VIEW
               ========================================================================= */
            <div id="printable-pos-receipt" className="max-w-sm mx-auto bg-white text-slate-900 p-5 rounded-2xl border border-slate-300 font-mono text-xs shadow-sm space-y-4">
              
              {/* Header */}
              <div className="text-center space-y-1 pb-3 border-b border-dashed border-slate-400">
                <h3 className="font-black text-sm tracking-tight font-sans uppercase">
                  {companyConfig.name}
                </h3>
                <p className="text-[10px]">NIF: {companyConfig.nif || '5000982310'}</p>
                <p className="text-[10px]">{companyConfig.address || 'Luanda, Angola'}</p>
                <p className="text-[10px]">Tel: {companyConfig.phone}</p>
              </div>

              {/* Metadata */}
              <div className="space-y-1 text-[11px] font-sans">
                <div className="flex justify-between font-bold">
                  <span>{getDocTypeTitle(sale.docType)}:</span>
                  <span className="text-blue-600">{sale.invoiceNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Data:</span>
                  <span>{sale.date}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Cliente:</span>
                  <span className="font-semibold uppercase">{sale.clientName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Vendedor:</span>
                  <span>{sale.sellerName} {sellerCode ? `[${sellerCode}]` : ''}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Pagamento:</span>
                  <span className="font-bold">{sale.paymentMethod}</span>
                </div>
              </div>

              {/* Itemized Table */}
              <div className="border-t border-b border-dashed border-slate-400 py-3 space-y-2 font-mono">
                <div className="grid grid-cols-12 font-bold text-[9px] text-slate-500 uppercase tracking-wider">
                  <span className="col-span-6">ITEM</span>
                  <span className="col-span-2 text-center">QTD</span>
                  <span className="col-span-4 text-right">TOTAL</span>
                </div>
                {sale.items.map((item, idx) => (
                  <div key={idx} className="grid grid-cols-12 text-[10px] py-0.5">
                    <div className="col-span-6 font-semibold truncate font-sans">
                      {item.product.name}
                    </div>
                    <div className="col-span-2 text-center font-bold">
                      {item.quantity}x
                    </div>
                    <div className="col-span-4 text-right font-bold">
                      {((item.product.sellPrice - item.unitDiscount) * item.quantity).toLocaleString('pt-AO')} Kz
                    </div>
                  </div>
                ))}
              </div>

              {/* Totals */}
              <div className="space-y-1 font-sans text-xs">
                <div className="flex justify-between text-slate-500">
                  <span>Subtotal Bruto:</span>
                  <span>{sale.subtotal.toLocaleString('pt-AO')} Kz</span>
                </div>
                {(sale.unitDiscounts > 0 || sale.globalDiscount > 0) && (
                  <div className="flex justify-between text-rose-500">
                    <span>Descontos:</span>
                    <span>-{(sale.unitDiscounts + sale.globalDiscount).toLocaleString('pt-AO')} Kz</span>
                  </div>
                )}
                <div className="flex justify-between font-extrabold text-sm pt-2 text-slate-900 border-t border-slate-300">
                  <span>TOTAL:</span>
                  <span className="text-blue-600">{sale.total.toLocaleString('pt-AO')} Kz</span>
                </div>
                <div className="flex justify-between text-slate-600 pt-1">
                  <span>Valor Pago:</span>
                  <span className="font-bold">{paidVal.toLocaleString('pt-AO')} Kz</span>
                </div>
                {changeVal > 0 && (
                  <div className="flex justify-between text-emerald-600 font-bold">
                    <span>Troco:</span>
                    <span>+{changeVal.toLocaleString('pt-AO')} Kz</span>
                  </div>
                )}
                {debtVal > 0 && (
                  <div className="flex justify-between text-rose-600 font-bold">
                    <span>Saldo Pendente:</span>
                    <span>{debtVal.toLocaleString('pt-AO')} Kz</span>
                  </div>
                )}
              </div>

              {/* Receipt Footer */}
              <div className="text-center pt-2 text-[9px] text-slate-400 font-sans space-y-1">
                <p>Processado por programa certificado n.º 00/AGT/2026 TIWELLA</p>
                <p className="font-bold text-slate-600">Obrigado pela sua preferência!</p>
              </div>

            </div>
          )}

        </div>

        {/* Action Footer Buttons */}
        <div className="p-4 bg-slate-50 dark:bg-slate-950/60 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <button
            onClick={handleExportPDF}
            className="px-4 py-2.5 bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-800 dark:text-white font-bold text-xs rounded-xl flex items-center gap-2 transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4 text-blue-500" />
            <span>Descarregar PDF</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-xs rounded-xl flex items-center gap-2 transition-colors cursor-pointer shadow-sm"
            >
              <Printer className="w-4 h-4 text-amber-400" />
              <span>Imprimir ({printFormat})</span>
            </button>

            <button
              onClick={onClose}
              className="px-6 py-2.5 bg-blue-500 hover:bg-blue-600 text-white font-extrabold text-xs rounded-xl transition-colors cursor-pointer shadow-md shadow-blue-500/20"
            >
              Concluído
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};

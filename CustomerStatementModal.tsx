import React from 'react';
import { X, Printer, Download, FileText, Building2, Calendar, ShieldCheck } from 'lucide-react';
import { Customer } from '../../types';
import { useERP } from '../../context/ERPContext';

interface CustomerStatementModalProps {
  isOpen: boolean;
  onClose: () => void;
  customer: Customer | null;
}

export const CustomerStatementModal: React.FC<CustomerStatementModalProps> = ({
  isOpen,
  onClose,
  customer
}) => {
  const { sales, companyConfig } = useERP();

  if (!isOpen || !customer) return null;

  // Get sales for this customer
  const customerSales = sales.filter(s => s.clientName.toLowerCase() === customer.name.toLowerCase());
  
  // Calculate running ledger items
  const ledgerItems = customerSales.map(sale => ({
    id: sale.id,
    date: sale.date,
    type: 'DEBITO',
    ref: sale.invoiceNumber,
    description: `Venda ${sale.invoiceNumber} - ${sale.items.length} item(ns)`,
    debit: sale.total,
    credit: 0,
    paymentMethod: sale.paymentMethod
  }));

  const totalDebits = ledgerItems.reduce((acc, item) => acc + item.debit, 0);
  const totalCredits = customerSales.filter(s => s.status === 'PAGO').reduce((acc, s) => acc + s.total, 0);
  const currentBalance = customer.currentDebt;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-white dark:bg-slate-900 w-full max-w-3xl rounded-3xl shadow-2xl border border-slate-200/80 dark:border-slate-800 overflow-hidden my-6">
        
        {/* Header toolbar */}
        <div className="p-4 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-blue-400" />
            <h3 className="font-extrabold text-sm text-white">Extrato de Conta Corrente de Cliente</h3>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-xs flex items-center gap-2 cursor-pointer transition-colors"
            >
              <Printer className="w-4 h-4" />
              <span>Imprimir / Salvar PDF</span>
            </button>
            <button onClick={onClose} className="p-2 text-slate-400 hover:text-white cursor-pointer">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Statement Document Canvas */}
        <div className="p-8 space-y-8 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 max-h-[80vh] overflow-y-auto">
          
          {/* Header & Logo */}
          <div className="flex justify-between items-start border-b border-slate-200 dark:border-slate-800 pb-6">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-blue-600 text-white font-black flex items-center justify-center text-sm">
                  TW
                </div>
                <h1 className="text-xl font-black text-slate-900 dark:text-white uppercase tracking-tight">
                  {companyConfig.name}
                </h1>
              </div>
              <p className="text-xs font-semibold text-slate-500">NIF: {companyConfig.nif}</p>
              <p className="text-xs text-slate-500">{companyConfig.address}</p>
              <p className="text-xs text-slate-500">Tel: {companyConfig.phone} | {companyConfig.email}</p>
            </div>

            <div className="text-right space-y-1">
              <span className="px-3 py-1 bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs font-black rounded-lg uppercase tracking-wider">
                EXTRATO DE CONTA
              </span>
              <p className="text-xs font-bold text-slate-400 pt-1">
                Data de Emissão: {new Date().toLocaleDateString('pt-PT')}
              </p>
              <p className="text-[10px] text-slate-400">Moeda Oficial: {companyConfig.currency}</p>
            </div>
          </div>

          {/* Client Details Box */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-slate-50 dark:bg-slate-800/50 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800">
            <div className="space-y-1">
              <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">
                DADOS DO CLIENTE
              </span>
              <p className="text-base font-black text-slate-900 dark:text-white">{customer.name}</p>
              <p className="text-xs text-slate-600 dark:text-slate-300 font-semibold">
                NIF / BI: {customer.nif || 'Consumidor Final'}
              </p>
              <p className="text-xs text-slate-500">{customer.address || 'Sem endereço'}</p>
              <p className="text-xs text-slate-500">Contacto: {customer.phone || '—'} | {customer.email || '—'}</p>
            </div>

            <div className="space-y-1 md:text-right border-t md:border-t-0 md:border-l border-slate-200 dark:border-slate-700 pt-4 md:pt-0 md:pl-6">
              <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">
                SITUAÇÃO FINANCEIRA
              </span>
              <p className="text-xs text-slate-500">
                Tipo: <span className="font-extrabold text-slate-800 dark:text-slate-200">{customer.type}</span>
              </p>
              <p className="text-xs text-slate-500">
                Limite de Crédito: <span className="font-bold text-slate-800 dark:text-slate-200">{customer.creditLimit.toLocaleString()} Kz</span>
              </p>
              <div className="pt-2">
                <span className="text-[10px] font-extrabold text-amber-600 dark:text-amber-400 uppercase tracking-wider block">
                  SALDO DEVEDOR ATUAL
                </span>
                <p className="text-2xl font-black text-amber-600 dark:text-amber-400">
                  {currentBalance.toLocaleString()} Kz
                </p>
              </div>
            </div>
          </div>

          {/* Table of Ledger Transactions */}
          <div className="space-y-3">
            <h4 className="text-xs font-black uppercase tracking-wider text-slate-800 dark:text-slate-200">
              Histórico de Lançamentos
            </h4>

            <div className="border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-100 dark:bg-slate-800 text-[10px] font-black text-slate-500 uppercase tracking-wider border-b border-slate-200 dark:border-slate-700">
                    <th className="p-3">Data</th>
                    <th className="p-3">Ref/Documento</th>
                    <th className="p-3">Descrição</th>
                    <th className="p-3 text-right">Débito (Kz)</th>
                    <th className="p-3 text-right">Crédito (Kz)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-medium">
                  {ledgerItems.length > 0 ? (
                    ledgerItems.map((item) => (
                      <tr key={item.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                        <td className="p-3 font-bold">{item.date}</td>
                        <td className="p-3 font-extrabold text-blue-600 dark:text-blue-400">{item.ref}</td>
                        <td className="p-3 text-slate-600 dark:text-slate-300">{item.description}</td>
                        <td className="p-3 text-right font-bold text-slate-900 dark:text-white">
                          {item.debit > 0 ? `${item.debit.toLocaleString()}` : '—'}
                        </td>
                        <td className="p-3 text-right font-bold text-emerald-600">
                          {item.credit > 0 ? `${item.credit.toLocaleString()}` : '—'}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={5} className="p-6 text-center text-slate-400 font-bold">
                        Nenhum lançamento faturado para este cliente até à data.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Statement Totals Summary */}
          <div className="flex justify-end pt-2">
            <div className="w-full max-w-xs space-y-2 bg-slate-50 dark:bg-slate-800 p-4 rounded-2xl border border-slate-200 dark:border-slate-700 text-xs">
              <div className="flex justify-between text-slate-500">
                <span>Total Faturado (Débitos):</span>
                <span className="font-extrabold text-slate-900 dark:text-white">{totalDebits.toLocaleString()} Kz</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>Total Liquidado (Créditos):</span>
                <span className="font-extrabold text-emerald-600">{totalCredits.toLocaleString()} Kz</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-slate-200 dark:border-slate-700 font-black text-sm text-slate-900 dark:text-white">
                <span>Saldo Devedor:</span>
                <span className="text-amber-600 dark:text-amber-400">{currentBalance.toLocaleString()} Kz</span>
              </div>
            </div>
          </div>

          {/* Signature Box */}
          <div className="pt-12 grid grid-cols-2 gap-8 text-center text-xs text-slate-400 font-semibold border-t border-slate-100 dark:border-slate-800">
            <div>
              <div className="border-b border-slate-300 dark:border-slate-700 mb-2 w-48 mx-auto" />
              <p>O Departamento Financeiro</p>
              <p className="text-[10px]">{companyConfig.name}</p>
            </div>
            <div>
              <div className="border-b border-slate-300 dark:border-slate-700 mb-2 w-48 mx-auto" />
              <p>Conforme do Cliente</p>
              <p className="text-[10px]">{customer.name}</p>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};

import React, { useState } from 'react';
import { X, CheckCircle2, DollarSign, CreditCard, Receipt, FileText, Printer } from 'lucide-react';
import { Customer } from '../../types';
import { useERP } from '../../context/ERPContext';

interface CustomerPaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  customer: Customer | null;
  onPaymentSuccess?: () => void;
}

export const CustomerPaymentModal: React.FC<CustomerPaymentModalProps> = ({
  isOpen,
  onClose,
  customer,
  onPaymentSuccess
}) => {
  const { updateCustomer, addTransaction, showToast, companyConfig } = useERP();

  const [paymentAmount, setPaymentAmount] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState<string>('MULTICAIXA');
  const [notes, setNotes] = useState<string>('');
  const [issuedReceipt, setIssuedReceipt] = useState<any | null>(null);

  if (!isOpen || !customer) return null;

  const handleRegisterPayment = (e: React.FormEvent) => {
    e.preventDefault();

    const amount = Number(paymentAmount);
    if (!amount || amount <= 0) {
      showToast('Insira um valor de pagamento válido superior a 0 Kz.', 'error');
      return;
    }

    if (amount > customer.currentDebt) {
      showToast(`O valor inserido (${amount.toLocaleString()} Kz) excede a dívida atual (${customer.currentDebt.toLocaleString()} Kz).`, 'info');
    }

    const updatedDebt = Math.max(0, customer.currentDebt - amount);
    const updatedStatus = updatedDebt === 0 ? 'ATIVO' : customer.status;

    // Update customer debt in ERP Context
    updateCustomer(customer.id, {
      currentDebt: updatedDebt,
      status: updatedStatus
    });

    // Record income transaction in ERP Financials
    addTransaction({
      date: new Date().toISOString().split('T')[0],
      description: `Liquidação de Dívida / Amortização - Cliente: ${customer.name}`,
      type: 'RECEITA',
      category: 'Recebimentos Clientes',
      amount: amount,
      status: 'CONCLUIDO'
    });

    // Generate Official Payment Receipt Data
    const receiptData = {
      receiptNumber: `REC 2026/${Math.floor(100 + Math.random() * 900)}`,
      date: new Date().toLocaleString(),
      clientName: customer.name,
      clientNif: customer.nif || '999999999',
      amountPaid: amount,
      previousDebt: customer.currentDebt,
      remainingDebt: updatedDebt,
      paymentMethod,
      notes: notes || 'Amortização parcial/total de fatura a prazo.',
      company: companyConfig
    };

    setIssuedReceipt(receiptData);
    showToast(`Pagamento de ${amount.toLocaleString()} Kz registrado com sucesso!`, 'success');
    if (onPaymentSuccess) onPaymentSuccess();
  };

  const handlePrintReceipt = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-white dark:bg-slate-900 w-full max-w-lg rounded-3xl shadow-2xl border border-slate-200/80 dark:border-slate-800 overflow-hidden my-6">
        
        {/* Header */}
        <div className="p-6 bg-[#0f172a] text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400 font-bold">
              <DollarSign className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-lg text-white">Amortizar Dívida / Pagamento</h3>
              <p className="text-xs font-semibold text-slate-400">Cliente: {customer.name}</p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        {issuedReceipt ? (
          /* Receipt View */
          <div className="p-6 space-y-6">
            <div className="bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 p-4 rounded-2xl flex items-center gap-3 text-emerald-800 dark:text-emerald-300">
              <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" />
              <div>
                <p className="text-xs font-black">Pagamento Confirmado & Registrado!</p>
                <p className="text-[11px] font-semibold opacity-90">
                  O recibo foi gerado e o saldo do cliente foi atualizado.
                </p>
              </div>
            </div>

            {/* Official Printable Receipt Box */}
            <div className="border border-slate-200 dark:border-slate-700 p-6 rounded-2xl bg-slate-50 dark:bg-slate-800/50 space-y-4 text-slate-800 dark:text-slate-200">
              <div className="flex justify-between items-start border-b border-slate-200 dark:border-slate-700 pb-3">
                <div>
                  <h4 className="font-black text-sm text-slate-900 dark:text-white uppercase tracking-wider">
                    {issuedReceipt.company.name}
                  </h4>
                  <p className="text-[10px] text-slate-400 font-semibold">NIF: {issuedReceipt.company.nif}</p>
                  <p className="text-[10px] text-slate-400">{issuedReceipt.company.address}</p>
                </div>
                <div className="text-right">
                  <span className="px-2.5 py-1 bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300 text-[10px] font-black rounded-lg uppercase tracking-wider">
                    RECIBO OFICIAL
                  </span>
                  <p className="text-xs font-black text-slate-900 dark:text-white mt-1">
                    {issuedReceipt.receiptNumber}
                  </p>
                  <p className="text-[10px] text-slate-400 font-medium">{issuedReceipt.date}</p>
                </div>
              </div>

              <div className="space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-400 font-bold">Cliente:</span>
                  <span className="font-extrabold text-slate-900 dark:text-white">{issuedReceipt.clientName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400 font-bold">NIF Cliente:</span>
                  <span className="font-bold">{issuedReceipt.clientNif}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400 font-bold">Método de Pagamento:</span>
                  <span className="font-extrabold text-blue-600 dark:text-blue-400">{issuedReceipt.paymentMethod}</span>
                </div>
              </div>

              <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1 text-xs">
                <div className="flex justify-between text-slate-500">
                  <span>Dívida Anterior:</span>
                  <span className="font-bold">{issuedReceipt.previousDebt.toLocaleString()} Kz</span>
                </div>
                <div className="flex justify-between text-emerald-600 dark:text-emerald-400 font-black text-sm pt-1 border-t border-slate-100 dark:border-slate-800">
                  <span>VALOR PAGO:</span>
                  <span>{issuedReceipt.amountPaid.toLocaleString()} Kz</span>
                </div>
                <div className="flex justify-between text-slate-500 pt-1">
                  <span>Dívida Remanescente:</span>
                  <span className="font-extrabold text-slate-900 dark:text-white">
                    {issuedReceipt.remainingDebt.toLocaleString()} Kz
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2">
              <button
                onClick={handlePrintReceipt}
                className="px-5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-800 dark:text-white font-extrabold text-xs flex items-center gap-2 cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>Imprimir Recibo</span>
              </button>

              <button
                onClick={() => { setIssuedReceipt(null); onClose(); }}
                className="px-6 py-2.5 rounded-xl bg-blue-600 text-white font-extrabold text-xs shadow-md cursor-pointer"
              >
                Concluir
              </button>
            </div>
          </div>
        ) : (
          /* Payment Form */
          <form onSubmit={handleRegisterPayment} className="p-6 space-y-5">
            
            <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/50 p-4 rounded-2xl flex items-center justify-between">
              <div>
                <span className="text-[10px] font-extrabold uppercase tracking-widest text-amber-600 dark:text-amber-400 block">
                  DÍVIDA ATUAL PENDENTE
                </span>
                <p className="text-2xl font-black text-amber-700 dark:text-amber-300">
                  {customer.currentDebt.toLocaleString()} Kz
                </p>
              </div>
              <div className="text-right">
                <span className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400 block">
                  CRÉDITO APROVADO
                </span>
                <p className="text-sm font-bold text-slate-700 dark:text-slate-300">
                  {customer.creditLimit.toLocaleString()} Kz
                </p>
              </div>
            </div>

            <div>
              <label className="text-[11px] font-extrabold text-slate-500 dark:text-slate-400 uppercase tracking-wider block mb-1.5">
                Valor do Pagamento / Amortização (Kz) <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <DollarSign className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="number"
                  required
                  min="1"
                  max={customer.currentDebt || 99999999}
                  value={paymentAmount}
                  onChange={(e) => setPaymentAmount(e.target.value)}
                  placeholder={`Ex: ${customer.currentDebt > 0 ? customer.currentDebt : 50000}`}
                  className="w-full pl-10 pr-4 py-3.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700 rounded-2xl text-base font-black text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>

            <div>
              <label className="text-[11px] font-extrabold text-slate-500 dark:text-slate-400 uppercase tracking-wider block mb-1.5">
                Forma / Método de Pagamento
              </label>
              <div className="relative">
                <CreditCard className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-slate-50 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700 rounded-2xl text-xs font-extrabold text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="MULTICAIXA">TPA / MulticaiXa</option>
                  <option value="TRANSFERENCIA">Transferência Bancária (BAI / BFA / BCI)</option>
                  <option value="DINHEIRO">Dinheiro Vivo (Numerário)</option>
                  <option value="CHEQUE">Cheque Bancário</option>
                </select>
              </div>
            </div>

            <div>
              <label className="text-[11px] font-extrabold text-slate-500 dark:text-slate-400 uppercase tracking-wider block mb-1.5">
                Observações / Nº de Comprovativo
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Ex: Comprovativo BAI nº 98123048"
                className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700 rounded-2xl text-xs font-medium text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-600 dark:text-slate-300"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs shadow-md shadow-emerald-600/20 cursor-pointer flex items-center gap-2"
              >
                <Receipt className="w-4 h-4" />
                <span>Confirmar Pagamento</span>
              </button>
            </div>

          </form>
        )}

      </div>
    </div>
  );
};

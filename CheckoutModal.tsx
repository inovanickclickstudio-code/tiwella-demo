import React, { useState, useEffect } from 'react';
import { 
  X, 
  Receipt, 
  CreditCard, 
  Banknote, 
  Building2, 
  Clock, 
  Layers, 
  CheckCircle2, 
  AlertCircle, 
  Calendar, 
  FileText, 
  Calculator,
  ArrowRight,
  UserCheck
} from 'lucide-react';
import { useERP } from '../context/ERPContext';
import { CompleteSaleOptions } from '../context/ERPContext';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (sale: any) => void;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({ isOpen, onClose, onSuccess }) => {
  const { 
    cart, 
    cartGlobalDiscount, 
    cartClientName, 
    cartSellerName, 
    cartOperationDate, 
    cartNote, 
    cartIvaOff, 
    completeSale,
    showToast 
  } = useERP();

  // Calculations
  const totalBruto = cart.reduce((acc, item) => acc + (item.product.sellPrice * item.quantity), 0);
  const descontosUnitarios = cart.reduce((acc, item) => acc + (item.unitDiscount * item.quantity), 0);
  const totalDescontos = descontosUnitarios + cartGlobalDiscount;
  const valorFinalAPagar = Math.max(0, totalBruto - totalDescontos);

  // Form State
  const [docType, setDocType] = useState<'FR' | 'FT' | 'FP' | 'POS' | 'RC'>('FR');
  const [paymentMethod, setPaymentMethod] = useState<'DINHEIRO' | 'TRANSFERENCIA' | 'MULTICAIXA' | 'MISTO'>('DINHEIRO');
  const [shouldPrintInvoice, setShouldPrintInvoice] = useState<boolean>(true);
  const [printType, setPrintType] = useState<'A4_FR' | 'POS_80MM' | 'A4_FT' | 'NONE'>('POS_80MM');
  
  // Amounts
  const [paidAmountInput, setPaidAmountInput] = useState<string>(valorFinalAPagar.toString());
  const [dueDate, setDueDate] = useState<string>(() => {
    const date = new Date();
    date.setDate(date.getDate() + 30); // 30 dias por omissão para fatura a prazo
    return date.toISOString().split('T')[0];
  });

  // Mixed Payment Details
  const [cashPart, setCashPart] = useState<string>('0');
  const [cardPart, setCardPart] = useState<string>('0');
  const [transferPart, setTransferPart] = useState<string>('0');
  const [transferRef, setTransferRef] = useState<string>('');

  // Local Note
  const [noteText, setNoteText] = useState<string>(cartNote || '');

  // Sync paid amount if cart final total changes
  useEffect(() => {
    setPaidAmountInput(valorFinalAPagar.toString());
  }, [valorFinalAPagar]);

  if (!isOpen) return null;

  // Numeric values
  const paidVal = Number(paidAmountInput) || 0;
  const changeVal = Math.max(0, paidVal - valorFinalAPagar);
  const remainingDebtVal = Math.max(0, valorFinalAPagar - paidVal);

  // Mixed sum
  const mixedSum = (Number(cashPart) || 0) + (Number(cardPart) || 0) + (Number(transferPart) || 0);

  // Automatic status evaluation
  let evaluatedStatus: 'PAGO' | 'PENDENTE' | 'PARCIAL' = 'PAGO';
  if (docType === 'FT' || remainingDebtVal > 0) {
    if (paidVal === 0) {
      evaluatedStatus = 'PENDENTE';
    } else if (remainingDebtVal > 0) {
      evaluatedStatus = 'PARCIAL';
    } else {
      evaluatedStatus = 'PAGO';
    }
  }

  const handleConfirmCheckout = () => {
    if (cart.length === 0) {
      showToast('O carrinho está vazio!', 'error');
      return;
    }

    if (paymentMethod === 'MISTO' && Math.abs(mixedSum - valorFinalAPagar) > 1) {
      showToast(`A soma do pagamento misto (${mixedSum.toLocaleString()} Kz) deve ser igual ao total (${valorFinalAPagar.toLocaleString()} Kz)!`, 'error');
      return;
    }

    const options: CompleteSaleOptions = {
      docType: printType === 'POS_80MM' ? 'POS' : printType === 'A4_FT' ? 'FT' : 'FR',
      paymentMethod: paymentMethod === 'DINHEIRO' ? 'DINHEIRO' : paymentMethod === 'TRANSFERENCIA' ? 'TRANSFERENCIA' : paymentMethod === 'MULTICAIXA' ? 'MULTICAIXA' : 'PAGAMENTO MISTO',
      paidAmount: paidVal,
      changeAmount: changeVal,
      remainingDebt: remainingDebtVal,
      dueDate: (docType === 'FT' || evaluatedStatus !== 'PAGO') ? dueDate : undefined,
      mixedDetails: paymentMethod === 'MISTO' ? {
        cashAmount: Number(cashPart) || 0,
        cardAmount: Number(cardPart) || 0,
        transferAmount: Number(transferPart) || 0,
      } : undefined,
      status: evaluatedStatus,
      note: noteText + (transferRef ? ` | Ref. Transf: ${transferRef}` : ''),
      shouldPrintInvoice: shouldPrintInvoice && printType !== 'NONE'
    };

    const newSale = completeSale(options);
    if (newSale) {
      onSuccess(newSale);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 w-full max-w-2xl rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden my-6 animate-in fade-in zoom-in-95">
        
        {/* Modal Top Header */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-orange-500/20 text-orange-400 flex items-center justify-center font-bold">
              <Receipt className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-black text-base uppercase tracking-wide">FINALIZAR VENDA & EMITIR FATURA</h3>
              <p className="text-[11px] text-slate-400 font-medium">
                Cliente: <strong className="text-white">{cartClientName || 'CONSUMIDOR FINAL'}</strong> • Vendedor: <strong className="text-white">{cartSellerName}</strong>
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-6 max-h-[78vh] overflow-y-auto text-left">
          
          {/* Top Financial Breakdown Banner */}
          <div className="p-4 bg-gradient-to-r from-blue-900 to-slate-900 rounded-2xl text-white shadow-md space-y-2 border border-blue-800/50">
            <div className="flex justify-between items-center text-xs font-medium text-blue-200">
              <span>SUBTOTAL BRUTO: {totalBruto.toLocaleString('pt-AO', { minimumFractionDigits: 2 })} Kz</span>
              {totalDescontos > 0 && (
                <span className="bg-rose-500/30 text-rose-200 px-2.5 py-0.5 rounded-full font-bold text-[10px] border border-rose-400/30">
                  DESCONTO APLICADO: -{totalDescontos.toLocaleString('pt-AO')} Kz
                </span>
              )}
            </div>
            <div className="flex items-baseline justify-between pt-1 border-t border-blue-800/60">
              <span className="text-xs font-black uppercase tracking-widest text-slate-300">
                VALOR FINAL A PAGAR:
              </span>
              <span className="text-2xl font-black text-emerald-400">
                {valorFinalAPagar.toLocaleString('pt-AO', { minimumFractionDigits: 2 })} Kz
              </span>
            </div>
          </div>

          {/* Section 1: Tipo de Documento / Fatura */}
          <div className="space-y-2">
            <label className="text-[11px] font-black uppercase tracking-wider text-slate-400 block flex items-center gap-1.5">
              <FileText className="w-4 h-4 text-blue-500" />
              <span>TIPO DE DOCUMENTO / TIPO DE FATURA AGT</span>
            </label>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                {
                  id: 'FR',
                  title: 'Fatura Recibo (FR)',
                  desc: 'Venda Pronta Pagamento',
                  icon: CheckCircle2,
                  badge: 'OFICIAL'
                },
                {
                  id: 'FT',
                  title: 'Fatura Crédito (FT)',
                  desc: 'Venda a Prazo / Saldo',
                  icon: Clock,
                  badge: 'A PRAZO'
                },
                {
                  id: 'FP',
                  title: 'Fatura Proforma (FP)',
                  desc: 'Cotação / Sem Abate',
                  icon: FileText,
                  badge: 'ORÇAMENTO'
                },
                {
                  id: 'POS',
                  title: 'Recibo Térmico (80mm)',
                  desc: 'Talão Rápido de POS',
                  icon: Receipt,
                  badge: 'POS'
                }
              ].map(doc => {
                const IconComp = doc.icon;
                const isSelected = docType === doc.id;
                return (
                  <button
                    key={doc.id}
                    type="button"
                    onClick={() => {
                      setDocType(doc.id as any);
                      if (doc.id === 'FT') {
                        setPaymentMethod('A_PRAZO');
                        setPaidAmountInput('0');
                      } else if (doc.id === 'FR' || doc.id === 'POS') {
                        setPaymentMethod('MULTICAIXA');
                        setPaidAmountInput(valorFinalAPagar.toString());
                      }
                    }}
                    className={`p-3 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between space-y-2 relative ${
                      isSelected
                        ? 'bg-blue-50 dark:bg-blue-950/50 border-blue-500 shadow-sm ring-2 ring-blue-500/20'
                        : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-700/60 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <IconComp className={`w-4 h-4 ${isSelected ? 'text-blue-600 dark:text-blue-400' : 'text-slate-400'}`} />
                      <span className={`text-[9px] font-black px-1.5 py-0.5 rounded uppercase ${
                        isSelected ? 'bg-blue-500 text-white' : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                      }`}>
                        {doc.badge}
                      </span>
                    </div>
                    <div>
                      <h5 className={`font-black text-xs ${isSelected ? 'text-blue-900 dark:text-blue-200' : 'text-slate-800 dark:text-slate-200'}`}>
                        {doc.title}
                      </h5>
                      <p className="text-[10px] text-slate-400 font-medium leading-tight mt-0.5">
                        {doc.desc}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Section 1: Forma de Pagamento */}
          <div className="space-y-2">
            <label className="text-[11px] font-black uppercase tracking-wider text-slate-400 block flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <CreditCard className="w-4 h-4 text-emerald-500" />
                <span>FORMA DE PAGAMENTO</span>
              </span>
              <span className="text-[10px] text-slate-400 font-normal">Selecione o meio utilizado</span>
            </label>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {[
                { id: 'DINHEIRO', name: 'Dinheiro Físico', icon: Banknote, desc: 'Pagamento em espécie' },
                { id: 'TRANSFERENCIA', name: 'Transferência Bancária', icon: Building2, desc: 'IBAN / Express' },
                { id: 'MULTICAIXA', name: 'Multicaixa / TPA', icon: CreditCard, desc: 'Cartão de débito' },
                { id: 'MISTO', name: 'Pagamento Misto', icon: Layers, desc: 'Dinheiro + Transf/Cartão' }
              ].map(method => {
                const IconComp = method.icon;
                const isSelected = paymentMethod === method.id;
                return (
                  <button
                    key={method.id}
                    type="button"
                    onClick={() => {
                      setPaymentMethod(method.id as any);
                      if (method.id === 'MISTO') {
                        setCashPart((valorFinalAPagar / 2).toFixed(0));
                        setCardPart((valorFinalAPagar / 2).toFixed(0));
                        setTransferPart('0');
                      } else if (paidAmountInput === '0') {
                        setPaidAmountInput(valorFinalAPagar.toString());
                      }
                    }}
                    className={`p-3 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between space-y-1.5 ${
                      isSelected
                        ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-500 shadow-sm ring-2 ring-emerald-500/20'
                        : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-700/60 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <IconComp className={`w-4 h-4 ${isSelected ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400'}`} />
                      {isSelected && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />}
                    </div>
                    <div>
                      <span className={`text-[11px] font-black block ${isSelected ? 'text-emerald-900 dark:text-emerald-200' : 'text-slate-800 dark:text-slate-200'}`}>
                        {method.name}
                      </span>
                      <span className="text-[9px] font-medium text-slate-400 block mt-0.5">
                        {method.desc}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* If Transferência Selected: Reference Input */}
            {paymentMethod === 'TRANSFERENCIA' && (
              <div className="p-3 bg-blue-50/80 dark:bg-blue-950/30 rounded-2xl border border-blue-200 dark:border-blue-900/50 space-y-1 mt-2">
                <label className="text-[10px] font-black uppercase text-blue-800 dark:text-blue-300">
                  Comprovativo / Ref. de Transferência Bancária / IBAN
                </label>
                <input
                  type="text"
                  value={transferRef}
                  onChange={(e) => setTransferRef(e.target.value)}
                  placeholder="Ex: TRF-BAI-892301 / Express #0921"
                  className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-blue-200 dark:border-blue-800 rounded-xl text-xs font-bold text-slate-800 dark:text-white outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            )}

            {/* If Misto Selected: Sub-amount breakdown */}
            {paymentMethod === 'MISTO' && (
              <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-3 mt-2">
                <div className="flex justify-between items-center text-xs font-black text-slate-700 dark:text-slate-200">
                  <span>DISCRIMINAÇÃO DO PAGAMENTO MISTO:</span>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-extrabold ${
                    Math.abs(mixedSum - valorFinalAPagar) < 1 ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300' : 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
                  }`}>
                    Soma: {mixedSum.toLocaleString('pt-AO')} / {valorFinalAPagar.toLocaleString('pt-AO')} Kz
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">💵 Dinheiro Físico (Kz)</label>
                    <input
                      type="number"
                      min="0"
                      value={cashPart}
                      onChange={(e) => setCashPart(e.target.value)}
                      className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold text-slate-800 dark:text-white outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">🏦 Transferência Bancária (Kz)</label>
                    <input
                      type="number"
                      min="0"
                      value={transferPart}
                      onChange={(e) => setTransferPart(e.target.value)}
                      className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold text-slate-800 dark:text-white outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">💳 Multicaixa / TPA (Kz)</label>
                    <input
                      type="number"
                      min="0"
                      value={cardPart}
                      onChange={(e) => setCardPart(e.target.value)}
                      className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold text-slate-800 dark:text-white outline-none"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Section 2: Opções de Impressão da Fatura (Opcional) */}
          <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-[11px] font-black uppercase tracking-wider text-slate-700 dark:text-slate-200 flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={shouldPrintInvoice}
                  onChange={(e) => setShouldPrintInvoice(e.target.checked)}
                  className="w-4 h-4 text-blue-600 rounded cursor-pointer"
                />
                <Receipt className="w-4 h-4 text-blue-500" />
                <span>IMPRESSÃO DA FATURA (OPCIONAL)</span>
              </label>

              <span className={`text-[10px] font-black px-2 py-0.5 rounded ${
                shouldPrintInvoice ? 'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300' : 'bg-slate-200 text-slate-500'
              }`}>
                {shouldPrintInvoice ? 'IMPRIMIR' : 'NÃO IMPRIMIR'}
              </span>
            </div>

            {shouldPrintInvoice && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                {[
                  { id: 'POS_80MM', title: 'Recibo Térmico (80mm)', desc: 'Impressora de talão POS' },
                  { id: 'A4_FR', title: 'Fatura Recibo (A4)', desc: 'Documento oficial FR' },
                  { id: 'A4_FT', title: 'Fatura A Prazo (A4)', desc: 'Documento FT' },
                  { id: 'NONE', title: 'Não Imprimir', desc: 'Apenas salvar no sistema' },
                ].map(pt => (
                  <button
                    key={pt.id}
                    type="button"
                    onClick={() => {
                      setPrintType(pt.id as any);
                      if (pt.id === 'NONE') setShouldPrintInvoice(false);
                    }}
                    className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                      printType === pt.id
                        ? 'bg-blue-50 dark:bg-blue-950/60 border-blue-500 shadow-xs'
                        : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    <span className="font-extrabold text-xs block text-slate-800 dark:text-white">{pt.title}</span>
                    <span className="text-[9px] font-medium text-slate-400 block mt-0.5">{pt.desc}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Section 3: Valor Entregue, Troco ou Saldo Pendente */}
          <div className="p-4 bg-slate-50 dark:bg-slate-800/40 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-4">
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
              <div>
                <label className="text-[11px] font-black uppercase text-slate-700 dark:text-slate-200 block mb-1">
                  VALOR EFETIVAMENTE PAGO / ENTREGUE (KZ)
                </label>
                <div className="relative">
                  <input
                    type="number"
                    min="0"
                    step="500"
                    value={paidAmountInput}
                    onChange={(e) => setPaidAmountInput(e.target.value)}
                    placeholder="0 Kz"
                    className="w-full px-4 py-3 bg-white dark:bg-slate-900 border-2 border-blue-500 rounded-2xl text-base font-black text-blue-600 dark:text-blue-400 outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                  <button
                    type="button"
                    onClick={() => setPaidAmountInput(valorFinalAPagar.toString())}
                    className="absolute right-2 top-1/2 -translate-y-1/2 px-2.5 py-1 bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 text-[10px] font-black rounded-xl hover:bg-blue-200 cursor-pointer"
                  >
                    EXATO
                  </button>
                </div>
              </div>

              {/* Due Date if FT or remaining debt */}
              {(docType === 'FT' || paymentMethod === 'A_PRAZO' || remainingDebtVal > 0) && (
                <div>
                  <label className="text-[11px] font-black uppercase text-slate-700 dark:text-slate-200 block mb-1">
                    DATA DE VENCIMENTO DA DÍVIDA
                  </label>
                  <input
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="w-full px-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl text-xs font-bold text-slate-800 dark:text-white outline-none"
                  />
                </div>
              )}
            </div>

            {/* Calculations Callouts */}
            {changeVal > 0 && (
              <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl flex items-center justify-between text-emerald-700 dark:text-emerald-300">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                  <span className="font-extrabold text-xs uppercase">TROCO A DEVOLVER AO CLIENTE:</span>
                </div>
                <span className="font-black text-lg text-emerald-600 dark:text-emerald-400">
                  {changeVal.toLocaleString('pt-AO', { minimumFractionDigits: 2 })} Kz
                </span>
              </div>
            )}

            {remainingDebtVal > 0 && (
              <div className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl flex items-center justify-between text-rose-700 dark:text-rose-300">
                <div className="flex items-center gap-2">
                  <AlertCircle className="w-5 h-5 text-rose-500" />
                  <div>
                    <span className="font-extrabold text-xs uppercase block">SALDO PENDENTE / DÍVIDA A DEBITAR:</span>
                    <span className="text-[10px] text-slate-500">Registo automático no conta corrente de {cartClientName || 'Cliente'}</span>
                  </div>
                </div>
                <span className="font-black text-lg text-rose-600 dark:text-rose-400">
                  {remainingDebtVal.toLocaleString('pt-AO', { minimumFractionDigits: 2 })} Kz
                </span>
              </div>
            )}
          </div>

          {/* Section 4: Observações da Venda */}
          <div>
            <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">
              OBSERVAÇÕES / NOTAS DA FATURA
            </label>
            <textarea
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
              placeholder="Adicione termos de garantia, condições de entrega ou notas para esta fatura..."
              rows={2}
              className="w-full p-3 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-2xl text-xs font-semibold text-slate-800 dark:text-slate-200 outline-none resize-none"
            />
          </div>

        </div>

        {/* Modal Action Footer */}
        <div className="px-6 py-4 bg-slate-50 dark:bg-slate-950/60 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-3 rounded-2xl bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-extrabold text-xs hover:bg-slate-300 cursor-pointer"
          >
            CANCELAR
          </button>

          <button
            type="button"
            onClick={handleConfirmCheckout}
            className="px-8 py-3.5 rounded-2xl bg-[#ff5722] hover:bg-[#e64a19] text-white font-black text-xs uppercase tracking-wider shadow-lg shadow-orange-500/20 flex items-center gap-2 cursor-pointer transition-all"
          >
            <span>CONFIRMAR & EMITIR DOCUMENTO</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

      </div>
    </div>
  );
};

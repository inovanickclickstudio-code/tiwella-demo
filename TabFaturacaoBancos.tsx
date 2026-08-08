import React, { useState } from 'react';
import { 
  CreditCard, 
  FileText, 
  Building, 
  Plus, 
  Edit3, 
  Trash2, 
  CheckCircle2, 
  AlertCircle, 
  DollarSign, 
  ShieldCheck, 
  X, 
  RefreshCw 
} from 'lucide-react';
import { useERP } from '../../context/ERPContext';
import { DocumentSeriesItem, BankAccountItem, PaymentMethodConfigItem } from '../../types';

const INITIAL_SERIES: DocumentSeriesItem[] = [
  { id: 'ser-1', type: 'FT', prefix: 'FT 2026/', year: 2026, nextNumber: 46, status: 'ACTIVE', createdAt: '2026-01-01' },
  { id: 'ser-2', type: 'FR', prefix: 'FR 2026/', year: 2026, nextNumber: 102, status: 'ACTIVE', createdAt: '2026-01-01' },
  { id: 'ser-3', type: 'RC', prefix: 'RC 2026/', year: 2026, nextNumber: 28, status: 'ACTIVE', createdAt: '2026-01-01' },
  { id: 'ser-4', type: 'FP', prefix: 'FP 2026/', year: 2026, nextNumber: 15, status: 'ACTIVE', createdAt: '2026-01-01' },
  { id: 'ser-5', type: 'OR', prefix: 'OR 2026/', year: 2026, nextNumber: 8, status: 'ACTIVE', createdAt: '2026-01-01' },
  { id: 'ser-6', type: 'NC', prefix: 'NC 2026/', year: 2026, nextNumber: 3, status: 'ACTIVE', createdAt: '2026-01-01' },
];

const INITIAL_BANKS: BankAccountItem[] = [
  { id: 'bank-1', bank: 'Banco BAI', iban: 'AO06 0040 0000 1234 5678 1015 4', holder: 'TIWELLA ERP LDA', status: 'ACTIVE' },
  { id: 'bank-2', bank: 'Banco BFA', iban: 'AO06 0006 0000 9876 5432 1019 8', holder: 'TIWELLA ERP LDA', status: 'ACTIVE' },
  { id: 'bank-3', bank: 'Banco BIC', iban: 'AO06 0051 0000 4567 8901 1012 3', holder: 'TIWELLA ERP LDA', status: 'ACTIVE' },
];

const INITIAL_PAYMENT_METHODS: PaymentMethodConfigItem[] = [
  { id: 'pm-1', key: 'NUMERARIO', name: 'Dinheiro em Mão / Numerário', enabled: true },
  { id: 'pm-2', key: 'MULTICAIXA', name: 'TPA Multicaixa', enabled: true },
  { id: 'pm-3', key: 'TRANSFERENCIA', name: 'Transferência Bancária', enabled: true },
  { id: 'pm-4', key: 'MC_EXPRESS', name: 'Multicaixa Express', enabled: true },
  { id: 'pm-5', key: 'CREDITO', name: 'A Prazo / Crédito Comercial (30d)', enabled: true },
  { id: 'pm-6', key: 'DEPOSITO', name: 'Depósito em Conta', enabled: true },
];

export const TabFaturacaoBancos: React.FC = () => {
  const { showToast } = useERP();

  // Document Series State
  const [seriesList, setSeriesList] = useState<DocumentSeriesItem[]>(INITIAL_SERIES);
  const [isSeriesModalOpen, setIsSeriesModalOpen] = useState(false);
  const [editingSeries, setEditingSeries] = useState<DocumentSeriesItem | null>(null);
  const [serType, setSerType] = useState<any>('FT');
  const [serPrefix, setSerPrefix] = useState('FT 2026/');
  const [serNextNum, setSerNextNum] = useState(1);

  // Bank Accounts State
  const [bankList, setBankList] = useState<BankAccountItem[]>(INITIAL_BANKS);
  const [isBankModalOpen, setIsBankModalOpen] = useState(false);
  const [editingBank, setEditingBank] = useState<BankAccountItem | null>(null);
  const [bBankName, setBBankName] = useState('Banco BAI');
  const [bIban, setBIban] = useState('AO06 ');
  const [bHolder, setBHolder] = useState('TIWELLA ERP LDA');

  // AGT & Tax Settings
  const [taxRegime, setTaxRegime] = useState('REGIME_GERAL');
  const [defaultIvaRate, setDefaultIvaRate] = useState('14');
  const [exemptionReason, setExemptionReason] = useState('M00');
  const [pricesIncludeIva, setPricesIncludeIva] = useState(true);

  // Payment Methods State
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethodConfigItem[]>(INITIAL_PAYMENT_METHODS);

  // Cash Float State
  const [initialCashFloat, setInitialCashFloat] = useState('50000');

  // Toggle Payment Method
  const togglePaymentMethod = (id: string) => {
    setPaymentMethods(prev => prev.map(m => m.id === id ? { ...m, enabled: !m.enabled } : m));
    showToast('Estado do método de pagamento atualizado.');
  };

  // Open Series Modal
  const openAddSeriesModal = () => {
    setEditingSeries(null);
    setSerType('FT');
    setSerPrefix('FT 2026/');
    setSerNextNum(1);
    setIsSeriesModalOpen(true);
  };

  const openEditSeriesModal = (item: DocumentSeriesItem) => {
    setEditingSeries(item);
    setSerType(item.type);
    setSerPrefix(item.prefix);
    setSerNextNum(item.nextNumber);
    setIsSeriesModalOpen(true);
  };

  const handleSaveSeries = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingSeries) {
      setSeriesList(prev => prev.map(s => s.id === editingSeries.id ? { ...s, type: serType, prefix: serPrefix, nextNumber: Number(serNextNum) } : s));
      showToast('Série de documento atualizada!');
    } else {
      const newItem: DocumentSeriesItem = {
        id: `ser-${Date.now()}`,
        type: serType,
        prefix: serPrefix,
        year: 2026,
        nextNumber: Number(serNextNum),
        status: 'ACTIVE',
        createdAt: new Date().toISOString().split('T')[0]
      };
      setSeriesList(prev => [...prev, newItem]);
      showToast('Nova série de faturação criada com sucesso!', 'success');
    }
    setIsSeriesModalOpen(false);
  };

  // Open Bank Modal
  const openAddBankModal = () => {
    setEditingBank(null);
    setBBankName('Banco BAI');
    setBIban('AO06 ');
    setBHolder('TIWELLA ERP LDA');
    setIsBankModalOpen(true);
  };

  const openEditBankModal = (item: BankAccountItem) => {
    setEditingBank(item);
    setBBankName(item.bank);
    setBIban(item.iban);
    setBHolder(item.holder);
    setIsBankModalOpen(true);
  };

  const handleSaveBank = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bIban.startsWith('AO06') || bIban.replace(/\s/g, '').length < 21) {
      showToast('Formato de IBAN Angolano inválido. Deve começar com AO06 e ter 21 dígitos.', 'error');
      return;
    }
    if (editingBank) {
      setBankList(prev => prev.map(b => b.id === editingBank.id ? { ...b, bank: bBankName, iban: bIban, holder: bHolder } : b));
      showToast('Conta bancária atualizada!');
    } else {
      const newBank: BankAccountItem = {
        id: `bank-${Date.now()}`,
        bank: bBankName,
        iban: bIban,
        holder: bHolder,
        status: 'ACTIVE'
      };
      setBankList(prev => [...prev, newBank]);
      showToast('Conta bancária adicionada à empresa!', 'success');
    }
    setIsBankModalOpen(false);
  };

  const handleDeleteBank = (id: string) => {
    if (confirm('Tem certeza que deseja remover esta conta bancária?')) {
      setBankList(prev => prev.filter(b => b.id !== id));
      showToast('Conta bancária removida.', 'info');
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      
      {/* SECTION 1: DOCUMENT SERIES */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-black text-slate-900 dark:text-white uppercase flex items-center gap-2">
              <FileText className="w-5 h-5 text-blue-500" />
              <span>Séries Fiscais & Numeração Sequencial AGT</span>
            </h2>
            <p className="text-xs font-semibold text-slate-400 mt-1">
              Gerencie a numeração oficial dos documentos comerciais (Faturas, Recibos, Guias e Proformas) com garantia de concorrência e não duplicidade.
            </p>
          </div>

          <button
            type="button"
            onClick={openAddSeriesModal}
            className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-black rounded-2xl flex items-center gap-1.5 cursor-pointer shadow-md shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>NOVA SÉRIE FISCAL</span>
          </button>
        </div>

        {/* Series Table */}
        <div className="border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden bg-white dark:bg-slate-900 shadow-sm">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-100 dark:bg-slate-800/80 font-extrabold text-[10px] text-slate-400 uppercase tracking-wider">
              <tr>
                <th className="p-3.5">Tipo Documento</th>
                <th className="p-3.5">Prefixo da Série</th>
                <th className="p-3.5">Ano Exer.</th>
                <th className="p-3.5 font-mono text-center">Próximo Número</th>
                <th className="p-3.5 text-center">Estado</th>
                <th className="p-3.5 text-right">Ação</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-semibold text-slate-800 dark:text-slate-200">
              {seriesList.map(ser => (
                <tr key={ser.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40 transition-colors">
                  <td className="p-3.5 font-black text-slate-900 dark:text-white flex items-center gap-2">
                    <span className="w-7 h-7 rounded-xl bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300 font-mono text-[10px] font-black flex items-center justify-center">
                      {ser.type}
                    </span>
                    <span>
                      {ser.type === 'FT' && 'Fatura A Prazo'}
                      {ser.type === 'FR' && 'Fatura-Recibo'}
                      {ser.type === 'RC' && 'Recibo de Caixa'}
                      {ser.type === 'FP' && 'Fatura Proforma'}
                      {ser.type === 'OR' && 'Orçamento Comercial'}
                      {ser.type === 'NC' && 'Nota de Crédito'}
                    </span>
                  </td>
                  <td className="p-3.5 font-mono text-blue-600 dark:text-blue-400 font-bold">{ser.prefix}</td>
                  <td className="p-3.5 font-mono">{ser.year}</td>
                  <td className="p-3.5 font-mono font-black text-center text-slate-900 dark:text-white">
                    {String(ser.nextNumber).padStart(6, '0')}
                  </td>
                  <td className="p-3.5 text-center">
                    <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 text-[10px] font-black uppercase">
                      ● {ser.status}
                    </span>
                  </td>
                  <td className="p-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => openEditSeriesModal(ser)}
                      className="p-1.5 text-slate-400 hover:text-blue-600 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* SECTION 2: REGRAS FISCAIS AGT & REGIME DE IVA */}
      <div className="space-y-4 pt-4 border-t border-slate-200/80 dark:border-slate-800">
        <div>
          <h2 className="text-xl font-black text-slate-900 dark:text-white uppercase flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-blue-500" />
            <span>Regime Fiscal & Imposto sobre o Valor Acrescentado (IVA AGT)</span>
          </h2>
          <p className="text-xs font-semibold text-slate-400 mt-1">
            Configure as regras tributárias para cálculo automático de impostos em conformidade com o Código do IVA de Angola.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-slate-50 dark:bg-slate-800/40 p-5 rounded-3xl border border-slate-200/80 dark:border-slate-700/60">
          
          <div className="space-y-1">
            <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block">
              REGIME DE IVA DA EMPRESA
            </label>
            <select
              value={taxRegime}
              onChange={(e) => setTaxRegime(e.target.value)}
              className="w-full px-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl text-xs font-extrabold text-slate-900 dark:text-white outline-none cursor-pointer"
            >
              <option value="REGIME_GERAL">Regime Geral (Taxa de 14%)</option>
              <option value="REGIME_SIMPLIFICADO">Regime Simplificado (Taxa de 7%)</option>
              <option value="REGIME_ISENCAO">Regime de Isenção (Artigo 12.º do CIVA)</option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block">
              TAXA DE IVA PADRÃO
            </label>
            <select
              value={defaultIvaRate}
              onChange={(e) => setDefaultIvaRate(e.target.value)}
              className="w-full px-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl text-xs font-extrabold text-slate-900 dark:text-white outline-none cursor-pointer"
            >
              <option value="14">14% (Taxa Normal CIVA)</option>
              <option value="7">7% (Taxa Reduzida Serviços)</option>
              <option value="5">5% (Cesta Básica / Insumos)</option>
              <option value="0">0% (Isento de IVA)</option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block">
              MOTIVO DE ISENÇÃO LEGAL (QUANDO APLICÁVEL)
            </label>
            <select
              value={exemptionReason}
              onChange={(e) => setExemptionReason(e.target.value)}
              className="w-full px-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl text-xs font-extrabold text-slate-900 dark:text-white outline-none cursor-pointer"
            >
              <option value="M00">M00 - Isento Artigo 12.º do CIVA</option>
              <option value="M02">M02 - Transmissão de bens e serviços não sujeitos</option>
              <option value="M04">M04 - IVA - Não confere direito à dedução</option>
            </select>
          </div>

        </div>

        <div className="flex items-center gap-3 bg-blue-50/60 dark:bg-blue-950/30 p-4 rounded-2xl border border-blue-200/80 dark:border-blue-900/50">
          <input
            type="checkbox"
            id="chkIvaIncd"
            checked={pricesIncludeIva}
            onChange={(e) => setPricesIncludeIva(e.target.checked)}
            className="w-4 h-4 text-blue-600 rounded cursor-pointer"
          />
          <label htmlFor="chkIvaIncd" className="text-xs font-extrabold text-slate-800 dark:text-slate-200 cursor-pointer">
            Preços dos artigos no balcão e inventário já incluem IVA por defeito
          </label>
        </div>
      </div>

      {/* SECTION 3: BANK ACCOUNTS & IBAN MANAGEMENT */}
      <div className="space-y-4 pt-4 border-t border-slate-200/80 dark:border-slate-800">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-black text-slate-900 dark:text-white uppercase flex items-center gap-2">
              <Building className="w-5 h-5 text-blue-500" />
              <span>Contas Bancárias da Empresa (IBANs em Faturas)</span>
            </h2>
            <p className="text-xs font-semibold text-slate-400 mt-1">
              Adicione as contas bancárias comerciais para impressão automática nos rodapés das faturas e proformas.
            </p>
          </div>

          <button
            type="button"
            onClick={openAddBankModal}
            className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-black rounded-2xl flex items-center gap-1.5 cursor-pointer shadow-md shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>ADICIONAR CONTA BANCÁRIA</span>
          </button>
        </div>

        {/* Bank Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {bankList.map(bank => (
            <div key={bank.id} className="p-5 bg-slate-50 dark:bg-slate-800/40 rounded-3xl border border-slate-200 dark:border-slate-700/60 space-y-3 relative group">
              <div className="flex items-center justify-between">
                <span className="font-extrabold text-xs text-blue-600 dark:text-blue-400 uppercase tracking-wider">{bank.bank}</span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => openEditBankModal(bank)}
                    className="p-1 text-slate-400 hover:text-blue-600 rounded cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteBank(bank.id)}
                    className="p-1 text-slate-400 hover:text-rose-600 rounded cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div>
                <span className="text-[10px] text-slate-400 font-extrabold uppercase block">IBAN Angolano:</span>
                <span className="font-mono text-xs font-black text-slate-900 dark:text-white break-all block mt-0.5">{bank.iban}</span>
              </div>

              <div className="pt-2 border-t border-slate-200 dark:border-slate-700/60 flex items-center justify-between text-[10px] text-slate-500">
                <span>Titular: <strong>{bank.holder}</strong></span>
                <span className="text-emerald-500 font-bold">● Ativo</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* SECTION 4: PAYMENT METHODS & CASH FLOAT */}
      <div className="space-y-4 pt-4 border-t border-slate-200/80 dark:border-slate-800">
        <div>
          <h2 className="text-xl font-black text-slate-900 dark:text-white uppercase flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-blue-500" />
            <span>Meios de Pagamento Aceites & Fundo de Maneio</span>
          </h2>
          <p className="text-xs font-semibold text-slate-400 mt-1">
            Ative ou desative as opções de liquidação no Ponto de Venda (POS) e defina o valor do fundo de caixa inicial.
          </p>
        </div>

        {/* Payment Methods Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {paymentMethods.map(pm => (
            <div 
              key={pm.id} 
              onClick={() => togglePaymentMethod(pm.id)}
              className={`p-4 rounded-2xl border flex items-center justify-between cursor-pointer transition-all ${
                pm.enabled 
                  ? 'bg-white dark:bg-slate-800 border-blue-500/80 shadow-xs' 
                  : 'bg-slate-100 dark:bg-slate-900 border-slate-200 dark:border-slate-800 opacity-60'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <span className={`w-3 h-3 rounded-full ${pm.enabled ? 'bg-emerald-500' : 'bg-slate-400'}`} />
                <span className="font-extrabold text-xs text-slate-900 dark:text-white">{pm.name}</span>
              </div>
              <span className={`text-[10px] font-black px-2 py-0.5 rounded-md ${pm.enabled ? 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300' : 'bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-400'}`}>
                {pm.enabled ? 'ATIVO' : 'INATIVO'}
              </span>
            </div>
          ))}
        </div>

        {/* Initial Cash Float */}
        <div className="p-5 bg-slate-50 dark:bg-slate-800/40 rounded-3xl border border-slate-200/80 dark:border-slate-700/60 space-y-2 max-w-md">
          <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block">
            FUNDO DE MANEIO / TROCOS INICIAL PADRÃO (KZ)
          </label>
          <div className="flex gap-2">
            <input
              type="number"
              value={initialCashFloat}
              onChange={(e) => setInitialCashFloat(e.target.value)}
              className="w-full px-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl font-mono font-black text-sm text-blue-600 dark:text-blue-400 outline-none"
            />
            <button
              type="button"
              onClick={() => showToast('Fundo de maneio salvo com sucesso.', 'success')}
              className="px-5 py-3 bg-blue-600 text-white font-black text-xs rounded-2xl cursor-pointer"
            >
              SALVAR
            </button>
          </div>
        </div>

      </div>

      {/* SERIES MODAL */}
      {isSeriesModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-md w-full border border-slate-200 dark:border-slate-800 shadow-2xl p-6 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
              <h3 className="font-extrabold text-base text-slate-900 dark:text-white uppercase">
                {editingSeries ? 'Editar Série de Faturação' : 'Criar Nova Série Fiscal'}
              </h3>
              <button onClick={() => setIsSeriesModalOpen(false)} className="p-1.5 text-slate-400 hover:text-slate-600 rounded-full cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveSeries} className="space-y-4 pt-4 text-left">
              <div className="space-y-1">
                <label className="text-[10px] font-extrabold text-slate-400 uppercase block">Tipo de Documento</label>
                <select
                  value={serType}
                  onChange={(e) => setSerType(e.target.value as any)}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl text-xs font-bold text-slate-900 dark:text-white outline-none cursor-pointer"
                >
                  <option value="FT">Fatura A Prazo (FT)</option>
                  <option value="FR">Fatura-Recibo (FR)</option>
                  <option value="RC">Recibo de Caixa (RC)</option>
                  <option value="FP">Fatura Proforma (FP)</option>
                  <option value="OR">Orçamento Comercial (OR)</option>
                  <option value="NC">Nota de Crédito (NC)</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-extrabold text-slate-400 uppercase block">Prefixo Oficial da Série</label>
                <input
                  type="text"
                  required
                  value={serPrefix}
                  onChange={(e) => setSerPrefix(e.target.value)}
                  placeholder="Ex: FT 2026/"
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl text-xs font-mono font-bold text-slate-900 dark:text-white outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-extrabold text-slate-400 uppercase block">Próximo Número Sequencial</label>
                <input
                  type="number"
                  required
                  value={serNextNum}
                  onChange={(e) => setSerNextNum(Number(e.target.value))}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl text-xs font-mono font-bold text-slate-900 dark:text-white outline-none"
                />
              </div>

              <div className="pt-4 flex justify-end gap-2 border-t border-slate-100 dark:border-slate-800">
                <button type="button" onClick={() => setIsSeriesModalOpen(false)} className="px-4 py-2.5 rounded-xl border text-xs font-bold cursor-pointer">CANCELAR</button>
                <button type="submit" className="px-5 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-bold cursor-pointer">GUARDAR SÉRIE</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* BANK MODAL */}
      {isBankModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-md w-full border border-slate-200 dark:border-slate-800 shadow-2xl p-6 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
              <h3 className="font-extrabold text-base text-slate-900 dark:text-white uppercase">
                {editingBank ? 'Editar Conta Bancária' : 'Nova Conta Bancária'}
              </h3>
              <button onClick={() => setIsBankModalOpen(false)} className="p-1.5 text-slate-400 hover:text-slate-600 rounded-full cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveBank} className="space-y-4 pt-4 text-left">
              <div className="space-y-1">
                <label className="text-[10px] font-extrabold text-slate-400 uppercase block">Instituição Bancária</label>
                <select
                  value={bBankName}
                  onChange={(e) => setBBankName(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl text-xs font-bold text-slate-900 dark:text-white outline-none cursor-pointer"
                >
                  <option value="Banco BAI">Banco BAI (Banco Angolano de Investimentos)</option>
                  <option value="Banco BFA">Banco BFA (Banco de Fomento Angola)</option>
                  <option value="Banco BIC">Banco BIC (Banco EuroBic Angola)</option>
                  <option value="Banco BPCI">Banco BPCI (Banco de Poupança e Crédito)</option>
                  <option value="Banco ATLANTICO">Banco Millennium Atlântico</option>
                  <option value="Banco SOL">Banco SOL</option>
                  <option value="Banco KEVE">Banco KEVE</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-extrabold text-slate-400 uppercase block">IBAN Angolano (AO06...)</label>
                <input
                  type="text"
                  required
                  value={bIban}
                  onChange={(e) => setBIban(e.target.value)}
                  placeholder="AO06 0000 0000 0000 0000 0000 0"
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl text-xs font-mono font-bold text-slate-900 dark:text-white outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-extrabold text-slate-400 uppercase block">Titular da Conta</label>
                <input
                  type="text"
                  required
                  value={bHolder}
                  onChange={(e) => setBHolder(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl text-xs font-bold text-slate-900 dark:text-white outline-none"
                />
              </div>

              <div className="pt-4 flex justify-end gap-2 border-t border-slate-100 dark:border-slate-800">
                <button type="button" onClick={() => setIsBankModalOpen(false)} className="px-4 py-2.5 rounded-xl border text-xs font-bold cursor-pointer">CANCELAR</button>
                <button type="submit" className="px-5 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-bold cursor-pointer">GUARDAR CONTA</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

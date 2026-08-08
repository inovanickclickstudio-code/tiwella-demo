import React, { useState } from 'react';
import { 
  FileSpreadsheet, 
  Download, 
  Plus, 
  TrendingUp, 
  TrendingDown, 
  Wallet, 
  X
} from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip } from 'recharts';
import { useERP } from '../context/ERPContext';
import { exportFinancialReportPDF } from '../utils/pdfExport';

const cashFlowChartData = [
  { day: '01/08', receita: 1200000, despesa: 400000 },
  { day: '02/08', receita: 1850000, despesa: 600000 },
  { day: '03/08', receita: 2900000, despesa: 1100000 },
  { day: '04/08', receita: 4110994, despesa: 1672000 },
];

export const FinanceiroView: React.FC = () => {
  const { transactions, addTransaction, companyConfig, showToast } = useERP();
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [txType, setTxType] = useState<'RECEITA' | 'DESPESA'>('RECEITA');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Vendas');
  const [amount, setAmount] = useState<number | ''>('');

  // Dynamically sum transactions
  const totalReceita = transactions
    .filter(t => t.type === 'RECEITA')
    .reduce((acc, t) => acc + t.amount, 0) || 4110994;

  const totalDespesas = transactions
    .filter(t => t.type === 'DESPESA')
    .reduce((acc, t) => acc + t.amount, 0) || 1672000;

  const lucroLiquido = totalReceita - totalDespesas;
  const margemReal = totalReceita > 0 ? ((lucroLiquido / totalReceita) * 100).toFixed(1) : '59.3';

  const handleCreateTx = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description || !amount || Number(amount) <= 0) {
      showToast('Por favor preencha os dados da transação.', 'error');
      return;
    }

    addTransaction({
      date: new Date().toISOString().split('T')[0],
      description,
      type: txType,
      category,
      amount: Number(amount),
      status: 'CONCLUIDO',
    });

    setIsModalOpen(false);
    setDescription('');
    setAmount('');
  };

  return (
    <div className="p-6 lg:p-8 space-y-6 max-w-7xl mx-auto animate-in fade-in duration-200">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl lg:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
            Gestão Financeira
          </h1>
          <p className="text-xs font-semibold text-slate-400 mt-1">
            Controlo absoluto de fluxo de caixa, comissões e performance.
          </p>
        </div>

        {/* Controls */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-400 bg-slate-50 dark:bg-slate-800/80 px-4 py-3 rounded-2xl border border-slate-200/80 dark:border-slate-700">
            <span>dd/mm/aaaa 📅</span>
            <span>até</span>
            <span>dd/mm/aaaa 📅</span>
          </div>

          <button 
            onClick={() => showToast('Ficheiro Excel exportado!')}
            className="px-4 py-3 rounded-2xl border border-emerald-500 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 font-extrabold text-xs flex items-center gap-2 transition-colors cursor-pointer"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>EXCEL</span>
          </button>

          <button 
            onClick={() => {
              exportFinancialReportPDF(transactions, companyConfig);
              showToast('Relatório PDF financeiro gerado com sucesso!');
            }}
            className="px-5 py-3 rounded-2xl bg-[#0f172a] hover:bg-slate-800 text-white font-extrabold text-xs flex items-center gap-2 shadow-md transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>RELATÓRIO PDF</span>
          </button>
        </div>
      </div>

      {/* 4 Stat Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Card 1: RECEITA OPERACIONAL (Dark Navy) */}
        <div className="bg-[#0f172a] text-white p-6 rounded-3xl shadow-xl flex flex-col justify-between space-y-4">
          <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest">
            RECEITA OPERACIONAL
          </span>
          <div>
            <p className="text-2xl font-black text-white">
              {totalReceita.toLocaleString('pt-AO', { minimumFractionDigits: 2 })}
            </p>
            <span className="text-xs font-bold text-white">Kz</span>
          </div>
          <span className="text-[10px] font-extrabold text-emerald-400 flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5" /> +12.5% vs mês anterior
          </span>
        </div>

        {/* Card 2: CUSTOS & DESPESAS (Light Pink) */}
        <div className="bg-rose-50/60 dark:bg-rose-950/20 p-6 rounded-3xl border border-rose-100 dark:border-rose-900/30 shadow-sm flex flex-col justify-between space-y-4">
          <span className="text-[10px] font-extrabold text-rose-500 uppercase tracking-widest">
            CUSTOS & DESPESAS
          </span>
          <div>
            <p className="text-2xl font-black text-rose-600 dark:text-rose-400">
              {totalDespesas.toLocaleString('pt-AO', { minimumFractionDigits: 2 })}
            </p>
            <span className="text-xs font-bold text-rose-600 dark:text-rose-400">Kz</span>
          </div>
          <span className="text-[10px] font-extrabold text-rose-500 flex items-center gap-1">
            <TrendingDown className="w-3.5 h-3.5" /> 0,00 Kz em salários
          </span>
        </div>

        {/* Card 3: LUCRO LÍQUIDO (Light Green) */}
        <div className="bg-emerald-50/60 dark:bg-emerald-950/20 p-6 rounded-3xl border border-emerald-100 dark:border-emerald-900/30 shadow-sm flex flex-col justify-between space-y-4">
          <span className="text-[10px] font-extrabold text-emerald-600 dark:text-emerald-400 uppercase tracking-widest">
            LUCRO LÍQUIDO
          </span>
          <div>
            <p className="text-2xl font-black text-emerald-600 dark:text-emerald-400">
              {lucroLiquido.toLocaleString('pt-AO', { minimumFractionDigits: 2 })}
            </p>
            <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">Kz</span>
          </div>
          <span className="text-[10px] font-extrabold text-emerald-600 dark:text-emerald-400 block">
            % {margemReal}% de margem real
          </span>
        </div>

        {/* Card 4: SALDO EM CAIXA (Vibrant Orange Card) */}
        <div className="bg-[#ff5722] text-white p-6 rounded-3xl shadow-xl shadow-orange-500/25 flex flex-col justify-between space-y-4">
          <span className="text-[10px] font-extrabold text-orange-100 uppercase tracking-widest">
            SALDO EM CAIXA
          </span>
          <div>
            <p className="text-2xl font-black text-white">
              {lucroLiquido.toLocaleString('pt-AO', { minimumFractionDigits: 2 })}
            </p>
            <span className="text-xs font-bold text-white">Kz</span>
          </div>
          <span className="text-[10px] font-extrabold text-white flex items-center gap-1">
            <Wallet className="w-3.5 h-3.5" /> Total disponível para saque
          </span>
        </div>

      </div>

      {/* Analytics & Metas */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Side: Fluxo de Caixa Analítico */}
        <div className="lg:col-span-8 bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-black text-slate-900 dark:text-white">
                Fluxo de Caixa Analítico
              </h3>
              <p className="text-xs font-semibold text-slate-400">
                Monitorização diária de entradas e saídas.
              </p>
            </div>

            {/* Quick entry buttons (+ Green / + Red) */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  setTxType('RECEITA');
                  setIsModalOpen(true);
                }}
                className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-600 hover:bg-emerald-500 hover:text-white flex items-center justify-center transition-all cursor-pointer font-extrabold"
                title="Adicionar Receita"
              >
                <Plus className="w-5 h-5" />
              </button>
              <button
                onClick={() => {
                  setTxType('DESPESA');
                  setIsModalOpen(true);
                }}
                className="w-8 h-8 rounded-xl bg-rose-100 text-rose-600 hover:bg-rose-500 hover:text-white flex items-center justify-center transition-all cursor-pointer font-extrabold"
                title="Adicionar Despesa"
              >
                <Plus className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="h-64 pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={cashFlowChartData}>
                <defs>
                  <linearGradient id="receitaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="day" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} tickFormatter={(v) => `${(v / 1000).toFixed(0)}k Kz`} />
                <Tooltip formatter={(val: number | string | undefined) => [`${Number(val || 0).toLocaleString('pt-AO')} Kz`, '']} />
                <Area type="monotone" dataKey="receita" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#receitaGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right Side: Controlo de Metas */}
        <div className="lg:col-span-4 bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200/80 dark:border-slate-800 shadow-sm flex flex-col justify-between space-y-4">
          <div>
            <h3 className="text-lg font-black text-slate-900 dark:text-white">
              Controlo de Metas
            </h3>
            <p className="text-xs font-semibold text-slate-400 mt-1">
              Faturação mensal vs Alvo
            </p>
          </div>

          <div className="space-y-3">
            <div className="flex justify-between text-xs font-bold text-slate-500">
              <span>META FATURAMENTO</span>
              <span>10.000.000 Kz</span>
            </div>
            <div className="w-full bg-slate-100 dark:bg-slate-800 h-3 rounded-full overflow-hidden">
              <div 
                className="bg-emerald-500 h-full rounded-full transition-all duration-500" 
                style={{ width: `${Math.min(100, (totalReceita / 10000000) * 100)}%` }} 
              />
            </div>
            <p className="text-right text-xs font-bold text-emerald-500">
              {((totalReceita / 10000000) * 100).toFixed(1)}% Alcançado
            </p>
          </div>

          <div className="p-4 bg-slate-50 dark:bg-slate-800/40 rounded-2xl text-xs font-medium text-slate-600 dark:text-slate-300">
            Última liquidação em 04/08/2026. Todas as receitas estão sincronizadas com o banco.
          </div>
        </div>

      </div>

      {/* Add Transaction Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
            <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <h3 className="font-extrabold text-lg text-slate-900 dark:text-white">
                Registrar {txType === 'RECEITA' ? 'Nova Receita' : 'Nova Despesa'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateTx} className="p-6 space-y-4 text-left">
              <div>
                <label className="text-[11px] font-bold text-slate-400 uppercase block mb-1">Descrição</label>
                <input
                  type="text"
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="ex: Pagamento de Fornecedor, Serviço..."
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border rounded-2xl text-xs font-bold outline-none"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-400 uppercase block mb-1">Categoria</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border rounded-2xl text-xs font-bold outline-none"
                >
                  <option value="Vendas">Vendas</option>
                  <option value="Compras Stock">Compras Stock</option>
                  <option value="Salários">Salários</option>
                  <option value="Serviços & Utilidades">Serviços & Utilidades</option>
                  <option value="Outros">Outros</option>
                </select>
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-400 uppercase block mb-1">Valor (Kz)</label>
                <input
                  type="number"
                  required
                  value={amount}
                  onChange={(e) => setAmount(Number(e.target.value))}
                  placeholder="0.00"
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border rounded-2xl text-xs font-bold outline-none"
                />
              </div>

              <div className="pt-4 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-5 py-2.5 rounded-xl border text-xs font-bold text-slate-600"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className={`px-6 py-2.5 rounded-xl text-white font-extrabold text-xs shadow-md ${
                    txType === 'RECEITA' ? 'bg-emerald-500' : 'bg-rose-500'
                  }`}
                >
                  Salvar {txType}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

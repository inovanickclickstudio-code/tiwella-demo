import React from 'react';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  PieChart, 
  Pie, 
  Cell, 
  CartesianGrid 
} from 'recharts';
import { 
  FileCheck, 
  Receipt, 
  FileText, 
  CreditCard, 
  Wallet, 
  Building2, 
  Smartphone,
  TrendingUp,
  Award,
  AlertTriangle
} from 'lucide-react';

interface DailyRevenue {
  date: string;
  formattedDate: string;
  revenue: number;
}

interface MonthlyRevenue {
  month: string;
  revenue: number;
  isBest?: boolean;
  isWorst?: boolean;
}

interface DocumentStats {
  invoicesCount: number;
  receiptsCount: number;
  proformasCount: number;
  creditNotesCount: number;
  totalIssued: number;
  totalPaid: number;
  totalPending: number;
}

interface PaymentMethodStat {
  method: string;
  amount: number;
  transactionsCount: number;
  percent: number;
}

interface BiFinancialAnalysisProps {
  dailyData: DailyRevenue[];
  monthlyData: MonthlyRevenue[];
  docStats: DocumentStats;
  paymentMethods: PaymentMethodStat[];
  currency: string;
}

const PAYMENT_COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6'];

export const BiFinancialAnalysis: React.FC<BiFinancialAnalysisProps> = ({
  dailyData,
  monthlyData,
  docStats,
  paymentMethods,
  currency
}) => {
  const fmt = (val: number) => `${val.toLocaleString('pt-AO')} ${currency}`;

  // Find best and worst months
  const maxMonthly = Math.max(...monthlyData.map(m => m.revenue), 1);
  const minMonthly = Math.min(...monthlyData.filter(m => m.revenue > 0).map(m => m.revenue), maxMonthly);

  return (
    <div className="space-y-6">
      
      {/* 2 Top Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Chart 1: Evolução Diária de Faturamento */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-black text-slate-900 dark:text-white uppercase tracking-tight flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-blue-500" /> Evolução Diária de Faturamento
              </h3>
              <p className="text-xs font-medium text-slate-400 mt-0.5">
                Comportamento contínuo das vendas registradas em Kz
              </p>
            </div>
          </div>

          <div className="h-72 pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dailyData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.35}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="formattedDate" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} tickFormatter={(v) => `${(v/1000).toFixed(0)}k`} />
                <Tooltip 
                  formatter={(val: number | string | undefined) => [fmt(Number(val || 0)), 'Faturado']}
                  contentStyle={{ backgroundColor: '#0f172a', borderRadius: '16px', color: '#fff', border: 'none', padding: '12px' }}
                />
                <Area type="monotone" dataKey="revenue" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorRevenue)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Comparação Mensal com Badges */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-black text-slate-900 dark:text-white uppercase tracking-tight flex items-center gap-2">
                <Award className="w-5 h-5 text-emerald-500" /> Comparativo Mensal & Tendência
              </h3>
              <p className="text-xs font-medium text-slate-400 mt-0.5">
                Comparação do faturamento acumulado por mês
              </p>
            </div>
            <span className="text-xs font-extrabold px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400">
              Crescimento de +18% no Ano
            </span>
          </div>

          <div className="h-72 pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} tickFormatter={(v) => `${(v/1000000).toFixed(1)}M`} />
                <Tooltip 
                  formatter={(val: number | string | undefined) => [fmt(Number(val || 0)), 'Faturação Mensal']}
                  contentStyle={{ backgroundColor: '#0f172a', borderRadius: '16px', color: '#fff', border: 'none', padding: '12px' }}
                />
                <Bar dataKey="revenue" fill="#10b981" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Badges highlights below chart */}
          <div className="flex items-center justify-between pt-2 text-xs border-t border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-bold">
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
              <span>Melhor Mês: {monthlyData.find(m => m.revenue === maxMonthly)?.month || 'Agosto'} ({fmt(maxMonthly)})</span>
            </div>
            <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 font-medium">
              <span className="w-2 h-2 rounded-full bg-amber-500"></span>
              <span>Pior Mês: {monthlyData.find(m => m.revenue === minMonthly)?.month || 'Janeiro'}</span>
            </div>
          </div>
        </div>

      </div>

      {/* Section 2: Relatório de Faturação e Documentos Emitidos */}
      <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-6">
        <div>
          <h3 className="text-base font-black text-slate-900 dark:text-white uppercase tracking-tight flex items-center gap-2">
            <FileText className="w-5 h-5 text-indigo-500" /> Relatório de Documentos Fiscais & Faturação
          </h3>
          <p className="text-xs font-medium text-slate-400 mt-0.5">
            Distribuição de Faturas (FT/FR), Recibos (RC), Proformas (PP) e Notas de Crédito (NC)
          </p>
        </div>

        {/* Document Counters Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-700/60 space-y-2">
            <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
              <span className="text-[10px] font-extrabold uppercase">Faturas (FT / FR)</span>
              <FileCheck className="w-4 h-4 text-blue-500" />
            </div>
            <p className="text-2xl font-black text-slate-900 dark:text-white">
              {docStats.invoicesCount} Emitidas
            </p>
            <span className="text-[10px] font-bold text-blue-600 dark:text-blue-400">Com certificação AGT</span>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-700/60 space-y-2">
            <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
              <span className="text-[10px] font-extrabold uppercase">Recibos (RC)</span>
              <Receipt className="w-4 h-4 text-emerald-500" />
            </div>
            <p className="text-2xl font-black text-slate-900 dark:text-white">
              {docStats.receiptsCount} Liquidados
            </p>
            <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400">Comprovativos validados</span>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-700/60 space-y-2">
            <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
              <span className="text-[10px] font-extrabold uppercase">Proformas (PP)</span>
              <FileText className="w-4 h-4 text-amber-500" />
            </div>
            <p className="text-2xl font-black text-slate-900 dark:text-white">
              {docStats.proformasCount} Cotações
            </p>
            <span className="text-[10px] font-bold text-amber-600 dark:text-amber-400">Em negociação</span>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-700/60 space-y-2">
            <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
              <span className="text-[10px] font-extrabold uppercase">Notas de Crédito (NC)</span>
              <AlertTriangle className="w-4 h-4 text-rose-500" />
            </div>
            <p className="text-2xl font-black text-slate-900 dark:text-white">
              {docStats.creditNotesCount} Anulações
            </p>
            <span className="text-[10px] font-bold text-rose-600 dark:text-rose-400">Ajustes contabilísticos</span>
          </div>

        </div>

        {/* Total Financial Document Summary Bar */}
        <div className="p-4 rounded-2xl bg-gradient-to-r from-slate-900 to-slate-800 text-white flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400">
              Montante Total Documentado
            </span>
            <p className="text-2xl font-black text-white">
              {fmt(docStats.totalIssued)}
            </p>
          </div>

          <div className="flex items-center gap-6 text-xs font-bold">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-emerald-400"></div>
              <div>
                <span className="text-slate-400 text-[10px] block">PAGO / RECEBIDO</span>
                <span className="text-emerald-400 text-sm font-black">{fmt(docStats.totalPaid)}</span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-amber-400"></div>
              <div>
                <span className="text-slate-400 text-[10px] block">PENDENTE / CRÉDITO</span>
                <span className="text-amber-400 text-sm font-black">{fmt(docStats.totalPending)}</span>
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* Section 3: Análise de Métodos de Pagamento */}
      <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-6">
        <div>
          <h3 className="text-base font-black text-slate-900 dark:text-white uppercase tracking-tight flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-purple-500" /> Análise de Métodos de Pagamento (Numerário, Transferência & TPA)
          </h3>
          <p className="text-xs font-medium text-slate-400 mt-0.5">
            Divisão do fluxo de caixa por meio de pagamento escolhido pelos clientes
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-center">
          
          {/* Donut Chart */}
          <div className="h-56 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie 
                  data={paymentMethods} 
                  dataKey="amount" 
                  nameKey="method" 
                  cx="50%" 
                  cy="50%" 
                  innerRadius={55} 
                  outerRadius={85} 
                  paddingAngle={4}
                >
                  {paymentMethods.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={PAYMENT_COLORS[index % PAYMENT_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(val: number | string | undefined) => [fmt(Number(val || 0)), 'Total']} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Payment Method Cards */}
          <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-3 gap-4">
            
            {paymentMethods.map((pm, idx) => {
              const iconMap: Record<string, any> = {
                'Dinheiro': Wallet,
                'Transferência': Building2,
                'Multicaixa': Smartphone
              };
              const Icon = iconMap[pm.method] || CreditCard;
              const color = PAYMENT_COLORS[idx % PAYMENT_COLORS.length];

              return (
                <div 
                  key={pm.method}
                  className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-700/60 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-extrabold text-xs text-slate-800 dark:text-white uppercase">
                      {pm.method}
                    </span>
                    <div 
                      className="w-8 h-8 rounded-xl flex items-center justify-center text-white"
                      style={{ backgroundColor: color }}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                  </div>

                  <div>
                    <p className="text-xl font-black text-slate-900 dark:text-white">
                      {fmt(pm.amount)}
                    </p>
                    <div className="flex items-center justify-between text-xs mt-1">
                      <span className="font-semibold text-slate-400">{pm.transactionsCount} operações</span>
                      <span className="font-black" style={{ color: color }}>{pm.percent}%</span>
                    </div>
                  </div>

                  {/* Progress bar */}
                  <div className="w-full bg-slate-200 dark:bg-slate-700 h-1.5 rounded-full overflow-hidden">
                    <div 
                      className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${pm.percent}%`, backgroundColor: color }}
                    ></div>
                  </div>
                </div>
              );
            })}

          </div>

        </div>
      </div>

    </div>
  );
};

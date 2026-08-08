import React from 'react';
import { 
  TrendingUp, 
  DollarSign, 
  ShieldCheck, 
  Wallet, 
  Users, 
  ArrowUpRight, 
  ArrowDownRight, 
  Building2, 
  AlertCircle,
  CreditCard,
  Landmark
} from 'lucide-react';
import { DashboardData, UserAccessRole } from './types';

interface Props {
  data: DashboardData;
  role: UserAccessRole;
}

export const ExecutiveSummary: React.FC<Props> = ({ data, role }) => {
  const isSeller = role === 'SELLER';
  const isAccountant = role === 'ACCOUNTANT';

  return (
    <div className="space-y-6">
      
      {/* Top 5 KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        
        {/* KPI 1: RECEITA TOTAL */}
        {(!isSeller || role === 'SUPER_ADMIN') && (
          <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm relative overflow-hidden flex flex-col justify-between">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                RECEITA TOTAL
              </span>
              <div className="w-8 h-8 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 flex items-center justify-center font-bold">
                <DollarSign className="w-4 h-4" />
              </div>
            </div>

            <div>
              <h3 className="text-xl lg:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                {data.revenue.toLocaleString('pt-AO', { minimumFractionDigits: 2 })} <span className="text-xs text-slate-400">{data.currency}</span>
              </h3>
              
              <div className="flex items-center gap-1.5 mt-2">
                <span className="inline-flex items-center text-[10px] font-black px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-600">
                  <ArrowUpRight className="w-3 h-3 mr-0.5" /> +{data.revenueGrowthPercent}%
                </span>
                <span className="text-[10px] font-semibold text-slate-400">vs mês anterior</span>
              </div>
            </div>
          </div>
        )}

        {/* KPI 2: LUCRO BRUTO */}
        {(!isSeller || role === 'SUPER_ADMIN') && (
          <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm relative overflow-hidden flex flex-col justify-between">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                LUCRO BRUTO
              </span>
              <div className="w-8 h-8 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 flex items-center justify-center font-bold">
                <TrendingUp className="w-4 h-4" />
              </div>
            </div>

            <div>
              <h3 className="text-xl lg:text-2xl font-black text-emerald-600 dark:text-emerald-400 tracking-tight">
                {data.grossProfit.toLocaleString('pt-AO', { minimumFractionDigits: 2 })} <span className="text-xs text-slate-400">{data.currency}</span>
              </h3>

              <div className="flex items-center gap-1.5 mt-2">
                <span className="inline-flex items-center text-[10px] font-black px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-600">
                  {data.grossProfitMarginPercent}% Margem
                </span>
                <span className="text-[10px] font-semibold text-slate-400">Receita - CMV</span>
              </div>
            </div>
          </div>
        )}

        {/* KPI 3: LUCRO LÍQUIDO */}
        {(!isSeller || role === 'SUPER_ADMIN') && (
          <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-emerald-500/30 dark:border-emerald-500/20 shadow-sm relative overflow-hidden flex flex-col justify-between bg-gradient-to-br from-emerald-500/[0.03] to-transparent">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                LUCRO LÍQUIDO
              </span>
              <div className="w-8 h-8 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold shadow-sm">
                <ShieldCheck className="w-4 h-4" />
              </div>
            </div>

            <div>
              <h3 className="text-xl lg:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                {data.netProfit.toLocaleString('pt-AO', { minimumFractionDigits: 2 })} <span className="text-xs text-slate-400">{data.currency}</span>
              </h3>

              <div className="flex items-center gap-1.5 mt-2">
                <span className="inline-flex items-center text-[10px] font-black px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-600">
                  {data.netProfitMarginPercent}% Margem Líq.
                </span>
                <span className="text-[10px] font-semibold text-slate-400">Pós custos & RH</span>
              </div>
            </div>
          </div>
        )}

        {/* KPI 4: CAIXA ATUAL / TESOURARIA */}
        {(!isSeller || role === 'SUPER_ADMIN') && (
          <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm relative overflow-hidden flex flex-col justify-between">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                TESOURARIA
              </span>
              <div className="w-8 h-8 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 flex items-center justify-center font-bold">
                <Wallet className="w-4 h-4" />
              </div>
            </div>

            <div>
              <h3 className="text-xl lg:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                {data.treasuryBalance.toLocaleString('pt-AO', { minimumFractionDigits: 2 })} <span className="text-xs text-slate-400">{data.currency}</span>
              </h3>

              <div className="flex items-center gap-2 mt-2 text-[10px] font-bold text-slate-400">
                <span className="text-blue-600 flex items-center gap-1">
                  <Landmark className="w-3 h-3" /> {(data.bankBalance / 1000000).toFixed(1)}M Kz Banco
                </span>
                <span>•</span>
                <span className="text-emerald-600 flex items-center gap-1">
                  <CreditCard className="w-3 h-3" /> {(data.cashBalance / 1000000).toFixed(1)}M Kz Caixa
                </span>
              </div>
            </div>
          </div>
        )}

        {/* KPI 5: CLIENTES */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm relative overflow-hidden flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
              BASE CLIENTES
            </span>
            <div className="w-8 h-8 rounded-xl bg-purple-50 dark:bg-purple-950/60 text-purple-600 flex items-center justify-center font-bold">
              <Users className="w-4 h-4" />
            </div>
          </div>

          <div>
            <h3 className="text-xl lg:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
              {data.customers.total} <span className="text-xs text-slate-400">Clientes</span>
            </h3>

            <div className="flex items-center gap-2 mt-2 text-[10px] font-bold">
              <span className="text-emerald-600">+{data.customers.newThisMonth} Novos</span>
              <span className="text-slate-300">•</span>
              <span className="text-amber-600">{data.customers.defaulting} Pendentes</span>
            </div>
          </div>
        </div>

      </div>

      {/* Formula & Enterprise Calculation Card Banner */}
      <div className="p-4 bg-slate-900 text-white rounded-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-xs">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center font-black shrink-0">
            BI
          </div>
          <div>
            <p className="font-extrabold text-slate-200 uppercase tracking-wider">
              Fórmula de Apuração DRE TIWELLA ERP
            </p>
            <p className="text-slate-400 text-[11px] font-mono mt-0.5">
              Receita ({data.revenue.toLocaleString()} Kz) - CMV (6.2M Kz) - Despesas ({data.totalExpenses.toLocaleString()} Kz) - Folha & Comissões ({ (data.totalSalaries + data.totalCommissions).toLocaleString() } Kz) = <strong className="text-emerald-400">{data.netProfit.toLocaleString()} Kz Lucro Líquido</strong>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-400 font-extrabold text-[10px] uppercase tracking-wider">
            Margem Bruta {data.grossProfitMarginPercent}%
          </span>
          <span className="px-3 py-1 rounded-full bg-blue-500/20 text-blue-400 font-extrabold text-[10px] uppercase tracking-wider">
            EBITDA Operacional OK
          </span>
        </div>
      </div>

    </div>
  );
};

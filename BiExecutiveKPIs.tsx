import React from 'react';
import { 
  TrendingUp, 
  DollarSign, 
  AlertCircle, 
  Users, 
  ArrowUpRight, 
  ArrowDownRight,
  ShieldCheck,
  UserCheck,
  Clock
} from 'lucide-react';

interface BiExecutiveKPIsProps {
  grossRevenue: number;
  revenueGrowth: number;
  netProfit: number;
  netMargin: number;
  accountsReceivable: number;
  debtorClientsCount: number;
  overdueAmount: number;
  activeClientsCount: number;
  newClientsCount: number;
  recurringClientsCount: number;
  currency: string;
}

export const BiExecutiveKPIs: React.FC<BiExecutiveKPIsProps> = ({
  grossRevenue,
  revenueGrowth,
  netProfit,
  netMargin,
  accountsReceivable,
  debtorClientsCount,
  overdueAmount,
  activeClientsCount,
  newClientsCount,
  recurringClientsCount,
  currency
}) => {
  const fmt = (val: number) => `${val.toLocaleString('pt-AO', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${currency}`;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
      
      {/* KPI 1: Faturamento Bruto */}
      <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group">
        <div className="absolute top-0 left-0 w-2 h-full bg-blue-500"></div>
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Faturamento Bruto
          </span>
          <div className="w-10 h-10 rounded-2xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 flex items-center justify-center">
            <TrendingUp className="w-5 h-5" />
          </div>
        </div>

        <div className="mt-4 space-y-1">
          <p className="text-2xl lg:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
            {fmt(grossRevenue)}
          </p>
          <div className="flex items-center gap-2 pt-1">
            <span className={`inline-flex items-center gap-1 text-xs font-bold px-2.5 py-0.5 rounded-full ${
              revenueGrowth >= 0 
                ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400' 
                : 'bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400'
            }`}>
              {revenueGrowth >= 0 ? <ArrowUpRight className="w-3.5 h-3.5" /> : <ArrowDownRight className="w-3.5 h-3.5" />}
              {revenueGrowth >= 0 ? `+${revenueGrowth}%` : `${revenueGrowth}%`}
            </span>
            <span className="text-[11px] font-semibold text-slate-400">
              vs período anterior
            </span>
          </div>
        </div>

        <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/60 flex items-center justify-between text-[11px]">
          <span className="font-semibold text-slate-500 dark:text-slate-400">Fluxo Operacional</span>
          <span className="font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5" /> Faturado em Tempo Real
          </span>
        </div>
      </div>

      {/* KPI 2: Lucro Líquido Real */}
      <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group">
        <div className="absolute top-0 left-0 w-2 h-full bg-emerald-500"></div>
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Lucro Líquido Real
          </span>
          <div className="w-10 h-10 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
            <DollarSign className="w-5 h-5" />
          </div>
        </div>

        <div className="mt-4 space-y-1">
          <p className="text-2xl lg:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
            {fmt(netProfit)}
          </p>
          <div className="flex items-center gap-2 pt-1">
            <span className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300">
              {netMargin}% Margem Líquida
            </span>
          </div>
        </div>

        <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/60 flex items-center justify-between text-[11px]">
          <span className="font-semibold text-slate-500 dark:text-slate-400">Custo Total Deduzido</span>
          <span className="font-bold text-slate-700 dark:text-slate-300">
            {fmt(grossRevenue - netProfit)}
          </span>
        </div>
      </div>

      {/* KPI 3: Contas a Receber / Dívidas */}
      <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group">
        <div className="absolute top-0 left-0 w-2 h-full bg-amber-500"></div>
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Contas a Receber
          </span>
          <div className="w-10 h-10 rounded-2xl bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 flex items-center justify-center">
            <AlertCircle className="w-5 h-5" />
          </div>
        </div>

        <div className="mt-4 space-y-1">
          <p className="text-2xl lg:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
            {fmt(accountsReceivable)}
          </p>
          <div className="flex items-center gap-2 pt-1">
            <span className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400">
              <Clock className="w-3.5 h-3.5" /> {debtorClientsCount} Cliente(s) Pendente(s)
            </span>
          </div>
        </div>

        <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/60 flex items-center justify-between text-[11px]">
          <span className="font-semibold text-slate-500 dark:text-slate-400">Total Vencido Atrasado</span>
          <span className="font-bold text-rose-600 dark:text-rose-400">
            {fmt(overdueAmount)}
          </span>
        </div>
      </div>

      {/* KPI 4: Clientes Ativos */}
      <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group">
        <div className="absolute top-0 left-0 w-2 h-full bg-indigo-500"></div>
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Clientes Ativos
          </span>
          <div className="w-10 h-10 rounded-2xl bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
            <Users className="w-5 h-5" />
          </div>
        </div>

        <div className="mt-4 space-y-1">
          <p className="text-2xl lg:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
            {activeClientsCount} Clientes
          </p>
          <div className="flex items-center gap-2 pt-1">
            <span className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400">
              <UserCheck className="w-3.5 h-3.5" /> +{newClientsCount} Novos Registos
            </span>
          </div>
        </div>

        <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/60 flex items-center justify-between text-[11px]">
          <span className="font-semibold text-slate-500 dark:text-slate-400">Taxa de Recorrência</span>
          <span className="font-bold text-slate-700 dark:text-slate-300">
            {recurringClientsCount} Recorrentes
          </span>
        </div>
      </div>

    </div>
  );
};

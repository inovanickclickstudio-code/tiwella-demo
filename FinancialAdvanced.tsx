import React from 'react';
import { 
  ArrowUpRight, 
  ArrowDownLeft, 
  DollarSign, 
  Clock, 
  AlertCircle, 
  Building, 
  Receipt,
  FileCheck2,
  CalendarCheck
} from 'lucide-react';
import { DashboardData } from './types';

interface Props {
  data: DashboardData;
  onSendReminder?: (clientName: string) => void;
}

export const FinancialAdvanced: React.FC<Props> = ({ data, onSendReminder }) => {
  const totalInflows = data.cashFlow.inflows.reduce((acc, i) => acc + i.amount, 0);
  const totalOutflows = data.cashFlow.outflows.reduce((acc, i) => acc + i.amount, 0);
  const netCashFlow = totalInflows - totalOutflows;

  return (
    <div className="space-y-6">
      
      {/* Fluxo de Caixa Overview Banner */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
          <div>
            <h3 className="font-black text-lg text-slate-900 dark:text-white uppercase tracking-tight flex items-center gap-2">
              <DollarSign className="w-5 h-5 text-emerald-500" />
              Demonstrativo de Fluxo de Caixa (Entradas vs Saídas)
            </h3>
            <p className="text-xs text-slate-400">Posição financeira consolidada da tesouraria do mês atual</p>
          </div>

          <div className="text-right">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">
              SALDO OPERACIONAL LÍQUIDO
            </span>
            <span className="text-2xl font-black text-emerald-600 dark:text-emerald-400">
              +{netCashFlow.toLocaleString('pt-AO', { minimumFractionDigits: 2 })} Kz
            </span>
          </div>
        </div>

        {/* Inflows vs Outflows Columns */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* Entradas */}
          <div className="bg-emerald-500/5 dark:bg-emerald-950/20 rounded-2xl p-5 border border-emerald-500/20 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black text-emerald-700 dark:text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                <ArrowUpRight className="w-4 h-4" /> ENTRADAS DE CAIXA
              </span>
              <span className="font-black text-emerald-600 dark:text-emerald-400 text-sm">
                +{totalInflows.toLocaleString('pt-AO')} Kz
              </span>
            </div>

            <div className="space-y-2.5">
              {data.cashFlow.inflows.map((item, idx) => (
                <div key={idx} className="flex items-center justify-between text-xs bg-white dark:bg-slate-900 p-3 rounded-xl border border-emerald-500/10">
                  <span className="font-bold text-slate-800 dark:text-slate-200">{item.category}</span>
                  <span className="font-extrabold text-emerald-600 dark:text-emerald-400">+{item.amount.toLocaleString('pt-AO')} Kz</span>
                </div>
              ))}
            </div>
          </div>

          {/* Saídas */}
          <div className="bg-rose-500/5 dark:bg-rose-950/20 rounded-2xl p-5 border border-rose-500/20 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black text-rose-700 dark:text-rose-400 uppercase tracking-wider flex items-center gap-1.5">
                <ArrowDownLeft className="w-4 h-4" /> SAÍDAS DE CAIXA
              </span>
              <span className="font-black text-rose-600 dark:text-rose-400 text-sm">
                -{totalOutflows.toLocaleString('pt-AO')} Kz
              </span>
            </div>

            <div className="space-y-2.5">
              {data.cashFlow.outflows.map((item, idx) => (
                <div key={idx} className="flex items-center justify-between text-xs bg-white dark:bg-slate-900 p-3 rounded-xl border border-rose-500/10">
                  <span className="font-bold text-slate-800 dark:text-slate-200">{item.category}</span>
                  <span className="font-extrabold text-rose-600 dark:text-rose-400">-{item.amount.toLocaleString('pt-AO')} Kz</span>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>

      {/* Contas a Receber & Contas a Pagar Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Contas a Receber */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <div>
              <h3 className="font-black text-base text-slate-900 dark:text-white uppercase tracking-tight flex items-center gap-2">
                <Receipt className="w-4 h-4 text-blue-500" />
                Contas a Receber
              </h3>
              <p className="text-xs text-slate-400">Clientes pendentes e faturas a emitir cobrança</p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-[10px] font-black uppercase text-slate-400 tracking-wider">
                  <th className="p-4">CLIENTE</th>
                  <th className="p-4 text-right">VALOR</th>
                  <th className="p-4 text-center">VENCIMENTO</th>
                  <th className="p-4 text-center">STATUS</th>
                  <th className="p-4 text-center">ACÇÃO</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-semibold text-slate-700 dark:text-slate-200">
                {data.accountsReceivable.map((rec, idx) => (
                  <tr key={idx} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="p-4 font-extrabold text-slate-900 dark:text-white">
                      {rec.clientName}
                    </td>
                    <td className="p-4 text-right font-black text-blue-600 dark:text-blue-400">
                      {rec.amount.toLocaleString('pt-AO')} Kz
                    </td>
                    <td className="p-4 text-center font-mono font-bold text-slate-500">
                      {rec.dueDate}
                    </td>
                    <td className="p-4 text-center">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase ${
                        rec.status === 'VENCIDO'
                          ? 'bg-rose-500/10 text-rose-600 border border-rose-500/30'
                          : 'bg-blue-500/10 text-blue-600 border border-blue-500/30'
                      }`}>
                        {rec.status}
                      </span>
                    </td>
                    <td className="p-4 text-center">
                      <button
                        onClick={() => onSendReminder && onSendReminder(rec.clientName)}
                        className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-[10px] font-extrabold uppercase cursor-pointer shadow-xs"
                      >
                        Cobrar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Contas a Pagar */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <div>
              <h3 className="font-black text-base text-slate-900 dark:text-white uppercase tracking-tight flex items-center gap-2">
                <FileCheck2 className="w-4 h-4 text-rose-500" />
                Contas a Pagar
              </h3>
              <p className="text-xs text-slate-400">Compromissos de fornecedores e custos fixos do mês</p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-[10px] font-black uppercase text-slate-400 tracking-wider">
                  <th className="p-4">CREDOR / FORNECEDOR</th>
                  <th className="p-4 text-center">CATEGORIA</th>
                  <th className="p-4 text-right">VALOR</th>
                  <th className="p-4 text-center">DATA VENCIMENTO</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-semibold text-slate-700 dark:text-slate-200">
                {data.accountsPayable.map((pay, idx) => (
                  <tr key={idx} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="p-4 font-extrabold text-slate-900 dark:text-white">
                      {pay.supplierName}
                    </td>
                    <td className="p-4 text-center">
                      <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 font-extrabold text-[10px] text-slate-600 dark:text-slate-300">
                        {pay.category}
                      </span>
                    </td>
                    <td className="p-4 text-right font-black text-rose-600 dark:text-rose-400">
                      -{pay.amount.toLocaleString('pt-AO')} Kz
                    </td>
                    <td className="p-4 text-center font-mono font-bold text-slate-500">
                      {pay.dueDate}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>

    </div>
  );
};

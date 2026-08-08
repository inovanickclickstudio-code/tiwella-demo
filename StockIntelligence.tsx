import React from 'react';
import { 
  Boxes, 
  AlertTriangle, 
  Clock, 
  TrendingDown, 
  CheckCircle2, 
  RefreshCw, 
  ShoppingBag,
  Zap
} from 'lucide-react';
import { DashboardData } from './types';

interface Props {
  data: DashboardData;
  onOrderStock?: (productName: string) => void;
}

export const StockIntelligence: React.FC<Props> = ({ data, onOrderStock }) => {
  return (
    <div className="space-y-6">
      
      {/* 4 Inventory Health Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-rose-500/30 dark:border-rose-500/20 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] font-black text-rose-600 dark:text-rose-400 uppercase tracking-widest block">
              PRODUTOS CRÍTICOS
            </span>
            <p className="text-2xl font-black text-slate-900 dark:text-white">
              {data.stockAlerts.filter(a => a.status === 'CRITICO').length} Itens
            </p>
            <span className="text-[10px] font-bold text-slate-400">Ruptura iminente</span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-rose-50 dark:bg-rose-950/60 text-rose-600 flex items-center justify-center font-bold">
            <AlertTriangle className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-amber-500/30 dark:border-amber-500/20 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] font-black text-amber-600 dark:text-amber-400 uppercase tracking-widest block">
              EM ALERTA DE REPOSIÇÃO
            </span>
            <p className="text-2xl font-black text-slate-900 dark:text-white">
              {data.stockAlerts.filter(a => a.status === 'ALERTA').length} Itens
            </p>
            <span className="text-[10px] font-bold text-slate-400">Abaixo do stock mínimo</span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 flex items-center justify-center font-bold">
            <Clock className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">
              PRODUTOS COM BAIXA ROTAÇÃO
            </span>
            <p className="text-2xl font-black text-slate-900 dark:text-white">
              1 Item
            </p>
            <span className="text-[10px] font-bold text-slate-400">Sem vendas há +40 dias</span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 flex items-center justify-center font-bold">
            <TrendingDown className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-emerald-500/30 dark:border-emerald-500/20 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] font-black text-emerald-600 dark:text-emerald-400 uppercase tracking-widest block">
              SAÚDE GERAL DO ESTOQUE
            </span>
            <p className="text-2xl font-black text-emerald-600 dark:text-emerald-400">
              92.4%
            </p>
            <span className="text-[10px] font-bold text-slate-400">Nível de serviço de atendimento</span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 flex items-center justify-center font-bold">
            <CheckCircle2 className="w-6 h-6" />
          </div>
        </div>

      </div>

      {/* Previsão de Reposição & Algoritmo de Ruptura */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-rose-500/10 text-rose-600 flex items-center justify-center font-bold">
              <Zap className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-black text-base text-slate-900 dark:text-white uppercase tracking-tight">
                Previsão de Reposição & Rotação de Inventário
              </h3>
              <p className="text-xs text-slate-400">Algoritmo preditivo de demanda diária e dias restantes para ruptura</p>
            </div>
          </div>

          <span className="px-3 py-1 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl font-bold text-xs flex items-center gap-2">
            <RefreshCw className="w-3.5 h-3.5 text-blue-500 animate-spin" />
            Atualizado em tempo real
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-[10px] font-black uppercase text-slate-400 tracking-wider">
                <th className="p-4">PRODUTO</th>
                <th className="p-4 text-center">CONSUMO MÉDIO DIÁRIO</th>
                <th className="p-4 text-center">STOCK ATUAL</th>
                <th className="p-4 text-center">MÍNIMO EXIGIDO</th>
                <th className="p-4 text-center">PREVISÃO RUPTURA</th>
                <th className="p-4 text-center">STATUS</th>
                <th className="p-4 text-center">ACÇÃO RECOMENDADA</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-semibold text-slate-700 dark:text-slate-200">
              {data.stockAlerts.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  <td className="p-4 font-extrabold text-slate-900 dark:text-white">
                    {item.product}
                  </td>
                  <td className="p-4 text-center font-bold text-slate-600 dark:text-slate-400">
                    {item.dailyConsumption} un/dia
                  </td>
                  <td className="p-4 text-center font-black text-slate-900 dark:text-white">
                    {item.stock} un
                  </td>
                  <td className="p-4 text-center font-bold text-slate-400">
                    {item.minStock} un
                  </td>
                  <td className="p-4 text-center font-black">
                    <span className={item.daysUntilDepletion < 1 ? 'text-rose-600 dark:text-rose-400 animate-pulse' : 'text-amber-600'}>
                      {item.daysUntilDepletion < 1 ? 'Hoje (< 24h)' : `${item.daysUntilDepletion} dias`}
                    </span>
                  </td>
                  <td className="p-4 text-center">
                    <span className={`px-3 py-1 rounded-full text-[10px] font-extrabold uppercase ${
                      item.status === 'CRITICO'
                        ? 'bg-rose-500/10 text-rose-600 border border-rose-500/30'
                        : 'bg-amber-500/10 text-amber-600 border border-amber-500/30'
                    }`}>
                      {item.status}
                    </span>
                  </td>
                  <td className="p-4 text-center">
                    <button
                      onClick={() => onOrderStock && onOrderStock(item.product)}
                      className="px-3 py-1.5 bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 text-white rounded-xl text-[10px] font-extrabold uppercase tracking-wider flex items-center gap-1.5 mx-auto cursor-pointer shadow-sm"
                    >
                      <ShoppingBag className="w-3.5 h-3.5 text-amber-400" />
                      <span>Emitir Pedido</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};

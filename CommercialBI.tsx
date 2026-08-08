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
  CartesianGrid, 
  Legend 
} from 'recharts';
import { Award, TrendingUp, Package, Users, Percent, Sparkles, Target } from 'lucide-react';
import { DashboardData } from './types';

interface Props {
  data: DashboardData;
}

export const CommercialBI: React.FC<Props> = ({ data }) => {
  return (
    <div className="space-y-6">
      
      {/* Charts Grid - 2 Columns */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Chart 1: Evolução de Vendas, Lucro e Despesas (AreaChart) */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-black text-slate-900 dark:text-white uppercase tracking-tight flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-blue-500" />
                Evolução Financeira Comercial
              </h3>
              <p className="text-xs font-semibold text-slate-400">
                Receita Bruta vs Lucro Líquido vs Despesas Operacionais
              </p>
            </div>
            <span className="px-2.5 py-1 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 font-extrabold text-[10px]">
              2026 YTD
            </span>
          </div>

          <div className="h-72 pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.salesTrend}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorNetProfit" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" opacity={0.5} />
                <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} tickFormatter={(v) => `${(v / 1000000).toFixed(1)}M Kz`} />
                <Tooltip 
                  formatter={(val: number | string | undefined, name: string | number | undefined) => [
                    `${Number(val || 0).toLocaleString('pt-AO')} Kz`, 
                    name === 'revenue' ? 'Receita Total' : name === 'netProfit' ? 'Lucro Líquido' : 'Despesas'
                  ]}
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1)', backgroundColor: '#0f172a', color: '#fff' }}
                />
                <Legend />
                <Area type="monotone" name="Receita Total" dataKey="revenue" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorRevenue)" />
                <Area type="monotone" name="Lucro Líquido" dataKey="netProfit" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorNetProfit)" />
                <Area type="monotone" name="Despesas" dataKey="expenses" stroke="#f43f5e" strokeWidth={2} strokeDasharray="3 3" fill="none" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Comparação Mensal de Faturamento (BarChart) */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-black text-slate-900 dark:text-white uppercase tracking-tight flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-500" />
                Comparativo Mensal de Lucratividade
              </h3>
              <p className="text-xs font-semibold text-slate-400">
                Análise comparativa mês a mês do Lucro Bruto vs Margem
              </p>
            </div>
            <span className="px-2.5 py-1 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 font-extrabold text-[10px]">
              Evolutivo
            </span>
          </div>

          <div className="h-72 pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.salesTrend}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" opacity={0.5} />
                <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} tickFormatter={(v) => `${(v / 1000000).toFixed(1)}M Kz`} />
                <Tooltip 
                  formatter={(val: number | string | undefined, name: string | number | undefined) => [
                    `${Number(val || 0).toLocaleString('pt-AO')} Kz`, 
                    name === 'grossProfit' ? 'Lucro Bruto' : 'Receita'
                  ]}
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1)', backgroundColor: '#0f172a', color: '#fff' }}
                />
                <Bar name="Receita" dataKey="revenue" fill="#3b82f6" radius={[6, 6, 0, 0]} />
                <Bar name="Lucro Bruto" dataKey="grossProfit" fill="#10b981" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* Top Products & Seller Ranking Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Produtos Mais Rentáveis */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-amber-500/10 text-amber-600 flex items-center justify-center font-bold">
                <Package className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-black text-base text-slate-900 dark:text-white uppercase tracking-tight">
                  Produtos Mais Rentáveis
                </h3>
                <p className="text-xs text-slate-400">Ranking por Lucro Absoluto e Margem (%)</p>
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-[10px] font-black uppercase text-slate-400 tracking-wider">
                  <th className="p-4">PRODUTO</th>
                  <th className="p-4 text-center">QTD VENDIDA</th>
                  <th className="p-4 text-right">RECEITA</th>
                  <th className="p-4 text-right">LUCRO GERADO</th>
                  <th className="p-4 text-center">MARGEM</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-semibold text-slate-700 dark:text-slate-200">
                {data.topProducts.map((prod, idx) => (
                  <tr key={prod.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="p-4 font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 text-[10px] font-black flex items-center justify-center">
                        {idx + 1}
                      </span>
                      <span className="truncate max-w-[180px]">{prod.name}</span>
                    </td>
                    <td className="p-4 text-center font-bold">{prod.soldQty} un</td>
                    <td className="p-4 text-right font-bold">{prod.revenue.toLocaleString('pt-AO')} Kz</td>
                    <td className="p-4 text-right font-black text-emerald-600 dark:text-emerald-400">
                      +{prod.profit.toLocaleString('pt-AO')} Kz
                    </td>
                    <td className="p-4 text-center">
                      <span className="px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-600 font-black text-[10px]">
                        {prod.margin}%
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Performance dos Vendedores */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-blue-500/10 text-blue-600 flex items-center justify-center font-bold">
                <Award className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-black text-base text-slate-900 dark:text-white uppercase tracking-tight">
                  Performance da Equipa Comercial
                </h3>
                <p className="text-xs text-slate-400">Atingimento de Meta, Conversão e Comissões</p>
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-[10px] font-black uppercase text-slate-400 tracking-wider">
                  <th className="p-4">VENDEDOR</th>
                  <th className="p-4 text-right">TOTAL VENDIDO</th>
                  <th className="p-4 text-center">META (%)</th>
                  <th className="p-4 text-center">CONVERSÃO</th>
                  <th className="p-4 text-right">COMISSÃO</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-semibold text-slate-700 dark:text-slate-200">
                {data.sellerRanking.map((seller, idx) => (
                  <tr key={`${seller.name}-${idx}`} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="p-4 font-black text-slate-900 dark:text-white flex items-center gap-2">
                      <span>{seller.rank === 1 ? '🥇' : seller.rank === 2 ? '🥈' : seller.rank === 3 ? '🥉' : `#${seller.rank}`}</span>
                      <span>{seller.name}</span>
                    </td>
                    <td className="p-4 text-right font-bold text-slate-900 dark:text-white">
                      {seller.salesVolume.toLocaleString('pt-AO')} Kz
                    </td>
                    <td className="p-4 text-center">
                      <span className={`px-2.5 py-1 rounded-lg text-[10px] font-black ${
                        seller.achievementPercent >= 100 
                          ? 'bg-emerald-500/10 text-emerald-600' 
                          : 'bg-amber-500/10 text-amber-600'
                      }`}>
                        {seller.achievementPercent}%
                      </span>
                    </td>
                    <td className="p-4 text-center font-bold text-slate-500">
                      {seller.conversionRate}%
                    </td>
                    <td className="p-4 text-right font-black text-blue-600 dark:text-blue-400">
                      {seller.commission.toLocaleString('pt-AO')} Kz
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

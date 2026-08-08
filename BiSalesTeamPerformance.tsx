import React, { useState } from 'react';
import { 
  Award, 
  Trophy, 
  Crown, 
  CheckCircle2, 
  TrendingUp, 
  Target, 
  Settings2, 
  X,
  Check,
  Calendar,
  Zap
} from 'lucide-react';
import { useERP } from '../../context/ERPContext';

export interface SalesTeamBIItem {
  position: number;
  id: string;
  name: string;
  role: string;
  salesCount: number;
  totalAmount: number;
  targetPercent: number;
  monthlyTarget?: number;
  monthlyAchieved?: number;
  monthlyPercent?: number;
  annualTarget?: number;
  annualAchieved?: number;
  annualPercent?: number;
  goalAchieved: boolean;
  commissionAmount: number;
}

interface BiSalesTeamPerformanceProps {
  sellers: SalesTeamBIItem[];
  currency: string;
}

export const BiSalesTeamPerformance: React.FC<BiSalesTeamPerformanceProps> = ({
  sellers,
  currency
}) => {
  const { updateSellerTargets } = useERP();
  const fmt = (val: number) => `${val.toLocaleString('pt-AO')} ${currency}`;

  // Edit Target Modal state
  const [editingSeller, setEditingSeller] = useState<SalesTeamBIItem | null>(null);
  const [monthlyTargetInput, setMonthlyTargetInput] = useState<number>(3000000);
  const [annualTargetInput, setAnnualTargetInput] = useState<number>(36000000);

  const handleOpenEdit = (seller: SalesTeamBIItem) => {
    setEditingSeller(seller);
    setMonthlyTargetInput(seller.monthlyTarget || 3000000);
    setAnnualTargetInput(seller.annualTarget || 36000000);
  };

  const handleSaveTargets = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSeller) return;
    updateSellerTargets(editingSeller.id, monthlyTargetInput, annualTargetInput);
    setEditingSeller(null);
  };

  const top3 = sellers.slice(0, 3);
  const first = top3[0];
  const second = top3[1];
  const third = top3[2];

  return (
    <div className="space-y-6">
      
      {/* Podiums Header */}
      <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white p-8 rounded-3xl shadow-xl space-y-6">
        
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-700/60 pb-6">
          <div>
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-amber-400">
              PÓDIO COMERCIAL & RANKING DE DESEMPENHO
            </span>
            <h2 className="text-2xl font-black text-white mt-1">
              Top Vendedores e Atingimento de Metas (Mensal & Anual)
            </h2>
          </div>
          <div className="flex items-center gap-2 bg-amber-500/20 text-amber-300 px-4 py-2 rounded-2xl border border-amber-500/30 text-xs font-bold shrink-0">
            <Trophy className="w-4 h-4 text-amber-400" /> Líder do Mês: {first?.name || 'Super Admin'}
          </div>
        </div>

        {/* Podium Display Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2 items-end">
          
          {/* 2nd Place */}
          {second && (
            <div className="bg-slate-800/80 border border-slate-700 p-6 rounded-3xl flex flex-col items-center text-center space-y-3 relative overflow-hidden order-2 md:order-1">
              <div className="w-16 h-16 rounded-full bg-slate-700 text-slate-300 font-black text-2xl flex items-center justify-center border-2 border-slate-500 shadow-md">
                🥈
              </div>
              <span className="text-[10px] font-black uppercase text-slate-400">2º LUGAR</span>
              <p className="text-lg font-black text-white">{second.name}</p>
              <div className="w-full bg-slate-900/60 p-3 rounded-2xl space-y-1">
                <p className="text-sm font-black text-emerald-400">{fmt(second.totalAmount)}</p>
                <p className="text-[11px] font-bold text-slate-400">{second.salesCount} vendas realizadas</p>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <span className="px-2.5 py-1 rounded-full bg-blue-500/20 text-blue-300 font-bold">
                  Mensal: {second.monthlyPercent ?? second.targetPercent ?? 0}%
                </span>
                <span className="px-2.5 py-1 rounded-full bg-indigo-500/20 text-indigo-300 font-bold">
                  Anual: {second.annualPercent ?? 0}%
                </span>
              </div>
            </div>
          )}

          {/* 1st Place (Winner - Center Elevated) */}
          {first && (
            <div className="bg-gradient-to-b from-amber-500/20 to-amber-900/40 border-2 border-amber-500/60 p-7 rounded-3xl flex flex-col items-center text-center space-y-3 relative overflow-hidden order-1 md:order-2 shadow-2xl transform md:-translate-y-2">
              <div className="absolute top-3 right-3 text-amber-400">
                <Crown className="w-6 h-6" />
              </div>
              <div className="w-20 h-20 rounded-full bg-amber-500 text-slate-900 font-black text-3xl flex items-center justify-center border-4 border-amber-300 shadow-lg">
                🥇
              </div>
              <span className="text-[11px] font-black uppercase tracking-widest text-amber-400">1º LUGAR - CAMPEÃO</span>
              <p className="text-xl font-black text-white">{first.name}</p>
              <div className="w-full bg-slate-900/80 p-3.5 rounded-2xl space-y-1 border border-amber-500/30">
                <p className="text-lg font-black text-amber-300">{fmt(first.totalAmount)}</p>
                <p className="text-xs font-bold text-slate-300">{first.salesCount} vendas concluídas</p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2">
                <span className="px-3 py-1 rounded-full bg-amber-400 text-slate-900 text-xs font-black shadow-sm">
                  🏆 Meta Mensal: {first.monthlyPercent ?? first.targetPercent ?? 0}%
                </span>
                <span className="px-3 py-1 rounded-full bg-amber-500/30 text-amber-200 border border-amber-400/40 text-xs font-bold">
                  📅 Anual: {first.annualPercent ?? 0}%
                </span>
              </div>
            </div>
          )}

          {/* 3rd Place */}
          {third && (
            <div className="bg-slate-800/80 border border-slate-700 p-6 rounded-3xl flex flex-col items-center text-center space-y-3 relative overflow-hidden order-3">
              <div className="w-16 h-16 rounded-full bg-slate-700 text-amber-600 font-black text-2xl flex items-center justify-center border-2 border-amber-700 shadow-md">
                🥉
              </div>
              <span className="text-[10px] font-black uppercase text-slate-400">3º LUGAR</span>
              <p className="text-lg font-black text-white">{third.name}</p>
              <div className="w-full bg-slate-900/60 p-3 rounded-2xl space-y-1">
                <p className="text-sm font-black text-emerald-400">{fmt(third.totalAmount)}</p>
                <p className="text-[11px] font-bold text-slate-400">{third.salesCount} vendas realizadas</p>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <span className="px-2.5 py-1 rounded-full bg-blue-500/20 text-blue-300 font-bold">
                  Mensal: {third.monthlyPercent ?? third.targetPercent ?? 0}%
                </span>
                <span className="px-2.5 py-1 rounded-full bg-indigo-500/20 text-indigo-300 font-bold">
                  Anual: {third.annualPercent ?? 0}%
                </span>
              </div>
            </div>
          )}

        </div>

      </div>

      {/* Full Sales Team Ranking Table */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm overflow-hidden">
        
        <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-black text-slate-900 dark:text-white uppercase tracking-tight flex items-center gap-2">
              <Award className="w-5 h-5 text-amber-500" /> Tabela de Metas Comerciais & Desempenho
            </h3>
            <p className="text-xs font-medium text-slate-400 mt-0.5">
              Metas estabelecidas prévias (Mensais e Anuais), progresso automático e edição individual
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40 text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">
                <th className="py-3.5 px-6">Posição & Vendedor</th>
                <th className="py-3.5 px-4 text-center">Nº Vendas</th>
                <th className="py-3.5 px-4 text-right">Valor Realizado</th>
                <th className="py-3.5 px-4 text-center min-w-[160px]">Meta Mensal</th>
                <th className="py-3.5 px-4 text-center min-w-[160px]">Meta Anual</th>
                <th className="py-3.5 px-4 text-center">Status</th>
                <th className="py-3.5 px-4 text-right">Comissão</th>
                <th className="py-3.5 px-6 text-center">Ação</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
              {sellers.map((s) => {
                const mTarget = s.monthlyTarget || 3000000;
                const mAchieved = s.monthlyAchieved ?? s.totalAmount;
                const mPct = s.monthlyPercent ?? Math.min(999, Number(((mAchieved / mTarget) * 100).toFixed(1)));
                const mGoalMet = mPct >= 100;

                const aTarget = s.annualTarget || 36000000;
                const aAchieved = s.annualAchieved ?? s.totalAmount;
                const aPct = s.annualPercent ?? Math.min(999, Number(((aAchieved / aTarget) * 100).toFixed(1)));
                const aGoalMet = aPct >= 100;

                return (
                  <tr key={s.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                    
                    <td className="py-4 px-6 font-bold text-slate-900 dark:text-white">
                      <div className="flex items-center gap-3">
                        <span className="w-7 h-7 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-extrabold flex items-center justify-center text-xs shrink-0">
                          #{s.position}
                        </span>
                        <div>
                          <p className="font-bold text-slate-900 dark:text-white text-sm">{s.name}</p>
                          <span className="text-[10px] font-extrabold text-slate-400 uppercase">{s.role}</span>
                        </div>
                      </div>
                    </td>

                    <td className="py-4 px-4 text-center font-black text-slate-900 dark:text-white">
                      {s.salesCount}
                    </td>

                    <td className="py-4 px-4 text-right font-black text-slate-900 dark:text-white text-sm">
                      {fmt(s.totalAmount)}
                    </td>

                    {/* Meta Mensal Column */}
                    <td className="py-4 px-4 text-center">
                      <div className="flex flex-col items-center gap-1">
                        <div className="flex items-center justify-between w-full text-[11px]">
                          <span className="text-slate-400 font-bold">Alvo: {fmt(mTarget)}</span>
                          <span className={`font-black ${mGoalMet ? 'text-emerald-600 dark:text-emerald-400' : 'text-blue-600 dark:text-blue-400'}`}>
                            {mPct}%
                          </span>
                        </div>
                        <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden border border-slate-200/60 dark:border-slate-700">
                          <div 
                            className={`h-full rounded-full transition-all duration-300 ${mGoalMet ? 'bg-emerald-500' : 'bg-blue-500'}`}
                            style={{ width: `${Math.min(mPct, 100)}%` }}
                          />
                        </div>
                      </div>
                    </td>

                    {/* Meta Anual Column */}
                    <td className="py-4 px-4 text-center">
                      <div className="flex flex-col items-center gap-1">
                        <div className="flex items-center justify-between w-full text-[11px]">
                          <span className="text-slate-400 font-bold">Alvo: {fmt(aTarget)}</span>
                          <span className={`font-black ${aGoalMet ? 'text-emerald-600 dark:text-emerald-400' : 'text-indigo-600 dark:text-indigo-400'}`}>
                            {aPct}%
                          </span>
                        </div>
                        <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden border border-slate-200/60 dark:border-slate-700">
                          <div 
                            className={`h-full rounded-full transition-all duration-300 ${aGoalMet ? 'bg-emerald-500' : 'bg-indigo-500'}`}
                            style={{ width: `${Math.min(aPct, 100)}%` }}
                          />
                        </div>
                      </div>
                    </td>

                    <td className="py-4 px-4 text-center">
                      {mGoalMet ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-[10px] font-black">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> Meta Batida
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 text-[10px] font-bold">
                          Em Progresso
                        </span>
                      )}
                    </td>

                    <td className="py-4 px-4 text-right font-black text-emerald-600 dark:text-emerald-400 text-sm">
                      {fmt(s.commissionAmount)}
                    </td>

                    {/* Edit Targets Action Button */}
                    <td className="py-4 px-6 text-center">
                      <button
                        onClick={() => handleOpenEdit(s)}
                        className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-blue-500 hover:text-white dark:hover:bg-blue-600 text-slate-700 dark:text-slate-300 font-bold text-[11px] flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-xs mx-auto"
                        title="Estabelecer metas mensais e anuais para este vendedor"
                      >
                        <Settings2 className="w-3.5 h-3.5" />
                        <span>Editar Metas</span>
                      </button>
                    </td>

                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

      </div>

      {/* Edit Target Modal */}
      {editingSeller && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            
            <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-950/50">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-2xl bg-amber-500 text-slate-900 flex items-center justify-center font-black">
                  <Target className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-slate-900 dark:text-white text-sm">
                    Estabelecer Metas Comerciais
                  </h3>
                  <p className="text-[11px] text-slate-400 font-semibold">
                    Vendedor: {editingSeller.name}
                  </p>
                </div>
              </div>

              <button 
                onClick={() => setEditingSeller(null)} 
                className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-800 flex items-center justify-center text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveTargets} className="p-6 space-y-5 text-left">
              
              {/* Monthly Target Input */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-extrabold text-slate-700 dark:text-slate-300 uppercase flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-blue-500" />
                    Meta Mensal de Venda ({currency})
                  </span>
                  <span className="text-[10px] text-blue-600 dark:text-blue-400 font-bold">Objetivo / Mês</span>
                </label>
                <input
                  type="number"
                  min="0"
                  step="50000"
                  required
                  value={monthlyTargetInput}
                  onChange={(e) => setMonthlyTargetInput(Number(e.target.value) || 0)}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-2xl text-sm font-black text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500"
                />
                <p className="text-[10px] text-slate-400">
                  Valor alvo a ser faturado pelo vendedor durante o mês vigente.
                </p>
              </div>

              {/* Annual Target Input */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-extrabold text-slate-700 dark:text-slate-300 uppercase flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <Zap className="w-4 h-4 text-amber-500" />
                    Meta Anual de Venda ({currency})
                  </span>
                  <span className="text-[10px] text-amber-600 dark:text-amber-400 font-bold">Objetivo / Anual</span>
                </label>
                <input
                  type="number"
                  min="0"
                  step="500000"
                  required
                  value={annualTargetInput}
                  onChange={(e) => setAnnualTargetInput(Number(e.target.value) || 0)}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-2xl text-sm font-black text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-amber-500"
                />
                <p className="text-[10px] text-slate-400">
                  Valor alvo acumulado para os 12 meses do exercício fiscal.
                </p>
              </div>

              {/* Summary box */}
              <div className="p-3.5 bg-blue-50/60 dark:bg-blue-950/40 rounded-2xl border border-blue-200/60 dark:border-blue-800/60 space-y-1">
                <span className="text-[10px] font-black uppercase text-blue-600 dark:text-blue-400 block">
                  Resumo das Metas
                </span>
                <p className="text-xs font-bold text-slate-700 dark:text-slate-200">
                  Mensal: <span className="font-black text-slate-900 dark:text-white">{fmt(monthlyTargetInput)}</span>
                </p>
                <p className="text-xs font-bold text-slate-700 dark:text-slate-200">
                  Anual: <span className="font-black text-slate-900 dark:text-white">{fmt(annualTargetInput)}</span>
                </p>
              </div>

              <div className="pt-2 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setEditingSeller(null)}
                  className="px-5 py-2.5 rounded-2xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs flex items-center gap-2 shadow-lg shadow-blue-500/20 cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                  <span>Salvar Metas</span>
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
};

import React, { useState } from 'react';
import { 
  TrendingUp, 
  Target, 
  Users, 
  Award, 
  Edit3, 
  CheckCircle2, 
  Calculator, 
  DollarSign, 
  Calendar, 
  Building2 
} from 'lucide-react';
import { useERP } from '../../context/ERPContext';

interface SellerGoalItem {
  id: string;
  name: string;
  role: string;
  branch: string;
  monthlyTarget: number;
  annualTarget: number;
  achievedMonthly: number;
  achievedAnnual: number;
  commissionRate: number;
}

const INITIAL_SELLER_GOALS: SellerGoalItem[] = [
  { id: 'emp-1', name: 'Dr. António Silva', role: 'Gerente Comercial', branch: 'Matriz Luanda', monthlyTarget: 2500000, annualTarget: 30000000, achievedMonthly: 1950000, achievedAnnual: 22000000, commissionRate: 5 },
  { id: 'emp-2', name: 'Maria Fernandes', role: 'Vendedora Sénior', branch: 'Matriz Luanda', monthlyTarget: 1800000, annualTarget: 21600000, achievedMonthly: 1550000, achievedAnnual: 18200000, commissionRate: 4 },
  { id: 'emp-3', name: 'Carlos Manuel', role: 'Vendedor Pleno', branch: 'Sucursal Benguela', monthlyTarget: 1500000, annualTarget: 18000000, achievedMonthly: 1200000, achievedAnnual: 14500000, commissionRate: 3.5 },
  { id: 'emp-4', name: 'Ana Paula Neto', role: 'Vendedora Júnior', branch: 'Sucursal Huambo', monthlyTarget: 1000000, annualTarget: 12000000, achievedMonthly: 850000, achievedAnnual: 9200000, commissionRate: 3 },
];

export const TabMetasVendas: React.FC = () => {
  const { showToast } = useERP();

  // Global & Seller Goals
  const [globalMonthlyTarget, setGlobalMonthlyTarget] = useState(6800000);
  const [globalAnnualTarget, setGlobalAnnualTarget] = useState(81600000);
  const [sellerGoals, setSellerGoals] = useState<SellerGoalItem[]>(INITIAL_SELLER_GOALS);
  const [editingSellerId, setEditingSellerId] = useState<string | null>(null);

  // Discount & Auto-Calculation Tool
  const [totalPrice, setTotalPrice] = useState<number>(250000);
  const [totalPaid, setTotalPaid] = useState<number>(225000);
  const calculatedDiscountValue = Math.max(0, totalPrice - totalPaid);
  const calculatedDiscountPercent = totalPrice > 0 ? ((calculatedDiscountValue / totalPrice) * 100).toFixed(1) : '0';

  // Update seller goal
  const handleUpdateSellerGoal = (id: string, field: 'monthlyTarget' | 'annualTarget' | 'commissionRate', value: number) => {
    setSellerGoals(prev => prev.map(s => s.id === id ? { ...s, [field]: value } : s));
  };

  const handleSaveAllGoals = () => {
    showToast('Metas mensais, anuais e comissões dos vendedores foram guardadas com sucesso!', 'success');
    setEditingSellerId(null);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      
      {/* HEADER */}
      <div>
        <h2 className="text-xl font-black text-slate-900 dark:text-white uppercase flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-blue-500" />
          <span>Gestão de Metas Comerciais, Desempenho & Comissões</span>
        </h2>
        <p className="text-xs font-semibold text-slate-400 mt-1">
          Defina previamente as metas de vendas mensais e anuais por vendedor e acompanhe o progresso em tempo real.
        </p>
      </div>

      {/* GLOBAL TARGET CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        
        {/* Monthly Global Target */}
        <div className="p-6 bg-gradient-to-br from-blue-600 to-indigo-700 text-white rounded-3xl space-y-4 shadow-lg relative overflow-hidden">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-[10px] font-black uppercase tracking-widest text-blue-200 block">META GLOBAL MENSAL</span>
              <div className="flex items-baseline gap-2 mt-1">
                <input
                  type="number"
                  value={globalMonthlyTarget}
                  onChange={(e) => setGlobalMonthlyTarget(Number(e.target.value))}
                  className="bg-white/20 px-3 py-1.5 rounded-xl text-xl sm:text-2xl font-black text-white outline-none w-48 font-mono"
                />
                <span className="text-xs font-bold text-blue-200">Kz</span>
              </div>
            </div>
            <span className="text-2xl font-black bg-white/20 px-3 py-1 rounded-2xl">81%</span>
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-xs font-bold text-blue-100">
              <span>Realizado: 5.550.000 Kz</span>
              <span>Falta: {(globalMonthlyTarget - 5550000).toLocaleString('pt-AO')} Kz</span>
            </div>
            <div className="w-full h-3 bg-black/20 rounded-full overflow-hidden">
              <div className="h-full bg-emerald-400 rounded-full w-[81%]" />
            </div>
          </div>
        </div>

        {/* Annual Global Target */}
        <div className="p-6 bg-gradient-to-br from-purple-700 to-slate-900 text-white rounded-3xl space-y-4 shadow-lg relative overflow-hidden">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-[10px] font-black uppercase tracking-widest text-purple-200 block">META GLOBAL ANUAL</span>
              <div className="flex items-baseline gap-2 mt-1">
                <input
                  type="number"
                  value={globalAnnualTarget}
                  onChange={(e) => setGlobalAnnualTarget(Number(e.target.value))}
                  className="bg-white/20 px-3 py-1.5 rounded-xl text-xl sm:text-2xl font-black text-white outline-none w-48 font-mono"
                />
                <span className="text-xs font-bold text-purple-200">Kz</span>
              </div>
            </div>
            <span className="text-2xl font-black bg-white/20 px-3 py-1 rounded-2xl">78%</span>
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-xs font-bold text-purple-100">
              <span>Acumulado: 63.900.000 Kz</span>
              <span>Falta: {(globalAnnualTarget - 63900000).toLocaleString('pt-AO')} Kz</span>
            </div>
            <div className="w-full h-3 bg-black/20 rounded-full overflow-hidden">
              <div className="h-full bg-amber-400 rounded-full w-[78%]" />
            </div>
          </div>
        </div>

      </div>

      {/* INDIVIDUAL SELLER GOALS TABLE */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-extrabold text-sm text-slate-900 dark:text-white uppercase flex items-center gap-2">
              <Users className="w-4 h-4 text-blue-500" />
              <span>Metas Individuais por Vendedor (Editáveis)</span>
            </h3>
            <p className="text-xs font-medium text-slate-400">
              Ajuste as metas mensais, anuais e taxa de comissão de cada profissional comercial.
            </p>
          </div>

          <button
            type="button"
            onClick={handleSaveAllGoals}
            className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl text-xs font-black uppercase tracking-wider cursor-pointer shadow-md"
          >
            GUARDAR TODAS AS METAS
          </button>
        </div>

        <div className="border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden bg-white dark:bg-slate-900 shadow-sm">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-100 dark:bg-slate-800/80 font-extrabold text-[10px] text-slate-400 uppercase tracking-wider">
              <tr>
                <th className="p-3.5">Vendedor / Cargo</th>
                <th className="p-3.5">Sucursal</th>
                <th className="p-3.5">Meta Mensal (Kz)</th>
                <th className="p-3.5">Prog. Mensal</th>
                <th className="p-3.5">Meta Anual (Kz)</th>
                <th className="p-3.5">Prog. Anual</th>
                <th className="p-3.5 text-center">Comissão (%)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-semibold text-slate-800 dark:text-slate-200">
              {sellerGoals.map(seller => {
                const monthlyPct = Math.min(100, Math.round((seller.achievedMonthly / seller.monthlyTarget) * 100));
                const annualPct = Math.min(100, Math.round((seller.achievedAnnual / seller.annualTarget) * 100));

                return (
                  <tr key={seller.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="p-3.5">
                      <span className="font-black text-slate-900 dark:text-white block">{seller.name}</span>
                      <span className="text-[10px] text-slate-400">{seller.role}</span>
                    </td>
                    <td className="p-3.5 text-slate-500">{seller.branch}</td>
                    
                    {/* Editable Monthly Target */}
                    <td className="p-3.5">
                      <input
                        type="number"
                        value={seller.monthlyTarget}
                        onChange={(e) => handleUpdateSellerGoal(seller.id, 'monthlyTarget', Number(e.target.value))}
                        className="w-32 px-3 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-mono font-bold text-blue-600 dark:text-blue-400 outline-none"
                      />
                    </td>
                    <td className="p-3.5">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-black ${monthlyPct >= 100 ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300' : 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300'}`}>
                        {monthlyPct}% ({seller.achievedMonthly.toLocaleString('pt-AO')} Kz)
                      </span>
                    </td>

                    {/* Editable Annual Target */}
                    <td className="p-3.5">
                      <input
                        type="number"
                        value={seller.annualTarget}
                        onChange={(e) => handleUpdateSellerGoal(seller.id, 'annualTarget', Number(e.target.value))}
                        className="w-32 px-3 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-mono font-bold text-slate-900 dark:text-white outline-none"
                      />
                    </td>
                    <td className="p-3.5">
                      <span className="px-2.5 py-1 rounded-full bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300 text-[10px] font-black">
                        {annualPct}%
                      </span>
                    </td>

                    {/* Editable Commission Rate */}
                    <td className="p-3.5 text-center">
                      <input
                        type="number"
                        step="0.5"
                        value={seller.commissionRate}
                        onChange={(e) => handleUpdateSellerGoal(seller.id, 'commissionRate', Number(e.target.value))}
                        className="w-16 px-2 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-mono font-bold text-center text-slate-900 dark:text-white outline-none"
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* FEATURE: AUTOMATIC DISCOUNT & TOTAL PAID CALCULATOR TOOL */}
      <div className="p-6 bg-slate-50 dark:bg-slate-800/40 rounded-3xl border border-slate-200 dark:border-slate-700/60 space-y-4">
        <div>
          <h3 className="font-extrabold text-sm text-slate-900 dark:text-white uppercase flex items-center gap-2">
            <Calculator className="w-4 h-4 text-emerald-500" />
            <span>Calculadora Automática de Valor Pago & Desconto Efetuado</span>
          </h3>
          <p className="text-xs font-medium text-slate-400">
            Defina o valor total da venda e o valor efetivamente pago pelo cliente para o sistema calcular instantaneamente o desconto feito.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="space-y-1">
            <label className="text-[10px] font-extrabold text-slate-400 uppercase block">VALOR TOTAL DA TABELA (KZ)</label>
            <input
              type="number"
              value={totalPrice}
              onChange={(e) => setTotalPrice(Number(e.target.value))}
              className="w-full px-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl font-mono font-black text-sm text-slate-900 dark:text-white outline-none"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-extrabold text-slate-400 uppercase block">VALOR EFETIVAMENTE PAGO (KZ)</label>
            <input
              type="number"
              value={totalPaid}
              onChange={(e) => setTotalPaid(Number(e.target.value))}
              className="w-full px-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl font-mono font-black text-sm text-emerald-600 dark:text-emerald-400 outline-none"
            />
          </div>

          <div className="space-y-1 p-3 bg-blue-50 dark:bg-blue-950/40 rounded-2xl border border-blue-200 dark:border-blue-900 flex flex-col justify-center">
            <span className="text-[10px] font-black uppercase text-blue-600 dark:text-blue-300">DESCONTO CALCULADO AUTOMATICAMENTE:</span>
            <div className="flex items-baseline gap-2 mt-0.5">
              <span className="font-mono text-lg font-black text-blue-700 dark:text-blue-300">
                {calculatedDiscountValue.toLocaleString('pt-AO')} Kz
              </span>
              <span className="text-xs font-extrabold text-amber-600 dark:text-amber-400 bg-amber-100 dark:bg-amber-950 px-2 py-0.5 rounded-md">
                ({calculatedDiscountPercent}%)
              </span>
            </div>
          </div>
        </div>
      </div>

    </div>
  );
};

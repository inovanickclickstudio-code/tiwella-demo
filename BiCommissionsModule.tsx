import React, { useState } from 'react';
import { 
  Award, 
  CheckCircle2, 
  Clock, 
  Lock, 
  Percent, 
  DollarSign, 
  ShieldAlert, 
  UserCheck, 
  Info 
} from 'lucide-react';

export interface CommissionBIItem {
  id: string;
  sellerName: string;
  type: 'VENDEDOR' | 'AFILIADO';
  totalSold: number;
  commissionRate: number;
  commissionAmount: number;
  targetPercent: number;
  status: 'LIBERADA' | 'EM PROGRESSO' | 'BLOQUEADA';
  reason?: string;
}

interface BiCommissionsModuleProps {
  commissions: CommissionBIItem[];
  currency: string;
}

export const BiCommissionsModule: React.FC<BiCommissionsModuleProps> = ({
  commissions,
  currency
}) => {
  const [typeFilter, setTypeFilter] = useState<'TODOS' | 'VENDEDOR' | 'AFILIADO'>('TODOS');
  const [statusFilter, setStatusFilter] = useState<'TODOS' | 'LIBERADA' | 'EM PROGRESSO' | 'BLOQUEADA'>('TODOS');

  const fmt = (val: number) => `${val.toLocaleString('pt-AO')} ${currency}`;

  const filteredCommissions = commissions.filter(c => {
    const matchesType = typeFilter === 'TODOS' || c.type === typeFilter;
    const matchesStatus = statusFilter === 'TODOS' || c.status === statusFilter;
    return matchesType && matchesStatus;
  });

  const totalCalculated = commissions.reduce((acc, c) => acc + c.commissionAmount, 0);
  const totalReleased = commissions.filter(c => c.status === 'LIBERADA').reduce((acc, c) => acc + c.commissionAmount, 0);
  const totalInProgess = commissions.filter(c => c.status === 'EM PROGRESSO').reduce((acc, c) => acc + c.commissionAmount, 0);
  const totalBlocked = commissions.filter(c => c.status === 'BLOQUEADA').reduce((acc, c) => acc + c.commissionAmount, 0);

  return (
    <div className="space-y-6">
      
      {/* Commission Rules Info Banner */}
      <div className="p-5 rounded-2xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200/80 dark:border-blue-800 text-slate-800 dark:text-blue-200 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-xl bg-blue-500 text-white flex items-center justify-center shrink-0 mt-0.5">
            <Info className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-extrabold text-sm text-slate-900 dark:text-white">
              Regras do Sistema Analítico de Comissões TIWELLA
            </h4>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
              • <strong>VENDEDOR:</strong> Comissão libertada (<span className="text-emerald-600 dark:text-emerald-400 font-bold">LIBERADA</span>) apenas com 100% da meta atingida. Caso contrário, permanece em progresso ou bloqueada.<br />
              • <strong>AFILIADO:</strong> Comissão libertada (<span className="text-emerald-600 dark:text-emerald-400 font-bold">LIBERADA</span>) automaticamente por cada venda concluída.
            </p>
          </div>
        </div>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-purple-50 dark:bg-purple-950/50 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0">
            <DollarSign className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] font-extrabold uppercase text-slate-400">Total Comissões</span>
            <p className="text-xl font-black text-slate-900 dark:text-white">{fmt(totalCalculated)}</p>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] font-extrabold uppercase text-slate-400">Libertadas p/ Pagamento</span>
            <p className="text-xl font-black text-emerald-600 dark:text-emerald-400">{fmt(totalReleased)}</p>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] font-extrabold uppercase text-slate-400">Em Progresso (Meta)</span>
            <p className="text-xl font-black text-blue-600 dark:text-blue-400">{fmt(totalInProgess)}</p>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
            <Lock className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] font-extrabold uppercase text-slate-400">Bloqueadas</span>
            <p className="text-xl font-black text-rose-600 dark:text-rose-400">{fmt(totalBlocked)}</p>
          </div>
        </div>

      </div>

      {/* Main Table */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm overflow-hidden">
        
        {/* Controls Header */}
        <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-black text-slate-900 dark:text-white uppercase tracking-tight flex items-center gap-2">
              <Award className="w-5 h-5 text-purple-500" /> Painel Analítico de Comissões (Vendedores & Afiliados)
            </h3>
            <p className="text-xs font-medium text-slate-400 mt-0.5">
              Validação das condições de elegibilidade e estipulação de estado
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            
            {/* Type Filter */}
            <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-xl text-xs font-bold">
              <button
                onClick={() => setTypeFilter('TODOS')}
                className={`px-3 py-1 rounded-lg transition-colors ${typeFilter === 'TODOS' ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs' : 'text-slate-500'}`}
              >
                Todos Tipos
              </button>
              <button
                onClick={() => setTypeFilter('VENDEDOR')}
                className={`px-3 py-1 rounded-lg transition-colors ${typeFilter === 'VENDEDOR' ? 'bg-blue-500 text-white shadow-xs' : 'text-slate-500'}`}
              >
                Vendedores
              </button>
              <button
                onClick={() => setTypeFilter('AFILIADO')}
                className={`px-3 py-1 rounded-lg transition-colors ${typeFilter === 'AFILIADO' ? 'bg-emerald-500 text-white shadow-xs' : 'text-slate-500'}`}
              >
                Afiliados
              </button>
            </div>

            {/* Status Filter */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="px-3 py-2 text-xs font-bold bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-700 dark:text-slate-300 focus:outline-none"
            >
              <option value="TODOS">Todos os Estados</option>
              <option value="LIBERADA">LIBERADA</option>
              <option value="EM PROGRESSO">EM PROGRESSO</option>
              <option value="BLOQUEADA">BLOQUEADA</option>
            </select>

          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40 text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">
                <th className="py-3.5 px-6">Beneficiário</th>
                <th className="py-3.5 px-4">Tipo</th>
                <th className="py-3.5 px-4 text-right">Total Vendido</th>
                <th className="py-3.5 px-4 text-center">Taxa (%)</th>
                <th className="py-3.5 px-4 text-right">Comissão Calculada</th>
                <th className="py-3.5 px-4 text-center">Progresso Meta</th>
                <th className="py-3.5 px-6 text-center">Estado da Comissão</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
              {filteredCommissions.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                  
                  <td className="py-4 px-6 font-bold text-slate-900 dark:text-white">
                    {c.sellerName}
                  </td>

                  <td className="py-4 px-4 font-bold">
                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold ${
                      c.type === 'VENDEDOR' 
                        ? 'bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300'
                        : 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                    }`}>
                      {c.type}
                    </span>
                  </td>

                  <td className="py-4 px-4 text-right font-black text-slate-900 dark:text-white text-sm">
                    {fmt(c.totalSold)}
                  </td>

                  <td className="py-4 px-4 text-center font-extrabold text-slate-700 dark:text-slate-300">
                    {c.commissionRate}%
                  </td>

                  <td className="py-4 px-4 text-right font-black text-purple-600 dark:text-purple-400 text-sm">
                    {fmt(c.commissionAmount)}
                  </td>

                  <td className="py-4 px-4 text-center font-bold text-slate-600 dark:text-slate-400">
                    {c.type === 'VENDEDOR' ? `${c.targetPercent}% da meta` : 'N/A (Afiliado)'}
                  </td>

                  <td className="py-4 px-6 text-center">
                    {c.status === 'LIBERADA' && (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-[10px] font-black">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> LIBERADA
                      </span>
                    )}
                    {c.status === 'EM PROGRESSO' && (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 text-[10px] font-black">
                        <Clock className="w-3.5 h-3.5 text-blue-500" /> EM PROGRESSO
                      </span>
                    )}
                    {c.status === 'BLOQUEADA' && (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 text-[10px] font-black">
                        <Lock className="w-3.5 h-3.5 text-rose-500" /> BLOQUEADA
                      </span>
                    )}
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

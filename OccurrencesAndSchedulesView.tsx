import React from 'react';
import { 
  Clock, 
  Calendar, 
  CheckCircle2, 
  XCircle, 
  AlertTriangle, 
  UserCheck, 
  Plus, 
  ShieldCheck 
} from 'lucide-react';
import { useERP } from '../../context/ERPContext';

export const OccurrencesAndSchedulesView: React.FC = () => {
  const { 
    biometricOccurrences, 
    approveOccurrence, 
    shiftSchedules 
  } = useERP();

  return (
    <div className="space-y-8">
      
      {/* SECTION 1: SHIFT SCHEDULES */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-6 shadow-sm space-y-4">
        
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h3 className="font-extrabold text-sm text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
              <Clock className="w-4 h-4 text-blue-500" />
              Escalas de Trabalho & Tolerâncias
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Horários de entrada, almoço, saída e janela de tolerância para cálculo automático de atrasos e horas extras.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {shiftSchedules.map((shift) => (
            <div key={shift.id} className="bg-slate-50 dark:bg-slate-800/40 rounded-xl p-4 border border-slate-200/60 dark:border-slate-700/60 space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="font-extrabold text-xs text-slate-900 dark:text-white">
                  {shift.name}
                </h4>
                <span className="text-[10px] font-bold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950 px-2 py-0.5 rounded">
                  {shift.graceMinutes} min tolerância
                </span>
              </div>

              <div className="grid grid-cols-4 gap-2 text-center text-xs">
                <div className="bg-white dark:bg-slate-800 p-2 rounded-lg border border-slate-100 dark:border-slate-700">
                  <span className="text-[10px] text-slate-400 block font-bold uppercase">Entrada</span>
                  <span className="font-black text-slate-900 dark:text-white font-mono">{shift.entryTime}</span>
                </div>
                <div className="bg-white dark:bg-slate-800 p-2 rounded-lg border border-slate-100 dark:border-slate-700">
                  <span className="text-[10px] text-slate-400 block font-bold uppercase">Saída Almoço</span>
                  <span className="font-black text-slate-900 dark:text-white font-mono">{shift.breakStartTime}</span>
                </div>
                <div className="bg-white dark:bg-slate-800 p-2 rounded-lg border border-slate-100 dark:border-slate-700">
                  <span className="text-[10px] text-slate-400 block font-bold uppercase">Retorno</span>
                  <span className="font-black text-slate-900 dark:text-white font-mono">{shift.breakEndTime}</span>
                </div>
                <div className="bg-white dark:bg-slate-800 p-2 rounded-lg border border-slate-100 dark:border-slate-700">
                  <span className="text-[10px] text-slate-400 block font-bold uppercase">Saída</span>
                  <span className="font-black text-slate-900 dark:text-white font-mono">{shift.exitTime}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

      </div>

      {/* SECTION 2: OCCURRENCES APPROVAL TABLE */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-6 shadow-sm space-y-4">
        
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h3 className="font-extrabold text-sm text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-500" />
              Ocorrências & Pendências de Ponto ({biometricOccurrences.length})
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Gestão de justificativas de atrasos, faltas e aprovação de horas extraordinárias.
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200/80 dark:border-slate-800 text-[11px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <th className="p-3">Data</th>
                <th className="p-3">Colaborador</th>
                <th className="p-3">Tipo de Ocorrência</th>
                <th className="p-3">Duração</th>
                <th className="p-3">Justificativa</th>
                <th className="p-3 text-center">Status</th>
                <th className="p-3 text-right">Ação</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-xs font-semibold text-slate-800 dark:text-slate-200">
              {biometricOccurrences.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-slate-400">
                    Nenhuma ocorrência registrada.
                  </td>
                </tr>
              ) : (
                biometricOccurrences.map((occ) => (
                  <tr key={occ.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="p-3 font-mono">{occ.date}</td>
                    <td className="p-3">
                      <div>
                        <p className="font-extrabold text-slate-900 dark:text-white">{occ.employeeName}</p>
                        <p className="text-[10px] text-slate-400">{occ.employeeCode} • {occ.department}</p>
                      </div>
                    </td>
                    <td className="p-3">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-extrabold ${
                        occ.type === 'ATRASO' ? 'bg-amber-50 text-amber-600 dark:bg-amber-950 dark:text-amber-300' : 'bg-blue-50 text-blue-600 dark:bg-blue-950 dark:text-blue-300'
                      }`}>
                        {occ.type}
                      </span>
                    </td>
                    <td className="p-3 font-bold">{occ.durationMinutes} minutos</td>
                    <td className="p-3 text-slate-500 dark:text-slate-400 max-w-xs truncate">
                      {occ.justification || 'Sem justificativa.'}
                    </td>
                    <td className="p-3 text-center">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        occ.status === 'APROVADO' ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400' : 'bg-amber-50 text-amber-600 dark:bg-amber-950 dark:text-amber-400'
                      }`}>
                        {occ.status}
                      </span>
                    </td>
                    <td className="p-3 text-right">
                      {occ.status === 'PENDENTE' && (
                        <button
                          onClick={() => approveOccurrence(occ.id)}
                          className="px-3 py-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[10px] uppercase rounded-lg shadow-sm transition-colors cursor-pointer"
                        >
                          Aprovar / Justificar
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

      </div>

    </div>
  );
};

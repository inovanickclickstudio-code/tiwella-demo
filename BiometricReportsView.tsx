import React, { useState } from 'react';
import { 
  FileText, 
  Download, 
  Calendar, 
  User, 
  CheckCircle2, 
  Award, 
  TrendingUp, 
  DollarSign, 
  Briefcase 
} from 'lucide-react';
import { useERP } from '../../context/ERPContext';
import { exportEspelhoPontoPDF } from '../../utils/pdfExport';

export const BiometricReportsView: React.FC = () => {
  const { employees, biometricPunches, companyConfig, showToast } = useERP();

  const [selectedEmployeeCode, setSelectedEmployeeCode] = useState<string>(employees[0]?.code || 'EMP-001');
  const [selectedMonth, setSelectedMonth] = useState<string>('2026-08');

  const selectedEmployee = employees.find(e => e.code === selectedEmployeeCode || e.id === selectedEmployeeCode) || employees[0];

  const handleExport = (format: string) => {
    if (selectedEmployee) {
      exportEspelhoPontoPDF(selectedEmployee, selectedMonth, biometricPunches, companyConfig);
      showToast(`Espelho de Ponto de [${selectedEmployee.name}] exportado em PDF!`);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Top Filter Toolbar */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
        
        <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
          <div>
            <label className="block text-[10px] font-extrabold uppercase text-slate-400 mb-1">
              Colaborador
            </label>
            <select
              value={selectedEmployeeCode}
              onChange={(e) => setSelectedEmployeeCode(e.target.value)}
              className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white rounded-xl px-3 py-2 text-xs font-bold focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {employees.map((e) => (
                <option key={e.id} value={e.code || e.id}>
                  {e.name} ({e.code || e.id})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-extrabold uppercase text-slate-400 mb-1">
              Mês / Ano
            </label>
            <input
              type="month"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white rounded-xl px-3 py-2 text-xs font-bold focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => handleExport('PDF')}
            className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-black text-xs uppercase tracking-wider rounded-xl shadow-md transition-all flex items-center gap-2 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Exportar Espelho de Ponto (PDF)</span>
          </button>
        </div>

      </div>

      {/* Espelho de Ponto Preview Sheet */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-6 shadow-sm space-y-6">
        
        {/* Header Sheet Info */}
        <div className="border-b border-slate-200 dark:border-slate-800 pb-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <span className="text-[10px] font-extrabold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950 px-2.5 py-1 rounded-md uppercase tracking-wider">
              TIWELLA ERP • Folha Salarial & Presença
            </span>
            <h3 className="text-xl font-black text-slate-900 dark:text-white mt-1">
              Espelho de Ponto Mensal
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Colaborador: <strong className="text-slate-800 dark:text-white">{selectedEmployee?.name}</strong> • Cargo: <strong className="text-slate-800 dark:text-white">{selectedEmployee?.role}</strong> • Código: <strong className="text-slate-800 dark:text-white">{selectedEmployee?.code || 'EMP-001'}</strong>
            </p>
          </div>

          {/* Quick Stats Summary Pills */}
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <div className="bg-slate-50 dark:bg-slate-800/60 px-4 py-2 rounded-xl border border-slate-200/60 dark:border-slate-700/60">
              <span className="text-[10px] text-slate-400 block font-bold uppercase">Horas Previstas</span>
              <span className="font-black text-slate-900 dark:text-white text-sm">176h 00m</span>
            </div>
            <div className="bg-emerald-50 dark:bg-emerald-950/40 px-4 py-2 rounded-xl border border-emerald-200/60 dark:border-emerald-900/60">
              <span className="text-[10px] text-emerald-600 dark:text-emerald-400 block font-bold uppercase">Horas Trabalhadas</span>
              <span className="font-black text-emerald-700 dark:text-emerald-300 text-sm">178h 30m</span>
            </div>
            <div className="bg-blue-50 dark:bg-blue-950/40 px-4 py-2 rounded-xl border border-blue-200/60 dark:border-blue-900/60">
              <span className="text-[10px] text-blue-600 dark:text-blue-400 block font-bold uppercase">Banco de Horas / H.E.</span>
              <span className="font-black text-blue-700 dark:text-blue-300 text-sm">+2h 30m</span>
            </div>
          </div>
        </div>

        {/* Timecard Records Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200/80 dark:border-slate-800 text-[11px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <th className="p-3">Dia</th>
                <th className="p-3">Entrada 1</th>
                <th className="p-3">Saída Almoço</th>
                <th className="p-3">Entrada Almoço</th>
                <th className="p-3">Saída 2</th>
                <th className="p-3 text-center">Total Trabalhado</th>
                <th className="p-3 text-right">Saldo</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-xs font-semibold text-slate-800 dark:text-slate-200 font-mono">
              {[
                { day: '01/08 Sex', e1: '07:58', s1: '12:02', e2: '13:00', s2: '17:05', total: '08h 05m', saldo: '+00h 05m' },
                { day: '04/08 Seg', e1: '08:00', s1: '12:00', e2: '13:01', s2: '17:00', total: '08h 00m', saldo: '00h 00m' },
                { day: '05/08 Ter', e1: '08:02', s1: '12:00', e2: '13:00', s2: '18:30', total: '09h 28m', saldo: '+01h 28m' },
                { day: '06/08 Qua', e1: '08:00', s1: '12:00', e2: '13:00', s2: '17:00', total: '08h 00m', saldo: '00h 00m' },
              ].map((row, idx) => (
                <tr key={idx} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
                  <td className="p-3 font-bold text-slate-900 dark:text-white">{row.day}</td>
                  <td className="p-3 text-emerald-600 dark:text-emerald-400 font-bold">{row.e1}</td>
                  <td className="p-3 text-slate-600 dark:text-slate-300">{row.s1}</td>
                  <td className="p-3 text-slate-600 dark:text-slate-300">{row.e2}</td>
                  <td className="p-3 text-rose-600 dark:text-rose-400 font-bold">{row.s2}</td>
                  <td className="p-3 text-center font-bold text-slate-900 dark:text-white">{row.total}</td>
                  <td className="p-3 text-right font-bold text-blue-600 dark:text-blue-400">{row.saldo}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

      </div>

    </div>
  );
};

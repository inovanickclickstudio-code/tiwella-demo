import React from 'react';
import { 
  Users, 
  UserCheck, 
  UserX, 
  Clock, 
  Cpu, 
  Activity, 
  CheckCircle2, 
  AlertTriangle, 
  ArrowUpRight, 
  ShieldCheck,
  Building2
} from 'lucide-react';
import { useERP } from '../../context/ERPContext';

export const BiometricDashboard: React.FC = () => {
  const { 
    employees, 
    biometricDevices, 
    biometricPunches, 
    biometricOccurrences,
    setActiveTab 
  } = useERP();

  const todayStr = new Date().toISOString().split('T')[0];
  const todayPunches = biometricPunches.filter(p => p.timestamp.startsWith(todayStr));

  // Unique employees who punched in today
  const presentEmployeeIds = Array.from(new Set(todayPunches.map(p => p.employeeCode)));
  const totalEmployees = employees.length || 1;
  const presentCount = presentEmployeeIds.length;
  const absentCount = Math.max(0, totalEmployees - presentCount);

  // Late arrivals count
  const lateCount = biometricOccurrences.filter(o => o.type === 'ATRASO' && o.date === todayStr).length;

  // Active online devices
  const onlineDevicesCount = biometricDevices.filter(d => d.status === 'ONLINE').length;

  return (
    <div className="space-y-6">
      
      {/* Top Banner & Quick Actions */}
      <div className="bg-gradient-to-r from-blue-700 via-indigo-700 to-slate-900 rounded-2xl p-6 text-white shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <ShieldCheck className="w-5 h-5 text-blue-300" />
            <span className="text-xs font-bold uppercase tracking-wider text-blue-200">
              TIWELLA Biometric Integration Layer
            </span>
          </div>
          <h2 className="text-2xl font-black tracking-tight">
            Controlo de Presença em Tempo Real
          </h2>
          <p className="text-sm text-blue-100/90 mt-1 max-w-2xl">
            Monitorização biométrica centralizada de todos os equipamentos (ZKTeco, Hikvision, Suprema, Control iD, Anviz) e marcações dos colaboradores.
          </p>
        </div>

        <button
          onClick={() => {
            // Trigger kiosk punch mode tab switch handled by parent or context
            const event = new CustomEvent('setBiometricSubTab', { detail: 'kiosk' });
            window.dispatchEvent(event);
          }}
          className="px-5 py-3 bg-white text-blue-700 hover:bg-blue-50 font-black text-xs uppercase tracking-wider rounded-xl shadow-lg transition-all flex items-center gap-2 shrink-0 cursor-pointer"
        >
          <Activity className="w-4 h-4 text-blue-600 animate-pulse" />
          <span>Abrir Kiosk / Marcação Ao Vivo</span>
        </button>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        
        {/* Presentes */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Presentes Hoje
            </p>
            <h3 className="text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-1">
              {presentCount} <span className="text-xs font-semibold text-slate-400">/ {totalEmployees}</span>
            </h3>
            <span className="inline-block mt-1 text-[10px] font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/50 px-2 py-0.5 rounded-md">
              {Math.round((presentCount / totalEmployees) * 100)}% Taxa de Presença
            </span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <UserCheck className="w-6 h-6" />
          </div>
        </div>

        {/* Ausentes */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Ausentes
            </p>
            <h3 className="text-2xl font-black text-rose-600 dark:text-rose-400 mt-1">
              {absentCount}
            </h3>
            <span className="inline-block mt-1 text-[10px] font-bold text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/50 px-2 py-0.5 rounded-md">
              Não Registados Hoje
            </span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
            <UserX className="w-6 h-6" />
          </div>
        </div>

        {/* Atrasados */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Atrasados
            </p>
            <h3 className="text-2xl font-black text-amber-600 dark:text-amber-400 mt-1">
              {lateCount}
            </h3>
            <span className="inline-block mt-1 text-[10px] font-bold text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/50 px-2 py-0.5 rounded-md">
              Ocorrência de Ponto
            </span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
            <Clock className="w-6 h-6" />
          </div>
        </div>

        {/* Marcações do Dia */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Marcações Processadas
            </p>
            <h3 className="text-2xl font-black text-blue-600 dark:text-blue-400 mt-1">
              {todayPunches.length}
            </h3>
            <span className="inline-block mt-1 text-[10px] font-bold text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/50 px-2 py-0.5 rounded-md">
              Eventos Válidos
            </span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
            <Activity className="w-6 h-6" />
          </div>
        </div>

        {/* Equipamentos Status */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Equipamentos
            </p>
            <h3 className="text-2xl font-black text-slate-900 dark:text-white mt-1">
              {onlineDevicesCount} <span className="text-xs font-semibold text-slate-400">/ {biometricDevices.length}</span>
            </h3>
            <span className="inline-block mt-1 text-[10px] font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/50 px-2 py-0.5 rounded-md">
              Terminais Online
            </span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
            <Cpu className="w-6 h-6" />
          </div>
        </div>

      </div>

      {/* Main Grid: Realtime Punch Feed & Presence Map */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left 2 Cols: Live Feed of Recent Punches */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-emerald-500 animate-ping" />
              <h3 className="font-extrabold text-sm text-slate-900 dark:text-white uppercase tracking-wider">
                Feed de Marcações ao Vivo
              </h3>
            </div>
            <span className="text-xs font-semibold text-slate-400">
              Atualização Automática (WebSocket)
            </span>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800/60 max-h-[420px] overflow-y-auto">
            {biometricPunches.length === 0 ? (
              <div className="p-8 text-center text-slate-400 text-xs font-semibold">
                Nenhuma marcação registada no momento.
              </div>
            ) : (
              biometricPunches.map((punch) => {
                const timeFormatted = new Date(punch.timestamp).toLocaleTimeString('pt-PT', {
                  hour: '2-digit',
                  minute: '2-digit',
                  second: '2-digit'
                });

                return (
                  <div key={punch.id} className="py-3.5 flex items-center justify-between hover:bg-slate-50/50 dark:hover:bg-slate-800/30 px-2 rounded-xl transition-colors">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xs font-black uppercase shrink-0 ${
                        punch.eventType === 'ENTRADA' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300' :
                        punch.eventType === 'SAIDA' ? 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300' :
                        'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300'
                      }`}>
                        {punch.eventType.substring(0, 3)}
                      </div>

                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-extrabold text-xs text-slate-900 dark:text-white">
                            {punch.employeeName}
                          </span>
                          <span className="text-[10px] font-bold text-slate-400 px-1.5 py-0.5 bg-slate-100 dark:bg-slate-800 rounded">
                            {punch.employeeCode}
                          </span>
                        </div>
                        <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mt-0.5">
                          {punch.department} • <span className="font-semibold text-slate-700 dark:text-slate-300">{punch.deviceName}</span>
                        </p>
                      </div>
                    </div>

                    <div className="text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <span className="font-black text-xs text-slate-900 dark:text-white">
                          {timeFormatted}
                        </span>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                          punch.status === 'VALIDO' ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-400' :
                          punch.status === 'ATRASADO' ? 'bg-amber-50 text-amber-600 dark:bg-amber-950/50 dark:text-amber-400' :
                          'bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-400'
                        }`}>
                          {punch.status}
                        </span>
                      </div>
                      <p className="text-[10px] font-medium text-slate-400 mt-0.5">
                        Método: <strong className="text-slate-600 dark:text-slate-300">{punch.method}</strong> ({punch.verificationScore}%)
                      </p>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right Col: Department & Branch Map */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
            <h3 className="font-extrabold text-sm text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
              <Building2 className="w-4 h-4 text-blue-500" />
              Mapa por Departamento
            </h3>
          </div>

          <div className="space-y-3">
            {[
              { dept: 'Administração', total: 4, present: 4, color: 'bg-emerald-500' },
              { dept: 'Tecnologia', total: 5, present: 4, color: 'bg-blue-500' },
              { dept: 'Vendas & Operações', total: 6, present: 5, color: 'bg-indigo-500' },
              { dept: 'Recursos Humanos', total: 3, present: 3, color: 'bg-purple-500' },
              { dept: 'Produção', total: 8, present: 6, color: 'bg-amber-500' },
            ].map((d, i) => {
              const pct = Math.round((d.present / d.total) * 100);
              return (
                <div key={i} className="p-3 bg-slate-50 dark:bg-slate-800/40 rounded-xl space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="text-slate-800 dark:text-slate-200">{d.dept}</span>
                    <span className="text-slate-500 dark:text-slate-400">
                      {d.present} / {d.total} ({pct}%)
                    </span>
                  </div>
                  <div className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                    <div 
                      className={`h-full ${d.color} transition-all duration-500 rounded-full`} 
                      style={{ width: `${pct}%` }} 
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Quick Hardware Health Summary */}
          <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2">
            <h4 className="text-xs font-extrabold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
              Estado dos Equipamentos Biométricos
            </h4>
            <div className="space-y-1.5">
              {biometricDevices.map((dev) => (
                <div key={dev.id} className="flex items-center justify-between text-xs py-1">
                  <span className="font-semibold text-slate-600 dark:text-slate-400 truncate max-w-[170px]">
                    {dev.name}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] text-slate-400 font-mono">{dev.responseTimeMs}ms</span>
                    <span className={`w-2 h-2 rounded-full ${dev.status === 'ONLINE' ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};

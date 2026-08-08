import React, { useState, useEffect } from 'react';
import { 
  Fingerprint, 
  LayoutGrid, 
  Cpu, 
  FileText, 
  UserCheck, 
  Clock, 
  Award, 
  Activity, 
  ShieldCheck,
  Camera,
  Layers
} from 'lucide-react';
import { BiometricDashboard } from './biometria/BiometricDashboard';
import { KioskPunchTerminal } from './biometria/KioskPunchTerminal';
import { DeviceManagementView } from './biometria/DeviceManagementView';
import { BiometricGatewayView } from './biometria/BiometricGatewayView';
import { BiometricEnrollmentView } from './biometria/BiometricEnrollmentView';
import { PunchLogsView } from './biometria/PunchLogsView';
import { OccurrencesAndSchedulesView } from './biometria/OccurrencesAndSchedulesView';
import { BiometricReportsView } from './biometria/BiometricReportsView';

export const ControloBiometricoView: React.FC = () => {
  const [activeSubTab, setActiveSubTab] = useState<
    'dashboard' | 'gateway' | 'kiosk' | 'equipamentos' | 'registos' | 'cadastro' | 'escalas' | 'relatorios'
  >('dashboard');

  useEffect(() => {
    const handleCustomSubTab = (e: any) => {
      if (e.detail) {
        setActiveSubTab(e.detail);
      }
    };
    window.addEventListener('setBiometricSubTab', handleCustomSubTab);
    return () => window.removeEventListener('setBiometricSubTab', handleCustomSubTab);
  }, []);

  const subMenuItems = [
    { id: 'dashboard', label: 'DASHBOARD', icon: LayoutGrid },
    { id: 'gateway', label: 'GATEWAY BIOMÉTRICO', icon: ShieldCheck },
    { id: 'kiosk', label: 'MARCAÇÃO AO VIVO (KIOSK)', icon: Activity },
    { id: 'equipamentos', label: 'EQUIPAMENTOS', icon: Cpu },
    { id: 'registos', label: 'REGISTOS & AUDITORIA', icon: FileText },
    { id: 'cadastro', label: 'CADASTRO BIOMÉTRICO', icon: Fingerprint },
    { id: 'escalas', label: 'ESCALAS & OCORRÊNCIAS', icon: Clock },
    { id: 'relatorios', label: 'RELATÓRIOS & ESPELHO', icon: Layers },
  ];

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-[1600px] mx-auto animate-in fade-in duration-300">
      
      {/* Top Header Module Title */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-2 border-b border-slate-200/80 dark:border-slate-800">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-slate-900 text-white flex items-center justify-center shadow-lg shadow-blue-500/20 shrink-0">
            <Fingerprint className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-black uppercase tracking-widest text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/80 px-2.5 py-0.5 rounded-md">
                TIWELLA ERP • RECURSOS HUMANOS
              </span>
            </div>
            <h1 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white mt-0.5">
              Controlo de Presença Biométrico
            </h1>
          </div>
        </div>
      </div>

      {/* Sub-Navigation Tabs Bar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar border-b border-slate-200/80 dark:border-slate-800">
        {subMenuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeSubTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveSubTab(item.id as any)}
              className={`px-4 py-2.5 rounded-xl text-xs font-black tracking-wider uppercase transition-all whitespace-nowrap flex items-center gap-2 cursor-pointer ${
                isActive
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* Main Active Sub-View Area */}
      <div>
        {activeSubTab === 'dashboard' && <BiometricDashboard />}
        {activeSubTab === 'gateway' && <BiometricGatewayView />}
        {activeSubTab === 'kiosk' && <KioskPunchTerminal />}
        {activeSubTab === 'equipamentos' && <DeviceManagementView />}
        {activeSubTab === 'registos' && <PunchLogsView />}
        {activeSubTab === 'cadastro' && <BiometricEnrollmentView />}
        {activeSubTab === 'escalas' && <OccurrencesAndSchedulesView />}
        {activeSubTab === 'relatorios' && <BiometricReportsView />}
      </div>

    </div>
  );
};

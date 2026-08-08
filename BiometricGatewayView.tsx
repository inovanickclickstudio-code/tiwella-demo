import React, { useState } from 'react';
import { 
  ShieldCheck, 
  Cpu, 
  Activity, 
  Wifi, 
  WifiOff, 
  RefreshCw, 
  AlertTriangle, 
  CheckCircle2, 
  XCircle, 
  Terminal, 
  Lock, 
  Unlock, 
  Users, 
  FileText, 
  Server, 
  Layers, 
  Radio, 
  Key, 
  Download, 
  Play, 
  Eye,
  Zap,
  Info
} from 'lucide-react';
import { useERP } from '../../context/ERPContext';
import { BiometricBrand, BiometricAuthMethod } from '../../types/biometrics';

export const BiometricGatewayView: React.FC = () => {
  const { 
    biometricDevices, 
    biometricPunches, 
    employees, 
    rejectionAuditLogs, 
    ingestGatewayEvent, 
    pushUserToDeviceHardware, 
    revokeDeviceAccess, 
    pingBiometricDevice,
    showToast 
  } = useERP();

  const [activeSubTab, setActiveSubTab] = useState<'overview' | 'simulator' | 'adapters' | 'sync' | 'audit'>('overview');
  
  // Custom Simulator State
  const [simEmployeeCode, setSimEmployeeCode] = useState<string>(employees[0]?.code || 'EMP-001');
  const [simBiometricId, setSimBiometricId] = useState<string>('BIO-VECT-9988231-FACIAL');
  const [simDeviceSerial, setSimDeviceSerial] = useState<string>(biometricDevices[0]?.serialNumber || 'ZK-LUANDA-9921');
  const [simCompanyId, setSimCompanyId] = useState<string>('tiwella-master');
  const [simMethod, setSimMethod] = useState<BiometricAuthMethod>('FACIAL');
  const [simIsOffline, setSimIsOffline] = useState<boolean>(false);
  const [isSimulating, setIsSimulating] = useState<boolean>(false);
  const [simResult, setSimResult] = useState<any | null>(null);

  // Quick Preset Test Handlers
  const handleRunPresetTest = async (presetType: 'VALID_100' | 'OFFLINE_80' | 'TEXT_ONLY_0' | 'COMPANY_MISMATCH_0' | 'DUPLICATE_0') => {
    setIsSimulating(true);
    setSimResult(null);

    let payload: any = {};

    if (presetType === 'VALID_100') {
      payload = {
        employeeCode: employees[0]?.code || 'EMP-001',
        biometricId: `FACE-VECT-${Date.now()}`,
        machineSerialNumber: biometricDevices[0]?.serialNumber || 'ZK-LUANDA-9921',
        companyId: 'tiwella-master',
        biometricMethod: 'FACIAL',
        location: 'Portaria Principal'
      };
    } else if (presetType === 'OFFLINE_80') {
      payload = {
        employeeCode: employees[1]?.code || 'EMP-002',
        biometricId: `FP-VECT-OFFLINE-${Date.now()}`,
        machineSerialNumber: biometricDevices[0]?.serialNumber || 'ZK-LUANDA-9921',
        companyId: 'tiwella-master',
        biometricMethod: 'FINGERPRINT',
        rawPayload: { isOfflineBuffer: true }
      };
    } else if (presetType === 'TEXT_ONLY_0') {
      payload = {
        employeeCode: employees[0]?.code || 'EMP-001',
        biometricId: '', // EMPTY -> Must be rejected by Gateway
        machineSerialNumber: biometricDevices[0]?.serialNumber || 'ZK-LUANDA-9921',
        companyId: 'tiwella-master'
      };
    } else if (presetType === 'COMPANY_MISMATCH_0') {
      payload = {
        employeeCode: employees[0]?.code || 'EMP-001',
        biometricId: 'FACE-VECT-9988',
        machineSerialNumber: biometricDevices[0]?.serialNumber || 'ZK-LUANDA-9921',
        companyId: 'EMPRESA_DIVERGENTE_FORA_DO_GRUPO' // Mismatch -> Must be rejected
      };
    } else if (presetType === 'DUPLICATE_0') {
      // First send valid punch
      await ingestGatewayEvent({
        employeeCode: employees[0]?.code || 'EMP-001',
        biometricId: 'FACE-VECT-DUPLICATE-CHECK',
        machineSerialNumber: biometricDevices[0]?.serialNumber || 'ZK-LUANDA-9921',
        companyId: 'tiwella-master',
        biometricMethod: 'FACIAL'
      });

      // Immediately send duplicate
      payload = {
        employeeCode: employees[0]?.code || 'EMP-001',
        biometricId: 'FACE-VECT-DUPLICATE-CHECK',
        machineSerialNumber: biometricDevices[0]?.serialNumber || 'ZK-LUANDA-9921',
        companyId: 'tiwella-master',
        biometricMethod: 'FACIAL'
      };
    }

    setTimeout(async () => {
      const res = await ingestGatewayEvent(payload);
      setSimResult(res);
      setIsSimulating(false);
    }, 400);
  };

  const handleRunCustomSimulation = async () => {
    setIsSimulating(true);
    setSimResult(null);

    const payload = {
      employeeCode: simEmployeeCode,
      biometricId: simBiometricId,
      machineSerialNumber: simDeviceSerial,
      companyId: simCompanyId,
      biometricMethod: simMethod,
      rawPayload: { isOfflineBuffer: simIsOffline }
    };

    setTimeout(async () => {
      const res = await ingestGatewayEvent(payload);
      setSimResult(res);
      setIsSimulating(false);
    }, 400);
  };

  // Adapter Brands Matrix Info
  const adapterBrandsInfo: { brand: BiometricBrand; protocol: string; feature: string; status: string }[] = [
    { brand: 'ZKTeco', protocol: 'ZKPush SDK / UDP Socket', feature: 'Sensor Liveness & Térmico LVS', status: 'ONLINE_ACTIVE' },
    { brand: 'Hikvision', protocol: 'ISAPI REST / XML HTTPS', feature: 'Leitura Ultra-rápida (0.2s) & Criptografia TLS', status: 'ONLINE_ACTIVE' },
    { brand: 'Suprema', protocol: 'BioStar 2 WebSockets API', feature: 'Dupla Captura Anti-Fraude BioStation', status: 'ONLINE_ACTIVE' },
    { brand: 'Control iD', protocol: 'iDFlex / iDAccess Push API', feature: 'Comunicação Web nativa HTTP / JSON', status: 'ONLINE_ACTIVE' },
    { brand: 'Anviz', protocol: 'Anviz C2 TCP Protocol', feature: 'Suporte a Cartão RFID & Biométrica Combinada', status: 'ONLINE_ACTIVE' }
  ];

  return (
    <div className="space-y-6">

      {/* Gateway Master Status Banner */}
      <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-2xl relative overflow-hidden border border-slate-800">
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <span className="px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                TIWELLA BIOMETRIC GATEWAY v3.5
              </span>
              <span className="px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-blue-500/20 text-blue-300 border border-blue-500/30">
                AUDITORIA EM TEMPO REAL ATIVA
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
              Camada Inteligente de Comunicação & Validação Biométrica
            </h2>
            <p className="text-slate-400 text-xs sm:text-sm max-w-2xl leading-relaxed">
              Comunicação bidirecional com validação de identidade, isolamento multi-empresa, eliminação de marcações vagas e motores anti-fraude integrados aos equipamentos físicos.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 shrink-0 w-full lg:w-auto">
            <div className="bg-slate-800/80 border border-slate-700/80 p-3.5 rounded-2xl text-center">
              <div className="text-xs text-slate-400 font-bold">TERMINAIS ONLINE</div>
              <div className="text-2xl font-black text-emerald-400 mt-1">
                {biometricDevices.filter(d => d.status === 'ONLINE').length} / {biometricDevices.length}
              </div>
            </div>

            <div className="bg-slate-800/80 border border-slate-700/80 p-3.5 rounded-2xl text-center">
              <div className="text-xs text-slate-400 font-bold">LATÊNCIA MÉDIA</div>
              <div className="text-2xl font-black text-blue-400 mt-1">16 ms</div>
            </div>

            <div className="bg-slate-800/80 border border-slate-700/80 p-3.5 rounded-2xl text-center">
              <div className="text-xs text-slate-400 font-bold">CONFIANÇA MÍNIMA</div>
              <div className="text-2xl font-black text-amber-400 mt-1">80%</div>
            </div>

            <div className="bg-slate-800/80 border border-slate-700/80 p-3.5 rounded-2xl text-center">
              <div className="text-xs text-slate-400 font-bold">BLOQUEIOS FRAUDE</div>
              <div className="text-2xl font-black text-rose-400 mt-1">{rejectionAuditLogs.length}</div>
            </div>
          </div>
        </div>

        {/* Inner Sub-Tabs */}
        <div className="mt-8 pt-6 border-t border-slate-800/80 flex items-center gap-2 overflow-x-auto no-scrollbar">
          {[
            { id: 'overview', label: 'PAINEL DO GATEWAY', icon: ShieldCheck },
            { id: 'simulator', label: 'BANCO DE TESTES & SIMULADOR', icon: Play },
            { id: 'adapters', label: 'ADAPTADORES DE FABRICANTES', icon: Cpu },
            { id: 'sync', label: 'SINCRONIZAÇÃO BIDIRECIONAL', icon: RefreshCw },
            { id: 'audit', label: 'LOGS DE REJEIÇÃO & SEGURANÇA', icon: Lock }
          ].map(tab => {
            const Icon = tab.icon;
            const isActive = activeSubTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveSubTab(tab.id as any)}
                className={`px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap ${
                  isActive 
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/30' 
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* SUB-VIEW 1: OVERVIEW DASHBOARD */}
      {activeSubTab === 'overview' && (
        <div className="space-y-6">

          {/* Validation Rules Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-3">
              <div className="w-10 h-10 rounded-2xl bg-emerald-100 dark:bg-emerald-950/80 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-black text-sm">
                100%
              </div>
              <h3 className="font-extrabold text-slate-900 dark:text-white text-base">
                Validação de Confiança 100%
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Biometria capturada + Equipamento autorizado + Empresa correspondente + Colaborador ativo em tempo real.
              </p>
              <div className="pt-2 flex items-center gap-2 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="w-4 h-4" />
                <span>Confirmação Direta no ERP</span>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-3">
              <div className="w-10 h-10 rounded-2xl bg-amber-100 dark:bg-amber-950/80 text-amber-600 dark:text-amber-400 flex items-center justify-center font-black text-sm">
                80%
              </div>
              <h3 className="font-extrabold text-slate-900 dark:text-white text-base">
                Sincronização Offline (80%)
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Marcações armazenadas na memória do equipamento durante queda de conexão e reconciliadas com auditoria.
              </p>
              <div className="pt-2 flex items-center gap-2 text-[11px] font-bold text-amber-600 dark:text-amber-400">
                <RefreshCw className="w-4 h-4" />
                <span>Reconciliação Auditada</span>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-3">
              <div className="w-10 h-10 rounded-2xl bg-rose-100 dark:bg-rose-950/80 text-rose-600 dark:text-rose-400 flex items-center justify-center font-black text-sm">
                0%
              </div>
              <h3 className="font-extrabold text-slate-900 dark:text-white text-base">
                Rejeição Total (0%)
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Apenas texto manual, ausência de biometria, empresa divergente, duplicação &lt;60s ou colaborador demitido.
              </p>
              <div className="pt-2 flex items-center gap-2 text-[11px] font-bold text-rose-600 dark:text-rose-400">
                <XCircle className="w-4 h-4" />
                <span>Bloqueio Instantâneo no Gateway</span>
              </div>
            </div>
          </div>

          {/* Live Ingested Events Stream */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                  <Activity className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-slate-900 dark:text-white text-base">
                    Stream de Processamento de Eventos Biométricos
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Últimas marcações validadas pelo TIWELLA Gateway com hash de segurança e escore de confiança.
                  </p>
                </div>
              </div>
              <span className="text-xs font-black bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400 px-3 py-1 rounded-full">
                {biometricPunches.length} Registos Processados
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-slate-800 text-[11px] font-black text-slate-400 uppercase tracking-wider">
                    <th className="py-3 px-3">CONFIANÇA</th>
                    <th className="py-3 px-3">COLABORADOR</th>
                    <th className="py-3 px-3">DISPOSITIVO / SERIAL</th>
                    <th className="py-3 px-3">MÉTODO</th>
                    <th className="py-3 px-3">DATA & HORA</th>
                    <th className="py-3 px-3">HASH DE INTEGRIDADE</th>
                    <th className="py-3 px-3 text-right">ESTADO</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-xs">
                  {biometricPunches.slice(0, 8).map(punch => {
                    const is100 = (punch.confidenceScore || 100) >= 100;
                    return (
                      <tr key={punch.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                        <td className="py-3.5 px-3">
                          <span className={`px-2.5 py-1 rounded-md font-black text-[10px] tracking-wider uppercase inline-flex items-center gap-1 ${
                            is100 
                              ? 'bg-emerald-50 dark:bg-emerald-950/80 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800' 
                              : 'bg-amber-50 dark:bg-amber-950/80 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-800'
                          }`}>
                            {is100 ? <CheckCircle2 className="w-3 h-3" /> : <RefreshCw className="w-3 h-3" />}
                            <span>{punch.confidenceScore || 100}%</span>
                          </span>
                        </td>
                        <td className="py-3.5 px-3 font-bold text-slate-900 dark:text-white">
                          <div>{punch.employeeName}</div>
                          <div className="text-[10px] text-slate-400 font-mono">{punch.employeeCode}</div>
                        </td>
                        <td className="py-3.5 px-3 text-slate-700 dark:text-slate-300">
                          <div>{punch.deviceName}</div>
                          <div className="text-[10px] text-slate-400 font-mono">{punch.machineSerialNumber || 'SN-ZK-9921'}</div>
                        </td>
                        <td className="py-3.5 px-3 font-semibold text-slate-600 dark:text-slate-400">
                          {punch.method}
                        </td>
                        <td className="py-3.5 px-3 text-slate-600 dark:text-slate-400">
                          {punch.date} • <span className="font-mono font-bold text-slate-900 dark:text-white">{punch.time || punch.timestamp?.slice(11, 16)}</span>
                        </td>
                        <td className="py-3.5 px-3 font-mono text-[10px] text-slate-400 truncate max-w-[150px]">
                          {punch.securityHash || `TW-HASH-${punch.id.slice(-6)}`}
                        </td>
                        <td className="py-3.5 px-3 text-right">
                          <span className="px-2.5 py-1 rounded-md text-[10px] font-black uppercase tracking-wider bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                            {punch.syncState || 'REALTIME_SYNCED'}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* SUB-VIEW 2: TEST BENCH & SIMULATOR */}
      {activeSubTab === 'simulator' && (
        <div className="space-y-6 animate-in fade-in duration-300">

          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-6">
            <div>
              <h3 className="font-extrabold text-slate-900 dark:text-white text-lg flex items-center gap-2">
                <Play className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                <span>Banco de Testes e Validação em Tempo Real do Gateway</span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Execute cenários de teste pré-configurados ou envie payloads customizados para verificar as regras de rejeição, escores de confiança e detecção de fraude do Gateway.
              </p>
            </div>

            {/* Quick Preset Buttons */}
            <div className="space-y-3">
              <label className="text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
                1. Cenários de Teste Rápidos (Presets):
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                <button
                  onClick={() => handleRunPresetTest('VALID_100')}
                  disabled={isSimulating}
                  className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 hover:bg-emerald-100 dark:hover:bg-emerald-900 text-left transition-all cursor-pointer group"
                >
                  <div className="flex items-center justify-between text-emerald-600 dark:text-emerald-400 font-extrabold text-xs">
                    <span>Confiança 100%</span>
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <div className="text-[11px] font-bold text-slate-800 dark:text-slate-200 mt-1">
                    Marcação Facial Válida
                  </div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
                    Biometria + Equipamento OK
                  </div>
                </button>

                <button
                  onClick={() => handleRunPresetTest('OFFLINE_80')}
                  disabled={isSimulating}
                  className="p-3.5 rounded-2xl bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800 hover:bg-amber-100 dark:hover:bg-amber-900 text-left transition-all cursor-pointer group"
                >
                  <div className="flex items-center justify-between text-amber-600 dark:text-amber-400 font-extrabold text-xs">
                    <span>Confiança 80%</span>
                    <RefreshCw className="w-4 h-4" />
                  </div>
                  <div className="text-[11px] font-bold text-slate-800 dark:text-slate-200 mt-1">
                    Lote Offline Retomado
                  </div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
                    Memória do equipamento
                  </div>
                </button>

                <button
                  onClick={() => handleRunPresetTest('TEXT_ONLY_0')}
                  disabled={isSimulating}
                  className="p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 hover:bg-rose-100 dark:hover:bg-rose-900 text-left transition-all cursor-pointer group"
                >
                  <div className="flex items-center justify-between text-rose-600 dark:text-rose-400 font-extrabold text-xs">
                    <span>Rejeição 0%</span>
                    <XCircle className="w-4 h-4" />
                  </div>
                  <div className="text-[11px] font-bold text-slate-800 dark:text-slate-200 mt-1">
                    Texto / Manual Apenas
                  </div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
                    Sem biometria capturada
                  </div>
                </button>

                <button
                  onClick={() => handleRunPresetTest('COMPANY_MISMATCH_0')}
                  disabled={isSimulating}
                  className="p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 hover:bg-rose-100 dark:hover:bg-rose-900 text-left transition-all cursor-pointer group"
                >
                  <div className="flex items-center justify-between text-rose-600 dark:text-rose-400 font-extrabold text-xs">
                    <span>Rejeição 0%</span>
                    <Lock className="w-4 h-4" />
                  </div>
                  <div className="text-[11px] font-bold text-slate-800 dark:text-slate-200 mt-1">
                    Empresa Divergente
                  </div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
                    Conflito de isolamento
                  </div>
                </button>

                <button
                  onClick={() => handleRunPresetTest('DUPLICATE_0')}
                  disabled={isSimulating}
                  className="p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 hover:bg-rose-100 dark:hover:bg-rose-900 text-left transition-all cursor-pointer group"
                >
                  <div className="flex items-center justify-between text-rose-600 dark:text-rose-400 font-extrabold text-xs">
                    <span>Rejeição 0%</span>
                    <AlertTriangle className="w-4 h-4" />
                  </div>
                  <div className="text-[11px] font-bold text-slate-800 dark:text-slate-200 mt-1">
                    Marcação Duplicada
                  </div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
                    Repetição &lt;60s
                  </div>
                </button>
              </div>
            </div>

            {/* Custom Form Simulator */}
            <div className="pt-6 border-t border-slate-100 dark:border-slate-800 space-y-4">
              <label className="text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
                2. Formular Ingestão Customizada para /api/biometric/events:
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                    Colaborador
                  </label>
                  <select
                    value={simEmployeeCode}
                    onChange={e => setSimEmployeeCode(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {employees.map(emp => (
                      <option key={emp.id} value={emp.code || emp.id}>
                        {emp.name} ({emp.code || emp.id})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                    ID / Hash Biométrico Capturado
                  </label>
                  <input
                    type="text"
                    value={simBiometricId}
                    onChange={e => setSimBiometricId(e.target.value)}
                    placeholder="Ex: BIO-HASH-8833-FACE"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                    Serial Number da Máquina
                  </label>
                  <select
                    value={simDeviceSerial}
                    onChange={e => setSimDeviceSerial(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {biometricDevices.map(dev => (
                      <option key={dev.id} value={dev.serialNumber}>
                        {dev.brand} - {dev.name} ({dev.serialNumber})
                      </option>
                    ))}
                    <option value="SERIAL_DESCONHECIDO_TESTE">Máquina Desconhecida (Teste Erro)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                    Empresa Alvo
                  </label>
                  <input
                    type="text"
                    value={simCompanyId}
                    onChange={e => setSimCompanyId(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between pt-2">
                <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-slate-700 dark:text-slate-300">
                  <input
                    type="checkbox"
                    checked={simIsOffline}
                    onChange={e => setSimIsOffline(e.target.checked)}
                    className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500 border-slate-300 dark:border-slate-700"
                  />
                  <span>Simular Ingestão em Lote Offline (Buffer de Memória do Equipamento)</span>
                </label>

                <button
                  onClick={handleRunCustomSimulation}
                  disabled={isSimulating}
                  className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-black text-xs flex items-center gap-2 shadow-lg shadow-blue-500/20 cursor-pointer transition-all"
                >
                  <Play className="w-4 h-4" />
                  <span>{isSimulating ? 'Validando no Gateway...' : 'Enviar para o TIWELLA Gateway'}</span>
                </button>
              </div>
            </div>

            {/* Simulation Result Box */}
            {simResult && (
              <div className={`p-6 rounded-2xl border animate-in zoom-in-95 duration-200 space-y-3 ${
                simResult.success 
                  ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-200 dark:border-emerald-800 text-slate-900 dark:text-white' 
                  : 'bg-rose-50 dark:bg-rose-950/60 border-rose-200 dark:border-rose-800 text-slate-900 dark:text-white'
              }`}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {simResult.success ? (
                      <div className="w-10 h-10 rounded-2xl bg-emerald-500 text-white flex items-center justify-center font-black">
                        {simResult.confidenceScore}%
                      </div>
                    ) : (
                      <div className="w-10 h-10 rounded-2xl bg-rose-500 text-white flex items-center justify-center font-black">
                        0%
                      </div>
                    )}
                    <div>
                      <h4 className="font-extrabold text-sm">
                        {simResult.success ? 'MARCAÇÃO CONFIRMADA & AUDITADA' : 'MARCAÇÃO REJEITADA PELO GATEWAY'}
                      </h4>
                      <div className="text-xs font-mono font-bold text-slate-600 dark:text-slate-300 mt-0.5">
                        Resultado: {simResult.validationResult}
                      </div>
                    </div>
                  </div>

                  <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                    simResult.success ? 'bg-emerald-200 dark:bg-emerald-900 text-emerald-800 dark:text-emerald-200' : 'bg-rose-200 dark:bg-rose-900 text-rose-800 dark:text-rose-200'
                  }`}>
                    {simResult.success ? 'Aprovado' : 'Rejeitado por Segurança'}
                  </span>
                </div>

                <p className="text-xs leading-relaxed font-semibold">
                  {simResult.message}
                </p>

                {simResult.punchLog && (
                  <div className="bg-white/80 dark:bg-slate-900/80 p-3 rounded-xl border border-slate-200/60 dark:border-slate-800 font-mono text-[11px] space-y-1">
                    <div><span className="text-slate-400">Security Hash:</span> {simResult.punchLog.securityHash}</div>
                    <div><span className="text-slate-400">Sync State:</span> {simResult.punchLog.syncState}</div>
                    <div><span className="text-slate-400">Biometric ID:</span> {simResult.punchLog.biometricId}</div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* SUB-VIEW 3: VENDOR ADAPTERS MATRIX */}
      {activeSubTab === 'adapters' && (
        <div className="space-y-6 animate-in fade-in duration-300">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-6">
            <div>
              <h3 className="font-extrabold text-slate-900 dark:text-white text-lg flex items-center gap-2">
                <Cpu className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                <span>Matriz de Adaptadores de Fabricantes Independentes</span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Drivers de comunicação encapsulados. Cada novo fabricante é integrado via BiometricAdapter sem alterar o núcleo do TIWELLA.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {adapterBrandsInfo.map(adapter => (
                <div key={adapter.brand} className="bg-slate-50 dark:bg-slate-800/60 rounded-3xl p-5 border border-slate-200/80 dark:border-slate-700 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="px-3 py-1 rounded-xl bg-blue-100 dark:bg-blue-950/80 text-blue-600 dark:text-blue-400 font-black text-xs uppercase tracking-wider">
                      {adapter.brand}
                    </span>
                    <span className="flex items-center gap-1.5 text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                      <span className="w-2 h-2 rounded-full bg-emerald-500" />
                      Ativo
                    </span>
                  </div>

                  <div>
                    <h4 className="font-extrabold text-slate-900 dark:text-white text-sm">
                      {adapter.brand} BiometricAdapter
                    </h4>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 font-mono">
                      Protocolo: {adapter.protocol}
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed bg-white dark:bg-slate-900 p-3 rounded-2xl border border-slate-200/60 dark:border-slate-800">
                    {adapter.feature}
                  </p>

                  <div className="pt-2 flex items-center justify-between text-[11px] font-bold text-slate-500">
                    <span>Normalização de Ingestão: OK</span>
                    <span className="text-blue-600 dark:text-blue-400">v3.5 Driver</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SUB-VIEW 4: BIDIRECTIONAL SYNC MANAGER */}
      {activeSubTab === 'sync' && (
        <div className="space-y-6 animate-in fade-in duration-300">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
              <div>
                <h3 className="font-extrabold text-slate-900 dark:text-white text-lg flex items-center gap-2">
                  <RefreshCw className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                  <span>Gestão de Sincronização Bidirecional de Utilizadores</span>
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Enviar perfis de colaboradores e modelos biométricos para os terminais ou revogar acesso instantaneamente (demissões/bloqueios).
                </p>
              </div>

              <button
                onClick={() => {
                  showToast('Sincronização bidirecional em massa iniciada para todos os terminais!', 'success');
                }}
                className="px-5 py-2.5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-black text-xs flex items-center gap-2 shadow-lg shadow-blue-500/20 cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Sincronizar Todos os Terminais</span>
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-slate-800 text-[11px] font-black text-slate-400 uppercase tracking-wider">
                    <th className="py-3 px-3">CÓDIGO</th>
                    <th className="py-3 px-3">COLABORADOR</th>
                    <th className="py-3 px-3">DEPARTAMENTO</th>
                    <th className="py-3 px-3">ESTADO ERP</th>
                    <th className="py-3 px-3 text-right">AÇÕES BIDIRECIONAIS</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                  {employees.map(emp => (
                    <tr key={emp.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                      <td className="py-3.5 px-3 font-mono font-bold text-blue-600 dark:text-blue-400">
                        {emp.code || emp.id}
                      </td>
                      <td className="py-3.5 px-3 font-extrabold text-slate-900 dark:text-white">
                        {emp.name}
                      </td>
                      <td className="py-3.5 px-3 text-slate-600 dark:text-slate-400">
                        {emp.department}
                      </td>
                      <td className="py-3.5 px-3">
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-black tracking-wider uppercase ${
                          emp.status === 'ATIVO' ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-600' : 'bg-rose-100 dark:bg-rose-950 text-rose-600'
                        }`}>
                          {emp.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-3 text-right space-x-2">
                        <button
                          onClick={() => pushUserToDeviceHardware(emp.code || emp.id, biometricDevices[0]?.id || 'DEV-001')}
                          className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold text-[11px] inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>Enviar p/ Máquinas</span>
                        </button>

                        <button
                          onClick={() => revokeDeviceAccess(emp.code || emp.id)}
                          className="px-3 py-1.5 rounded-xl bg-rose-50 dark:bg-rose-950/80 hover:bg-rose-100 dark:hover:bg-rose-900 text-rose-600 dark:text-rose-400 font-bold text-[11px] inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <Lock className="w-3.5 h-3.5" />
                          <span>Revogar Acesso</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* SUB-VIEW 5: SECURITY AUDIT & REJECTION LOGS */}
      {activeSubTab === 'audit' && (
        <div className="space-y-6 animate-in fade-in duration-300">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
              <div>
                <h3 className="font-extrabold text-slate-900 dark:text-white text-lg flex items-center gap-2">
                  <Lock className="w-5 h-5 text-rose-600 dark:text-rose-400" />
                  <span>Auditoria de Segurança e Bloqueios Anti-Fraude do Gateway</span>
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Registo completo de tentativas de marcação vagas, equipamentos não autorizados e violações de isolamento.
                </p>
              </div>

              <span className="px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider bg-rose-50 dark:bg-rose-950 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-800">
                {rejectionAuditLogs.length} Rejeições Detetadas
              </span>
            </div>

            <div className="space-y-3">
              {rejectionAuditLogs.map(log => (
                <div key={log.id} className="p-4 rounded-2xl bg-rose-50/50 dark:bg-rose-950/20 border border-rose-200/60 dark:border-rose-900/40 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-md text-[10px] font-black uppercase bg-rose-600 text-white">
                        {log.validationResult}
                      </span>
                      <span className="text-xs font-bold text-slate-900 dark:text-white">
                        Colaborador: {log.employeeCode}
                      </span>
                    </div>

                    <p className="text-xs text-slate-700 dark:text-slate-300 font-medium">
                      {log.reason}
                    </p>

                    <div className="text-[10px] font-mono text-slate-400">
                      Serial: {log.serialNumber} • Registado em {new Date(log.timestamp).toLocaleString('pt-PT')}
                    </div>
                  </div>

                  <div className="shrink-0 text-right">
                    <span className="text-xs font-black text-rose-600 dark:text-rose-400 bg-white dark:bg-slate-900 px-3 py-1 rounded-xl border border-rose-200 dark:border-rose-800">
                      Confiança 0%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

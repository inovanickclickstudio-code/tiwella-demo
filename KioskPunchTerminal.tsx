import React, { useState, useRef, useEffect } from 'react';
import { 
  Camera, 
  Fingerprint, 
  CreditCard, 
  Keyboard, 
  CheckCircle2, 
  AlertCircle, 
  Volume2, 
  VolumeX, 
  ShieldCheck, 
  Sparkles, 
  Clock, 
  Cpu, 
  RefreshCw,
  UserCheck
} from 'lucide-react';
import { useERP } from '../../context/ERPContext';
import { BiometricAuthMethod, PunchEventType } from '../../types/biometrics';

export const KioskPunchTerminal: React.FC = () => {
  const { 
    biometricDevices, 
    biometricProfiles, 
    recordBiometricPunch,
    employees 
  } = useERP();

  const [selectedMethod, setSelectedMethod] = useState<BiometricAuthMethod>('FACIAL');
  const [selectedEventType, setSelectedEventType] = useState<PunchEventType>('ENTRADA');
  const [selectedDeviceId, setSelectedDeviceId] = useState<string>(biometricDevices[0]?.id || '');
  
  // PIN & RFID States
  const [pinInput, setPinInput] = useState<string>('');
  const [rfidInput, setRfidInput] = useState<string>('');
  const [selectedEmployeeCode, setSelectedEmployeeCode] = useState<string>(biometricProfiles[0]?.employeeCode || 'EMP-001');

  // Scanner Simulation States
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [scanResult, setScanResult] = useState<{
    success: boolean;
    employeeName: string;
    message: string;
    score: number;
  } | null>(null);

  // Webcam stream
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [webcamActive, setWebcamActive] = useState<boolean>(false);
  const [webcamError, setWebcamError] = useState<boolean>(false);

  // Clock
  const [currentTime, setCurrentTime] = useState<string>('');
  const [currentDate, setCurrentDate] = useState<string>('');

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
      setCurrentDate(now.toLocaleDateString('pt-PT', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }));
    };
    updateClock();
    const timer = setInterval(updateClock, 1000);
    return () => clearInterval(timer);
  }, []);

  // Request real camera when method is FACIAL
  useEffect(() => {
    if (selectedMethod === 'FACIAL') {
      navigator.mediaDevices?.getUserMedia({ video: true })
        .then(stream => {
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
            setWebcamActive(true);
            setWebcamError(false);
          }
        })
        .catch(() => {
          setWebcamActive(false);
          setWebcamError(true);
        });
    } else {
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
      }
      setWebcamActive(false);
    }
  }, [selectedMethod]);

  // Trigger Punch Action
  const handleExecutePunch = async (codeToUse?: string) => {
    const targetCode = codeToUse || selectedEmployeeCode || pinInput || rfidInput;
    if (!targetCode) return;

    setIsScanning(true);
    setScanResult(null);

    // Simulate biometric processing delay
    setTimeout(async () => {
      const profile = biometricProfiles.find(p => p.employeeCode === targetCode || p.pinCode === targetCode || p.rfidCardNumber === targetCode) ||
        biometricProfiles[0];

      const res = await recordBiometricPunch({
        employeeCode: profile?.employeeCode || targetCode,
        method: selectedMethod,
        eventType: selectedEventType,
        deviceId: selectedDeviceId,
        rawScore: 98.4
      });

      setIsScanning(false);
      setScanResult({
        success: res.success,
        employeeName: profile?.employeeName || 'Colaborador',
        message: res.message,
        score: 98.4
      });

      // Clear inputs
      setPinInput('');
      setRfidInput('');

      // Auto dismiss success screen after 4 seconds
      setTimeout(() => {
        setScanResult(null);
      }, 4000);
    }, 1200);
  };

  const handleKeypadPress = (val: string) => {
    if (val === 'CLEAR') {
      setPinInput('');
    } else if (val === 'ENTER') {
      if (pinInput.length >= 4) {
        handleExecutePunch(pinInput);
      }
    } else {
      if (pinInput.length < 6) {
        setPinInput(prev => prev + val);
      }
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      
      {/* Top Header Live Clock & Terminal Selector */}
      <div className="bg-slate-900 text-white p-6 rounded-3xl shadow-2xl flex flex-col md:flex-row items-center justify-between gap-6 border border-slate-800">
        
        {/* Terminal Info */}
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-blue-600 flex items-center justify-center text-white shadow-lg shadow-blue-500/30 shrink-0">
            <Cpu className="w-7 h-7" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-xs font-bold text-emerald-400 uppercase tracking-widest">
                KIOSK ONLINE • PRONTO PARA MARCAÇÃO
              </span>
            </div>
            <h2 className="text-xl font-black tracking-tight mt-0.5">
              Totem de Marcação Biométrica
            </h2>
            <div className="flex items-center gap-2 mt-1 text-xs text-slate-400">
              <span>Equipamento:</span>
              <select
                value={selectedDeviceId}
                onChange={(e) => setSelectedDeviceId(e.target.value)}
                className="bg-slate-800 border border-slate-700 text-white rounded-lg px-2 py-1 font-bold text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {biometricDevices.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name} ({d.brand})
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Live Clock Display */}
        <div className="text-center md:text-right bg-slate-800/80 px-6 py-3 rounded-2xl border border-slate-700">
          <p className="text-3xl font-black font-mono tracking-tight text-blue-400">
            {currentTime || '00:00:00'}
          </p>
          <p className="text-[11px] font-bold text-slate-300 capitalize mt-0.5">
            {currentDate}
          </p>
        </div>

      </div>

      {/* Main Terminal Interface Card */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xl p-6 lg:p-8 space-y-8">
        
        {/* Event Type Tabs Selector */}
        <div>
          <label className="block text-xs font-black uppercase tracking-wider text-slate-500 mb-3">
            1. Selecione o Tipo de Evento
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { type: 'ENTRADA', label: 'ENTRADA', desc: 'Início do Turno', color: 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300' },
              { type: 'ENTRADA_INTERVALO', label: 'INÍCIO ALMOÇO', desc: 'Saída para Intervalo', color: 'border-amber-500 bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300' },
              { type: 'SAIDA_INTERVALO', label: 'FIM ALMOÇO', desc: 'Retorno do Intervalo', color: 'border-blue-500 bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300' },
              { type: 'SAIDA', label: 'SAÍDA', desc: 'Fim do expediente', color: 'border-rose-500 bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300' },
            ].map((item) => {
              const active = selectedEventType === item.type;
              return (
                <button
                  key={item.type}
                  onClick={() => setSelectedEventType(item.type as PunchEventType)}
                  className={`p-4 rounded-2xl border-2 text-left transition-all cursor-pointer ${
                    active 
                      ? `${item.color} shadow-md scale-[1.02]` 
                      : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-slate-50/50 dark:bg-slate-800/40'
                  }`}
                >
                  <span className="font-extrabold text-xs block tracking-wider uppercase">
                    {item.label}
                  </span>
                  <span className="text-[10px] font-semibold text-slate-400 block mt-0.5">
                    {item.desc}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Auth Method Selector */}
        <div>
          <label className="block text-xs font-black uppercase tracking-wider text-slate-500 mb-3">
            2. Escolha o Método Autenticação Biométrica
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { id: 'FACIAL', name: 'Reconhecimento Facial', icon: Camera, color: 'text-blue-500' },
              { id: 'FINGERPRINT', name: 'Impressão Digital', icon: Fingerprint, color: 'text-indigo-500' },
              { id: 'RFID', name: 'Cartão RFID / NFC', icon: CreditCard, color: 'text-purple-500' },
              { id: 'PIN', name: 'Código PIN / Teclado', icon: Keyboard, color: 'text-emerald-500' },
            ].map((m) => {
              const Icon = m.icon;
              const active = selectedMethod === m.id;
              return (
                <button
                  key={m.id}
                  onClick={() => setSelectedMethod(m.id as BiometricAuthMethod)}
                  className={`p-4 rounded-2xl border-2 flex flex-col items-center justify-center gap-2 transition-all cursor-pointer ${
                    active
                      ? 'border-blue-600 bg-blue-50/70 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 shadow-md font-bold'
                      : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                  }`}
                >
                  <Icon className={`w-7 h-7 ${active ? 'text-blue-600 dark:text-blue-400' : m.color}`} />
                  <span className="text-xs font-extrabold text-center">
                    {m.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Auth Scanner Interactive Box */}
        <div className="bg-slate-950 rounded-3xl p-6 lg:p-8 text-white min-h-[360px] flex flex-col items-center justify-center relative overflow-hidden shadow-inner border border-slate-800">
          
          {/* Success Overlay Notification Screen */}
          {scanResult && (
            <div className="absolute inset-0 bg-slate-950/95 z-30 flex flex-col items-center justify-center p-6 text-center animate-in fade-in duration-300">
              <div className="w-20 h-20 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mb-4 border-2 border-emerald-500 animate-bounce">
                <CheckCircle2 className="w-12 h-12" />
              </div>
              <h3 className="text-2xl font-black text-white">
                Ponto Registado com Sucesso!
              </h3>
              <p className="text-lg font-bold text-emerald-400 mt-1">
                {scanResult.employeeName}
              </p>
              <p className="text-xs font-semibold text-slate-400 mt-2 max-w-md">
                Evento: <strong className="text-white uppercase">{selectedEventType}</strong> • Precisão Biométrica: <strong className="text-emerald-400">{scanResult.score}%</strong>
              </p>
              <button
                onClick={() => setScanResult(null)}
                className="mt-6 px-6 py-2.5 bg-blue-600 text-white font-bold text-xs uppercase tracking-wider rounded-xl hover:bg-blue-500 transition-colors cursor-pointer"
              >
                Próxima Marcação
              </button>
            </div>
          )}

          {/* FACIAL WEBCAM SCANNER VIEW */}
          {selectedMethod === 'FACIAL' && (
            <div className="flex flex-col items-center space-y-4 w-full max-w-md text-center">
              <div className="relative w-64 h-64 rounded-2xl overflow-hidden border-2 border-blue-500 shadow-2xl bg-slate-900 flex items-center justify-center">
                <video 
                  ref={videoRef} 
                  autoPlay 
                  playsInline 
                  muted 
                  className={`w-full h-full object-cover ${webcamActive ? 'block' : 'hidden'}`}
                />

                {!webcamActive && (
                  <div className="flex flex-col items-center justify-center p-4 text-center">
                    <Camera className="w-12 h-12 text-blue-400 animate-pulse mb-2" />
                    <span className="text-xs font-bold text-slate-300">
                      {webcamError ? 'Câmera não permitida (Simulador IA ativo)' : 'A carregar scanner facial...'}
                    </span>
                  </div>
                )}

                {/* Facial Scanner Targeting Overlay Frame */}
                <div className="absolute inset-0 border-2 border-dashed border-blue-400/60 rounded-2xl pointer-events-none flex items-center justify-center">
                  <div className="w-48 h-56 border-2 border-emerald-400/80 rounded-3xl relative animate-pulse">
                    <span className="absolute top-2 left-2 text-[9px] font-mono text-emerald-400 font-bold bg-slate-900/80 px-1 rounded">
                      FACE 3D VECTOR OK
                    </span>
                  </div>
                </div>

                {isScanning && (
                  <div className="absolute inset-0 bg-blue-600/30 backdrop-blur-xs flex items-center justify-center">
                    <div className="text-center space-y-2">
                      <RefreshCw className="w-10 h-10 text-white animate-spin mx-auto" />
                      <p className="text-xs font-black uppercase text-white tracking-widest">
                        A Analisar Biometria...
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Employee Selector for Face Scan Simulation */}
              <div className="w-full space-y-2">
                <label className="text-xs font-bold text-slate-400 block">
                  Colaborador em frente à câmera:
                </label>
                <select
                  value={selectedEmployeeCode}
                  onChange={(e) => setSelectedEmployeeCode(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 text-white rounded-xl p-3 font-bold text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {biometricProfiles.map((p) => (
                    <option key={p.id} value={p.employeeCode}>
                      {p.employeeName} ({p.employeeCode}) - {p.department}
                    </option>
                  ))}
                </select>

                <button
                  disabled={isScanning}
                  onClick={() => handleExecutePunch()}
                  className="w-full py-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-black text-xs uppercase tracking-wider rounded-2xl hover:from-blue-500 hover:to-indigo-500 transition-all shadow-xl cursor-pointer flex items-center justify-center gap-2"
                >
                  <Sparkles className="w-4 h-4 text-blue-200" />
                  <span>Validar e Registar Ponto Facial</span>
                </button>
              </div>
            </div>
          )}

          {/* FINGERPRINT SCANNER VIEW */}
          {selectedMethod === 'FINGERPRINT' && (
            <div className="flex flex-col items-center space-y-6 w-full max-w-md text-center">
              <button
                disabled={isScanning}
                onClick={() => handleExecutePunch()}
                className="group relative w-36 h-36 rounded-3xl bg-slate-900 border-2 border-indigo-500 flex flex-col items-center justify-center gap-2 hover:border-indigo-400 hover:bg-slate-850 transition-all cursor-pointer shadow-2xl"
              >
                <Fingerprint className={`w-16 h-16 text-indigo-400 group-hover:scale-110 transition-transform ${isScanning ? 'animate-pulse text-emerald-400' : ''}`} />
                <span className="text-[10px] font-bold text-slate-400 group-hover:text-white uppercase tracking-wider">
                  {isScanning ? 'A Ler Digital...' : 'Toque Aqui'}
                </span>
              </button>

              <div className="w-full space-y-2">
                <label className="text-xs font-bold text-slate-400 block">
                  Selecione o Colaborador (Leitor Óptico):
                </label>
                <select
                  value={selectedEmployeeCode}
                  onChange={(e) => setSelectedEmployeeCode(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 text-white rounded-xl p-3 font-bold text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  {biometricProfiles.map((p) => (
                    <option key={p.id} value={p.employeeCode}>
                      {p.employeeName} ({p.employeeCode})
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {/* RFID / NFC VIEW */}
          {selectedMethod === 'RFID' && (
            <div className="flex flex-col items-center space-y-6 w-full max-w-md text-center">
              <div className="w-32 h-32 rounded-3xl bg-purple-950/60 border-2 border-purple-500 flex items-center justify-center text-purple-400 shadow-2xl animate-pulse">
                <CreditCard className="w-16 h-16" />
              </div>
              <p className="text-xs font-bold text-slate-300">
                Aproxime o cartão RFID ou etiqueta NFC do leitor do terminal
              </p>

              <div className="w-full space-y-2">
                <input
                  type="text"
                  placeholder="Aguardando leitura do cartão (ex: RFID-10029381)..."
                  value={rfidInput}
                  onChange={(e) => setRfidInput(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 text-white rounded-xl p-3 text-center font-mono font-bold text-xs focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
                <button
                  onClick={() => handleExecutePunch(rfidInput || 'RFID-10029381')}
                  className="w-full py-3.5 bg-purple-600 text-white font-black text-xs uppercase tracking-wider rounded-xl hover:bg-purple-500 transition-colors cursor-pointer"
                >
                  Simular Leitura do Cartão
                </button>
              </div>
            </div>
          )}

          {/* PIN KEYPAD VIEW */}
          {selectedMethod === 'PIN' && (
            <div className="flex flex-col items-center space-y-4 w-full max-w-xs text-center">
              
              {/* PIN Display */}
              <div className="w-full bg-slate-900 border-2 border-emerald-500/80 rounded-2xl py-3 px-4 font-mono font-black text-2xl text-emerald-400 tracking-widest min-h-[52px]">
                {pinInput ? '*'.repeat(pinInput.length) : <span className="text-slate-600 text-sm">DIGITE O PIN</span>}
              </div>

              {/* Keypad Grid */}
              <div className="grid grid-cols-3 gap-2.5 w-full">
                {['1', '2', '3', '4', '5', '6', '7', '8', '9', 'CLEAR', '0', 'ENTER'].map((key) => (
                  <button
                    key={key}
                    onClick={() => handleKeypadPress(key)}
                    className={`py-3.5 rounded-xl font-extrabold text-sm transition-all cursor-pointer ${
                      key === 'ENTER' ? 'bg-emerald-600 hover:bg-emerald-500 text-white col-span-1' :
                      key === 'CLEAR' ? 'bg-rose-600/80 hover:bg-rose-600 text-white text-xs' :
                      'bg-slate-900 hover:bg-slate-800 text-white border border-slate-800 active:scale-95'
                    }`}
                  >
                    {key}
                  </button>
                ))}
              </div>

            </div>
          )}

        </div>

      </div>

    </div>
  );
};

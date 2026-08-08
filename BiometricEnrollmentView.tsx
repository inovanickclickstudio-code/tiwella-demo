import React, { useState, useRef } from 'react';
import { 
  User, 
  Fingerprint, 
  Camera, 
  CreditCard, 
  Key, 
  CheckCircle2, 
  Plus, 
  Sparkles, 
  ShieldCheck, 
  Search,
  Upload,
  QrCode
} from 'lucide-react';
import { useERP } from '../../context/ERPContext';

export const BiometricEnrollmentView: React.FC = () => {
  const { 
    biometricProfiles, 
    enrollFingerprint, 
    enrollFace, 
    updateBiometricCredentials,
    employees 
  } = useERP();

  const [selectedProfileId, setSelectedProfileId] = useState<string>(biometricProfiles[0]?.id || '');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Active Enrollment Tab inside Profile
  const [activeSubTab, setActiveSubTab] = useState<'fingerprints' | 'face' | 'rfid_pin'>('fingerprints');

  // Finger Enrollment State
  const [selectedFingerIndex, setSelectedFingerIndex] = useState<number>(1); // Indicador D
  const [isEnrollingFinger, setIsEnrollingFinger] = useState<boolean>(false);

  // Face Enrollment State
  const [facePhotoUrl, setFacePhotoUrl] = useState<string>('https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300');
  const [isEnrollingFace, setIsEnrollingFace] = useState<boolean>(false);

  // RFID & PIN State
  const [rfidInput, setRfidInput] = useState<string>('');
  const [pinInput, setPinInput] = useState<string>('');

  const currentProfile = biometricProfiles.find(p => p.id === selectedProfileId) || biometricProfiles[0];

  const fingerNames = [
    'Polegar Direito', 'Indicador Direito', 'Médio Direito', 'Anelar Direito', 'Mínimo Direito',
    'Polegar Esquerdo', 'Indicador Esquerdo', 'Médio Esquerdo', 'Anelar Esquerdo', 'Mínimo Esquerdo'
  ];

  const handleEnrollFinger = () => {
    if (!currentProfile) return;
    setIsEnrollingFinger(true);
    setTimeout(() => {
      enrollFingerprint(currentProfile.employeeCode, selectedFingerIndex, fingerNames[selectedFingerIndex]);
      setIsEnrollingFinger(false);
    }, 1000);
  };

  const handleEnrollFace = () => {
    if (!currentProfile) return;
    setIsEnrollingFace(true);
    setTimeout(() => {
      enrollFace(currentProfile.employeeCode, facePhotoUrl);
      setIsEnrollingFace(false);
    }, 1200);
  };

  const handleSaveCredentials = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentProfile) return;
    updateBiometricCredentials(currentProfile.employeeCode, {
      rfidCardNumber: rfidInput || currentProfile.rfidCardNumber,
      pinCode: pinInput || currentProfile.pinCode
    });
  };

  const filteredProfiles = biometricProfiles.filter(p => 
    p.employeeName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.employeeCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.department.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      
      {/* Left Col: Employee List Selector */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 shadow-sm space-y-4">
        
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <h3 className="font-extrabold text-xs uppercase tracking-wider text-slate-800 dark:text-white flex items-center gap-2">
            <User className="w-4 h-4 text-blue-500" />
            Colaboradores ({biometricProfiles.length})
          </h3>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Buscar por nome ou código..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl pl-9 pr-3 py-2 text-xs font-bold text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* List */}
        <div className="space-y-2 max-h-[520px] overflow-y-auto">
          {filteredProfiles.map((p) => {
            const isSelected = p.id === currentProfile?.id;
            const hasFace = p.facialTemplates.length > 0;
            const fingerCount = p.fingerprints.length;

            return (
              <button
                key={p.id}
                onClick={() => setSelectedProfileId(p.id)}
                className={`w-full p-3 rounded-xl text-left border transition-all cursor-pointer flex items-center justify-between ${
                  isSelected 
                    ? 'border-blue-600 bg-blue-50/70 dark:bg-blue-950/50 shadow-sm' 
                    : 'border-slate-100 dark:border-slate-800/80 hover:bg-slate-50 dark:hover:bg-slate-800/40'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-300 font-extrabold flex items-center justify-center text-xs shrink-0">
                    {p.employeeName.substring(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <p className="font-extrabold text-xs text-slate-900 dark:text-white line-clamp-1">
                      {p.employeeName}
                    </p>
                    <p className="text-[10px] font-semibold text-slate-400">
                      {p.employeeCode} • {p.department}
                    </p>
                  </div>
                </div>

                {/* Enrollment Indicators Badges */}
                <div className="flex items-center gap-1.5 shrink-0">
                  <span className={`p-1 rounded ${fingerCount > 0 ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300' : 'bg-slate-100 text-slate-400 dark:bg-slate-800'}`} title={`${fingerCount} Digital(ais)`}>
                    <Fingerprint className="w-3.5 h-3.5" />
                  </span>
                  <span className={`p-1 rounded ${hasFace ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300' : 'bg-slate-100 text-slate-400 dark:bg-slate-800'}`} title={hasFace ? 'Face Cadastrada' : 'Sem Face'}>
                    <Camera className="w-3.5 h-3.5" />
                  </span>
                </div>
              </button>
            );
          })}
        </div>

      </div>

      {/* Right 2 Cols: Biometric Credential Enrollment Panel */}
      {currentProfile && (
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-6 shadow-sm space-y-6">
          
          {/* Selected Employee Card Banner */}
          <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white font-black text-lg flex items-center justify-center shadow-md shrink-0">
                {currentProfile.employeeName.substring(0, 2).toUpperCase()}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
                    {currentProfile.employeeName}
                  </h3>
                  <span className="text-[10px] font-bold text-blue-600 dark:text-blue-400 bg-blue-100 dark:bg-blue-950 px-2 py-0.5 rounded-md">
                    {currentProfile.employeeCode}
                  </span>
                </div>
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mt-0.5">
                  {currentProfile.role} • {currentProfile.department}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs font-bold text-slate-600 dark:text-slate-300">
              <ShieldCheck className="w-4 h-4 text-emerald-500" />
              <span>Status Biométrico: <strong className="text-emerald-600 dark:text-emerald-400">ATIVO</strong></span>
            </div>
          </div>

          {/* Enrollment Mode Tabs */}
          <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-2">
            <button
              onClick={() => setActiveSubTab('fingerprints')}
              className={`px-4 py-2 rounded-xl text-xs font-extrabold transition-all cursor-pointer flex items-center gap-2 ${
                activeSubTab === 'fingerprints'
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Fingerprint className="w-4 h-4" />
              <span>Impressões Digitais ({currentProfile.fingerprints.length})</span>
            </button>

            <button
              onClick={() => setActiveSubTab('face')}
              className={`px-4 py-2 rounded-xl text-xs font-extrabold transition-all cursor-pointer flex items-center gap-2 ${
                activeSubTab === 'face'
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Camera className="w-4 h-4" />
              <span>Biometria Facial 3D ({currentProfile.facialTemplates.length})</span>
            </button>

            <button
              onClick={() => setActiveSubTab('rfid_pin')}
              className={`px-4 py-2 rounded-xl text-xs font-extrabold transition-all cursor-pointer flex items-center gap-2 ${
                activeSubTab === 'rfid_pin'
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <CreditCard className="w-4 h-4" />
              <span>Cartão RFID & PIN</span>
            </button>
          </div>

          {/* SUBTAB 1: FINGERPRINTS ENROLLMENT */}
          {activeSubTab === 'fingerprints' && (
            <div className="space-y-6">
              <div>
                <h4 className="text-sm font-extrabold text-slate-800 dark:text-white uppercase tracking-wider mb-2">
                  10-DEDOS: Mapeamento de Leitura Biométrica
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Selecione o dedo desejado para capturar a impressão digital através do leitor conectado.
                </p>
              </div>

              {/* Finger Select Buttons */}
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                {fingerNames.map((name, idx) => {
                  const isEnrolled = currentProfile.fingerprints.some(f => f.fingerIndex === idx);
                  const isSelected = selectedFingerIndex === idx;

                  return (
                    <button
                      key={idx}
                      onClick={() => setSelectedFingerIndex(idx)}
                      className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                        isSelected 
                          ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/60 shadow-md ring-2 ring-blue-500' 
                          : isEnrolled
                          ? 'border-emerald-300 bg-emerald-50/50 dark:border-emerald-900/60 dark:bg-emerald-950/30'
                          : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/40'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <Fingerprint className={`w-4 h-4 ${isEnrolled ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400'}`} />
                        {isEnrolled && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />}
                      </div>
                      <p className="font-extrabold text-xs text-slate-800 dark:text-slate-200">
                        {name}
                      </p>
                      <span className="text-[10px] font-semibold text-slate-400 block mt-0.5">
                        {isEnrolled ? 'Cadastrado (98%)' : 'Não Cadastrado'}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <span className="text-xs font-bold text-slate-600 dark:text-slate-300">
                  Dedo Selecionado: <strong className="text-blue-600 dark:text-blue-400">{fingerNames[selectedFingerIndex]}</strong>
                </span>

                <button
                  disabled={isEnrollingFinger}
                  onClick={handleEnrollFinger}
                  className="px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-black text-xs uppercase tracking-wider rounded-xl shadow-lg transition-all flex items-center gap-2 cursor-pointer"
                >
                  <Fingerprint className="w-4 h-4" />
                  <span>{isEnrollingFinger ? 'A Capturar Leitura...' : 'Capturar Digital no Leitor'}</span>
                </button>
              </div>
            </div>
          )}

          {/* SUBTAB 2: FACIAL BIOMETRICS ENROLLMENT */}
          {activeSubTab === 'face' && (
            <div className="space-y-6">
              <div>
                <h4 className="text-sm font-extrabold text-slate-800 dark:text-white uppercase tracking-wider mb-2">
                  Modelo 3D de Reconhecimento Facial
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Capture a foto do colaborador para gerar a matriz vetorial facial de alta fidelidade.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-center gap-6">
                <div className="w-36 h-36 rounded-3xl overflow-hidden border-2 border-blue-500 shadow-xl relative bg-slate-900 shrink-0">
                  <img 
                    src={currentProfile.facialTemplates[0]?.photoUrl || facePhotoUrl} 
                    alt="Facial Preview" 
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 border border-emerald-400/80 rounded-3xl pointer-events-none animate-pulse" />
                </div>

                <div className="space-y-3 flex-1 w-full">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      URL da Foto ou Captura da Webcam:
                    </label>
                    <input
                      type="text"
                      value={facePhotoUrl}
                      onChange={(e) => setFacePhotoUrl(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 text-xs font-bold text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div className="flex items-center gap-3">
                    <button
                      disabled={isEnrollingFace}
                      onClick={handleEnrollFace}
                      className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-black text-xs uppercase tracking-wider rounded-xl shadow-md transition-all flex items-center gap-2 cursor-pointer"
                    >
                      <Sparkles className="w-4 h-4" />
                      <span>{isEnrollingFace ? 'Gerando Vetor Facial...' : 'Gerar Vetor Facial 3D'}</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* SUBTAB 3: RFID & PIN CREDENTIALS */}
          {activeSubTab === 'rfid_pin' && (
            <form onSubmit={handleSaveCredentials} className="space-y-6">
              <div>
                <h4 className="text-sm font-extrabold text-slate-800 dark:text-white uppercase tracking-wider mb-2">
                  Credenciais de Proximação & Teclado
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Associe cartões de proximação RFID / NFC e crie senhas alfanuméricas individuais.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Número do Cartão RFID / Tag NFC
                  </label>
                  <div className="relative">
                    <CreditCard className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="ex: RFID-10029381"
                      defaultValue={currentProfile.rfidCardNumber}
                      onChange={(e) => setRfidInput(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl pl-9 pr-3 py-2.5 text-xs font-mono font-bold text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Código PIN Individual (4-6 dígitos)
                  </label>
                  <div className="relative">
                    <Key className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="password"
                      maxLength={6}
                      placeholder="ex: 1234"
                      defaultValue={currentProfile.pinCode}
                      onChange={(e) => setPinInput(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl pl-9 pr-3 py-2.5 text-xs font-mono font-bold text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end">
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-black text-xs uppercase tracking-wider rounded-xl shadow-md transition-all cursor-pointer"
                >
                  Salvar Credenciais
                </button>
              </div>

            </form>
          )}

        </div>
      )}

    </div>
  );
};

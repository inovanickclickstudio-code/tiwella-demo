import React, { useState } from 'react';
import { 
  Plus, 
  Cpu, 
  CheckCircle2, 
  XCircle, 
  RefreshCw, 
  Trash2, 
  Edit3, 
  Wifi, 
  WifiOff, 
  Search, 
  ShieldCheck, 
  SlidersHorizontal,
  Server
} from 'lucide-react';
import { useERP } from '../../context/ERPContext';
import { BiometricDevice, BiometricBrand, CommunicationProtocol } from '../../types/biometrics';

export const DeviceManagementView: React.FC = () => {
  const { 
    biometricDevices, 
    addBiometricDevice, 
    updateBiometricDevice, 
    deleteBiometricDevice, 
    pingBiometricDevice 
  } = useERP();

  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedBrandFilter, setSelectedBrandFilter] = useState<string>('TODOS');
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [editingDevice, setEditingDevice] = useState<BiometricDevice | null>(null);
  const [testingId, setTestingId] = useState<string | null>(null);

  // Form State
  const [formData, setFormData] = useState<{
    name: string;
    description: string;
    brand: BiometricBrand;
    model: string;
    serialNumber: string;
    ipAddress: string;
    port: number;
    macAddress: string;
    location: string;
    department: string;
    companyId: string;
    companyName: string;
    status: 'ONLINE' | 'OFFLINE' | 'SYNCING' | 'MAINTENANCE';
    firmwareVersion: string;
    apiKey: string;
    token: string;
    communicationProtocol: CommunicationProtocol;
  }>({
    name: '',
    description: '',
    brand: 'ZKTeco',
    model: 'SpeedFace-V5L',
    serialNumber: '',
    ipAddress: '192.168.1.100',
    port: 4370,
    macAddress: '70:B3:D5:8C:00:01',
    location: 'Receção',
    department: 'Geral',
    companyId: 'tiwella-master',
    companyName: 'TIWELLA ERP',
    status: 'ONLINE',
    firmwareVersion: 'v1.0.0',
    apiKey: '',
    token: '',
    communicationProtocol: 'TCP/IP'
  });

  const handleOpenModal = (device?: BiometricDevice) => {
    if (device) {
      setEditingDevice(device);
      setFormData({
        name: device.name,
        description: device.description,
        brand: device.brand,
        model: device.model,
        serialNumber: device.serialNumber,
        ipAddress: device.ipAddress,
        port: device.port,
        macAddress: device.macAddress,
        location: device.location,
        department: device.department,
        companyId: device.companyId,
        companyName: device.companyName || 'TIWELLA ERP',
        status: device.status,
        firmwareVersion: device.firmwareVersion,
        apiKey: device.apiKey,
        token: device.token,
        communicationProtocol: device.communicationProtocol
      });
    } else {
      setEditingDevice(null);
      setFormData({
        name: '',
        description: '',
        brand: 'ZKTeco',
        model: '',
        serialNumber: `SN-${Math.floor(100000 + Math.random() * 900000)}`,
        ipAddress: '192.168.1.155',
        port: 4370,
        macAddress: '70:B3:D5:8C:11:99',
        location: 'Portaria Central',
        department: 'Geral',
        companyId: 'tiwella-master',
        companyName: 'TIWELLA ERP',
        status: 'ONLINE',
        firmwareVersion: 'v2.4.1',
        apiKey: 'key_sec_' + Math.random().toString(36).substring(2, 8),
        token: 'tok_' + Math.random().toString(36).substring(2, 8),
        communicationProtocol: 'TCP/IP'
      });
    }
    setIsModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingDevice) {
      updateBiometricDevice(editingDevice.id, formData);
    } else {
      addBiometricDevice(formData);
    }
    setIsModalOpen(false);
  };

  const handlePingTest = async (id: string) => {
    setTestingId(id);
    await pingBiometricDevice(id);
    setTestingId(null);
  };

  const filteredDevices = biometricDevices.filter(d => {
    const matchesSearch = d.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.ipAddress.includes(searchQuery) ||
      d.serialNumber.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesBrand = selectedBrandFilter === 'TODOS' || d.brand === selectedBrandFilter;
    return matchesSearch && matchesBrand;
  });

  return (
    <div className="space-y-6">
      
      {/* Top Action & Search Bar */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
        
        {/* Search & Filters */}
        <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto">
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Pesquisar por nome, IP ou nº de série..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl pl-10 pr-4 py-2.5 text-xs font-bold text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <SlidersHorizontal className="w-4 h-4 text-slate-400 shrink-0" />
            <select
              value={selectedBrandFilter}
              onChange={(e) => setSelectedBrandFilter(e.target.value)}
              className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white rounded-xl px-3 py-2.5 text-xs font-bold focus:outline-none focus:ring-2 focus:ring-blue-500 w-full sm:w-auto"
            >
              <option value="TODOS">Todos os Fabricantes</option>
              <option value="ZKTeco">ZKTeco</option>
              <option value="Hikvision">Hikvision</option>
              <option value="Suprema">Suprema</option>
              <option value="Control iD">Control iD</option>
              <option value="Anviz">Anviz</option>
              <option value="Webcam AI">Webcam AI Native</option>
            </select>
          </div>
        </div>

        {/* Add Device Button */}
        <button
          onClick={() => handleOpenModal()}
          className="w-full md:w-auto px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-black text-xs uppercase tracking-wider rounded-xl shadow-md shadow-blue-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Cadastrar Equipamento</span>
        </button>

      </div>

      {/* Device Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredDevices.map((device) => {
          const isTesting = testingId === device.id;
          return (
            <div 
              key={device.id}
              className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-4"
            >
              {/* Header Info */}
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                      <Cpu className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-extrabold text-sm text-slate-900 dark:text-white line-clamp-1">
                        {device.name}
                      </h3>
                      <p className="text-[11px] font-bold text-blue-600 dark:text-blue-400">
                        {device.brand} • <span className="text-slate-400">{device.model}</span>
                      </p>
                    </div>
                  </div>

                  <span className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider flex items-center gap-1 shrink-0 ${
                    device.status === 'ONLINE' ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400' : 'bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400'
                  }`}>
                    {device.status === 'ONLINE' ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
                    {device.status}
                  </span>
                </div>

                <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-3 line-clamp-2">
                  {device.description || 'Sem descrição cadastrada.'}
                </p>
              </div>

              {/* Technical Specifications Specs Box */}
              <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-3 text-[11px] space-y-1.5 font-medium">
                <div className="flex justify-between">
                  <span className="text-slate-400 font-bold">Endereço IP & Porta:</span>
                  <span className="font-mono font-extrabold text-slate-800 dark:text-slate-200">{device.ipAddress}:{device.port}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400 font-bold">Protocolo:</span>
                  <span className="font-semibold text-slate-700 dark:text-slate-300">{device.communicationProtocol}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400 font-bold">Nº de Série:</span>
                  <span className="font-mono font-semibold text-slate-700 dark:text-slate-300">{device.serialNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400 font-bold">Localização / Dept:</span>
                  <span className="font-semibold text-slate-700 dark:text-slate-300">{device.location} ({device.department})</span>
                </div>
                <div className="flex justify-between pt-1 border-t border-slate-200/60 dark:border-slate-700/60">
                  <span className="text-slate-400 font-bold">Tempo de Resposta:</span>
                  <span className="font-bold text-emerald-600 dark:text-emerald-400">{device.responseTimeMs} ms</span>
                </div>
              </div>

              {/* Card Footer Actions */}
              <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
                <button
                  disabled={isTesting}
                  onClick={() => handlePingTest(device.id)}
                  className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isTesting ? 'animate-spin text-blue-500' : ''}`} />
                  <span>{isTesting ? 'A Testar...' : 'Testar Ping'}</span>
                </button>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => handleOpenModal(device)}
                    className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/40 rounded-lg transition-colors cursor-pointer"
                    title="Editar Equipamento"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => deleteBiometricDevice(device.id)}
                    className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg transition-colors cursor-pointer"
                    title="Remover Equipamento"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

            </div>
          );
        })}
      </div>

      {/* Add / Edit Device Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-2xl w-full p-6 lg:p-8 space-y-6 shadow-2xl border border-slate-200/80 dark:border-slate-800 animate-in fade-in zoom-in-95 duration-200">
            
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center font-bold">
                  <Server className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-black text-slate-900 dark:text-white">
                    {editingDevice ? 'Editar Equipamento Biométrico' : 'Cadastrar Novo Equipamento Biométrico'}
                  </h3>
                  <p className="text-xs font-medium text-slate-400">
                    Integração nativa com a Biometric Integration Layer do TIWELLA
                  </p>
                </div>
              </div>

              <button
                onClick={() => setIsModalOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 hover:text-slate-600 dark:hover:text-white flex items-center justify-center"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Nome do Equipamento *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="ex: Receção Central"
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 text-xs font-bold text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Fabricante *
                  </label>
                  <select
                    value={formData.brand}
                    onChange={(e) => setFormData(prev => ({ ...prev, brand: e.target.value as BiometricBrand }))}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 text-xs font-bold text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="ZKTeco">ZKTeco</option>
                    <option value="Hikvision">Hikvision</option>
                    <option value="Suprema">Suprema</option>
                    <option value="Control iD">Control iD</option>
                    <option value="Anviz">Anviz</option>
                    <option value="Nitgen">Nitgen</option>
                    <option value="FingerTech">FingerTech</option>
                    <option value="Webcam AI">Webcam AI (TIWELLA Native)</option>
                    <option value="Outro">Outro Fabricante</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Modelo *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.model}
                    onChange={(e) => setFormData(prev => ({ ...prev, model: e.target.value }))}
                    placeholder="ex: SpeedFace-V5L"
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 text-xs font-bold text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Número de Série *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.serialNumber}
                    onChange={(e) => setFormData(prev => ({ ...prev, serialNumber: e.target.value }))}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 text-xs font-bold text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Endereço IP *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.ipAddress}
                    onChange={(e) => setFormData(prev => ({ ...prev, ipAddress: e.target.value }))}
                    placeholder="192.168.1.150"
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 text-xs font-bold text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Porta de Comunicação *
                  </label>
                  <input
                    type="number"
                    required
                    value={formData.port}
                    onChange={(e) => setFormData(prev => ({ ...prev, port: parseInt(e.target.value) || 4370 }))}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 text-xs font-bold text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Tipo de Comunicação *
                  </label>
                  <select
                    value={formData.communicationProtocol}
                    onChange={(e) => setFormData(prev => ({ ...prev, communicationProtocol: e.target.value as CommunicationProtocol }))}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 text-xs font-bold text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="TCP/IP">TCP/IP</option>
                    <option value="UDP">UDP</option>
                    <option value="HTTP">HTTP</option>
                    <option value="HTTPS">HTTPS</option>
                    <option value="REST API">REST API</option>
                    <option value="SDK / DLL">SDK / DLL Native</option>
                    <option value="WebSocket">WebSocket</option>
                    <option value="Cloud API">Cloud API</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Localização *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.location}
                    onChange={(e) => setFormData(prev => ({ ...prev, location: e.target.value }))}
                    placeholder="ex: Portaria da Fábrica"
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 text-xs font-bold text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Departamento *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.department}
                    onChange={(e) => setFormData(prev => ({ ...prev, department: e.target.value }))}
                    placeholder="ex: Produção / RH"
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 text-xs font-bold text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Estado do Equipamento
                  </label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData(prev => ({ ...prev, status: e.target.value as any }))}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 text-xs font-bold text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="ONLINE">ONLINE</option>
                    <option value="OFFLINE">OFFLINE</option>
                    <option value="MAINTENANCE">EM MANUTENÇÃO</option>
                  </select>
                </div>

              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Descrição do Equipamento
                </label>
                <textarea
                  rows={2}
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Detalhamento técnico do ponto de instalação..."
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 text-xs font-medium text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-5 py-2.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold text-xs rounded-xl hover:bg-slate-200 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-blue-600 text-white font-black text-xs uppercase tracking-wider rounded-xl hover:bg-blue-700 transition-colors shadow-md shadow-blue-500/20"
                >
                  {editingDevice ? 'Salvar Alterações' : 'Cadastrar Equipamento'}
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
};

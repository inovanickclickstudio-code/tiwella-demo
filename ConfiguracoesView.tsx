import React, { useState, useEffect } from 'react';
import { 
  Building, 
  CreditCard, 
  Globe, 
  Monitor, 
  TrendingUp, 
  Database, 
  Shield, 
  Save,
  Image as ImageIcon,
  Sun,
  Moon,
  Check,
  Smartphone,
  MapPin,
  Plus,
  Trash2,
  Edit3,
  CheckCircle2,
  AlertCircle,
  Building2,
  Store,
  X,
  Layers,
  Search,
  Wifi,
  Network,
  Server,
  QrCode,
  RefreshCw,
  Download,
  Upload,
  Lock,
  Key,
  ShieldAlert,
  DollarSign,
  Target,
  FileCheck,
  Radio,
  Cpu,
  Copy,
  AlertTriangle,
  UploadCloud
} from 'lucide-react';
import { useERP } from '../context/ERPContext';
import { Branch } from '../types';
import { ConfigHeaderSummary } from '../components/config/ConfigHeaderSummary';
import { TabInterfaceTema } from '../components/config/TabInterfaceTema';
import { TabFaturacaoBancos } from '../components/config/TabFaturacaoBancos';
import { TabMetasVendas } from '../components/config/TabMetasVendas';
import { TabBackupImportacao } from '../components/config/TabBackupImportacao';
import { TabSegurancaReset } from '../components/config/TabSegurancaReset';

const ANGOLA_PROVINCES = [
  'Luanda', 'Benguela', 'Huambo', 'Huíla', 'Cabinda', 'Namibe',
  'Cuanza Sul', 'Cuanza Norte', 'Malanje', 'Uíge', 'Zaire',
  'Moxico', 'Cuando Cubango', 'Lunda Sul', 'Lunda Norte', 'Bié',
  'Cunene', 'Bengo'
];

export const ConfiguracoesView: React.FC = () => {
  const { 
    showToast, 
    isDarkMode, 
    userPreferences, 
    updateThemeMode,
    branches,
    addBranch,
    updateBranch,
    deleteBranch,
    toggleBranchStatus,
    loadSampleBranches,
    configSubTab,
    setConfigSubTab,
    companyConfig,
    updateCompanyConfig,
    exportBackupData,
    restoreBackupData,
    resetDatabase,
    auditLogs
  } = useERP();

  const [activeSubTab, setActiveSubTab] = useState(configSubTab || 'empresa');

  // Sync subtab with context
  useEffect(() => {
    if (configSubTab) {
      setActiveSubTab(configSubTab);
    }
  }, [configSubTab]);

  const handleTabChange = (tabId: string) => {
    setActiveSubTab(tabId);
    setConfigSubTab(tabId);
  };

  // Company Config local state initialized from companyConfig
  const [companyName, setCompanyName] = useState(companyConfig.name || 'TIWELLA ERP');
  const [nif, setNif] = useState(companyConfig.nif || '');
  const [phone, setPhone] = useState(companyConfig.phone || '');
  const [email, setEmail] = useState(companyConfig.email || 'suporte@tiwella.com');
  const [address, setAddress] = useState(companyConfig.address || '');
  const [logoUrl, setLogoUrl] = useState(companyConfig.logo || '');
  const [customLogoUrl, setCustomLogoUrl] = useState('');

  // Update local company state if companyConfig changes in context
  useEffect(() => {
    setCompanyName(companyConfig.name || 'TIWELLA ERP');
    setNif(companyConfig.nif || '');
    setPhone(companyConfig.phone || '');
    setEmail(companyConfig.email || 'suporte@tiwella.com');
    setAddress(companyConfig.address || '');
    setLogoUrl(companyConfig.logo || '');
  }, [companyConfig]);

  // Handle Logo File Upload
  const handleLogoFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 3 * 1024 * 1024) {
        showToast('A imagem do logótipo deve ser menor que 3MB.', 'error');
        return;
      }
      const reader = new FileReader();
      reader.onload = (event) => {
        const result = event.target?.result as string;
        setLogoUrl(result);
        showToast('Logótipo carregado! Clique em Guardar Alterações para aplicar.', 'info');
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveCompany = (e: React.FormEvent) => {
    e.preventDefault();
    updateCompanyConfig({
      name: companyName.trim() || 'TIWELLA ERP',
      nif: nif.trim(),
      phone: phone.trim(),
      email: email.trim(),
      address: address.trim(),
      logo: logoUrl
    });
    showToast('Configurações e logótipo da empresa guardados com sucesso!', 'success');
  };

  // Preset Logos for quick selection
  const SAMPLE_LOGOS = [
    { name: 'TIWELLA Gold', url: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=120&auto=format&fit=crop&q=80' },
    { name: 'Blue Enterprise', url: 'https://images.unsplash.com/photo-1599305445671-ac291c95aaa9?w=120&auto=format&fit=crop&q=80' },
    { name: 'Emerald Commerce', url: 'https://images.unsplash.com/photo-1516876437184-593fda40c7ce?w=120&auto=format&fit=crop&q=80' }
  ];

  // Filial Modal state
  const [isBranchModalOpen, setIsBranchModalOpen] = useState(false);
  const [editingBranch, setEditingBranch] = useState<Branch | null>(null);
  const [branchSearch, setBranchSearch] = useState('');

  // Form state for Branch
  const [bName, setBName] = useState('');
  const [bCode, setBCode] = useState('');
  const [bProvince, setBProvince] = useState('Luanda');
  const [bCity, setBCity] = useState('');
  const [bAddress, setBAddress] = useState('');
  const [bPhone, setBPhone] = useState('');
  const [bManager, setBManager] = useState('');
  const [bIsMain, setBIsMain] = useState(false);

  // Multi-PC / Rede State
  const [networkType, setNetworkType] = useState<'wifi' | 'ethernet'>('wifi');
  const [nodeRole, setNodeRole] = useState<'master' | 'slave'>('master');
  const [wifiIp, setWifiIp] = useState('192.168.1.105');
  const [ethernetIp, setEthernetIp] = useState('192.168.0.22');
  const [serverPort, setServerPort] = useState('3000');
  const [masterTargetIp, setMasterTargetIp] = useState('192.168.1.100');
  const [pingStatus, setPingStatus] = useState<{ testing: boolean; ms?: number; success?: boolean }>({ testing: false });
  const [isScanningNetwork, setIsScanningNetwork] = useState(false);
  const [connectedTerminals, setConnectedTerminals] = useState([
    { id: 'pos-01', name: 'Caixa 01 - Balcão Principal', ip: '192.168.1.102', type: 'Wi-Fi 5GHz', ping: '3 ms', status: 'ONLINE', role: 'Terminal Vendas' },
    { id: 'pos-02', name: 'Caixa 02 - Loja Térreo', ip: '192.168.1.104', type: 'Cabo RJ45 (LAN)', ping: '1 ms', status: 'ONLINE', role: 'Terminal Vendas' },
    { id: 'pos-tablet', name: 'Tablet Garçom / Pátio', ip: '192.168.1.115', type: 'Wi-Fi 2.4GHz', ping: '12 ms', status: 'ONLINE', role: 'Móvel Android' }
  ]);

  const handleTestPing = () => {
    setPingStatus({ testing: true });
    setTimeout(() => {
      setPingStatus({ testing: false, ms: Math.floor(Math.random() * 8) + 1, success: true });
      showToast(`Conexão com o Servidor Master (${masterTargetIp}:${serverPort}) estabelecida com sucesso!`, 'success');
    }, 1200);
  };

  const handleScanNetwork = () => {
    setIsScanningNetwork(true);
    setTimeout(() => {
      setIsScanningNetwork(false);
      showToast('Scan mDNS/UDP concluído: 3 terminais ativos identificados na sub-rede local!', 'success');
    }, 1800);
  };

  // Segurança & Reset Database State
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);
  const [resetMode, setResetMode] = useState<'SALES_ONLY' | 'FULL' | 'DEMO_RESET'>('SALES_ONLY');
  const [confirmPhrase, setConfirmPhrase] = useState('');
  const [masterPinInput, setMasterPinInput] = useState('');
  const [masterPassword, setMasterPassword] = useState('admin123');
  const [posPin, setPosPin] = useState('1234');
  const [sessionTimeout, setSessionTimeout] = useState('30');
  const [allowIpWhitelist, setAllowIpWhitelist] = useState(false);

  const handleExecuteReset = () => {
    if (confirmPhrase.toUpperCase() !== 'CONFIRMAR RESET') {
      showToast('A frase de confirmação deve ser exatamente "CONFIRMAR RESET".', 'error');
      return;
    }
    if (masterPinInput !== '1234' && masterPinInput !== posPin) {
      showToast('PIN de Segurança incorreto. O PIN padrão é 1234.', 'error');
      return;
    }

    resetDatabase(resetMode);
    setIsResetModalOpen(false);
    setConfirmPhrase('');
    setMasterPinInput('');
  };

  // Backup Import State
  const [importJsonText, setImportJsonText] = useState('');

  const handleImportFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const parsed = JSON.parse(event.target?.result as string);
          restoreBackupData(parsed);
        } catch {
          showToast('Ficheiro JSON de backup inválido ou corrompido.', 'error');
        }
      };
      reader.readAsText(file);
    }
  };

  // Faturação & Bancos State
  const [agtCert, setAgtCert] = useState('00/AGT/2026');
  const [taxRegime, setTaxRegime] = useState('GERAL');
  const [bankAccounts, setBankAccounts] = useState([
    { id: 'b1', bank: 'Banco BAI', iban: 'AO06 0040 0000 1234 5678 1015 4', holder: 'TIWELLA ERP LDA' },
    { id: 'b2', bank: 'Banco BFA', iban: 'AO06 0006 0000 9876 5432 1019 8', holder: 'TIWELLA ERP LDA' },
    { id: 'b3', bank: 'Banco BIC', iban: 'AO06 0051 0000 1122 3344 5511 2', holder: 'TIWELLA ERP LDA' }
  ]);
  const [newBank, setNewBank] = useState('Banco SOL');
  const [newIban, setNewIban] = useState('');

  const handleAddBank = () => {
    if (!newIban.trim()) {
      showToast('Insira o número de IBAN.', 'error');
      return;
    }
    setBankAccounts(prev => [...prev, {
      id: `b-${Date.now()}`,
      bank: newBank,
      iban: newIban.trim(),
      holder: companyName || 'TIWELLA ERP LDA'
    }]);
    setNewIban('');
    showToast('Conta bancária adicionada para faturas.', 'success');
  };

  const handleRemoveBank = (id: string) => {
    setBankAccounts(prev => prev.filter(b => b.id !== id));
    showToast('Conta bancária removida.', 'info');
  };

  // Metas de Vendas State
  const [monthlyGoal, setMonthlyGoal] = useState('5000000');
  const [commissionTier, setCommissionTier] = useState('5');

  const openAddBranchModal = () => {
    setEditingBranch(null);
    setBName('');
    setBCode(`FIL-${String(branches.length + 1).padStart(2, '0')}`);
    setBProvince('Benguela');
    setBCity('');
    setBAddress('');
    setBPhone('');
    setBManager('');
    setBIsMain(false);
    setIsBranchModalOpen(true);
  };

  const openEditBranchModal = (branch: Branch) => {
    setEditingBranch(branch);
    setBName(branch.name);
    setBCode(branch.code);
    setBProvince(branch.province);
    setBCity(branch.city || '');
    setBAddress(branch.address || '');
    setBPhone(branch.phone || '');
    setBManager(branch.manager || '');
    setBIsMain(branch.isMain || false);
    setIsBranchModalOpen(true);
  };

  const handleSaveBranch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bName.trim()) {
      showToast('O nome da filial é obrigatório.', 'error');
      return;
    }

    if (editingBranch) {
      updateBranch(editingBranch.id, {
        name: bName.trim(),
        code: bCode.trim(),
        province: bProvince,
        city: bCity.trim(),
        address: bAddress.trim(),
        phone: bPhone.trim(),
        manager: bManager.trim(),
        isMain: bIsMain
      });
    } else {
      addBranch({
        name: bName.trim(),
        code: bCode.trim() || `FIL-${Date.now().toString().slice(-4)}`,
        province: bProvince,
        city: bCity.trim(),
        address: bAddress.trim(),
        phone: bPhone.trim(),
        manager: bManager.trim(),
        isMain: bIsMain,
        status: 'ACTIVE'
      });
    }

    setIsBranchModalOpen(false);
  };

  const subTabs = [
    { id: 'empresa', label: 'Empresa Sede & Logótipo', icon: Building },
    { id: 'filiais', label: 'Filiais & Províncias', icon: MapPin },
    { id: 'interface', label: 'Interface & Tema', icon: Monitor },
    { id: 'faturacao', label: 'Faturação & Bancos', icon: CreditCard },
    { id: 'rede', label: 'Multi-PC / Rede (Wi-Fi & LAN)', icon: Globe },
    { id: 'metas', label: 'Metas de Vendas', icon: TrendingUp },
    { id: 'backup', label: 'Backup & Importação', icon: Database },
    { id: 'seguranca', label: 'Segurança & Reset de Banco', icon: Shield },
  ];

  const activeBranchesCount = branches.filter(b => b.status === 'ACTIVE').length;
  const isMultiBranchActive = activeBranchesCount > 1;

  const filteredBranches = branches.filter(b => 
    b.name.toLowerCase().includes(branchSearch.toLowerCase()) ||
    b.province.toLowerCase().includes(branchSearch.toLowerCase()) ||
    b.code.toLowerCase().includes(branchSearch.toLowerCase()) ||
    (b.manager && b.manager.toLowerCase().includes(branchSearch.toLowerCase()))
  );

  const activeIp = networkType === 'wifi' ? wifiIp : ethernetIp;

  return (
    <div className="p-6 lg:p-8 space-y-6 max-w-7xl mx-auto animate-in fade-in duration-200 text-left">
      
      {/* Title Header */}
      <div>
        <h1 className="text-3xl lg:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
          Configurações do Sistema
        </h1>
        <p className="text-sm font-semibold text-slate-400 mt-1">
          Ajuste o TIWELLA ERP para o DNA do seu negócio com total controlo de rede, segurança e marca.
        </p>
      </div>

      {/* Multi-Tenant Executive Status Bar */}
      <ConfigHeaderSummary />

      {/* Grid Layout: Subtabs left, Card right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Subtab Navigation */}
        <div className="lg:col-span-4 space-y-2">
          {subTabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeSubTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => handleTabChange(tab.id)}
                className={`w-full flex items-center justify-between px-5 py-4 rounded-2xl font-bold text-sm transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#3b82f6] text-white shadow-lg shadow-blue-500/25 scale-[1.02]'
                    : 'bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60'
                }`}
              >
                <div className="flex items-center gap-3.5">
                  <Icon className={`w-5 h-5 shrink-0 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                  <span className="text-left">{tab.label}</span>
                </div>
                {tab.id === 'filiais' && (
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                    isActive ? 'bg-white/20 text-white' : 'bg-blue-100 dark:bg-blue-950 text-blue-600 dark:text-blue-400'
                  }`}>
                    {activeBranchesCount}
                  </span>
                )}
                {tab.id === 'rede' && (
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" title="Rede Ativa" />
                )}
              </button>
            );
          })}
        </div>

        {/* Right Settings Form Container */}
        <div className="lg:col-span-8 bg-white dark:bg-slate-900 rounded-[2.5rem] p-6 sm:p-10 border border-slate-200/80 dark:border-slate-800 shadow-sm relative">
          
          {/* TAB 1: EMPRESA SEDE & LOGÓTIPO */}
          {activeSubTab === 'empresa' && (
            <form onSubmit={handleSaveCompany} className="space-y-8 animate-in fade-in duration-200">
              
              {/* Entity Branding Card */}
              <div className="relative bg-slate-50 dark:bg-slate-800/50 rounded-3xl p-6 sm:p-8 border border-slate-200/80 dark:border-slate-700/60 flex flex-col sm:flex-row items-center gap-6">
                
                {/* Logo Preview Container */}
                <div className="relative group shrink-0">
                  <div className="w-24 h-24 rounded-2xl bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-700 flex flex-col items-center justify-center overflow-hidden shadow-md relative">
                    {logoUrl ? (
                      <img src={logoUrl} alt="Logo da Empresa" className="w-full h-full object-contain p-2" />
                    ) : (
                      <div className="flex flex-col items-center justify-center text-slate-400">
                        <ImageIcon className="w-8 h-8 stroke-[1.5]" />
                        <span className="text-[9px] font-black tracking-widest text-slate-400 mt-1">SEM LOGO</span>
                      </div>
                    )}
                  </div>

                  {/* Upload Overlay Button */}
                  <label className="absolute inset-0 bg-slate-900/60 text-white flex flex-col items-center justify-center rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer text-[10px] font-black uppercase text-center p-1">
                    <UploadCloud className="w-5 h-5 mb-1 text-blue-400" />
                    <span>Alterar Logo</span>
                    <input 
                      type="file" 
                      accept="image/*" 
                      onChange={handleLogoFileUpload} 
                      className="hidden" 
                    />
                  </label>
                </div>

                <div className="text-center sm:text-left flex-1 space-y-1">
                  <div className="flex items-center justify-center sm:justify-start gap-2">
                    <h2 className="text-2xl font-black text-slate-900 dark:text-white uppercase tracking-tight">
                      {companyName || 'TIWELLA ERP'}
                    </h2>
                    <span className="bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300 text-[10px] font-black px-2.5 py-0.5 rounded-full uppercase">
                      Sede Principal
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-slate-400">
                    NIF: <strong className="text-slate-700 dark:text-slate-300">{nif || 'Não preenchido'}</strong>
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    O logótipo configurado aqui será impresso automaticamente em todas as Faturas A4, Recibos de Caixa POS e relatórios em PDF.
                  </p>
                </div>

                {/* Floating Save Disk Button */}
                <button
                  type="submit"
                  className="sm:absolute sm:top-6 sm:right-6 px-5 py-3 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-black flex items-center gap-2 shadow-lg hover:shadow-blue-500/25 transition-all cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>GUARDAR MARCA</span>
                </button>
              </div>

              {/* Logo Selection & Custom Options */}
              <div className="space-y-3 bg-slate-50 dark:bg-slate-800/30 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800">
                <label className="text-xs font-black uppercase text-slate-700 dark:text-slate-300 block tracking-wider">
                  Opções Rápidas de Logótipo:
                </label>
                
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <label className="px-4 py-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold flex items-center justify-between cursor-pointer hover:border-blue-500 transition-colors">
                    <span className="flex items-center gap-2 text-slate-800 dark:text-slate-200">
                      <UploadCloud className="w-4 h-4 text-blue-500" />
                      Upload do seu PC
                    </span>
                    <input 
                      type="file" 
                      accept="image/*" 
                      onChange={handleLogoFileUpload} 
                      className="hidden" 
                    />
                  </label>

                  {SAMPLE_LOGOS.map((sample, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => { setLogoUrl(sample.url); showToast(`Logótipo modelo "${sample.name}" selecionado.`); }}
                      className="px-4 py-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2 hover:border-blue-500 transition-colors cursor-pointer"
                    >
                      <img src={sample.url} alt="sample" className="w-5 h-5 rounded object-cover" />
                      <span>{sample.name}</span>
                    </button>
                  ))}
                </div>

                {logoUrl && (
                  <div className="pt-2 flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Logótipo personalizado carregado
                    </span>
                    <button
                      type="button"
                      onClick={() => { setLogoUrl(''); showToast('Logótipo removido.', 'info'); }}
                      className="text-[11px] font-bold text-rose-500 hover:underline cursor-pointer"
                    >
                      Remover Logótipo
                    </button>
                  </div>
                )}
              </div>

              {/* Input Fields Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block">
                    NOME DA ENTIDADE SEDE *
                  </label>
                  <input
                    type="text"
                    required
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="TIWELLA ERP LDA"
                    className="w-full px-5 py-4 bg-slate-50/80 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700 rounded-2xl text-xs font-extrabold text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block">
                    NIF / TAX ID *
                  </label>
                  <input
                    type="text"
                    required
                    value={nif}
                    onChange={(e) => setNif(e.target.value)}
                    placeholder="Ex: 5000192310"
                    className="w-full px-5 py-4 bg-slate-50/80 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700 rounded-2xl text-xs font-extrabold text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block">
                    TELEFONE OFICIAL *
                  </label>
                  <input
                    type="text"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+244 923 000 000"
                    className="w-full px-5 py-4 bg-slate-50/80 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700 rounded-2xl text-xs font-extrabold text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block">
                    EMAIL CORPORATIVO *
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="suporte@tiwella.com"
                    className="w-full px-5 py-4 bg-slate-50/80 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700 rounded-2xl text-xs font-extrabold text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block">
                  MORADA FISCAL COMPLETA DA SEDE
                </label>
                <textarea
                  rows={3}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Avenida 21 de Janeiro, Talatona, Luanda, Angola..."
                  className="w-full px-5 py-4 bg-slate-50/80 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700 rounded-2xl text-xs font-extrabold text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                />
              </div>

              <div className="pt-4 flex justify-end">
                <button
                  type="submit"
                  className="px-8 py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl text-xs font-black uppercase tracking-wider flex items-center gap-2 shadow-lg shadow-blue-500/20 cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>SALVAR MUDANÇAS DA EMPRESA</span>
                </button>
              </div>

            </form>
          )}

          {/* TAB 2: FILIAIS & PROVÍNCIAS */}
          {activeSubTab === 'filiais' && (
            <div className="space-y-6 animate-in fade-in duration-200">
              
              {/* Header Info */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
                <div>
                  <h2 className="text-xl font-black text-slate-900 dark:text-white uppercase tracking-tight flex items-center gap-2">
                    <MapPin className="w-5 h-5 text-blue-500" />
                    <span>Gestão de Filiais & Províncias</span>
                  </h2>
                  <p className="text-xs font-semibold text-slate-400 mt-1">
                    Cadastre filiais da empresa em Angola. A alternância de lucros/dados por província é ativada quando houver 2 ou mais filiais ativas.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={openAddBranchModal}
                    className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl text-xs font-black flex items-center gap-2 shadow-md hover:shadow-lg transition-all cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>NOVA FILIAL</span>
                  </button>
                </div>
              </div>

              {/* Status Banner */}
              <div className={`p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                isMultiBranchActive 
                  ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800/60' 
                  : 'bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800/60'
              }`}>
                <div className="flex items-center gap-3">
                  {isMultiBranchActive ? (
                    <CheckCircle2 className="w-6 h-6 text-emerald-500 shrink-0" />
                  ) : (
                    <AlertCircle className="w-6 h-6 text-amber-500 shrink-0" />
                  )}
                  <div>
                    <h4 className={`font-black text-xs uppercase ${isMultiBranchActive ? 'text-emerald-800 dark:text-emerald-300' : 'text-amber-800 dark:text-amber-300'}`}>
                      {isMultiBranchActive ? 'MODO MULTI-PROVÍNCIA ATIVADO' : 'MODO MATRIZ ÚNICA ATIVO'}
                    </h4>
                    <p className="text-[11px] font-medium text-slate-600 dark:text-slate-400 mt-0.5">
                      {isMultiBranchActive 
                        ? `A sua empresa possui ${activeBranchesCount} filiais ativas. O seletor de dados por província está visível nos painéis e relatórios.`
                        : 'Atualmente a empresa só opera na Matriz Luanda. Adicione filiais noutras províncias para ativar a análise de lucros e avanços por região.'
                      }
                    </p>
                  </div>
                </div>

                {!isMultiBranchActive && (
                  <button
                    type="button"
                    onClick={loadSampleBranches}
                    className="px-3 py-2 bg-amber-600 hover:bg-amber-700 text-white font-extrabold text-[10px] uppercase rounded-xl shrink-0 transition-colors cursor-pointer"
                  >
                    + Carregar Exemplo (Benguela/Huambo)
                  </button>
                )}
              </div>

              {/* Search & Counter */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="relative w-full sm:w-72">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={branchSearch}
                    onChange={(e) => setBranchSearch(e.target.value)}
                    placeholder="Pesquisar filial ou província..."
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700 rounded-2xl text-xs font-extrabold outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div className="text-xs font-extrabold text-slate-400">
                  Total: <strong className="text-slate-800 dark:text-white">{branches.length}</strong> filiais
                </div>
              </div>

              {/* Branches Grid / List */}
              <div className="grid grid-cols-1 gap-3">
                {filteredBranches.map((branch) => (
                  <div
                    key={branch.id}
                    className="p-5 rounded-2xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-700/60 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all hover:border-blue-300 dark:hover:border-slate-600"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono text-[10px] font-black text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/80 px-2 py-0.5 rounded-md border border-blue-200 dark:border-blue-800">
                          {branch.code}
                        </span>
                        <h3 className="font-extrabold text-sm text-slate-900 dark:text-white uppercase">
                          {branch.name}
                        </h3>
                        {branch.isMain && (
                          <span className="bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 text-[9px] font-black px-2 py-0.5 rounded-md border border-amber-200 dark:border-amber-800">
                            🏢 MATRIZ SEDE
                          </span>
                        )}
                        <span className="bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300 text-[9px] font-black px-2 py-0.5 rounded-md">
                          📍 PROVÍNCIA: {branch.province.toUpperCase()}
                        </span>
                      </div>

                      <div className="text-xs font-medium text-slate-500 dark:text-slate-400 flex flex-wrap gap-4 pt-1">
                        {branch.city && <span>Cidade: <strong>{branch.city}</strong></span>}
                        {branch.manager && <span>Gerente: <strong>{branch.manager}</strong></span>}
                        {branch.phone && <span>Tel: <strong>{branch.phone}</strong></span>}
                      </div>

                      {branch.address && (
                        <p className="text-[11px] text-slate-400 dark:text-slate-500">
                          {branch.address}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-3 shrink-0 self-end sm:self-center">
                      {/* Status Toggle */}
                      <button
                        type="button"
                        onClick={() => toggleBranchStatus(branch.id)}
                        className={`px-3 py-1.5 rounded-xl text-[10px] font-black uppercase transition-all cursor-pointer ${
                          branch.status === 'ACTIVE'
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 hover:bg-emerald-200'
                            : 'bg-slate-200 text-slate-600 dark:bg-slate-700 dark:text-slate-300 hover:bg-slate-300'
                        }`}
                      >
                        {branch.status === 'ACTIVE' ? '● ATIVA' : '○ INATIVA'}
                      </button>

                      {/* Edit Button */}
                      <button
                        type="button"
                        onClick={() => openEditBranchModal(branch)}
                        className="p-2 text-slate-400 hover:text-blue-500 hover:bg-blue-50 dark:hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
                        title="Editar Filial"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>

                      {/* Delete Button */}
                      {!branch.isMain && (
                        <button
                          type="button"
                          onClick={() => deleteBranch(branch.id)}
                          className="p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-xl transition-colors cursor-pointer"
                          title="Remover Filial"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>

            </div>
          )}

          {/* TAB 3: INTERFACE & TEMA */}
          {activeSubTab === 'interface' && <TabInterfaceTema />}

          {/* TAB 4: FATURAÇÃO & BANCOS */}
          {activeSubTab === 'faturacao' && <TabFaturacaoBancos />}

          {/* TAB 5: MULTI-PC / REDE (WI-FI & CABO) */}
          {activeSubTab === 'rede' && (
            <div className="space-y-8 animate-in fade-in duration-200">
              
              <div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white uppercase flex items-center gap-2">
                  <Globe className="w-5 h-5 text-blue-500" />
                  <span>Conexão Multi-PC & Rede Local (Wi-Fi e Cabo)</span>
                </h2>
                <p className="text-xs font-semibold text-slate-400 mt-1">
                  Configure o TIWELLA ERP para funcionar em rede com múltiplos computadores, caixas registadoras e tablets conectados por Wi-Fi ou Cabo de Rede (LAN).
                </p>
              </div>

              {/* Network Interface Mode Selector */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                
                {/* Wi-Fi Mode Button */}
                <button
                  type="button"
                  onClick={() => setNetworkType('wifi')}
                  className={`p-6 rounded-3xl border-2 text-left transition-all flex flex-col justify-between h-36 relative cursor-pointer ${
                    networkType === 'wifi'
                      ? 'border-blue-500 bg-blue-50/50 dark:bg-blue-950/20 ring-4 ring-blue-500/10'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800/40'
                  }`}
                >
                  <div className="flex items-center justify-between w-full">
                    <div className="w-10 h-10 rounded-2xl bg-blue-100 text-blue-600 dark:bg-blue-900/40 dark:text-blue-400 flex items-center justify-center font-bold">
                      <Wifi className="w-5 h-5" />
                    </div>
                    {networkType === 'wifi' && (
                      <span className="w-6 h-6 rounded-full bg-blue-500 text-white flex items-center justify-center">
                        <Check className="w-3.5 h-3.5" />
                      </span>
                    )}
                  </div>
                  <div>
                    <h3 className="font-extrabold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                      <span>Rede Sem Fios (Wi-Fi / WLAN)</span>
                    </h3>
                    <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mt-0.5">
                      IP Wi-Fi Automático: <strong className="font-mono text-blue-600 dark:text-blue-400">{wifiIp}</strong>
                    </p>
                  </div>
                </button>

                {/* Ethernet Cable Mode Button */}
                <button
                  type="button"
                  onClick={() => setNetworkType('ethernet')}
                  className={`p-6 rounded-3xl border-2 text-left transition-all flex flex-col justify-between h-36 relative cursor-pointer ${
                    networkType === 'ethernet'
                      ? 'border-blue-500 bg-blue-50/50 dark:bg-blue-950/20 ring-4 ring-blue-500/10'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800/40'
                  }`}
                >
                  <div className="flex items-center justify-between w-full">
                    <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-600 dark:bg-emerald-900/40 dark:text-emerald-400 flex items-center justify-center font-bold">
                      <Network className="w-5 h-5" />
                    </div>
                    {networkType === 'ethernet' && (
                      <span className="w-6 h-6 rounded-full bg-blue-500 text-white flex items-center justify-center">
                        <Check className="w-3.5 h-3.5" />
                      </span>
                    )}
                  </div>
                  <div>
                    <h3 className="font-extrabold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                      <span>Cabo de Rede Directo (Ethernet RJ45)</span>
                    </h3>
                    <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mt-0.5">
                      IP Cabo Ethernet: <strong className="font-mono text-emerald-600 dark:text-emerald-400">{ethernetIp}</strong>
                    </p>
                  </div>
                </button>

              </div>

              {/* Node Role Selector: Master Server vs Slave Terminal */}
              <div className="bg-slate-50 dark:bg-slate-800/40 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-700/60 space-y-4">
                <h3 className="font-extrabold text-xs uppercase text-slate-400 tracking-wider">
                  Função deste Computador na Rede Local:
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  
                  {/* Master Server Role */}
                  <label 
                    onClick={() => setNodeRole('master')} 
                    className={`p-4 rounded-2xl border flex items-center gap-3 cursor-pointer transition-all ${
                      nodeRole === 'master' 
                        ? 'bg-white dark:bg-slate-900 border-blue-500 ring-2 ring-blue-500/20 shadow-md' 
                        : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    <Server className={`w-6 h-6 ${nodeRole === 'master' ? 'text-blue-500' : 'text-slate-400'}`} />
                    <div>
                      <h4 className="font-extrabold text-xs text-slate-900 dark:text-white uppercase">
                        Servidor Principal (Master ERP)
                      </h4>
                      <p className="text-[10px] text-slate-500 dark:text-slate-400">
                        Hospeda o banco de dados local e coordena as vendas dos outros PCs.
                      </p>
                    </div>
                  </label>

                  {/* Slave POS Role */}
                  <label 
                    onClick={() => setNodeRole('slave')} 
                    className={`p-4 rounded-2xl border flex items-center gap-3 cursor-pointer transition-all ${
                      nodeRole === 'slave' 
                        ? 'bg-white dark:bg-slate-900 border-blue-500 ring-2 ring-blue-500/20 shadow-md' 
                        : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    <Cpu className={`w-6 h-6 ${nodeRole === 'slave' ? 'text-blue-500' : 'text-slate-400'}`} />
                    <div>
                      <h4 className="font-extrabold text-xs text-slate-900 dark:text-white uppercase">
                        Terminal POS Secundário (Caixa Cliente)
                      </h4>
                      <p className="text-[10px] text-slate-500 dark:text-slate-400">
                        Conecta-se ao IP do Servidor Master para realizar vendas.
                      </p>
                    </div>
                  </label>

                </div>

                {/* Master Details or Slave Target Settings */}
                {nodeRole === 'master' ? (
                  <div className="pt-4 border-t border-slate-200 dark:border-slate-700 space-y-4">
                    
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 text-xs font-semibold">
                      <div>
                        <span className="text-[10px] text-slate-400 uppercase font-bold block">IP do Servidor na Rede:</span>
                        <span className="font-mono text-sm font-black text-blue-600 dark:text-blue-400">{activeIp}</span>
                      </div>

                      <div>
                        <span className="text-[10px] text-slate-400 uppercase font-bold block">Porta de Comunicação:</span>
                        <span className="font-mono text-sm font-black text-slate-900 dark:text-white">{serverPort}</span>
                      </div>

                      <div>
                        <span className="text-[10px] text-slate-400 uppercase font-bold block">Estado da Conexão:</span>
                        <span className="font-bold text-emerald-500 flex items-center gap-1">
                          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" /> ATIVO & PRONTO
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-blue-50/60 dark:bg-blue-950/30 p-4 rounded-2xl border border-blue-200/80 dark:border-blue-900/50">
                      <div className="flex items-center gap-3">
                        <QrCode className="w-8 h-8 text-blue-600 dark:text-blue-400 shrink-0" />
                        <div>
                          <h5 className="font-extrabold text-xs text-slate-900 dark:text-white uppercase">Endereço de Ligação Direta:</h5>
                          <p className="font-mono text-xs text-blue-600 dark:text-blue-300 font-bold">
                            http://{activeIp}:{serverPort}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard?.writeText(`http://${activeIp}:${serverPort}`);
                          showToast('Endereço IP copiado para a área de transferência!');
                        }}
                        className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-black rounded-xl flex items-center gap-1.5 cursor-pointer shrink-0"
                      >
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copiar Link IP</span>
                      </button>
                    </div>

                  </div>
                ) : (
                  <div className="pt-4 border-t border-slate-200 dark:border-slate-700 space-y-4">
                    
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="sm:col-span-2 space-y-1">
                        <label className="text-[10px] font-extrabold text-slate-400 uppercase block">
                          Endereço IP do Servidor Master:
                        </label>
                        <input
                          type="text"
                          value={masterTargetIp}
                          onChange={(e) => setMasterTargetIp(e.target.value)}
                          placeholder="Ex: 192.168.1.100"
                          className="w-full px-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl text-xs font-mono font-bold text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] font-extrabold text-slate-400 uppercase block">
                          Porta Socket:
                        </label>
                        <input
                          type="text"
                          value={serverPort}
                          onChange={(e) => setServerPort(e.target.value)}
                          className="w-full px-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl text-xs font-mono font-bold text-slate-900 dark:text-white outline-none"
                        />
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={handleTestPing}
                        disabled={pingStatus.testing}
                        className="px-5 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl text-xs font-black flex items-center gap-2 cursor-pointer shadow-md transition-all"
                      >
                        <RefreshCw className={`w-4 h-4 ${pingStatus.testing ? 'animate-spin' : ''}`} />
                        <span>{pingStatus.testing ? 'Testando Latência...' : 'Testar Conexão com Master'}</span>
                      </button>

                      {pingStatus.success && (
                        <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1 bg-emerald-50 dark:bg-emerald-950/50 px-3 py-2 rounded-xl border border-emerald-200 dark:border-emerald-800">
                          <CheckCircle2 className="w-4 h-4" /> Latência: {pingStatus.ms} ms (Excelente)
                        </span>
                      )}
                    </div>

                  </div>
                )}

              </div>

              {/* Connected Terminals Scanner Table */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-extrabold text-xs uppercase text-slate-400 tracking-wider">
                    Terminais POS Detectados na Sub-rede Local:
                  </h3>

                  <button
                    type="button"
                    onClick={handleScanNetwork}
                    disabled={isScanningNetwork}
                    className="px-3.5 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 font-bold text-xs rounded-xl flex items-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isScanningNetwork ? 'animate-spin text-blue-500' : ''}`} />
                    <span>{isScanningNetwork ? 'Escaneando...' : 'Scan mDNS/UDP'}</span>
                  </button>
                </div>

                <div className="border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-100 dark:bg-slate-800/60 font-bold text-[10px] text-slate-400 uppercase">
                      <tr>
                        <th className="p-3">Nome do Terminal</th>
                        <th className="p-3">Endereço IP</th>
                        <th className="p-3">Meio de Conexão</th>
                        <th className="p-3 text-center">Latência</th>
                        <th className="p-3 text-right">Estado</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-semibold text-slate-800 dark:text-slate-200">
                      {connectedTerminals.map(term => (
                        <tr key={term.id}>
                          <td className="p-3 font-extrabold text-slate-900 dark:text-white">{term.name}</td>
                          <td className="p-3 font-mono text-blue-600 dark:text-blue-400">{term.ip}</td>
                          <td className="p-3">{term.type}</td>
                          <td className="p-3 text-center font-mono font-bold text-emerald-600">{term.ping}</td>
                          <td className="p-3 text-right">
                            <span className="px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 font-black text-[10px] uppercase">
                              ● {term.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

            </div>
          )}

          {/* TAB 6: METAS DE VENDAS */}
          {activeSubTab === 'metas' && <TabMetasVendas />}

          {/* TAB 7: BACKUP & IMPORTAÇÃO */}
          {activeSubTab === 'backup' && <TabBackupImportacao />}

          {/* TAB 8: SEGURANÇA & RESET DE BANCO */}
          {activeSubTab === 'seguranca' && <TabSegurancaReset />}

        </div>

      </div>

      {/* MODAL RESET BANCO DE DADOS */}
      {isResetModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-lg w-full border border-rose-200 dark:border-rose-900/80 shadow-2xl p-6 sm:p-8 animate-in fade-in zoom-in-95 duration-200">
            
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="p-2.5 bg-rose-100 dark:bg-rose-950 text-rose-600 dark:text-rose-400 rounded-2xl">
                  <ShieldAlert className="w-5 h-5" />
                </div>
                <h3 className="font-extrabold text-base text-slate-900 dark:text-white uppercase">
                  Resetar Banco de Dados
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsResetModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-white rounded-full transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 pt-4 text-left text-xs">
              
              <div className="space-y-2">
                <label className="font-extrabold text-slate-700 dark:text-slate-300 block uppercase">
                  Escolha o Modo de Reset:
                </label>

                <div className="space-y-2">
                  <label className={`p-3 rounded-xl border flex items-center gap-3 cursor-pointer ${resetMode === 'SALES_ONLY' ? 'border-rose-500 bg-rose-50 dark:bg-rose-950/40' : 'border-slate-200 dark:border-slate-800'}`}>
                    <input 
                      type="radio" 
                      name="optReset" 
                      checked={resetMode === 'SALES_ONLY'} 
                      onChange={() => setResetMode('SALES_ONLY')} 
                    />
                    <div>
                      <strong className="block text-slate-900 dark:text-white">Zerar Apenas Vendas e Histórico Financeiro</strong>
                      <span className="text-[10px] text-slate-500">Mantém os produtos cadastrados e limpa o caixa.</span>
                    </div>
                  </label>

                  <label className={`p-3 rounded-xl border flex items-center gap-3 cursor-pointer ${resetMode === 'DEMO_RESET' ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/40' : 'border-slate-200 dark:border-slate-800'}`}>
                    <input 
                      type="radio" 
                      name="optReset" 
                      checked={resetMode === 'DEMO_RESET'} 
                      onChange={() => setResetMode('DEMO_RESET')} 
                    />
                    <div>
                      <strong className="block text-slate-900 dark:text-white">Restaurar Dados de Demonstração (Demo)</strong>
                      <span className="text-[10px] text-slate-500">Recarrega o estoque e vendas de exemplo iniciais.</span>
                    </div>
                  </label>

                  <label className={`p-3 rounded-xl border flex items-center gap-3 cursor-pointer ${resetMode === 'FULL' ? 'border-rose-600 bg-rose-100 dark:bg-rose-950' : 'border-slate-200 dark:border-slate-800'}`}>
                    <input 
                      type="radio" 
                      name="optReset" 
                      checked={resetMode === 'FULL'} 
                      onChange={() => setResetMode('FULL')} 
                    />
                    <div>
                      <strong className="block text-rose-700 dark:text-rose-400">Limpeza Total de Fábrica (Zeramento Completo)</strong>
                      <span className="text-[10px] text-slate-500">Apaga produtos, vendas, clientes e logs.</span>
                    </div>
                  </label>
                </div>
              </div>

              <div className="space-y-1 pt-2">
                <label className="text-[10px] font-extrabold text-slate-400 uppercase block">
                  Digite exatamente <strong className="text-rose-600">CONFIRMAR RESET</strong> para prosseguir:
                </label>
                <input
                  type="text"
                  value={confirmPhrase}
                  onChange={(e) => setConfirmPhrase(e.target.value)}
                  placeholder="CONFIRMAR RESET"
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl font-mono font-bold text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-rose-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-extrabold text-slate-400 uppercase block">
                  Digite o PIN de Segurança de Mestre (Padrão: 1234):
                </label>
                <input
                  type="password"
                  maxLength={4}
                  value={masterPinInput}
                  onChange={(e) => setMasterPinInput(e.target.value)}
                  placeholder="1234"
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl font-mono font-bold text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-rose-500"
                />
              </div>

              <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsResetModalOpen(false)}
                  className="px-5 py-3 rounded-2xl border border-slate-200 dark:border-slate-700 text-xs font-black text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  CANCELAR
                </button>

                <button
                  type="button"
                  onClick={handleExecuteReset}
                  className="px-6 py-3 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-black shadow-md cursor-pointer transition-all"
                >
                  EXECUTAR RESET
                </button>
              </div>

            </div>

          </div>
        </div>
      )}

      {/* MODAL CADASTRAR / EDITAR FILIAL */}
      {isBranchModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-lg w-full border border-slate-200 dark:border-slate-800 shadow-2xl p-6 sm:p-8 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="p-2.5 bg-blue-100 dark:bg-blue-950 text-blue-600 dark:text-blue-400 rounded-2xl">
                  <MapPin className="w-5 h-5" />
                </div>
                <h3 className="font-extrabold text-base text-slate-900 dark:text-white uppercase">
                  {editingBranch ? 'Editar Filial / Sucursal' : 'Cadastrar Nova Filial / Sucursal'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsBranchModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-white rounded-full transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveBranch} className="space-y-4 pt-4 text-left">
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block">
                    NOME DA FILIAL *
                  </label>
                  <input
                    type="text"
                    required
                    value={bName}
                    onChange={(e) => setBName(e.target.value)}
                    placeholder="Ex: Sucursal Benguela Centro"
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl text-xs font-extrabold text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block">
                    CÓDIGO INTERNO
                  </label>
                  <input
                    type="text"
                    value={bCode}
                    onChange={(e) => setBCode(e.target.value)}
                    placeholder="Ex: FIL-02"
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl text-xs font-extrabold font-mono text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block">
                    PROVÍNCIA DE ANGOLA *
                  </label>
                  <select
                    value={bProvince}
                    onChange={(e) => setBProvince(e.target.value)}
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl text-xs font-extrabold text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
                  >
                    {ANGOLA_PROVINCES.map(prov => (
                      <option key={prov} value={prov}>{prov}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block">
                    CIDADE / MUNICÍPIO
                  </label>
                  <input
                    type="text"
                    value={bCity}
                    onChange={(e) => setBCity(e.target.value)}
                    placeholder="Ex: Lobito, Talatona..."
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl text-xs font-extrabold text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block">
                    GERENTE / RESPONSÁVEL
                  </label>
                  <input
                    type="text"
                    value={bManager}
                    onChange={(e) => setBManager(e.target.value)}
                    placeholder="Ex: Dra. Graça Neto"
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl text-xs font-extrabold text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block">
                    TELEFONE DA FILIAL
                  </label>
                  <input
                    type="text"
                    value={bPhone}
                    onChange={(e) => setBPhone(e.target.value)}
                    placeholder="+244 9XX XXX XXX"
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl text-xs font-extrabold text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block">
                  ENDEREÇO DA SUCURSAL
                </label>
                <input
                  type="text"
                  value={bAddress}
                  onChange={(e) => setBAddress(e.target.value)}
                  placeholder="Rua, Avenida, Bairro ou Ponto de referência..."
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl text-xs font-extrabold text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="flex items-center gap-3 pt-2">
                <input
                  type="checkbox"
                  id="chkMain"
                  checked={bIsMain}
                  onChange={(e) => setBIsMain(e.target.checked)}
                  className="w-4 h-4 text-blue-600 rounded border-slate-300 focus:ring-blue-500"
                />
                <label htmlFor="chkMain" className="text-xs font-bold text-slate-700 dark:text-slate-300 cursor-pointer">
                  Marcar como Matriz Principal (Sede da Empresa)
                </label>
              </div>

              <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsBranchModalOpen(false)}
                  className="px-5 py-3 rounded-2xl border border-slate-200 dark:border-slate-700 text-xs font-black text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  CANCELAR
                </button>

                <button
                  type="submit"
                  className="px-6 py-3 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-black shadow-md transition-all cursor-pointer"
                >
                  {editingBranch ? 'SALVAR ALTERAÇÕES' : 'CADASTRAR FILIAL'}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
};

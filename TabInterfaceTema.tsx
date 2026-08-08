import React, { useState } from 'react';
import { 
  Monitor, 
  Sun, 
  Moon, 
  Check, 
  Smartphone, 
  Printer, 
  Globe, 
  Eye, 
  X, 
  FileText, 
  Layout, 
  Sliders, 
  Layers 
} from 'lucide-react';
import { useERP } from '../../context/ERPContext';

export const TabInterfaceTema: React.FC = () => {
  const { 
    isDarkMode, 
    userPreferences, 
    updateThemeMode, 
    showToast, 
    companyConfig, 
    updateCompanyConfig 
  } = useERP();

  // Local state for Interface customization
  const [accentColor, setAccentColor] = useState('#3b82f6'); // Default Tiwella Blue
  const [uiDensity, setUiDensity] = useState<'compact' | 'comfortable'>('comfortable');
  const [borderRadius, setBorderRadius] = useState<'rounded-lg' | 'rounded-2xl' | 'rounded-3xl'>('rounded-2xl');

  // Local state for Print Configuration
  const [logoOnDoc, setLogoOnDoc] = useState(companyConfig.printConfig?.logoOnDoc ?? true);
  const [headerText, setHeaderText] = useState(companyConfig.printConfig?.headerText || 'TIWELLA ERP - SISTEMA CERTIFICADO PELA AGT Nº 00/AGT/2026');
  const [footerText, setFooterText] = useState(companyConfig.printConfig?.footerText || 'Obrigado pela sua preferência! Os bens/serviços foram colocados à disposição do adquirente.');
  const [paperSize, setPaperSize] = useState<'A4' | 'A5' | 'POS_80' | 'POS_58'>(companyConfig.printConfig?.paperSize || 'A4');
  const [copiesCount, setCopiesCount] = useState(companyConfig.printConfig?.copiesCount || 2);
  const [showSeller, setShowSeller] = useState(companyConfig.printConfig?.showSeller ?? true);
  const [showClientNif, setShowClientNif] = useState(companyConfig.printConfig?.showClientNif ?? true);
  const [showDiscounts, setShowDiscounts] = useState(companyConfig.printConfig?.showDiscounts ?? true);
  const [showTaxes, setShowTaxes] = useState(companyConfig.printConfig?.showTaxes ?? true);
  const [showPaymentDetails, setShowPaymentDetails] = useState(companyConfig.printConfig?.showPaymentDetails ?? true);

  // Local state for Localization Configuration
  const [language, setLanguage] = useState(companyConfig.localizationConfig?.language || 'pt-AO');
  const [currency, setCurrency] = useState(companyConfig.localizationConfig?.currency || 'Kz');
  const [dateFormat, setDateFormat] = useState(companyConfig.localizationConfig?.dateFormat || 'DD/MM/YYYY');
  const [decimalPlaces, setDecimalPlaces] = useState(companyConfig.localizationConfig?.decimalPlaces || 2);
  const [decimalSeparator, setDecimalSeparator] = useState(companyConfig.localizationConfig?.decimalSeparator || ',');
  const [timezone, setTimezone] = useState(companyConfig.localizationConfig?.timezone || 'Africa/Luanda (UTC+01:00)');

  // Print Preview Modal
  const [isPreviewModalOpen, setIsPreviewModalOpen] = useState(false);

  const handleSavePrintConfig = (e: React.FormEvent) => {
    e.preventDefault();
    updateCompanyConfig({
      printConfig: {
        logoOnDoc,
        headerText,
        footerText,
        paperSize,
        margins: 'DEFAULT',
        copiesCount,
        showSeller,
        showClientNif,
        showDiscounts,
        showTaxes,
        showPaymentDetails,
      },
      localizationConfig: {
        language,
        currency,
        dateFormat,
        timeFormat: '24h',
        decimalPlaces,
        decimalSeparator,
        timezone,
      }
    });
    showToast('Definições de Impressão e Localização guardadas com sucesso!', 'success');
  };

  const ACCENT_COLORS = [
    { name: 'Azul Tiwella', hex: '#3b82f6', bgClass: 'bg-blue-500' },
    { name: 'Esmeralda', hex: '#10b981', bgClass: 'bg-emerald-500' },
    { name: 'Índigo Executivo', hex: '#6366f1', bgClass: 'bg-indigo-500' },
    { name: 'Roxo Nobre', hex: '#8b5cf6', bgClass: 'bg-purple-500' },
    { name: 'Âmbar Dourado', hex: '#f59e0b', bgClass: 'bg-amber-500' },
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      
      {/* SECTION 1: THEME & VISUAL IDENTITY */}
      <div className="space-y-4">
        <div>
          <h2 className="text-xl font-black text-slate-900 dark:text-white uppercase flex items-center gap-2">
            <Monitor className="w-5 h-5 text-blue-500" />
            <span>Aparência, Tema & Densidade da Interface</span>
          </h2>
          <p className="text-xs font-semibold text-slate-400 mt-1">
            Personalize a experiência visual para os utilizadores da sua empresa. O tema é guardado por perfil e sincronizado automaticamente.
          </p>
        </div>

        {/* Theme Mode Selector Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          
          <button
            type="button"
            onClick={() => updateThemeMode('light')}
            className={`p-5 rounded-3xl border-2 text-left transition-all flex flex-col justify-between h-40 relative cursor-pointer ${
              !isDarkMode && userPreferences.theme_mode !== 'system'
                ? 'border-blue-500 bg-blue-50/50 dark:bg-blue-950/20 ring-4 ring-blue-500/10'
                : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-white dark:bg-slate-800/40'
            }`}
          >
            <div className="flex items-center justify-between w-full">
              <div className="w-10 h-10 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center">
                <Sun className="w-5 h-5" />
              </div>
              {!isDarkMode && userPreferences.theme_mode !== 'system' && (
                <span className="w-6 h-6 rounded-full bg-blue-500 text-white flex items-center justify-center">
                  <Check className="w-3.5 h-3.5" />
                </span>
              )}
            </div>
            <div>
              <h3 className="font-extrabold text-sm text-slate-900 dark:text-white">Modo Claro</h3>
              <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mt-0.5">
                Alta legibilidade para ambientes bem iluminados.
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => updateThemeMode('dark')}
            className={`p-5 rounded-3xl border-2 text-left transition-all flex flex-col justify-between h-40 relative cursor-pointer ${
              isDarkMode && userPreferences.theme_mode !== 'system'
                ? 'border-blue-500 bg-blue-50/50 dark:bg-blue-950/20 ring-4 ring-blue-500/10'
                : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-slate-900 text-white'
            }`}
          >
            <div className="flex items-center justify-between w-full">
              <div className="w-10 h-10 rounded-2xl bg-slate-800 text-blue-400 flex items-center justify-center">
                <Moon className="w-5 h-5" />
              </div>
              {isDarkMode && userPreferences.theme_mode !== 'system' && (
                <span className="w-6 h-6 rounded-full bg-blue-500 text-white flex items-center justify-center">
                  <Check className="w-3.5 h-3.5" />
                </span>
              )}
            </div>
            <div>
              <h3 className="font-extrabold text-sm text-white">Modo Escuro Executivo</h3>
              <p className="text-[11px] font-medium text-slate-400 mt-0.5">
                Fundo escuro (#020617) de baixíssima fadiga visual.
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => updateThemeMode('system')}
            className={`p-5 rounded-3xl border-2 text-left transition-all flex flex-col justify-between h-40 relative cursor-pointer ${
              userPreferences.theme_mode === 'system'
                ? 'border-blue-500 bg-blue-50/50 dark:bg-blue-950/20 ring-4 ring-blue-500/10'
                : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-white dark:bg-slate-800/40'
            }`}
          >
            <div className="flex items-center justify-between w-full">
              <div className="w-10 h-10 rounded-2xl bg-purple-100 text-purple-600 dark:bg-purple-900/40 dark:text-purple-300 flex items-center justify-center">
                <Monitor className="w-5 h-5" />
              </div>
              {userPreferences.theme_mode === 'system' && (
                <span className="w-6 h-6 rounded-full bg-blue-500 text-white flex items-center justify-center">
                  <Check className="w-3.5 h-3.5" />
                </span>
              )}
            </div>
            <div>
              <h3 className="font-extrabold text-sm text-slate-900 dark:text-white">Automático (Sistema)</h3>
              <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mt-0.5">
                Sincroniza com as definições do dispositivo.
              </p>
            </div>
          </button>

        </div>

        {/* Accent Colors & Density Options */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50 dark:bg-slate-800/40 p-5 rounded-3xl border border-slate-200/80 dark:border-slate-700/60">
          
          <div className="space-y-2">
            <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block">
              COR DE DESTAQUE DA EMPRESA
            </label>
            <div className="flex items-center gap-2 flex-wrap pt-1">
              {ACCENT_COLORS.map(c => (
                <button
                  key={c.hex}
                  type="button"
                  onClick={() => { setAccentColor(c.hex); showToast(`Cor de destaque "${c.name}" selecionada.`); }}
                  className={`w-9 h-9 rounded-2xl ${c.bgClass} flex items-center justify-center cursor-pointer transition-transform hover:scale-110 ${
                    accentColor === c.hex ? 'ring-4 ring-offset-2 ring-blue-500' : ''
                  }`}
                  title={c.name}
                >
                  {accentColor === c.hex && <Check className="w-4 h-4 text-white" />}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block">
              DENSIDADE DOS COMPONENTES E TABELAS
            </label>
            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={() => setUiDensity('compact')}
                className={`px-3 py-2.5 rounded-xl border text-xs font-extrabold cursor-pointer ${
                  uiDensity === 'compact' 
                    ? 'bg-blue-600 text-white border-blue-600' 
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                }`}
              >
                Compacta (Dense UI)
              </button>
              <button
                type="button"
                onClick={() => setUiDensity('comfortable')}
                className={`px-3 py-2.5 rounded-xl border text-xs font-extrabold cursor-pointer ${
                  uiDensity === 'comfortable' 
                    ? 'bg-blue-600 text-white border-blue-600' 
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                }`}
              >
                Confortável (Espaçosa)
              </button>
            </div>
          </div>

        </div>
      </div>

      {/* SECTION 2: PRINTING & DOCUMENT LAYOUT */}
      <form onSubmit={handleSavePrintConfig} className="space-y-6 pt-4 border-t border-slate-200/80 dark:border-slate-800">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-black text-slate-900 dark:text-white uppercase flex items-center gap-2">
              <Printer className="w-5 h-5 text-blue-500" />
              <span>Configuração de Impressão & Faturas</span>
            </h2>
            <p className="text-xs font-semibold text-slate-400 mt-1">
              Defina como as faturas A4, talões de recibo POS e proformas serão impressas e personalizadas com o logótipo e notas de rodapé.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setIsPreviewModalOpen(true)}
            className="px-4 py-2.5 bg-slate-900 hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 text-white rounded-2xl text-xs font-black flex items-center gap-2 cursor-pointer shadow-md transition-all shrink-0"
          >
            <Eye className="w-4 h-4 text-blue-400" />
            <span>PRÉ-VISUALIZAR FATURA MODELO</span>
          </button>
        </div>

        {/* Paper Size & Copies Controls */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-slate-50 dark:bg-slate-800/40 p-5 rounded-3xl border border-slate-200/80 dark:border-slate-700/60">
          
          <div className="space-y-1">
            <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block">
              FORMATO DE PAPEL PADRÃO
            </label>
            <select
              value={paperSize}
              onChange={(e) => setPaperSize(e.target.value as any)}
              className="w-full px-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl text-xs font-extrabold text-slate-900 dark:text-white outline-none cursor-pointer"
            >
              <option value="A4">A4 Standard (Folha Inteira)</option>
              <option value="A5">A5 Compacto (Meia Folha)</option>
              <option value="POS_80">POS Térmico 80mm (Talão)</option>
              <option value="POS_58">POS Térmico 58mm (Talão Pequeno)</option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block">
              CÓPIAS IMPRESSAS POR DEFEITO
            </label>
            <select
              value={copiesCount}
              onChange={(e) => setCopiesCount(Number(e.target.value))}
              className="w-full px-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl text-xs font-extrabold text-slate-900 dark:text-white outline-none cursor-pointer"
            >
              <option value={1}>1 Cópia (Original)</option>
              <option value={2}>2 Cópias (Original + Duplicado)</option>
              <option value={3}>3 Cópias (Original + Triplicado)</option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block">
              LOGÓTIPO NO CABEÇALHO
            </label>
            <button
              type="button"
              onClick={() => setLogoOnDoc(!logoOnDoc)}
              className={`w-full px-4 py-3 rounded-2xl border text-xs font-extrabold flex items-center justify-between cursor-pointer transition-colors ${
                logoOnDoc 
                  ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800' 
                  : 'bg-white dark:bg-slate-900 text-slate-500 border-slate-200 dark:border-slate-700'
              }`}
            >
              <span>{logoOnDoc ? 'Exibir Logótipo da Empresa' : 'Ocultar Logótipo'}</span>
              <span className={`w-3 h-3 rounded-full ${logoOnDoc ? 'bg-emerald-500' : 'bg-slate-300'}`} />
            </button>
          </div>

        </div>

        {/* Document Header & Footer Texts */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block">
              TEXTO DO CABEÇALHO PERSONALIZADO
            </label>
            <textarea
              rows={2}
              value={headerText}
              onChange={(e) => setHeaderText(e.target.value)}
              placeholder="TIWELLA ERP - SISTEMA CERTIFICADO PELA AGT Nº 00/AGT/2026..."
              className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-2xl text-xs font-medium text-slate-900 dark:text-white outline-none resize-none"
            />
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block">
              TEXTO DO RODAPÉ / CLÁUSULA LEGAL DA FATURA
            </label>
            <textarea
              rows={2}
              value={footerText}
              onChange={(e) => setFooterText(e.target.value)}
              placeholder="Os bens/serviços foram colocados à disposição do adquirente..."
              className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-2xl text-xs font-medium text-slate-900 dark:text-white outline-none resize-none"
            />
          </div>
        </div>

        {/* Display Toggles */}
        <div className="space-y-2">
          <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block">
            ELEMENTOS VISÍVEIS NO CORPO DO DOCUMENTO:
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-1">
            
            <label className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-200 dark:border-slate-700/60 flex items-center gap-2 cursor-pointer text-xs font-extrabold text-slate-800 dark:text-slate-200">
              <input 
                type="checkbox" 
                checked={showSeller} 
                onChange={(e) => setShowSeller(e.target.checked)} 
                className="w-4 h-4 text-blue-600 rounded" 
              />
              <span>Nome Vendedor</span>
            </label>

            <label className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-200 dark:border-slate-700/60 flex items-center gap-2 cursor-pointer text-xs font-extrabold text-slate-800 dark:text-slate-200">
              <input 
                type="checkbox" 
                checked={showClientNif} 
                onChange={(e) => setShowClientNif(e.target.checked)} 
                className="w-4 h-4 text-blue-600 rounded" 
              />
              <span>NIF do Cliente</span>
            </label>

            <label className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-200 dark:border-slate-700/60 flex items-center gap-2 cursor-pointer text-xs font-extrabold text-slate-800 dark:text-slate-200">
              <input 
                type="checkbox" 
                checked={showDiscounts} 
                onChange={(e) => setShowDiscounts(e.target.checked)} 
                className="w-4 h-4 text-blue-600 rounded" 
              />
              <span>Descontos</span>
            </label>

            <label className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-200 dark:border-slate-700/60 flex items-center gap-2 cursor-pointer text-xs font-extrabold text-slate-800 dark:text-slate-200">
              <input 
                type="checkbox" 
                checked={showTaxes} 
                onChange={(e) => setShowTaxes(e.target.checked)} 
                className="w-4 h-4 text-blue-600 rounded" 
              />
              <span>Taxa de IVA (14%)</span>
            </label>

            <label className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-200 dark:border-slate-700/60 flex items-center gap-2 cursor-pointer text-xs font-extrabold text-slate-800 dark:text-slate-200">
              <input 
                type="checkbox" 
                checked={showPaymentDetails} 
                onChange={(e) => setShowPaymentDetails(e.target.checked)} 
                className="w-4 h-4 text-blue-600 rounded" 
              />
              <span>IBANs Bancários</span>
            </label>

          </div>
        </div>

        {/* SECTION 3: LOCALIZATION & REGIONAL SETTINGS */}
        <div className="space-y-4 pt-6 border-t border-slate-200/80 dark:border-slate-800">
          <div>
            <h2 className="text-xl font-black text-slate-900 dark:text-white uppercase flex items-center gap-2">
              <Globe className="w-5 h-5 text-blue-500" />
              <span>Localização, Idioma & Formatação Numérica</span>
            </h2>
            <p className="text-xs font-semibold text-slate-400 mt-1">
              Ajuste as convenções regionais para relatórios, moeda e carimbos de data/hora.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-slate-50 dark:bg-slate-800/40 p-5 rounded-3xl border border-slate-200/80 dark:border-slate-700/60">
            
            <div className="space-y-1">
              <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block">
                IDIOMA PADRÃO DO SISTEMA
              </label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as any)}
                className="w-full px-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl text-xs font-extrabold text-slate-900 dark:text-white outline-none cursor-pointer"
              >
                <option value="pt-AO">Português (Angola - pt-AO)</option>
                <option value="en-US">English (United States - en-US)</option>
                <option value="fr-FR">Français (France - fr-FR)</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block">
                MOEDA PRINCIPAL
              </label>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value as any)}
                className="w-full px-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl text-xs font-extrabold text-slate-900 dark:text-white outline-none cursor-pointer"
              >
                <option value="Kz">Kwanza Angolano (Kz)</option>
                <option value="$">Dólar Norte-Americano ($)</option>
                <option value="€">Euro (€)</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block">
                CASAS DECIMAIS NOS PREÇOS
              </label>
              <select
                value={decimalPlaces}
                onChange={(e) => setDecimalPlaces(Number(e.target.value))}
                className="w-full px-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl text-xs font-extrabold text-slate-900 dark:text-white outline-none cursor-pointer"
              >
                <option value={0}>0 Casas (Ex: 1.500 Kz)</option>
                <option value={2}>2 Casas (Ex: 1.500,00 Kz)</option>
                <option value={4}>4 Casas (Ex: 1.500,0000 Kz)</option>
              </select>
            </div>

          </div>
        </div>

        <div className="pt-4 flex justify-end">
          <button
            type="submit"
            className="px-8 py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl text-xs font-black uppercase tracking-wider shadow-lg shadow-blue-500/20 cursor-pointer"
          >
            GUARDAR PREFERÊNCIAS DE IMPRESSÃO & LOCALIZAÇÃO
          </button>
        </div>

      </form>

      {/* PRINT PREVIEW MODAL */}
      {isPreviewModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-2xl w-full border border-slate-200 dark:border-slate-800 shadow-2xl p-6 sm:p-8 animate-in fade-in zoom-in-95 duration-200 max-h-[90vh] overflow-y-auto">
            
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-blue-500" />
                <h3 className="font-extrabold text-base text-slate-900 dark:text-white uppercase">
                  Modelo de Impressão de Fatura (A4)
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsPreviewModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-white rounded-full transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Document Simulated Sheet */}
            <div className="my-6 p-6 sm:p-8 bg-white text-slate-900 border border-slate-300 rounded-xl shadow-inner font-sans space-y-6 text-xs">
              
              {/* Header */}
              <div className="flex justify-between items-start border-b pb-4">
                <div>
                  {logoOnDoc && companyConfig.logo && (
                    <img src={companyConfig.logo} alt="logo" className="h-10 mb-2 object-contain" />
                  )}
                  <h2 className="font-black text-lg text-slate-900 uppercase">{companyConfig.name || 'TIWELLA ERP LDA'}</h2>
                  <p className="text-[10px] text-slate-500 font-medium">{companyConfig.address || 'Avenida 21 de Janeiro, Luanda'}</p>
                  <p className="text-[10px] text-slate-500 font-mono">NIF: {companyConfig.nif || '5000192304'} • Tel: {companyConfig.phone}</p>
                </div>

                <div className="text-right">
                  <span className="font-mono font-black text-sm text-blue-700 block">FATURA-RECIBO</span>
                  <span className="font-mono font-bold text-xs text-slate-700">FR 2026/001</span>
                  <p className="text-[10px] text-slate-500 mt-1">Data: {new Date().toLocaleDateString('pt-AO')}</p>
                </div>
              </div>

              {/* Header Disclaimer */}
              {headerText && (
                <div className="p-2.5 bg-slate-100 rounded text-[10px] font-mono text-slate-600 text-center font-semibold">
                  {headerText}
                </div>
              )}

              {/* Table */}
              <table className="w-full text-left text-[11px] border-collapse">
                <thead>
                  <tr className="border-b-2 border-slate-900 font-bold uppercase text-[10px] text-slate-600">
                    <th className="py-2">Artigo / Descrição</th>
                    <th className="py-2 text-center">Qtd</th>
                    <th className="py-2 text-right">P. Unit.</th>
                    <th className="py-2 text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  <tr>
                    <td className="py-2 font-bold text-slate-800">Computador HP ProBook 450 G8</td>
                    <td className="py-2 text-center font-mono font-bold">1</td>
                    <td className="py-2 text-right font-mono">250.000,00 Kz</td>
                    <td className="py-2 text-right font-mono font-bold">250.000,00 Kz</td>
                  </tr>
                  <tr>
                    <td className="py-2 font-bold text-slate-800">Kit Resina Fotopolimerizável Dental</td>
                    <td className="py-2 text-center font-mono font-bold">2</td>
                    <td className="py-2 text-right font-mono">75.000,00 Kz</td>
                    <td className="py-2 text-right font-mono font-bold">150.000,00 Kz</td>
                  </tr>
                </tbody>
              </table>

              {/* Total Summary */}
              <div className="flex justify-end pt-2 border-t border-slate-900">
                <div className="w-64 space-y-1 text-right text-[11px]">
                  <div className="flex justify-between text-slate-600">
                    <span>Subtotal:</span>
                    <span className="font-mono">400.000,00 Kz</span>
                  </div>
                  {showTaxes && (
                    <div className="flex justify-between text-slate-600">
                      <span>IVA (14% Incluído):</span>
                      <span className="font-mono">49.122,80 Kz</span>
                    </div>
                  )}
                  <div className="flex justify-between font-black text-sm text-slate-900 pt-1 border-t">
                    <span>Total Final:</span>
                    <span className="font-mono text-blue-700">400.000,00 Kz</span>
                  </div>
                </div>
              </div>

              {/* Footer text */}
              {footerText && (
                <div className="pt-4 border-t border-slate-200 text-[9px] text-slate-500 text-center font-medium">
                  {footerText}
                </div>
              )}

            </div>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setIsPreviewModalOpen(false)}
                className="px-6 py-2.5 bg-blue-600 text-white text-xs font-black rounded-xl uppercase tracking-wider cursor-pointer"
              >
                FECHAR PRÉ-VISUALIZAÇÃO
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};

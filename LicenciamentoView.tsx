import React, { useState } from 'react';
import { Key, ShieldCheck, CheckCircle2, Lock, RefreshCcw } from 'lucide-react';
import { useERP } from '../context/ERPContext';

export const LicenciamentoView: React.FC = () => {
  const { showToast } = useERP();
  const [activationKey, setActivationKey] = useState('');
  const [currentLicense, setCurrentLicense] = useState({
    plan: 'TIWELLA ENTERPRISE SAAS',
    status: 'ATIVA',
    company: 'TIWELLA Softwares',
    nif: '5000987654',
    expiresAt: '04/08/2027',
    daysRemaining: 365
  });

  const handleActivateKey = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activationKey || activationKey.length < 8) {
      showToast('Por favor insira uma chave de ativação válida.', 'error');
      return;
    }

    setCurrentLicense(prev => ({ ...prev, daysRemaining: 730, expiresAt: '04/08/2028' }));
    showToast('Chave de ativação validada! Licença estendida por +365 dias com sucesso.', 'success');
    setActivationKey('');
  };

  return (
    <div className="p-6 lg:p-8 space-y-6 max-w-7xl mx-auto animate-in fade-in duration-200">
      
      {/* Header */}
      <div>
        <h1 className="text-3xl lg:text-4xl font-black text-slate-900 dark:text-white tracking-tight uppercase">
          LICENCIAMENTO & ATIVAÇÃO
        </h1>
        <p className="text-xs font-semibold text-slate-400 mt-1">
          Gestão de chaves cryptografadas e renovação de subscrição.
        </p>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Active License Card - 7 Cols */}
        <div className="lg:col-span-7 bg-[#0f172a] text-white rounded-3xl p-8 shadow-2xl space-y-6 relative overflow-hidden flex flex-col justify-between">
          <div className="flex items-center justify-between border-b border-slate-800 pb-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-[#ff5722] flex items-center justify-center font-black text-2xl text-white shadow-lg">
                T
              </div>
              <div>
                <span className="font-extrabold text-sm text-slate-400 block uppercase tracking-wider">
                  PLANO ATIVO
                </span>
                <h3 className="text-xl font-black text-white">
                  {currentLicense.plan}
                </h3>
              </div>
            </div>

            <span className="px-4 py-1.5 rounded-full text-xs font-extrabold bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 uppercase tracking-wider">
              {currentLicense.status}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-4 text-xs font-semibold text-slate-300">
            <div>
              <span className="text-[10px] font-extrabold text-slate-500 uppercase block">EMPRESA LICENCIADA</span>
              <p className="text-sm font-black text-white">{currentLicense.company}</p>
            </div>

            <div>
              <span className="text-[10px] font-extrabold text-slate-500 uppercase block">NIF EMPRESARIAL</span>
              <p className="text-sm font-black text-white">{currentLicense.nif}</p>
            </div>

            <div>
              <span className="text-[10px] font-extrabold text-slate-500 uppercase block">VALIDADE ATÉ</span>
              <p className="text-sm font-black text-white">{currentLicense.expiresAt}</p>
            </div>

            <div>
              <span className="text-[10px] font-extrabold text-slate-500 uppercase block">DIAS RESTANTES</span>
              <p className="text-sm font-black text-emerald-400">{currentLicense.daysRemaining} DIAS</p>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-800 space-y-3">
            <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block">RECURSOS DESBLOQUEADOS</span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              <div className="flex items-center gap-2 text-slate-300">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Múltiplos Caixas POS</span>
              </div>
              <div className="flex items-center gap-2 text-slate-300">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Módulo Multi-Empresa SaaS</span>
              </div>
              <div className="flex items-center gap-2 text-slate-300">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>IA Assistente Ilimitada</span>
              </div>
              <div className="flex items-center gap-2 text-slate-300">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Exportação de Relatórios PDF/Excel</span>
              </div>
            </div>
          </div>
        </div>

        {/* Validate Key Box - 5 Cols */}
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 rounded-3xl p-8 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-6 text-left">
          
          <div className="space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-orange-50 dark:bg-orange-950/40 text-[#ff5722] flex items-center justify-center font-bold">
              <Key className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-black text-slate-900 dark:text-white">
              Ativar Nova Chave
            </h3>
            <p className="text-xs font-semibold text-slate-400">
              Insira a chave cryptografada fornecida pela TIWELLA Softwares para renovar a licença.
            </p>
          </div>

          <form onSubmit={handleActivateKey} className="space-y-4">
            <div>
              <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block mb-1.5">
                CHAVE DE ATIVAÇÃO
              </label>
              <input
                type="text"
                value={activationKey}
                onChange={(e) => setActivationKey(e.target.value.toUpperCase())}
                placeholder="TIW-2026-XXXX-XXXX-XXXX"
                className="w-full px-4 py-3.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl text-xs font-mono font-bold tracking-widest text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500 uppercase"
              />
            </div>

            <button
              type="submit"
              className="w-full py-4 bg-[#ff5722] hover:bg-[#e64a19] text-white font-extrabold text-xs uppercase tracking-wider rounded-2xl shadow-lg shadow-orange-500/30 flex items-center justify-center gap-2 cursor-pointer transition-all"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>VALIDAR E ATIVAR CHAVE</span>
            </button>
          </form>

          <div className="p-4 bg-slate-50 dark:bg-slate-800/40 rounded-2xl text-xs text-slate-400 space-y-1">
            <p className="font-extrabold text-slate-700 dark:text-slate-200">Precisa de suporte comercial?</p>
            <p>Entre em contacto com comercial@tiwella.com para adquirir novas licenças.</p>
          </div>

        </div>

      </div>

    </div>
  );
};

import React from 'react';
import { Building2, ShieldCheck, Database, Server, Award, CheckCircle2 } from 'lucide-react';
import { useERP } from '../../context/ERPContext';

export const ConfigHeaderSummary: React.FC = () => {
  const { companyConfig, branches } = useERP();
  const activeBranches = branches.filter(b => b.status === 'ACTIVE').length;

  return (
    <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-indigo-950 text-white rounded-3xl p-5 sm:p-6 border border-slate-800 shadow-lg mb-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        
        {/* Left: Tenant & Enterprise Info */}
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-blue-600/30 border border-blue-500/40 text-blue-400 flex items-center justify-center shrink-0">
            <Building2 className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-lg font-black tracking-tight uppercase text-white">
                {companyConfig.name || 'TIWELLA ERP LDA'}
              </h2>
              <span className="bg-emerald-500/20 text-emerald-400 text-[10px] font-black px-2.5 py-0.5 rounded-full border border-emerald-500/30 uppercase">
                Tenant Isolado (comp-1)
              </span>
              <span className="bg-blue-500/20 text-blue-300 text-[10px] font-black px-2.5 py-0.5 rounded-full border border-blue-500/30 uppercase">
                Plano SaaS Enterprise
              </span>
            </div>
            <p className="text-xs text-slate-300 font-medium mt-0.5">
              NIF: <strong className="text-white font-mono">{companyConfig.nif || '5000192304'}</strong> • Sucursais Ativas: <strong className="text-amber-300">{activeBranches} Província(s)</strong> • Edição Multilocal
            </p>
          </div>
        </div>

        {/* Right: Quick System Health Pills */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-3 lg:pt-0 border-t lg:border-t-0 border-slate-700/60 text-[11px] font-bold">
          <div className="bg-slate-800/80 px-3 py-2 rounded-xl border border-slate-700/60 flex items-center gap-2">
            <Server className="w-4 h-4 text-emerald-400 shrink-0" />
            <div>
              <span className="text-[9px] text-slate-400 uppercase block font-semibold">Servidor BD</span>
              <span className="text-emerald-400 font-mono">ONLINE 🟢</span>
            </div>
          </div>

          <div className="bg-slate-800/80 px-3 py-2 rounded-xl border border-slate-700/60 flex items-center gap-2">
            <Database className="w-4 h-4 text-blue-400 shrink-0" />
            <div>
              <span className="text-[9px] text-slate-400 uppercase block font-semibold">Backup Sync</span>
              <span className="text-blue-300">Hoje, 08:30</span>
            </div>
          </div>

          <div className="bg-slate-800/80 px-3 py-2 rounded-xl border border-slate-700/60 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-purple-400 shrink-0" />
            <div>
              <span className="text-[9px] text-slate-400 uppercase block font-semibold">Segurança</span>
              <span className="text-purple-300">MFA Protegido</span>
            </div>
          </div>

          <div className="bg-slate-800/80 px-3 py-2 rounded-xl border border-slate-700/60 flex items-center gap-2">
            <Award className="w-4 h-4 text-amber-400 shrink-0" />
            <div>
              <span className="text-[9px] text-slate-400 uppercase block font-semibold">Cert. AGT</span>
              <span className="text-amber-300 font-mono">00/AGT/2026</span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

import React, { useState } from 'react';
import { 
  Bell, 
  AlertTriangle, 
  ShieldAlert, 
  DollarSign, 
  CheckCircle2, 
  Trash2, 
  ExternalLink,
  ShieldCheck,
  Info
} from 'lucide-react';
import { DashboardData } from './types';

interface Props {
  data: DashboardData;
  onDismissAlert?: (id: string) => void;
}

export const OperationalAlerts: React.FC<Props> = ({ data, onDismissAlert }) => {
  const [filterType, setFilterType] = useState<'TODOS' | 'STOCK' | 'FINANCEIRO' | 'SEGURANCA'>('TODOS');
  const [dismissedIds, setDismissedIds] = useState<string[]>([]);

  const handleDismiss = (id: string) => {
    setDismissedIds(prev => [...prev, id]);
    if (onDismissAlert) onDismissAlert(id);
  };

  const activeStockAlerts = data.stockAlerts.filter(a => !dismissedIds.includes(a.id));
  const activeFinancialAlerts = data.financialAlerts.filter(a => !dismissedIds.includes(a.id));
  const activeSecurityAlerts = data.securityAlerts.filter(a => !dismissedIds.includes(a.id));

  return (
    <div className="space-y-6">
      
      {/* Category Filter Pills */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm">
        <div className="flex items-center gap-2">
          <Bell className="w-5 h-5 text-amber-500" />
          <h3 className="font-black text-sm text-slate-900 dark:text-white uppercase tracking-tight">
            Centro de Control & Alertas Operacionais
          </h3>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto">
          {(['TODOS', 'STOCK', 'FINANCEIRO', 'SEGURANCA'] as const).map((cat) => (
            <button
              key={cat}
              onClick={() => setFilterType(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
                filterType === cat 
                  ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900' 
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Stock Alerts Section */}
      {(filterType === 'TODOS' || filterType === 'STOCK') && (
        <div className="space-y-3">
          <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-500" /> ALERTAS DE INVENTÁRIO ({activeStockAlerts.length})
          </h4>

          <div className="space-y-3">
            {activeStockAlerts.map((sa) => (
              <div key={sa.id} className="bg-white dark:bg-slate-900 p-4 rounded-2xl border-l-4 border-l-rose-500 border-slate-200/80 dark:border-slate-800 shadow-xs flex items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded-md bg-rose-500/10 text-rose-600 font-extrabold text-[10px] uppercase">
                      {sa.status}
                    </span>
                    <h5 className="font-extrabold text-sm text-slate-900 dark:text-white">{sa.product}</h5>
                  </div>
                  <p className="text-xs text-slate-500 font-medium">
                    Restam apenas <strong>{sa.stock} unidades</strong>. Consumo diário estimado: {sa.dailyConsumption} un/dia (Ruptura em {sa.daysUntilDepletion} dias).
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button 
                    onClick={() => handleDismiss(sa.id)}
                    className="p-2 bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-rose-600 rounded-xl cursor-pointer"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Financial Alerts Section */}
      {(filterType === 'TODOS' || filterType === 'FINANCEIRO') && (
        <div className="space-y-3">
          <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
            <DollarSign className="w-4 h-4 text-emerald-500" /> ALERTAS FINANCEIROS ({activeFinancialAlerts.length})
          </h4>

          <div className="space-y-3">
            {activeFinancialAlerts.map((fa) => (
              <div 
                key={fa.id} 
                className={`bg-white dark:bg-slate-900 p-4 rounded-2xl border-l-4 border-slate-200/80 dark:border-slate-800 shadow-xs flex items-center justify-between gap-4 ${
                  fa.severity === 'DANGER' ? 'border-l-rose-500' : fa.severity === 'WARNING' ? 'border-l-amber-500' : 'border-l-blue-500'
                }`}
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className={`px-2 py-0.5 rounded-md font-extrabold text-[10px] uppercase ${
                      fa.severity === 'DANGER' ? 'bg-rose-500/10 text-rose-600' : fa.severity === 'WARNING' ? 'bg-amber-500/10 text-amber-600' : 'bg-blue-500/10 text-blue-600'
                    }`}>
                      {fa.severity}
                    </span>
                    <h5 className="font-extrabold text-sm text-slate-900 dark:text-white">{fa.title}</h5>
                  </div>
                  <p className="text-xs text-slate-500 font-medium">{fa.message}</p>
                </div>

                <button 
                  onClick={() => handleDismiss(fa.id)}
                  className="p-2 bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-emerald-600 rounded-xl cursor-pointer shrink-0"
                >
                  <CheckCircle2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Security Alerts Section */}
      {(filterType === 'TODOS' || filterType === 'SEGURANCA') && (
        <div className="space-y-3">
          <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-purple-500" /> REGISTOS DE SEGURANÇA & AUDITORIA ({activeSecurityAlerts.length})
          </h4>

          <div className="space-y-3">
            {activeSecurityAlerts.map((se) => (
              <div key={se.id} className="bg-white dark:bg-slate-900 p-4 rounded-2xl border-l-4 border-l-purple-500 border-slate-200/80 dark:border-slate-800 shadow-xs flex items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded-md bg-purple-500/10 text-purple-600 font-extrabold text-[10px] uppercase">
                      {se.time}
                    </span>
                    <h5 className="font-extrabold text-sm text-slate-900 dark:text-white">{se.user}</h5>
                  </div>
                  <p className="text-xs text-slate-500 font-medium">
                    Ação: <strong>{se.action}</strong> de IP originário: {se.ip}
                  </p>
                </div>

                <button 
                  onClick={() => handleDismiss(se.id)}
                  className="p-2 bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-purple-600 rounded-xl cursor-pointer shrink-0"
                >
                  <ShieldCheck className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
};

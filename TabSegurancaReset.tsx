import React, { useState } from 'react';
import { 
  Shield, 
  Lock, 
  Key, 
  ShieldAlert, 
  AlertTriangle, 
  CheckCircle2, 
  Clock, 
  X, 
  Cpu, 
  Sliders, 
  Layers 
} from 'lucide-react';
import { useERP } from '../../context/ERPContext';
import { AutomationRule } from '../../types';

const INITIAL_AUTOMATION_RULES: AutomationRule[] = [
  { id: 'rule-1', name: 'Alerta de Stock Crítico', module: 'ESTOQUE', condition: 'SE Quantidade <= Stock Mínimo', action: 'Gerar Notificação no Painel e Bloquear Venda Negativa', enabled: true },
  { id: 'rule-2', name: 'Aprovação de Desconto Alto', module: 'VENDAS', condition: 'SE Desconto > 15%', action: 'Exigir PIN do Gerente no POS', enabled: true },
  { id: 'rule-3', name: 'Inativação de Clientes Devedores', module: 'CLIENTES', condition: 'SE Fatura Vencida > 60 dias', action: 'Marcar Cliente como Suspenso', enabled: true },
  { id: 'rule-4', name: 'Aviso de Limite de Caixa', module: 'FINANCEIRO', condition: 'SE Saldo do Caixa > 500.000 Kz', action: 'Exigir Sangria de Caixa para o Cofre', enabled: false },
];

export const TabSegurancaReset: React.FC = () => {
  const { auditLogs, resetDatabase, showToast } = useERP();

  // Credentials & Security Local State
  const [masterPassword, setMasterPassword] = useState('••••••••••••');
  const [posPin, setPosPin] = useState('1234');
  const [sessionTimeout, setSessionTimeout] = useState('15');
  const [allowIpWhitelist, setAllowIpWhitelist] = useState(false);
  const [mfaEnabled, setMfaEnabled] = useState(true);

  // Automation Rules State
  const [rules, setRules] = useState<AutomationRule[]>(INITIAL_AUTOMATION_RULES);

  // Reset Database Modal State
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);
  const [resetMode, setResetMode] = useState<'SALES_ONLY' | 'DEMO_RESET' | 'FULL'>('SALES_ONLY');
  const [confirmPhrase, setConfirmPhrase] = useState('');
  const [masterPinInput, setMasterPinInput] = useState('');

  const toggleRule = (id: string) => {
    setRules(prev => prev.map(r => r.id === id ? { ...r, enabled: !r.enabled } : r));
    showToast('Estado da regra de automação atualizado.');
  };

  const handleSaveSecurity = (e: React.FormEvent) => {
    e.preventDefault();
    showToast('Parâmetros de segurança e palavras-passe salvos com sucesso!', 'success');
  };

  const handleExecuteReset = () => {
    if (confirmPhrase !== 'CONFIRMAR RESET') {
      showToast('Frase de confirmação incorreta. Digite exatamente CONFIRMAR RESET.', 'error');
      return;
    }
    if (masterPinInput !== '1234') {
      showToast('PIN de Mestre incorreto. Tente novamente.', 'error');
      return;
    }

    resetDatabase(resetMode);
    setIsResetModalOpen(false);
    setConfirmPhrase('');
    setMasterPinInput('');
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      
      {/* HEADER */}
      <div>
        <h2 className="text-xl font-black text-slate-900 dark:text-white uppercase flex items-center gap-2">
          <Shield className="w-5 h-5 text-blue-500" />
          <span>Segurança do Sistema, Automação & Reset de Dados</span>
        </h2>
        <p className="text-xs font-semibold text-slate-400 mt-1">
          Gerencie chaves de administradores, autenticação de dois fatores, regras de automação de processos e auditorias.
        </p>
      </div>

      {/* SECTION 1: CREDENTIALS & MFA */}
      <form onSubmit={handleSaveSecurity} className="space-y-6">
        
        {/* Passwords & PIN */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 bg-slate-50 dark:bg-slate-800/40 p-6 rounded-3xl border border-slate-200 dark:border-slate-700/60">
          <div className="space-y-2">
            <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block">
              PALAVRA-PASSE DE ADMINISTRADOR
            </label>
            <input
              type="password"
              value={masterPassword}
              onChange={(e) => setMasterPassword(e.target.value)}
              className="w-full px-5 py-3.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl text-xs font-mono font-bold text-slate-900 dark:text-white outline-none"
            />
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block">
              PIN DE AUTORIZAÇÃO POS (CANCELAMENTOS / DESCONTOS)
            </label>
            <input
              type="password"
              maxLength={4}
              value={posPin}
              onChange={(e) => setPosPin(e.target.value)}
              className="w-full px-5 py-3.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl text-xs font-mono font-bold text-slate-900 dark:text-white outline-none"
            />
          </div>
        </div>

        {/* Timeout & IP Restrictions & MFA */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="space-y-2">
            <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block">
              TEMPO DE INATIVIDADE PARA BLOQUEIO DA SESSÃO
            </label>
            <select
              value={sessionTimeout}
              onChange={(e) => setSessionTimeout(e.target.value)}
              className="w-full px-5 py-4 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl text-xs font-extrabold text-slate-900 dark:text-white outline-none cursor-pointer"
            >
              <option value="15">15 Minutos de Inatividade</option>
              <option value="30">30 Minutos de Inatividade</option>
              <option value="60">1 Hora de Inatividade</option>
              <option value="0">Desativar Bloqueio Automático</option>
            </select>
          </div>

          <div className="space-y-2 p-4 bg-slate-50 dark:bg-slate-800/40 rounded-2xl border border-slate-200 dark:border-slate-700/60 flex items-center justify-between">
            <div>
              <span className="font-extrabold text-xs text-slate-900 dark:text-white block">Autenticação MFA / TOTP</span>
              <span className="text-[10px] text-slate-400">Exigir código do telemóvel ao iniciar sessão.</span>
            </div>
            <input
              type="checkbox"
              checked={mfaEnabled}
              onChange={(e) => setMfaEnabled(e.target.checked)}
              className="w-5 h-5 text-blue-600 rounded cursor-pointer"
            />
          </div>

          <div className="space-y-2 p-4 bg-slate-50 dark:bg-slate-800/40 rounded-2xl border border-slate-200 dark:border-slate-700/60 flex items-center justify-between">
            <div>
              <span className="font-extrabold text-xs text-slate-900 dark:text-white block">Restrição de IP Local</span>
              <span className="text-[10px] text-slate-400">Limitar à rede interna (192.168.*.*).</span>
            </div>
            <input
              type="checkbox"
              checked={allowIpWhitelist}
              onChange={(e) => setAllowIpWhitelist(e.target.checked)}
              className="w-5 h-5 text-blue-600 rounded cursor-pointer"
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl text-xs font-black uppercase tracking-wider cursor-pointer shadow-md"
          >
            GUARDAR PARÂMETROS DE SEGURANÇA
          </button>
        </div>

      </form>

      {/* SECTION 2: AUTOMATION & BUSINESS RULES */}
      <div className="space-y-4 pt-4 border-t border-slate-200/80 dark:border-slate-800">
        <div>
          <h3 className="font-extrabold text-sm text-slate-900 dark:text-white uppercase flex items-center gap-2">
            <Sliders className="w-4 h-4 text-blue-500" />
            <span>Regras de Automação & Notificações de Negócio</span>
          </h3>
          <p className="text-xs font-medium text-slate-400">
            Regras de execução condicional automática ("SE [Condição] ENTÃO [Ação]").
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {rules.map(rule => (
            <div 
              key={rule.id} 
              className={`p-5 rounded-3xl border transition-all ${
                rule.enabled 
                  ? 'bg-white dark:bg-slate-800/60 border-blue-500/60 shadow-xs' 
                  : 'bg-slate-100 dark:bg-slate-900 border-slate-200 dark:border-slate-800 opacity-60'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="px-2.5 py-0.5 rounded-md bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300 font-mono text-[10px] font-black uppercase">
                  {rule.module}
                </span>
                <input
                  type="checkbox"
                  checked={rule.enabled}
                  onChange={() => toggleRule(rule.id)}
                  className="w-4 h-4 text-blue-600 rounded cursor-pointer"
                />
              </div>
              <h4 className="font-black text-xs text-slate-900 dark:text-white">{rule.name}</h4>
              <p className="text-[11px] font-mono font-bold text-blue-600 dark:text-blue-400 mt-1">{rule.condition}</p>
              <p className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 mt-0.5">➜ {rule.action}</p>
            </div>
          ))}
        </div>
      </div>

      {/* SECTION 3: AUDIT LOGS TRAIL */}
      <div className="space-y-2 pt-4 border-t border-slate-200/80 dark:border-slate-800">
        <h3 className="font-extrabold text-xs uppercase text-slate-400 tracking-wider">
          Histórico de Registos de Auditoria do Sistema (Audit Trail):
        </h3>
        <div className="bg-slate-900 text-slate-300 p-4 rounded-2xl font-mono text-[11px] max-h-40 overflow-y-auto space-y-1">
          {auditLogs.slice(0, 6).map(log => (
            <div key={log.id} className="flex justify-between border-b border-slate-800 pb-1">
              <span className="text-slate-400">[{log.timestamp?.split('T')[0]}] {log.user}:</span>
              <span className="text-amber-400 font-bold">{log.action}</span>
            </div>
          ))}
        </div>
      </div>

      {/* SECTION 4: DANGER ZONE: RESET BANCO DE DADOS */}
      <div className="p-6 bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/60 rounded-3xl space-y-4">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-rose-100 dark:bg-rose-900/60 text-rose-600 dark:text-rose-300 rounded-2xl shrink-0">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-black text-sm text-rose-900 dark:text-rose-300 uppercase">
              Zona Vermelha: Resetar / Zerar Banco de Dados
            </h3>
            <p className="text-xs text-rose-700 dark:text-rose-400">
              Permite limpar o histórico de vendas, produtos ou restaurar o banco de dados para o estado inicial de fábrica.
            </p>
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="button"
            onClick={() => setIsResetModalOpen(true)}
            className="px-6 py-3 bg-rose-600 hover:bg-rose-700 text-white rounded-2xl text-xs font-black uppercase tracking-wider flex items-center gap-2 shadow-lg shadow-rose-600/20 cursor-pointer transition-all"
          >
            <ShieldAlert className="w-4 h-4" />
            <span>ABRIR MENU DE RESET</span>
          </button>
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

    </div>
  );
};

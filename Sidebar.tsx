import React from 'react';
import { 
  LayoutGrid, 
  ShoppingCart, 
  History,
  Package, 
  Users, 
  TrendingUp, 
  Briefcase, 
  UserPlus, 
  FileText, 
  Award, 
  Settings, 
  ChevronLeft, 
  LogOut,
  Fingerprint
} from 'lucide-react';
import { useERP } from '../context/ERPContext';
import { NavigationTab } from '../types';

export const Sidebar: React.FC = () => {
  const { 
    activeTab, 
    setActiveTab, 
    isSidebarCollapsed, 
    setIsSidebarCollapsed, 
    setIsLoggedIn 
  } = useERP();

  const menuItems: { id: NavigationTab; label: string; icon: React.FC<{ className?: string }> }[] = [
    { id: 'painel', label: 'PAINEL', icon: LayoutGrid },
    { id: 'vendas', label: 'VENDAS & POS', icon: ShoppingCart },
    { id: 'historico_vendas', label: 'HISTÓRICO DE VENDAS', icon: History },
    { id: 'produtos', label: 'PRODUTOS & STOCK', icon: Package },
    { id: 'clientes', label: 'GESTÃO DE CLIENTES', icon: Users },
    { id: 'financeiro', label: 'FINANCEIRO', icon: TrendingUp },
    { id: 'rh', label: 'RECURSOS HUMANOS', icon: Briefcase },
    { id: 'biometria', label: 'PRESENÇA & BIOMETRIA', icon: Fingerprint },
    { id: 'empregados', label: 'MEMBROS & EQUIPA', icon: UserPlus },
    { id: 'relatorios', label: 'RELATÓRIOS BI', icon: FileText },
    { id: 'comissoes', label: 'GESTÃO DE COMISSÕES', icon: Award },
    { id: 'settings', label: 'CONFIGURAÇÕES', icon: Settings },
  ];

  return (
    <aside 
      className={`relative bg-white dark:bg-slate-900 border-r border-slate-200/80 dark:border-slate-800 flex flex-col justify-between transition-all duration-300 z-30 select-none ${
        isSidebarCollapsed ? 'w-20' : 'w-64'
      }`}
    >
      {/* Top Header Logo */}
      <div className="p-4 flex items-center justify-between border-b border-slate-100 dark:border-slate-800/60">
        <div className="flex items-center gap-3 overflow-hidden">
          {/* Logo icon */}
          <div className="w-10 h-10 rounded-xl bg-blue-500 flex items-center justify-center text-white shrink-0 shadow-md shadow-blue-500/20">
            <LayoutGrid className="w-5 h-5" />
          </div>
          {!isSidebarCollapsed && (
            <div className="flex flex-col">
              <span className="font-extrabold text-lg text-slate-900 dark:text-white leading-none tracking-tight">
                TIWELLA
              </span>
              <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 tracking-wider">
                TIWELLA ERP
              </span>
            </div>
          )}
        </div>

        {/* Collapse toggle button */}
        <button
          onClick={() => setIsSidebarCollapsed(prev => !prev)}
          className="w-7 h-7 rounded-full bg-blue-500 text-white flex items-center justify-center hover:bg-blue-600 transition-colors shadow-sm focus:outline-none shrink-0"
          title={isSidebarCollapsed ? 'Expandir Menu' : 'Recolher Menu'}
        >
          <ChevronLeft className={`w-4 h-4 transition-transform duration-300 ${isSidebarCollapsed ? 'rotate-180' : ''}`} />
        </button>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 py-4 px-3 space-y-1.5 overflow-y-auto">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3.5 px-3.5 py-3 rounded-xl font-bold text-xs tracking-wide transition-all ${
                isActive
                  ? 'bg-[#3b82f6] text-white shadow-md shadow-blue-500/25'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60'
              }`}
              title={item.label}
            >
              <Icon className={`w-5 h-5 shrink-0 ${isActive ? 'text-white' : 'text-slate-500 dark:text-slate-400'}`} />
              {!isSidebarCollapsed && (
                <span className="truncate">{item.label}</span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Footer User & Logout */}
      <div className="p-3 border-t border-slate-100 dark:border-slate-800/60 bg-slate-50/50 dark:bg-slate-950/40">
        <div className="flex items-center gap-3 p-1">
          <div className="w-9 h-9 rounded-full bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 font-bold flex items-center justify-center text-sm shrink-0">
            A
          </div>
          {!isSidebarCollapsed && (
            <div className="flex-1 min-w-0">
              <p className="font-bold text-xs text-slate-800 dark:text-white truncate">
                Administrador
              </p>
              <p className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase">
                ADMIN
              </p>
            </div>
          )}
        </div>

        {/* Exit / Logout button */}
        <button
          onClick={() => setIsLoggedIn(false)}
          className={`mt-2 w-full flex items-center gap-2 px-3 py-2 text-rose-600 dark:text-rose-400 font-bold text-xs hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-lg transition-colors ${
            isSidebarCollapsed ? 'justify-center' : ''
          }`}
          title="Sair do Sistema"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          {!isSidebarCollapsed && <span>SAIR</span>}
        </button>
      </div>
    </aside>
  );
};

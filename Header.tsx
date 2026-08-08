import React, { useState } from 'react';
import { Search, Moon, Sun, Bell, ChevronDown, CheckCircle2, Info, AlertTriangle, LogOut } from 'lucide-react';
import { useERP } from '../context/ERPContext';

export const Header: React.FC = () => {
  const { 
    isDarkMode, 
    updateThemeMode, 
    setIsSearchOpen, 
    notifications, 
    markNotificationRead,
    setIsLoggedIn 
  } = useERP();

  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <header className="h-16 bg-white dark:bg-slate-900 border-b border-slate-200/80 dark:border-slate-800 px-6 flex items-center justify-between z-20 sticky top-0">
      {/* Search Input Box */}
      <div className="flex-1 max-w-xl">
        <button
          onClick={() => setIsSearchOpen(true)}
          className="w-full flex items-center justify-between px-4 py-2 bg-slate-100/80 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200/60 dark:border-slate-700/50 rounded-full text-slate-400 dark:text-slate-400 text-xs font-medium transition-all"
        >
          <div className="flex items-center gap-2.5">
            <Search className="w-4 h-4 text-slate-400" />
            <span>Pesquisa rápida (Ctrl + K)</span>
          </div>
          <kbd className="hidden sm:inline-block px-2 py-0.5 text-[10px] font-bold text-slate-400 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-md shadow-2xs">
            ⌘K
          </kbd>
        </button>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-4">
        {/* Theme Mode Toggle Button */}
        <button
          onClick={() => updateThemeMode(isDarkMode ? 'light' : 'dark')}
          className="p-2.5 rounded-2xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/80 active:scale-95 transition-all duration-300 relative group cursor-pointer border border-transparent hover:border-slate-200/80 dark:hover:border-slate-700/60"
          title={isDarkMode ? "Ativar modo claro" : "Ativar modo escuro"}
          aria-label={isDarkMode ? "Ativar modo claro" : "Ativar modo escuro"}
        >
          {isDarkMode ? (
            <Sun className="w-5 h-5 text-amber-400 transform group-hover:rotate-45 transition-transform duration-300" />
          ) : (
            <Moon className="w-5 h-5 text-slate-700 dark:text-slate-200 transform group-hover:-rotate-12 transition-transform duration-300" />
          )}
          
          {/* Custom Tooltip */}
          <span className="absolute -bottom-9 left-1/2 -translate-x-1/2 hidden group-hover:block bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-[10px] font-bold px-2.5 py-1 rounded-lg whitespace-nowrap shadow-lg pointer-events-none z-50 animate-in fade-in zoom-in-95 duration-150">
            {isDarkMode ? "Ativar modo claro" : "Ativar modo escuro"}
          </span>
        </button>

        {/* Notification Bell */}
        <div className="relative">
          <button
            onClick={() => {
              setIsNotifOpen(!isNotifOpen);
              setIsProfileOpen(false);
            }}
            className="p-2 rounded-full text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors relative"
            title="Notificações"
          >
            <Bell className="w-5 h-5 text-slate-600 dark:text-slate-300" />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-rose-500 rounded-full ring-2 ring-white dark:ring-slate-900" />
            )}
          </button>

          {/* Notifications Dropdown Panel */}
          {isNotifOpen && (
            <div className="absolute right-0 mt-3 w-80 bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-800 py-3 z-50">
              <div className="px-4 pb-2 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <h3 className="font-bold text-sm text-slate-800 dark:text-white">Notificações</h3>
                <span className="text-[10px] font-bold bg-blue-100 text-blue-600 dark:bg-blue-900/40 dark:text-blue-300 px-2 py-0.5 rounded-full">
                  {unreadCount} Novas
                </span>
              </div>
              <div className="max-h-64 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/60">
                {notifications.length === 0 ? (
                  <p className="p-4 text-xs text-slate-400 text-center">Sem notificações no momento.</p>
                ) : (
                  notifications.map(n => (
                    <div 
                      key={n.id} 
                      onClick={() => markNotificationRead(n.id)}
                      className={`p-3 text-xs flex gap-3 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors ${
                        !n.read ? 'bg-blue-50/40 dark:bg-blue-950/20' : ''
                      }`}
                    >
                      {n.type === 'success' && <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />}
                      {n.type === 'info' && <Info className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />}
                      {n.type === 'warning' && <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />}
                      <div className="flex-1">
                        <p className="font-bold text-slate-800 dark:text-white">{n.title}</p>
                        <p className="text-slate-500 dark:text-slate-400 text-[11px] leading-snug mt-0.5">{n.message}</p>
                        <span className="text-[10px] text-slate-400 mt-1 block">{n.time}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* User Profile Block */}
        <div className="relative">
          <button
            onClick={() => {
              setIsProfileOpen(!isProfileOpen);
              setIsNotifOpen(false);
            }}
            className="flex items-center gap-3 pl-2 py-1 focus:outline-none cursor-pointer"
          >
            <div className="text-right hidden sm:block">
              <p className="font-bold text-xs text-slate-900 dark:text-white leading-tight">
                Administrador
              </p>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">
                ADMIN
              </p>
            </div>
            <div className="w-9 h-9 rounded-full bg-slate-900 text-white font-bold flex items-center justify-center text-sm shadow-sm shrink-0">
              A
            </div>
            <ChevronDown className="w-4 h-4 text-slate-400" />
          </button>

          {isProfileOpen && (
            <div className="absolute right-0 mt-3 w-48 bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-800 py-2 z-50">
              <div className="px-4 py-2 border-b border-slate-100 dark:border-slate-800">
                <p className="font-bold text-xs text-slate-800 dark:text-white">Administrador</p>
                <p className="text-[11px] text-slate-400">admin@sistema.com</p>
              </div>
              <button
                onClick={() => setIsLoggedIn(false)}
                className="w-full text-left px-4 py-2 text-xs font-bold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 flex items-center gap-2"
              >
                <LogOut className="w-4 h-4" />
                Sair da Conta
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

import React, { useState } from 'react';
import { Mail, Lock, ArrowRight, CheckCircle2 } from 'lucide-react';
import { useERP } from '../context/ERPContext';

export const LoginView: React.FC = () => {
  const { setIsLoggedIn, showToast } = useERP();
  const [email, setEmail] = useState('admin@sistema.com');
  const [password, setPassword] = useState('12345678');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      showToast('Por favor preencha o email e senha.', 'error');
      return;
    }
    setIsLoggedIn(true);
    showToast('Sessão iniciada com sucesso!', 'success');
  };

  return (
    <div className="min-h-screen w-full flex bg-white dark:bg-slate-950 font-sans">
      {/* Left Column - Dark Brand Canvas */}
      <div className="hidden lg:flex lg:w-1/2 bg-[#0f172a] text-white p-12 flex-col justify-between relative overflow-hidden">
        {/* Top Logo */}
        <div className="flex items-center gap-3 z-10">
          <div className="w-12 h-12 rounded-2xl bg-[#ff5722] flex items-center justify-center font-black text-2xl text-white shadow-lg shadow-orange-500/30">
            T
          </div>
          <div className="flex flex-col">
            <span className="font-black text-2xl tracking-tight leading-none text-white">
              TIWELLA
            </span>
            <span className="text-xs font-bold text-orange-400 tracking-widest mt-0.5">
              ERP
            </span>
          </div>
        </div>

        {/* Hero Copy */}
        <div className="max-w-md my-auto z-10 space-y-6">
          <h1 className="text-4xl xl:text-5xl font-extrabold tracking-tight leading-[1.15] text-white">
            Domine o Futuro da sua Empresa.
          </h1>
          <p className="text-slate-300 text-base font-normal leading-relaxed">
            Gestão inteligente de vendas, estoque e recursos humanos em um só lugar.
          </p>

          <div className="space-y-4 pt-4">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
              <span className="font-semibold text-sm text-slate-200">Isolamento total de dados</span>
            </div>
            <div className="flex items-center gap-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
              <span className="font-semibold text-sm text-slate-200">Relatórios inteligentes em tempo real</span>
            </div>
            <div className="flex items-center gap-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
              <span className="font-semibold text-sm text-slate-200">Gestão de funcionários e comissões</span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="text-xs text-slate-400 font-medium z-10">
          © 2026 TIWELLA Softwares. Todos os direitos reservados.
        </div>

        {/* Decorative background glow */}
        <div className="absolute -bottom-32 -left-32 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />
      </div>

      {/* Right Column - Login Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-12 bg-slate-50 dark:bg-slate-900">
        <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl p-8 sm:p-10 shadow-xl border border-slate-100 dark:border-slate-800 space-y-8">
          
          <div className="space-y-2 text-left">
            <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Entrar
            </h2>
            <p className="text-xs font-semibold text-slate-400">
              Bem-vindo de volta ao seu centro de comando.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2 text-left">
              <label className="text-[11px] font-bold text-slate-400 dark:text-slate-400 uppercase tracking-wider block">
                EMAIL
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="seu@empresa.com"
                  className="w-full pl-11 pr-4 py-3.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700 rounded-2xl text-sm font-medium text-slate-800 dark:text-white outline-none focus:ring-2 focus:ring-slate-900 dark:focus:ring-blue-500 transition-all"
                  required
                />
              </div>
            </div>

            <div className="space-y-2 text-left">
              <label className="text-[11px] font-bold text-slate-400 dark:text-slate-400 uppercase tracking-wider block">
                SENHA
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-11 pr-4 py-3.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700 rounded-2xl text-sm font-medium text-slate-800 dark:text-white outline-none focus:ring-2 focus:ring-slate-900 dark:focus:ring-blue-500 transition-all"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-4 bg-[#0f172a] hover:bg-slate-800 text-white font-bold text-sm rounded-full shadow-lg shadow-slate-900/20 flex items-center justify-center gap-2 transition-all cursor-pointer mt-6"
            >
              <span>Acessar Painel</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="pt-2 text-center text-xs text-slate-400 font-medium">
            Ainda não tem o sistema?{' '}
            <button
              onClick={() => {
                setIsLoggedIn(true);
                showToast('Empresa modelo ativada!');
              }}
              className="font-bold text-[#ff5722] hover:underline cursor-pointer"
            >
              Cadastrar Empresa
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

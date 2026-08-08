import React from 'react';
import { ERPProvider, useERP } from './context/ERPContext';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { QuickSearchModal } from './components/QuickSearchModal';
import { POSReceiptModal } from './components/POSReceiptModal';
import { FloatingCartButton } from './components/FloatingCartButton';

// Import Views
import { LoginView } from './views/LoginView';
import { PainelView } from './views/PainelView';
import { VendasPOSView } from './views/VendasPOSView';
import { ProdutosStockView } from './views/ProdutosStockView';
import { ClientesView } from './views/ClientesView';
import { FinanceiroView } from './views/FinanceiroView';
import { RecursosHumanosView } from './views/RecursosHumanosView';
import { EquipaView } from './views/EquipaView';
import { RelatoriosView } from './views/RelatoriosView';
import { EmpresasView } from './views/EmpresasView';
import { IAAssistenteView } from './views/IAAssistenteView';
import { LicenciamentoView } from './views/LicenciamentoView';
import { ConfiguracoesView } from './views/ConfiguracoesView';
import { ComissoesView } from './views/ComissoesView';
import { ControloBiometricoView } from './views/ControloBiometricoView';
import { HistoricoVendasView } from './views/HistoricoVendasView';

const MainAppContent: React.FC = () => {
  const { isLoggedIn, activeTab, toasts } = useERP();

  // If user is not logged in, render the Login screen
  if (!isLoggedIn) {
    return <LoginView />;
  }

  // Active view router
  const renderActiveView = () => {
    switch (activeTab) {
      case 'painel':
        return <PainelView />;
      case 'vendas':
        return <VendasPOSView />;
      case 'historico_vendas':
        return <HistoricoVendasView />;
      case 'produtos':
        return <ProdutosStockView />;
      case 'clientes':
        return <ClientesView />;
      case 'financeiro':
        return <FinanceiroView />;
      case 'rh':
        return <RecursosHumanosView />;
      case 'biometria':
        return <ControloBiometricoView />;
      case 'empregados':
      case 'equipa':
        return <EquipaView />;
      case 'relatorios':
        return <RelatoriosView />;
      case 'comissoes':
        return <ComissoesView />;
      case 'empresas':
        return <EmpresasView />;
      case 'ia-assistente':
        return <IAAssistenteView />;
      case 'licenciamento':
        return <LicenciamentoView />;
      case 'configuracoes':
      case 'settings':
        return <ConfiguracoesView />;
      default:
        return <PainelView />;
    }
  };

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans flex transition-colors duration-200">
      
      {/* Toast Notification Banner Stack */}
      <div className="fixed top-4 right-4 z-[9999] space-y-2 pointer-events-none">
        {toasts.map(toast => (
          <div 
            key={toast.id}
            className={`px-5 py-3.5 rounded-2xl shadow-2xl text-xs font-extrabold flex items-center gap-2 animate-in fade-in slide-in-from-top-4 duration-300 pointer-events-auto ${
              toast.type === 'error' 
                ? 'bg-rose-600 text-white' 
                : toast.type === 'info'
                ? 'bg-blue-600 text-white'
                : 'bg-[#0f172a] text-white border border-slate-700'
            }`}
          >
            <span>{toast.message}</span>
          </div>
        ))}
      </div>


      {/* Sidebar Navigation */}
      <Sidebar />

      {/* Main Workspace Column */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        <Header />
        
        <main className="flex-1 pb-24">
          {renderActiveView()}
        </main>
      </div>

      {/* Floating Action Elements */}
      <FloatingCartButton />
      <QuickSearchModal />
      <POSReceiptModal />

    </div>
  );
};

export function App() {
  return (
    <ERPProvider>
      <MainAppContent />
    </ERPProvider>
  );
}

export default App;

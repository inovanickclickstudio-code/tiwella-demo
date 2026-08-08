import React, { useState, useEffect } from 'react';
import { 
  Building2, 
  RefreshCw, 
  Printer, 
  DollarSign, 
  Users, 
  TrendingUp, 
  Package, 
  Sparkles, 
  Target, 
  Bell, 
  Globe, 
  ShieldCheck, 
  Filter, 
  FileSpreadsheet,
  Layers,
  ChevronDown,
  Lock,
  ArrowRight
} from 'lucide-react';
import { useERP } from '../context/ERPContext';
import { DashboardData, UserAccessRole } from '../components/dashboard/types';
import { ExecutiveSummary } from '../components/dashboard/ExecutiveSummary';
import { CommercialBI } from '../components/dashboard/CommercialBI';
import { StockIntelligence } from '../components/dashboard/StockIntelligence';
import { FinancialAdvanced } from '../components/dashboard/FinancialAdvanced';
import { AIInsightsPanel } from '../components/dashboard/AIInsightsPanel';
import { EnterpriseGoals } from '../components/dashboard/EnterpriseGoals';
import { OperationalAlerts } from '../components/dashboard/OperationalAlerts';
import { ExportReportModal } from '../components/dashboard/ExportReportModal';

type DashboardTab = 'resumo' | 'comercial' | 'stock' | 'financeiro' | 'ai' | 'metas' | 'alertas';

export const PainelView: React.FC = () => {
  const { sales, transactions, products, companyConfig, showToast, branches, activeBranchId, setActiveBranchId, goToFiliaisConfig } = useERP();
  
  // State
  const [activeTab, setActiveTab] = useState<DashboardTab>('resumo');
  const [activeRole, setActiveRole] = useState<UserAccessRole>('SUPER_ADMIN');
  const [activeBranch, setActiveBranch] = useState<string>(activeBranchId || 'tiwella-luanda');

  const activeBranches = branches.filter(b => b.status === 'ACTIVE');
  const isMultiBranch = activeBranches.length > 1;
  const [activeCurrency, setActiveCurrency] = useState<'Kz' | 'EUR' | 'USD'>('Kz');
  const [isLoading, setIsLoading] = useState(false);
  const [lastSyncTime, setLastSyncTime] = useState<string>(new Date().toLocaleTimeString('pt-AO'));
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);

  // Consolidated Fallback Dashboard State
  const [dashboardData, setDashboardData] = useState<DashboardData>({
    companyId: 'tiwella-luanda',
    companyName: 'TIWELLA ENTERPRISE LDA - Matriz Luanda',
    currency: 'Kz',
    revenue: sales.reduce((a, s) => a + s.total, 0) || 15500000,
    revenuePreviousMonth: 13135000,
    revenueGrowthPercent: 18.0,
    grossProfit: 9300000,
    grossProfitMarginPercent: 60.0,
    netProfit: 6200000,
    netProfitMarginPercent: 40.0,
    treasuryBalance: 12450000,
    bankBalance: 8900000,
    cashBalance: 3550000,
    totalExpenses: transactions.filter(t => t.type === 'DESPESA').reduce((a, t) => a + t.amount, 0) || 3100000,
    totalCommissions: 620000,
    totalSalaries: 2400000,
    customers: {
      total: 142,
      newThisMonth: 18,
      active: 115,
      defaulting: 9
    },
    salesTrend: [
      { month: 'Jan', revenue: 8500000, grossProfit: 5100000, expenses: 2100000, netProfit: 3000000 },
      { month: 'Fev', revenue: 9200000, grossProfit: 5520000, expenses: 2200000, netProfit: 3320000 },
      { month: 'Mar', revenue: 10400000, grossProfit: 6240000, expenses: 2400000, netProfit: 3840000 },
      { month: 'Abr', revenue: 11100000, grossProfit: 6660000, expenses: 2500000, netProfit: 4160000 },
      { month: 'Mai', revenue: 12300000, grossProfit: 7380000, expenses: 2700000, netProfit: 4680000 },
      { month: 'Jun', revenue: 13135000, grossProfit: 7881000, expenses: 2900000, netProfit: 4981000 },
      { month: 'Jul', revenue: 15500000, grossProfit: 9300000, expenses: 3100000, netProfit: 6200000 }
    ],
    topProducts: [
      { id: 'P001', name: 'MacBook Pro M3 Max 16"', soldQty: 28, revenue: 12600000, profit: 3780000, margin: 30 },
      { id: 'P002', name: 'Gerador Inverter Silent 10KVA', soldQty: 15, revenue: 9750000, profit: 3250000, margin: 33.3 },
      { id: 'P003', name: 'Arroz Extra Agulha 25kg (Fardo)', soldQty: 340, revenue: 4760000, profit: 1190000, margin: 25 },
      { id: 'P004', name: 'Impressora Térmica POS 80mm', soldQty: 62, revenue: 2790000, profit: 1116000, margin: 40 },
      { id: 'P005', name: 'Óleo Vegetal Sol de Angola 5L', soldQty: 210, revenue: 2520000, profit: 630000, margin: 25 }
    ],
    sellerRanking: [
      { rank: 1, name: 'João Manuel Batista', salesVolume: 5800000, target: 5000000, conversionRate: 88, commission: 290000, achievementPercent: 116 },
      { rank: 2, name: 'Teresa Domingos', salesVolume: 4200000, target: 4500000, conversionRate: 82, commission: 210000, achievementPercent: 93 },
      { rank: 3, name: 'Mateus Afonso', salesVolume: 3500000, target: 4000000, conversionRate: 76, commission: 175000, achievementPercent: 87.5 },
      { rank: 4, name: 'António Kwanza', salesVolume: 2000000, target: 3000000, conversionRate: 65, commission: 100000, achievementPercent: 66.6 }
    ],
    stockAlerts: [
      { id: 'SA01', product: 'Coca-Cola 330ml (Caixa 24un)', stock: 5, minStock: 25, dailyConsumption: 12, daysUntilDepletion: 0.4, status: 'CRITICO' },
      { id: 'SA02', product: 'Papel A4 Chamex 75g (Caixa 5 resmas)', stock: 8, minStock: 20, dailyConsumption: 4, daysUntilDepletion: 2, status: 'ALERTA' },
      { id: 'SA03', product: 'Farinha de Trigo Nacional 50kg', stock: 12, minStock: 30, dailyConsumption: 3, daysUntilDepletion: 4, status: 'ALERTA' }
    ],
    financialAlerts: [
      { id: 'FA01', severity: 'WARNING', title: 'Aumento Despesas Operacionais', message: 'Despesas com energia e combustível subiram 30% neste mês.' },
      { id: 'FA02', severity: 'INFO', title: 'Pagamento de Comissões Disponível', message: '620.000 Kz em comissões prontas para liquidação no RH.' },
      { id: 'FA03', severity: 'DANGER', title: 'Contas a Receber Vencidas', message: '9 faturas de clientes ultrapassaram o prazo de 30 dias.' }
    ],
    securityAlerts: [
      { id: 'SE01', user: 'Administrador', action: 'Login detectado', time: '10:35', ip: '192.168.1.105' },
      { id: 'SE02', user: 'Gerente Comercial', action: 'Acesso a Relatório Executivo', time: '09:12', ip: '192.168.1.112' }
    ],
    aiInsights: [
      {
        id: 'AI01',
        type: 'COMERCIAL',
        title: 'Queda de Vendas nos últimos 7 dias',
        analysis: 'As vendas de produtos de consumo rápido diminuíram 15% na última semana.',
        recommendation: 'Criar uma campanha de promoção relâmpago no POS para recuperar faturamento antes do fim do mês.'
      },
      {
        id: 'AI02',
        type: 'STOCK',
        title: 'Produto com Baixa Rotação',
        analysis: 'O item "Impressora Térmica POS 80mm" possui 42 unidades sem movimentação há 45 dias.',
        recommendation: 'Reduzir pedido de compra ao fornecedor e criar combo promocional junto com os portáteis.'
      },
      {
        id: 'AI03',
        type: 'FINANCEIRO',
        title: 'Otimização de Margem Operacional',
        analysis: 'A margem bruta média da categoria Informática é de 30%, enquanto a categoria Alimentos é de 25%.',
        recommendation: 'Incentivar equipe comercial com comissão extra de 1% nas vendas da categoria Informática para elevar lucro líquido global.'
      }
    ],
    goals: {
      monthlyTarget: 18000000,
      monthlyAchieved: 15500000,
      monthlyPercent: 86.1,
      monthlyForecast: 19200000,
      annualTarget: 180000000,
      annualAchieved: 84635000,
      annualPercent: 47.0
    },
    cashFlow: {
      inflows: [
        { category: 'Vendas Diretas POS', amount: 11200000 },
        { category: 'Recebimentos Faturas', amount: 4300000 }
      ],
      outflows: [
        { category: 'Compras de Fornecedores', amount: 6200000 },
        { category: 'Folha Salarial & RH', amount: 2400000 },
        { category: 'Comissões Liquidadas', amount: 620000 },
        { category: 'Despesas de Instalações & Energia', amount: 880000 }
      ]
    },
    accountsReceivable: [
      { clientName: 'Sonangol Distribuição', amount: 2400000, dueDate: '2026-08-10', status: 'A_VENCER' },
      { clientName: 'Banco BAI S.A.', amount: 1850000, dueDate: '2026-08-01', status: 'VENCIDO' },
      { clientName: 'Grupo Carrinho', amount: 3100000, dueDate: '2026-08-15', status: 'A_VENCER' }
    ],
    accountsPayable: [
      { supplierName: 'NCR Angola Lda', amount: 3500000, dueDate: '2026-08-12', category: 'STOCK' },
      { supplierName: 'ENDE Empresa de Distribuição de Eletricidade', amount: 180000, dueDate: '2026-08-08', category: 'UTILITIES' },
      { supplierName: 'Folha Salarial Recursos Humanos', amount: 2400000, dueDate: '2026-08-05', category: 'RH' }
    ],
    hrSummary: {
      totalEmployees: 24,
      activeEmployees: 22,
      absentEmployees: 2,
      newHiresThisMonth: 3,
      topPerformer: 'João Manuel Batista',
      totalCommissionsAvailable: 620000
    }
  });

  // Load backend API data
  const fetchDashboardData = async () => {
    setIsLoading(true);
    try {
      const res = await fetch(`/api/dashboard/${activeBranch}`);
      if (res.ok) {
        const data = await res.json();
        setDashboardData(data);
        setLastSyncTime(new Date().toLocaleTimeString('pt-AO'));
        showToast('Dados do Dashboard BI atualizados em tempo real', 'info');
      }
    } catch (err) {
      console.warn('Falling back to local state:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [activeBranch]);

  // Adjust goals handler
  const handleUpdateMonthlyGoal = (newTarget: number) => {
    setDashboardData(prev => ({
      ...prev,
      goals: {
        ...prev.goals,
        monthlyTarget: newTarget,
        monthlyPercent: Number(((prev.goals.monthlyAchieved / newTarget) * 100).toFixed(1))
      }
    }));
    showToast('Meta mensal atualizada com sucesso', 'success');
  };

  // Convert values based on currency
  const currencyMultiplier = activeCurrency === 'USD' ? 0.0011 : activeCurrency === 'EUR' ? 0.0010 : 1;
  const displayData: DashboardData = {
    ...dashboardData,
    currency: activeCurrency,
    revenue: dashboardData.revenue * currencyMultiplier,
    grossProfit: dashboardData.grossProfit * currencyMultiplier,
    netProfit: dashboardData.netProfit * currencyMultiplier,
    treasuryBalance: dashboardData.treasuryBalance * currencyMultiplier,
    bankBalance: dashboardData.bankBalance * currencyMultiplier,
    cashBalance: dashboardData.cashBalance * currencyMultiplier
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto animate-in fade-in duration-200">
      
      {/* Enterprise Control Header Bar */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-6">
        
        {/* Top Title & Controls */}
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping" />
              <span className="text-[10px] font-black uppercase text-emerald-600 tracking-widest">
                TIWELLA ENTERPRISE CONTROL CENTER
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-3">
              <span>Painel Executivo de Business Intelligence (BI)</span>
            </h1>

            <p className="text-xs text-slate-500 font-medium">
              Gestão em tempo real da <strong className="text-slate-800 dark:text-slate-200">{displayData.companyName}</strong>.
            </p>
          </div>

          {/* Action Toolbar */}
          <div className="flex flex-wrap items-center gap-2">
            
            {/* Branch Selector */}
            <div className="relative">
              {isMultiBranch ? (
                <select
                  value={activeBranch}
                  onChange={(e) => {
                    setActiveBranch(e.target.value);
                    setActiveBranchId(e.target.value);
                  }}
                  className="px-3 py-2 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-black text-slate-800 dark:text-slate-200 outline-none cursor-pointer"
                >
                  <option value="all">🌐 Todas as Filiais (Consolidado)</option>
                  {activeBranches.map(b => (
                    <option key={b.id} value={b.id}>
                      {b.isMain ? '🏢' : '🏬'} {b.name} ({b.province})
                    </option>
                  ))}
                </select>
              ) : (
                <div className="flex items-center gap-1.5">
                  <div className="px-3 py-2 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-black text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                    <span>🏢 {activeBranches[0]?.name || 'Matriz Luanda'}</span>
                    <span className="text-[9px] bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300 px-1.5 py-0.5 rounded font-black uppercase">
                      Sede Única
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={goToFiliaisConfig}
                    className="px-2.5 py-2 bg-blue-50 dark:bg-blue-950/50 hover:bg-blue-100 dark:hover:bg-blue-900/60 border border-blue-200 dark:border-blue-800 text-blue-600 dark:text-blue-300 rounded-xl text-xs font-extrabold flex items-center gap-1 transition-all cursor-pointer"
                    title="Cadastre filiais noutras províncias para ver lucros e dados separados"
                  >
                    <span>+ Filiais</span>
                  </button>
                </div>
              )}
            </div>

            {/* Currency Selector */}
            <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-xl text-xs font-black">
              {(['Kz', 'USD', 'EUR'] as const).map((curr) => (
                <button
                  key={curr}
                  onClick={() => setActiveCurrency(curr)}
                  className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                    activeCurrency === curr ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-500 hover:text-slate-800 dark:hover:text-white'
                  }`}
                >
                  {curr}
                </button>
              ))}
            </div>

            {/* Refresh Button */}
            <button
              onClick={fetchDashboardData}
              disabled={isLoading}
              className="p-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 text-xs font-extrabold"
              title="Atualizar Dados"
            >
              <RefreshCw className={`w-4 h-4 text-blue-500 ${isLoading ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Sincronizar</span>
            </button>

            {/* Export Report Modal Opener */}
            <button
              onClick={() => setIsExportModalOpen(true)}
              className="px-4 py-2.5 bg-slate-900 hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-700 text-white rounded-xl text-xs font-black uppercase tracking-wider flex items-center gap-2 cursor-pointer shadow-sm"
            >
              <Printer className="w-4 h-4 text-amber-400" />
              <span>Relatório BI</span>
            </button>
          </div>
        </div>

        {/* System Status Banner */}
        <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 flex items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 text-[11px] font-bold text-slate-600 dark:text-slate-300">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Sistema Conectado & Sincronizado</span>
          </div>

          <div className="flex items-center gap-3 text-[11px] font-bold text-slate-400">
            <span>Última Sincronização: <strong className="text-slate-700 dark:text-slate-200">{lastSyncTime}</strong></span>
            <span>•</span>
            <span className="text-emerald-600 flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" /> Servidor On-line (Cloud Run 3000)
            </span>
          </div>
        </div>

      </div>

      {/* Navigation Sub-Tabs Architecture */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-slate-200/80 dark:border-slate-800">
        {[
          { id: 'resumo', label: 'Resumo Executivo', icon: Layers },
          { id: 'comercial', label: 'Performance BI', icon: TrendingUp },
          { id: 'stock', label: 'Gestão de Stock & Ruptura', icon: Package },
          { id: 'financeiro', label: 'Financeiro & Fluxo Caixa', icon: DollarSign },
          { id: 'ai', label: 'Insights TIWELLA AI', icon: Sparkles },
          { id: 'metas', label: 'Metas Empresariais', icon: Target },
          { id: 'alertas', label: 'Centro de Alertas', icon: Bell }
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;

          // Role restrictions simulation
          if (activeRole === 'SELLER' && (tab.id === 'financeiro' || tab.id === 'ai' || tab.id === 'alertas')) {
            return null; // Sellers see only relevant tabs
          }

          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as DashboardTab)}
              className={`px-4 py-2.5 rounded-2xl font-black text-xs uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap ${
                isActive
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
                  : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200/80 dark:border-slate-800'
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-blue-500'}`} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Dynamic Tab Content Display */}
      <div className="space-y-6">
        {activeTab === 'resumo' && (
          <ExecutiveSummary data={displayData} role={activeRole} />
        )}

        {activeTab === 'comercial' && (
          <CommercialBI data={displayData} />
        )}

        {activeTab === 'stock' && (
          <StockIntelligence 
            data={displayData} 
            onOrderStock={(pName) => showToast(`Pedido de compra iniciado para: ${pName}`, 'info')} 
          />
        )}

        {activeTab === 'financeiro' && (
          <FinancialAdvanced 
            data={displayData} 
            onSendReminder={(clientName) => showToast(`Notificação de cobrança enviada a ${clientName}`, 'success')} 
          />
        )}

        {activeTab === 'ai' && (
          <AIInsightsPanel data={displayData} />
        )}

        {activeTab === 'metas' && (
          <EnterpriseGoals data={displayData} onUpdateGoals={handleUpdateMonthlyGoal} />
        )}

        {activeTab === 'alertas' && (
          <OperationalAlerts data={displayData} />
        )}
      </div>

      {/* Export Printable / PDF / CSV Modal */}
      <ExportReportModal 
        data={displayData} 
        isOpen={isExportModalOpen} 
        onClose={() => setIsExportModalOpen(false)} 
      />

    </div>
  );
};

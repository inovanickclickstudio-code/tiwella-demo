export type UserAccessRole = 'SUPER_ADMIN' | 'ADMIN' | 'MANAGER' | 'SELLER' | 'ACCOUNTANT';

export interface DashboardData {
  companyId: string;
  companyName: string;
  currency: string;
  revenue: number;
  revenuePreviousMonth: number;
  revenueGrowthPercent: number;
  grossProfit: number;
  grossProfitMarginPercent: number;
  netProfit: number;
  netProfitMarginPercent: number;
  treasuryBalance: number;
  bankBalance: number;
  cashBalance: number;
  totalExpenses: number;
  totalCommissions: number;
  totalSalaries: number;
  customers: {
    total: number;
    newThisMonth: number;
    active: number;
    defaulting: number;
  };
  salesTrend: Array<{
    month: string;
    revenue: number;
    grossProfit: number;
    expenses: number;
    netProfit: number;
  }>;
  topProducts: Array<{
    id: string;
    name: string;
    soldQty: number;
    revenue: number;
    profit: number;
    margin: number;
  }>;
  sellerRanking: Array<{
    rank: number;
    name: string;
    salesVolume: number;
    target: number;
    conversionRate: number;
    commission: number;
    achievementPercent: number;
  }>;
  stockAlerts: Array<{
    id: string;
    product: string;
    stock: number;
    minStock: number;
    dailyConsumption: number;
    daysUntilDepletion: number;
    status: 'CRITICO' | 'ALERTA' | 'OK';
  }>;
  financialAlerts: Array<{
    id: string;
    severity: 'WARNING' | 'INFO' | 'DANGER';
    title: string;
    message: string;
  }>;
  securityAlerts: Array<{
    id: string;
    user: string;
    action: string;
    time: string;
    ip: string;
  }>;
  aiInsights: Array<{
    id: string;
    type: 'COMERCIAL' | 'STOCK' | 'FINANCEIRO' | 'RH';
    title: string;
    analysis: string;
    recommendation: string;
  }>;
  goals: {
    monthlyTarget: number;
    monthlyAchieved: number;
    monthlyPercent: number;
    monthlyForecast: number;
    annualTarget: number;
    annualAchieved: number;
    annualPercent: number;
  };
  cashFlow: {
    inflows: Array<{ category: string; amount: number }>;
    outflows: Array<{ category: string; amount: number }>;
  };
  accountsReceivable: Array<{
    clientName: string;
    amount: number;
    dueDate: string;
    status: 'A_VENCER' | 'VENCIDO';
  }>;
  accountsPayable: Array<{
    supplierName: string;
    amount: number;
    dueDate: string;
    category: string;
  }>;
  hrSummary: {
    totalEmployees: number;
    activeEmployees: number;
    absentEmployees: number;
    newHiresThisMonth: number;
    topPerformer: string;
    totalCommissionsAvailable: number;
  };
}

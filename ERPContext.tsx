import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  NavigationTab, 
  Product, 
  Customer, 
  Employee, 
  TeamMember, 
  CompanyConfig, 
  NotificationItem, 
  FinancialTransaction, 
  Sale, 
  CartItem,
  Commission,
  AuditLog,
  Branch
} from '../types';
import { 
  initialProducts, 
  initialCustomers, 
  initialEmployees, 
  initialTeamMembers, 
  initialTransactions, 
  initialSales, 
  initialCompanyConfig, 
  initialNotifications,
  initialCommissions,
  initialAuditLogs
} from '../data/mockData';
import {
  BiometricDevice,
  EmployeeBiometricProfile,
  BiometricPunchLog,
  AttendanceOccurrence,
  ShiftSchedule,
  BiometricAuthMethod,
  PunchEventType,
  GatewayValidationPayload,
  GatewayIngestResponse
} from '../types/biometrics';
import {
  initialBiometricDevices,
  initialBiometricProfiles,
  initialBiometricPunchLogs,
  initialBiometricOccurrences,
  initialShiftSchedules
} from '../data/mockBiometricData';
import { biometricIntegrationLayer } from '../lib/biometrics/BiometricIntegrationLayer';
import { TiwellaBiometricGateway } from '../services/biometricGateway';

interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
}

export interface CompleteSaleOptions {
  docType?: 'FR' | 'FT' | 'FP' | 'POS' | 'RC';
  paymentMethod?: string;
  paidAmount?: number;
  changeAmount?: number;
  remainingDebt?: number;
  dueDate?: string;
  mixedDetails?: { cashAmount?: number; cardAmount?: number; transferAmount?: number };
  status?: 'PAGO' | 'PENDENTE' | 'PARCIAL' | 'CANCELADO';
  note?: string;
  isQuickSaleClient?: boolean;
  clientPhone?: string;
  clientEmail?: string;
  clientAddress?: string;
  clientRegion?: string;
  clientMunicipality?: string;
  clientNif?: string;
  shouldPrintInvoice?: boolean;
}

interface ERPContextType {
  // Navigation & UI state
  activeTab: NavigationTab;
  setActiveTab: (tab: NavigationTab) => void;
  isLoggedIn: boolean;
  setIsLoggedIn: (logged: boolean) => void;
  isDarkMode: boolean;
  setIsDarkMode: (dark: boolean | ((prev: boolean) => boolean)) => void;
  userPreferences: { id: string; user_id: string; theme_mode: 'light' | 'dark' | 'system' };
  updateThemeMode: (mode: 'light' | 'dark' | 'system') => void;
  isSidebarCollapsed: boolean;
  setIsSidebarCollapsed: (collapsed: boolean | ((prev: boolean) => boolean)) => void;
  isSearchOpen: boolean;
  setIsSearchOpen: (open: boolean) => void;

  // Data
  products: Product[];
  customers: Customer[];
  employees: Employee[];
  teamMembers: TeamMember[];
  transactions: FinancialTransaction[];
  sales: Sale[];
  commissions: Commission[];
  auditLogs: AuditLog[];
  companyConfig: CompanyConfig;
  notifications: NotificationItem[];
  
  // Filiais / Sucursais nas Províncias
  branches: Branch[];
  activeBranchId: string;
  setActiveBranchId: (id: string) => void;
  configSubTab: string;
  setConfigSubTab: (tab: string) => void;
  addBranch: (branch: Omit<Branch, 'id' | 'createdAt'>) => void;
  updateBranch: (id: string, branchData: Partial<Branch>) => void;
  deleteBranch: (id: string) => void;
  toggleBranchStatus: (id: string) => void;
  loadSampleBranches: () => void;
  goToFiliaisConfig: () => void;
  
  // POS Cart
  cart: CartItem[];
  cartClientName: string;
  setCartClientName: (name: string) => void;
  cartSellerName: string;
  setCartSellerName: (name: string) => void;
  cartOperationDate: string;
  setCartOperationDate: (date: string) => void;
  cartNote: string;
  setCartNote: (note: string) => void;
  cartIvaOff: boolean;
  setCartIvaOff: (iva: boolean | ((prev: boolean) => boolean)) => void;
  cartGlobalDiscount: number;
  setCartGlobalDiscount: (disc: number) => void;

  // POS Actions
  addToCart: (product: Product) => void;
  updateCartQuantity: (productId: string, quantity: number) => void;
  updateCartUnitDiscount: (productId: string, discount: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  completeSale: (options?: CompleteSaleOptions) => Sale | null;

  // Commission Actions
  addCommission: (comm: Omit<Commission, 'id' | 'companyId' | 'createdAt'>) => void;
  payCommissions: (commissionIds: string[], paymentMethod: string, notes: string, paidBy?: string) => void;
  updateCommissionStatus: (id: string, status: Commission['status']) => void;
  updateEmployeeCommissionRate: (employeeId: string, newRate: number) => void;
  cancelCommission: (id: string, reason: string) => void;

  // Modals & Receipts
  activeReceiptSale: Sale | null;
  setActiveReceiptSale: (sale: Sale | null) => void;

  // Data Mutations
  addProduct: (product: Omit<Product, 'id'>) => void;
  updateProduct: (id: string, product: Partial<Product>) => void;
  deleteProduct: (id: string) => void;

  addCustomer: (customer: Omit<Customer, 'id' | 'createdAt'>) => void;
  updateCustomer: (id: string, customer: Partial<Customer>) => void;
  deleteCustomer: (id: string) => void;

  addEmployee: (emp: Omit<Employee, 'id'>) => void;
  updateEmployee: (id: string, emp: Partial<Employee>) => void;
  updateSellerTargets: (sellerIdOrName: string, monthlyTarget: number, annualTarget: number) => void;
  addTeamMember: (member: Omit<TeamMember, 'id'>) => void;
  addTransaction: (tx: Omit<FinancialTransaction, 'id'>) => void;

  updateCompanyConfig: (config: Partial<CompanyConfig>) => void;
  markNotificationRead: (id: string) => void;

  // Backup & Reset Database Actions
  exportBackupData: () => void;
  restoreBackupData: (jsonObj: any) => boolean;
  resetDatabase: (mode: 'FULL' | 'SALES_ONLY' | 'DEMO_RESET') => void;

  // Toast
  toasts: ToastMessage[];
  showToast: (message: string, type?: 'success' | 'error' | 'info') => void;

  // Biometric Time & Attendance Module
  biometricDevices: BiometricDevice[];
  biometricProfiles: EmployeeBiometricProfile[];
  biometricPunches: BiometricPunchLog[];
  biometricOccurrences: AttendanceOccurrence[];
  shiftSchedules: ShiftSchedule[];
  rejectionAuditLogs: any[];

  // Biometric Actions
  addBiometricDevice: (device: Omit<BiometricDevice, 'id' | 'lastSyncAt' | 'lastPingAt' | 'totalUsersEnrolled' | 'totalLogsStored'>) => void;
  updateBiometricDevice: (id: string, partial: Partial<BiometricDevice>) => void;
  deleteBiometricDevice: (id: string) => void;
  pingBiometricDevice: (id: string) => Promise<boolean>;
  ingestGatewayEvent: (payload: GatewayValidationPayload) => Promise<GatewayIngestResponse>;
  pushUserToDeviceHardware: (employeeCode: string, deviceId: string) => Promise<{ success: boolean; message: string }>;
  revokeDeviceAccess: (employeeCode: string, deviceId?: string) => Promise<{ success: boolean; message: string }>;
  recordBiometricPunch: (data: {
    employeeCode: string;
    method: BiometricAuthMethod;
    eventType: PunchEventType;
    deviceId?: string;
    rawScore?: number;
    notes?: string;
  }) => Promise<{ success: boolean; message: string; punchLog?: BiometricPunchLog }>;
  enrollFingerprint: (employeeCode: string, fingerIndex: number, fingerName: string) => void;
  enrollFace: (employeeCode: string, photoUrl: string) => void;
  updateBiometricCredentials: (employeeCode: string, data: { rfidCardNumber?: string; pinCode?: string }) => void;
  approveOccurrence: (id: string) => void;
}

const ERPContext = createContext<ERPContextType | undefined>(undefined);

// Persistence helper
const getStored = <T,>(key: string, fallback: T): T => {
  try {
    const saved = localStorage.getItem(`tiwella_${key}`);
    return saved ? JSON.parse(saved) : fallback;
  } catch {
    return fallback;
  }
};

// Initial Theme calculation with system preference auto-detection
const getInitialTheme = (): boolean => {
  try {
    const saved = localStorage.getItem('tiwella_isDarkMode');
    if (saved !== null) {
      return JSON.parse(saved);
    }
    const savedMode = localStorage.getItem('tiwella_theme_mode');
    if (savedMode === '"light"' || savedMode === 'light') return false;
    if (savedMode === '"dark"' || savedMode === 'dark') return true;

    if (typeof window !== 'undefined' && window.matchMedia) {
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
  } catch {
    // fallback
  }
  return false;
};

export const initialBranches: Branch[] = [
  {
    id: 'tiwella-luanda',
    name: 'Matriz Luanda (Sede Principal)',
    code: 'FIL-01',
    province: 'Luanda',
    city: 'Talatona',
    address: 'Avenida 21 de Janeiro, Talatona, Luanda',
    phone: '+244 923 000 111',
    manager: 'Eng. Batista Zoldyck',
    isMain: true,
    status: 'ACTIVE',
    createdAt: '2026-01-01T08:00:00Z'
  }
];

export const ERPProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeTab, setActiveTab] = useState<NavigationTab>('painel');
  const [configSubTab, setConfigSubTab] = useState<string>('empresa');
  const [branches, setBranches] = useState<Branch[]>(() => getStored('branches', initialBranches));
  const [activeBranchId, setActiveBranchId] = useState<string>('tiwella-luanda');
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(true);
  const [isDarkMode, setIsDarkMode] = useState<boolean>(getInitialTheme);
  const [userPreferences, setUserPreferences] = useState<{ id: string; user_id: string; theme_mode: 'light' | 'dark' | 'system' }>(() => 
    getStored('userPreferences', {
      id: 'pref-user-admin',
      user_id: 'user-admin',
      theme_mode: getInitialTheme() ? 'dark' : 'light'
    })
  );
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState<boolean>(false);
  const [isSearchOpen, setIsSearchOpen] = useState<boolean>(false);

  const [products, setProducts] = useState<Product[]>(() => getStored('products', initialProducts));
  const [customers, setCustomers] = useState<Customer[]>(() => getStored('customers', initialCustomers));
  const [employees, setEmployees] = useState<Employee[]>(() => getStored('employees', initialEmployees));
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>(() => getStored('teamMembers', initialTeamMembers));
  const [transactions, setTransactions] = useState<FinancialTransaction[]>(() => getStored('transactions', initialTransactions));
  const [sales, setSales] = useState<Sale[]>(() => getStored('sales', initialSales));
  const [commissions, setCommissions] = useState<Commission[]>(() => getStored('commissions', initialCommissions));
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(() => getStored('auditLogs', initialAuditLogs));
  const [companyConfig, setCompanyConfig] = useState<CompanyConfig>(() => getStored('companyConfig', initialCompanyConfig));
  const [notifications, setNotifications] = useState<NotificationItem[]>(() => getStored('notifications', initialNotifications));

  // Biometric Time & Attendance State
  const [biometricDevices, setBiometricDevices] = useState<BiometricDevice[]>(() => getStored('biometricDevices', initialBiometricDevices));
  const [biometricProfiles, setBiometricProfiles] = useState<EmployeeBiometricProfile[]>(() => getStored('biometricProfiles', initialBiometricProfiles));
  const [biometricPunches, setBiometricPunches] = useState<BiometricPunchLog[]>(() => getStored('biometricPunches', initialBiometricPunchLogs));
  const [biometricOccurrences, setBiometricOccurrences] = useState<AttendanceOccurrence[]>(() => getStored('biometricOccurrences', initialBiometricOccurrences));
  const [shiftSchedules, setShiftSchedules] = useState<ShiftSchedule[]>(() => getStored('shiftSchedules', initialShiftSchedules));
  const [rejectionAuditLogs, setRejectionAuditLogs] = useState<any[]>(() => getStored('rejectionAuditLogs', [
    {
      id: 'REJ-101',
      timestamp: new Date(Date.now() - 3600000).toISOString(),
      employeeCode: 'EMP-999',
      reason: 'Tentativa de marcação apenas com texto manual, sem ID biométrico.',
      validationResult: 'REJECTED_TEXT_ONLY',
      serialNumber: 'TERMINAL_DESCONHECIDO',
      confidenceScore: 0
    },
    {
      id: 'REJ-102',
      timestamp: new Date(Date.now() - 1800000).toISOString(),
      employeeCode: 'EMP-003',
      reason: 'Violação de isolamento: Equipamento registrado na Sucursal Benguela enviou dados para Matriz Luanda.',
      validationResult: 'REJECTED_COMPANY_MISMATCH',
      serialNumber: 'HIK-BENGUELA-4011',
      confidenceScore: 0
    }
  ]));

  // POS State
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartClientName, setCartClientName] = useState<string>('CONSUMIDOR FINAL');
  const [cartSellerName, setCartSellerName] = useState<string>('Batista Zoldyck');
  const [cartOperationDate, setCartOperationDate] = useState<string>('2026-08-04');
  const [cartNote, setCartNote] = useState<string>('');
  const [cartIvaOff, setCartIvaOff] = useState<boolean>(true);
  const [cartGlobalDiscount, setCartGlobalDiscount] = useState<number>(0);

  // Receipt Modal
  const [activeReceiptSale, setActiveReceiptSale] = useState<Sale | null>(null);

  // Toasts
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    const id = `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 3500);
  };

  // Sync to localStorage
  useEffect(() => { localStorage.setItem('tiwella_products', JSON.stringify(products)); }, [products]);
  useEffect(() => { localStorage.setItem('tiwella_customers', JSON.stringify(customers)); }, [customers]);
  useEffect(() => { localStorage.setItem('tiwella_employees', JSON.stringify(employees)); }, [employees]);
  useEffect(() => { localStorage.setItem('tiwella_teamMembers', JSON.stringify(teamMembers)); }, [teamMembers]);
  useEffect(() => { localStorage.setItem('tiwella_transactions', JSON.stringify(transactions)); }, [transactions]);
  useEffect(() => { localStorage.setItem('tiwella_sales', JSON.stringify(sales)); }, [sales]);
  useEffect(() => { localStorage.setItem('tiwella_commissions', JSON.stringify(commissions)); }, [commissions]);
  useEffect(() => { localStorage.setItem('tiwella_auditLogs', JSON.stringify(auditLogs)); }, [auditLogs]);
  useEffect(() => { localStorage.setItem('tiwella_companyConfig', JSON.stringify(companyConfig)); }, [companyConfig]);
  useEffect(() => { localStorage.setItem('tiwella_notifications', JSON.stringify(notifications)); }, [notifications]);
  useEffect(() => { localStorage.setItem('tiwella_biometricDevices', JSON.stringify(biometricDevices)); }, [biometricDevices]);
  useEffect(() => { localStorage.setItem('tiwella_biometricProfiles', JSON.stringify(biometricProfiles)); }, [biometricProfiles]);
  useEffect(() => { localStorage.setItem('tiwella_biometricPunches', JSON.stringify(biometricPunches)); }, [biometricPunches]);
  useEffect(() => { localStorage.setItem('tiwella_biometricOccurrences', JSON.stringify(biometricOccurrences)); }, [biometricOccurrences]);
  useEffect(() => { localStorage.setItem('tiwella_shiftSchedules', JSON.stringify(shiftSchedules)); }, [shiftSchedules]);

  // Theme Mode Switcher (Light, Dark, System)
  const updateThemeMode = (mode: 'light' | 'dark' | 'system') => {
    let targetDark = false;
    if (mode === 'dark') {
      targetDark = true;
    } else if (mode === 'light') {
      targetDark = false;
    } else if (mode === 'system') {
      targetDark = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    setIsDarkMode(targetDark);
    setUserPreferences(prev => ({ ...prev, theme_mode: mode }));
  };

  // Dark mode class & data-theme attribute toggle + localStorage & userPreferences sync
  useEffect(() => {
    localStorage.setItem('tiwella_isDarkMode', JSON.stringify(isDarkMode));
    localStorage.setItem('tiwella_theme_mode', JSON.stringify(isDarkMode ? 'dark' : 'light'));
    localStorage.setItem('tiwella_userPreferences', JSON.stringify({
      ...userPreferences,
      theme_mode: userPreferences.theme_mode === 'system' ? 'system' : (isDarkMode ? 'dark' : 'light')
    }));

    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      document.documentElement.classList.remove('light');
      document.documentElement.setAttribute('data-theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      document.documentElement.classList.add('light');
      document.documentElement.setAttribute('data-theme', 'light');
    }
  }, [isDarkMode, userPreferences]);

  // Listen for OS system theme changes if user has 'system' theme preference or default
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleSystemThemeChange = (e: MediaQueryListEvent) => {
      if (userPreferences.theme_mode === 'system') {
        setIsDarkMode(e.matches);
      }
    };
    if (mediaQuery.addEventListener) {
      mediaQuery.addEventListener('change', handleSystemThemeChange);
      return () => mediaQuery.removeEventListener('change', handleSystemThemeChange);
    }
  }, [userPreferences.theme_mode]);

  // POS Actions
  const addToCart = (product: Product) => {
    if (product.stock <= 0) {
      showToast(`Produto "${product.name}" sem stock disponível!`, 'error');
      return;
    }
    setCart(prev => {
      const existingIndex = prev.findIndex(item => item.product.id === product.id);
      if (existingIndex > -1) {
        const updated = [...prev];
        const newQty = updated[existingIndex].quantity + 1;
        if (newQty > product.stock) {
          showToast(`Quantidade máxima em estoque atingida (${product.stock} un)!`, 'info');
          return prev;
        }
        updated[existingIndex] = { ...updated[existingIndex], quantity: newQty };
        return updated;
      }
      return [...prev, { product, quantity: 1, unitDiscount: 0 }];
    });
    showToast(`"${product.name}" adicionado ao carrinho.`);
  };

  const updateCartQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setCart(prev => prev.map(item => {
      if (item.product.id === productId) {
        if (quantity > item.product.stock) {
          showToast(`Stock máximo insuficiente (${item.product.stock} un)`, 'info');
          return { ...item, quantity: item.product.stock };
        }
        return { ...item, quantity };
      }
      return item;
    }));
  };

  const updateCartUnitDiscount = (productId: string, discount: number) => {
    const validDiscount = Math.max(0, discount);
    setCart(prev => prev.map(item => {
      if (item.product.id === productId) {
        return { ...item, unitDiscount: validDiscount };
      }
      return item;
    }));
  };

  const removeFromCart = (productId: string) => {
    setCart(prev => prev.filter(item => item.product.id !== productId));
  };

  const clearCart = () => {
    setCart([]);
    setCartNote('');
    setCartGlobalDiscount(0);
  };

  const completeSale = (options?: CompleteSaleOptions): Sale | null => {
    if (cart.length === 0) {
      showToast('O carrinho está vazio!', 'error');
      return null;
    }

    const docType = options?.docType || 'FR';
    const paymentMethod = options?.paymentMethod || 'MULTICAIXA';
    const subtotal = cart.reduce((acc, item) => acc + (item.product.sellPrice * item.quantity), 0);
    const unitDiscounts = cart.reduce((acc, item) => acc + (item.unitDiscount * item.quantity), 0);
    const total = Math.max(0, subtotal - unitDiscounts - cartGlobalDiscount);

    const paidAmount = options?.paidAmount ?? (paymentMethod === 'A_PRAZO' ? 0 : total);
    const changeAmount = options?.changeAmount ?? Math.max(0, paidAmount - total);
    const remainingDebt = options?.remainingDebt ?? Math.max(0, total - paidAmount);

    let status: 'PAGO' | 'PENDENTE' | 'PARCIAL' | 'CANCELADO' = options?.status || 'PAGO';
    if (!options?.status) {
      if (remainingDebt <= 0) status = 'PAGO';
      else if (paidAmount <= 0) status = 'PENDENTE';
      else status = 'PARCIAL';
    }

    // Invoice Prefix
    const prefix = docType === 'FT' ? 'FT' : docType === 'FP' ? 'FP' : docType === 'POS' ? 'RC' : docType === 'RC' ? 'RC' : 'FR';
    const docTypeSalesCount = sales.filter(s => s.docType === docType || (s.invoiceNumber && s.invoiceNumber.startsWith(prefix))).length;
    const invoiceNum = `${prefix} 2026/${(docTypeSalesCount + 1).toString().padStart(3, '0')}`;
    const saleId = `sale-${Date.now()}`;

    // Check if customer exists or create quick sale customer
    const clientNameClean = (cartClientName || 'CONSUMIDOR FINAL').trim();
    const existingCust = customers.find(c => c.name.toLowerCase().trim() === clientNameClean.toLowerCase());
    
    let isQuickClient = options?.isQuickSaleClient || false;
    if (!existingCust && clientNameClean.toUpperCase() !== 'CONSUMIDOR FINAL') {
      isQuickClient = true;
      const newQuickCustomer: Customer = {
        id: `cust-quick-${Date.now()}`,
        companyId: activeBranchId || 'tiwella-luanda',
        name: clientNameClean,
        phone: options?.clientPhone || '',
        email: options?.clientEmail || '',
        address: options?.clientAddress || '',
        region: options?.clientRegion || 'Luanda',
        municipality: options?.clientMunicipality || 'Talatona',
        nif: options?.clientNif || '999999999',
        type: 'NORMAL',
        status: 'ATIVO',
        creditLimit: 0,
        currentDebt: remainingDebt,
        isQuickSaleClient: true,
        notes: 'Cliente registrado via Venda Rápida (Não Cadastrado Previamente).',
        createdAt: new Date().toISOString().split('T')[0]
      };
      setCustomers(prev => [newQuickCustomer, ...prev]);
    }

    const newSale: Sale = {
      id: saleId,
      invoiceNumber: invoiceNum,
      docType,
      date: cartOperationDate || new Date().toISOString().split('T')[0],
      clientName: clientNameClean,
      clientMunicipality: options?.clientMunicipality || existingCust?.municipality || 'Talatona',
      isQuickSaleClient: isQuickClient,
      sellerName: cartSellerName || 'Batista Zoldyck',
      items: [...cart],
      subtotal,
      unitDiscounts,
      globalDiscount: cartGlobalDiscount,
      total,
      paymentMethod,
      paidAmount,
      changeAmount,
      remainingDebt,
      dueDate: options?.dueDate,
      mixedDetails: options?.mixedDetails,
      status,
      note: options?.note || cartNote,
      ivaEnabled: !cartIvaOff,
    };

    // Find seller employee for commission rate
    const sellerEmp = employees.find(e => e.name.toLowerCase() === newSale.sellerName.toLowerCase()) || employees[0];
    const commissionRate = sellerEmp ? sellerEmp.commissionRate || 5 : 5;

    // Generate Automatic Commission Records for each sold product
    const newCommissions: Commission[] = cart.map((item, index) => {
      const itemSaleAmount = (item.product.sellPrice * item.quantity) - (item.unitDiscount * item.quantity);
      const commissionAmount = (itemSaleAmount * commissionRate) / 100;

      return {
        id: `comm-${Date.now()}-${index}`,
        companyId: 'comp-1',
        sellerId: sellerEmp?.id || 'emp-3',
        sellerName: newSale.sellerName,
        saleId: saleId,
        saleNumber: invoiceNum,
        productId: item.product.id,
        productName: item.product.name,
        quantity: item.quantity,
        saleAmount: itemSaleAmount,
        commissionRate: commissionRate,
        commissionAmount: Number(commissionAmount.toFixed(2)),
        status: 'AVAILABLE',
        createdAt: new Date().toISOString(),
        notes: `Comissão automática referente à fatura ${invoiceNum}`
      };
    });

    // Update stock for products (except Proforma which is a quotation)
    if (docType !== 'FP') {
      setProducts(prev => prev.map(p => {
        const itemInCart = cart.find(c => c.product.id === p.id);
        if (itemInCart) {
          return { ...p, stock: Math.max(0, p.stock - itemInCart.quantity) };
        }
        return p;
      }));
    }

    // Sync Customer Debt if sale has outstanding balance
    if (remainingDebt > 0 || status === 'PENDENTE' || status === 'PARCIAL') {
      const targetName = newSale.clientName.trim().toLowerCase();
      setCustomers(prev => prev.map(c => {
        if (c.name.trim().toLowerCase() === targetName) {
          return { ...c, currentDebt: (c.currentDebt || 0) + remainingDebt };
        }
        return c;
      }));
    }

    // Record sales & commissions
    setSales(prev => [newSale, ...prev]);
    setCommissions(prev => [...newCommissions, ...prev]);

    const totalCommissionsEarned = newCommissions.reduce((acc, c) => acc + c.commissionAmount, 0);

    // Audit Log
    const newAudit: AuditLog = {
      id: `audit-${Date.now()}`,
      companyId: 'comp-1',
      user: 'Sistema POS',
      action: 'CRIACAO_COMISSAO',
      details: `Emissão de ${docType} (${invoiceNum}) - Total: ${total.toLocaleString()} Kz, Pago: ${paidAmount.toLocaleString()} Kz, Dívida: ${remainingDebt.toLocaleString()} Kz`,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19)
    };
    setAuditLogs(prev => [newAudit, ...prev]);

    // Financial Transaction (Revenue received)
    if (paidAmount > 0 || docType === 'FR') {
      const newTx: FinancialTransaction = {
        id: `tx-${Date.now()}`,
        date: newSale.date,
        description: `Venda ${docType} ${invoiceNum} - ${newSale.clientName} (${paymentMethod})`,
        type: 'RECEITA',
        category: 'Vendas POS',
        amount: paidAmount > 0 ? paidAmount : total,
        status: paidAmount > 0 ? 'CONCLUIDO' : 'PENDENTE',
      };
      setTransactions(prev => [newTx, ...prev]);
    }

    // Clear cart & open receipt modal
    clearCart();
    setActiveReceiptSale(newSale);
    showToast(`Documento ${invoiceNum} emitido com sucesso!`, 'success');
    return newSale;
  };

  // Commission Management
  const addCommission = (comm: Omit<Commission, 'id' | 'companyId' | 'createdAt'>) => {
    const newComm: Commission = {
      ...comm,
      id: `comm-${Date.now()}`,
      companyId: 'comp-1',
      createdAt: new Date().toISOString()
    };
    setCommissions(prev => [newComm, ...prev]);
    showToast('Comissão inserida manualmente com sucesso.');
  };

  const payCommissions = (commissionIds: string[], paymentMethod: string, notes: string, paidBy: string = 'Administrador') => {
    const paidDate = new Date().toISOString().split('T')[0];
    let totalPaid = 0;
    let recipientName = 'Vendedor';

    setCommissions(prev => prev.map(c => {
      if (commissionIds.includes(c.id)) {
        totalPaid += c.commissionAmount;
        recipientName = c.sellerName;
        return {
          ...c,
          status: 'PAID',
          paidAt: paidDate,
          paidBy,
          paymentMethod,
          notes: notes || c.notes
        };
      }
      return c;
    }));

    // Register Financial Expense
    const expenseTx: FinancialTransaction = {
      id: `tx-comm-${Date.now()}`,
      date: paidDate,
      description: `Pagamento de Comissão (${commissionIds.length} item(ns)) - Vendedor: ${recipientName}`,
      type: 'DESPESA',
      category: 'Pagamento de Comissões',
      amount: Number(totalPaid.toFixed(2)),
      status: 'CONCLUIDO'
    };
    setTransactions(prev => [expenseTx, ...prev]);

    // Audit Log
    const audit: AuditLog = {
      id: `audit-${Date.now()}`,
      companyId: 'comp-1',
      user: paidBy,
      action: 'PAGAMENTO_COMISSAO',
      details: `Liquidou ${totalPaid.toLocaleString()} Kz em comissões para ${recipientName} via ${paymentMethod}`,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19)
    };
    setAuditLogs(prev => [audit, ...prev]);

    showToast(`Pagamento de ${totalPaid.toLocaleString()} Kz processado com sucesso!`, 'success');
  };

  const updateCommissionStatus = (id: string, status: Commission['status']) => {
    setCommissions(prev => prev.map(c => c.id === id ? { ...c, status } : c));
    showToast(`Estado da comissão alterado para ${status}.`);
  };

  const updateEmployeeCommissionRate = (employeeId: string, newRate: number) => {
    setEmployees(prev => prev.map(e => e.id === employeeId ? { ...e, commissionRate: newRate } : e));
    setTeamMembers(prev => prev.map(t => t.id === employeeId ? { ...t, commissionPercent: newRate } : t));
    showToast(`Taxa de comissão atualizada para ${newRate}%.`);
  };

  const cancelCommission = (id: string, reason: string) => {
    setCommissions(prev => prev.map(c => c.id === id ? { ...c, status: 'CANCELLED', notes: `Cancelado: ${reason}` } : c));
    showToast('Comissão cancelada.', 'info');
  };

  // Product mutations
  const addProduct = (p: Omit<Product, 'id'>) => {
    const newProduct: Product = { ...p, id: `prod-${Date.now()}` };
    setProducts(prev => [newProduct, ...prev]);
    showToast(`Produto "${p.name}" adicionado ao inventário.`);
  };

  const updateProduct = (id: string, updated: Partial<Product>) => {
    setProducts(prev => prev.map(p => p.id === id ? { ...p, ...updated } : p));
    showToast('Produto atualizado.');
  };

  const deleteProduct = (id: string) => {
    setProducts(prev => prev.filter(p => p.id !== id));
    showToast('Produto removido do stock.', 'info');
  };

  // Customer mutations
  const addCustomer = (c: Omit<Customer, 'id' | 'createdAt'>) => {
    const newCust: Customer = {
      ...c,
      id: `cust-${Date.now()}`,
      createdAt: new Date().toISOString().split('T')[0]
    };
    setCustomers(prev => [newCust, ...prev]);
    showToast(`Cliente "${c.name}" cadastrado.`);
  };

  const updateCustomer = (id: string, updated: Partial<Customer>) => {
    setCustomers(prev => prev.map(c => c.id === id ? { ...c, ...updated } : c));
    showToast('Dados do cliente atualizados.');
  };

  const deleteCustomer = (id: string) => {
    setCustomers(prev => prev.filter(c => c.id !== id));
    showToast('Cliente removido.', 'info');
  };

  // Employee & Team
  const addEmployee = (emp: Omit<Employee, 'id'>) => {
    const generatedCode = emp.code || `EMP-${String(employees.length + 1).padStart(3, '0')}`;
    const newEmp: Employee = { 
      ...emp, 
      code: generatedCode,
      id: `emp-${Date.now()}` 
    };
    setEmployees(prev => [newEmp, ...prev]);
    showToast(`Funcionário "${emp.name}" [${generatedCode}] adicionado.`);
  };

  const updateEmployee = (id: string, updated: Partial<Employee>) => {
    setEmployees(prev => prev.map(e => e.id === id ? { ...e, ...updated } : e));
    showToast('Funcionário atualizado.');
  };

  const updateSellerTargets = (sellerIdOrName: string, monthlyTarget: number, annualTarget: number) => {
    let updatedName = sellerIdOrName;
    setEmployees(prev => prev.map(e => {
      if (e.id === sellerIdOrName || e.name.toLowerCase() === sellerIdOrName.toLowerCase()) {
        updatedName = e.name;
        return { ...e, monthlyTarget, annualTarget };
      }
      return e;
    }));
    setTeamMembers(prev => prev.map(t => {
      if (t.id === sellerIdOrName || t.name.toLowerCase() === sellerIdOrName.toLowerCase()) {
        updatedName = t.name;
        return { ...t, monthlyTarget, annualTarget };
      }
      return t;
    }));
    showToast(`Metas de venda de "${updatedName}" atualizadas com sucesso!`, 'success');
  };

  const addTeamMember = (member: Omit<TeamMember, 'id'>) => {
    const newTeam: TeamMember = { ...member, id: `team-${Date.now()}` };
    setTeamMembers(prev => [newTeam, ...prev]);
    showToast(`Membro "${member.name}" adicionado à equipa.`);
  };

  const addTransaction = (tx: Omit<FinancialTransaction, 'id'>) => {
    const newTx: FinancialTransaction = { ...tx, id: `tx-${Date.now()}` };
    setTransactions(prev => [newTx, ...prev]);
    showToast(`${tx.type === 'RECEITA' ? 'Receita' : 'Despesa'} registrada.`);
  };

  const updateCompanyConfig = (cfg: Partial<CompanyConfig>) => {
    setCompanyConfig(prev => ({ ...prev, ...cfg }));
    showToast('Configurações da empresa salvas.');
  };

  useEffect(() => {
    localStorage.setItem('tiwella_branches', JSON.stringify(branches));
  }, [branches]);

  const addBranch = (newBranchData: Omit<Branch, 'id' | 'createdAt'>) => {
    const newBranch: Branch = {
      ...newBranchData,
      id: `branch-${Date.now()}`,
      createdAt: new Date().toISOString()
    };
    setBranches(prev => [newBranch, ...prev]);
    showToast(`Filial "${newBranch.name}" cadastrada com sucesso!`, 'success');
  };

  const updateBranch = (id: string, branchData: Partial<Branch>) => {
    setBranches(prev => prev.map(b => b.id === id ? { ...b, ...branchData } : b));
    showToast('Dados da filial atualizados!', 'success');
  };

  const deleteBranch = (id: string) => {
    const branchToDelete = branches.find(b => b.id === id);
    if (branchToDelete?.isMain) {
      showToast('A Matriz Sede não pode ser removida.', 'error');
      return;
    }
    setBranches(prev => prev.filter(b => b.id !== id));
    if (activeBranchId === id) {
      setActiveBranchId('tiwella-luanda');
    }
    showToast('Filial removida com sucesso.', 'info');
  };

  const toggleBranchStatus = (id: string) => {
    setBranches(prev => prev.map(b => {
      if (b.id === id) {
        if (b.isMain && b.status === 'ACTIVE') {
          showToast('A Matriz Sede deve permanecer ativa.', 'error');
          return b;
        }
        const newStatus = b.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
        showToast(`Status da filial alterado para ${newStatus === 'ACTIVE' ? 'Ativa' : 'Inativa'}.`, 'info');
        return { ...b, status: newStatus as 'ACTIVE' | 'INACTIVE' };
      }
      return b;
    }));
  };

  const loadSampleBranches = () => {
    const sampleBranches: Branch[] = [
      {
        id: 'tiwella-benguela',
        name: 'Sucursal Benguela',
        code: 'FIL-02',
        province: 'Benguela',
        city: 'Benguela Centro',
        address: 'Rua Silva Porto, nº 45, Benguela',
        phone: '+244 923 888 222',
        manager: 'Dra. Graça Neto',
        isMain: false,
        status: 'ACTIVE',
        createdAt: new Date().toISOString()
      },
      {
        id: 'tiwella-huambo',
        name: 'Sucursal Huambo',
        code: 'FIL-03',
        province: 'Huambo',
        city: 'Cidade Alta',
        address: 'Avenida Norton de Matos, Huambo',
        phone: '+244 923 777 333',
        manager: 'Dr. Alberto Cassoma',
        isMain: false,
        status: 'ACTIVE',
        createdAt: new Date().toISOString()
      }
    ];

    setBranches(prev => {
      const existingIds = new Set(prev.map(b => b.id));
      const newItems = sampleBranches.filter(s => !existingIds.has(s.id));
      if (newItems.length === 0) {
        showToast('As filiais de exemplo já foram adicionadas!', 'info');
        return prev;
      }
      showToast('Filiais de Benguela e Huambo adicionadas com sucesso!', 'success');
      return [...prev, ...newItems];
    });
  };

  const goToFiliaisConfig = () => {
    setActiveTab('configuracoes');
    setConfigSubTab('filiais');
  };

  const markNotificationRead = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  // Biometric Actions Implementation
  const addBiometricDevice = (dev: Omit<BiometricDevice, 'id' | 'lastSyncAt' | 'lastPingAt' | 'totalUsersEnrolled' | 'totalLogsStored'>) => {
    const newDev: BiometricDevice = {
      ...dev,
      id: `DEV-${String(biometricDevices.length + 1).padStart(3, '0')}`,
      lastSyncAt: new Date().toISOString(),
      lastPingAt: new Date().toISOString(),
      totalUsersEnrolled: employees.length,
      totalLogsStored: 0
    };
    setBiometricDevices(prev => [...prev, newDev]);
    showToast(`Equipamento "${dev.name}" cadastrado com sucesso.`);
  };

  const updateBiometricDevice = (id: string, partial: Partial<BiometricDevice>) => {
    setBiometricDevices(prev => prev.map(d => d.id === id ? { ...d, ...partial } : d));
    showToast('Equipamento biométrico atualizado.');
  };

  const deleteBiometricDevice = (id: string) => {
    setBiometricDevices(prev => prev.filter(d => d.id !== id));
    showToast('Equipamento biométrico removido.', 'info');
  };

  const pingBiometricDevice = async (id: string): Promise<boolean> => {
    const dev = biometricDevices.find(d => d.id === id);
    if (!dev) return false;
    const res = await biometricIntegrationLayer.pingDevice(dev);
    setBiometricDevices(prev => prev.map(d => d.id === id ? {
      ...d,
      status: res.isOnline ? 'ONLINE' : 'OFFLINE',
      responseTimeMs: res.responseTimeMs,
      lastPingAt: new Date().toISOString()
    } : d));
    if (res.isOnline) {
      showToast(`Conexão OK com ${dev.name} (${res.responseTimeMs}ms)`);
    } else {
      showToast(`Sem resposta do equipamento ${dev.name}`, 'error');
    }
    return res.isOnline;
  };

  const ingestGatewayEvent = async (payload: GatewayValidationPayload): Promise<GatewayIngestResponse> => {
    const result = TiwellaBiometricGateway.processAndValidateEvent(
      payload,
      biometricDevices,
      employees,
      biometricPunches,
      'tiwella-master'
    );

    if (result.success && result.punchLog) {
      setBiometricPunches(prev => [result.punchLog!, ...prev]);
      showToast(`Gateway: Marcação Validada (${result.confidenceScore}% Confiança)`, 'success');
    } else {
      setRejectionAuditLogs(prev => [
        {
          id: `REJ-${Date.now()}`,
          timestamp: new Date().toISOString(),
          employeeCode: payload.employeeCode || payload.employeeId || 'N/A',
          reason: result.message,
          validationResult: result.validationResult,
          serialNumber: payload.machineSerialNumber || payload.deviceId || 'N/A',
          confidenceScore: 0
        },
        ...prev
      ]);
      showToast(`Gateway REJEITOU Marcação: ${result.message}`, 'error');
    }

    return result;
  };

  const pushUserToDeviceHardware = async (employeeCode: string, deviceId: string) => {
    const emp = employees.find(e => e.code === employeeCode || e.id === employeeCode);
    const dev = biometricDevices.find(d => d.id === deviceId);

    if (!emp || !dev) {
      return { success: false, message: 'Colaborador ou Equipamento não localizado.' };
    }

    const profile = biometricProfiles.find(p => p.employeeCode === employeeCode || p.employeeId === employeeCode);
    const res = TiwellaBiometricGateway.pushUserToDeviceHardware(emp, dev, profile);
    showToast(res.message, 'success');
    return { success: true, message: res.message };
  };

  const revokeDeviceAccess = async (employeeCode: string, deviceId?: string) => {
    const targetDevs = deviceId ? biometricDevices.filter(d => d.id === deviceId) : biometricDevices;
    targetDevs.forEach(dev => {
      TiwellaBiometricGateway.revokeUserAccessOnHardware(employeeCode, dev);
    });
    showToast(`Acesso do colaborador ${employeeCode} revogado em ${targetDevs.length} equipamentos.`, 'info');
    return { success: true, message: `Acesso revogado no hardware.` };
  };

  const recordBiometricPunch = async (data: {
    employeeCode: string;
    method: BiometricAuthMethod;
    eventType: PunchEventType;
    deviceId?: string;
    rawScore?: number;
    notes?: string;
  }) => {
    // Select device or fallback to first registered terminal
    const device = biometricDevices.find(d => d.id === data.deviceId) || biometricDevices[0];

    // Pass through Gateway validation
    const gatewayResponse = await ingestGatewayEvent({
      employeeCode: data.employeeCode,
      biometricId: `BIO-VECT-${data.employeeCode}-${data.method}`,
      deviceId: device?.id || 'DEV-001',
      machineSerialNumber: device?.serialNumber || 'ZK-LUANDA-9921',
      companyId: 'tiwella-master',
      biometricMethod: data.method,
      location: device?.location || 'Portaria Principal'
    });

    if (!gatewayResponse.success || !gatewayResponse.punchLog) {
      return {
        success: false,
        message: gatewayResponse.message,
        punchLog: undefined
      };
    }

    return {
      success: true,
      message: gatewayResponse.message,
      punchLog: gatewayResponse.punchLog
    };
  };

  const enrollFingerprint = (employeeCode: string, fingerIndex: number, fingerName: string) => {
    setBiometricProfiles(prev => prev.map(p => {
      if (p.employeeCode === employeeCode) {
        const existingFingers = p.fingerprints.filter(f => f.fingerIndex !== fingerIndex);
        return {
          ...p,
          fingerprints: [
            ...existingFingers,
            {
              fingerIndex,
              fingerName,
              qualityScore: 98,
              templateData: `TMP_ENROLLED_${Date.now()}`,
              enrolledAt: new Date().toISOString().split('T')[0]
            }
          ]
        };
      }
      return p;
    }));
    showToast(`Impressão digital "${fingerName}" cadastrada para ${employeeCode}.`);
  };

  const enrollFace = (employeeCode: string, photoUrl: string) => {
    setBiometricProfiles(prev => prev.map(p => {
      if (p.employeeCode === employeeCode) {
        return {
          ...p,
          facialTemplates: [
            {
              id: `FACE-${Date.now()}`,
              photoUrl,
              vectorData: `VEC_NEW_${Date.now()}`,
              qualityScore: 99,
              enrolledAt: new Date().toISOString().split('T')[0]
            }
          ]
        };
      }
      return p;
    }));
    showToast(`Modelo facial 3D cadastrado para ${employeeCode}.`);
  };

  const updateBiometricCredentials = (employeeCode: string, data: { rfidCardNumber?: string; pinCode?: string }) => {
    setBiometricProfiles(prev => prev.map(p => p.employeeCode === employeeCode ? { ...p, ...data } : p));
    showToast(`Credenciais de acesso de ${employeeCode} atualizadas.`);
  };

  const approveOccurrence = (id: string) => {
    setBiometricOccurrences(prev => prev.map(o => o.id === id ? {
      ...o,
      status: 'APROVADO',
      approvedBy: 'Administrador'
    } : o));
    showToast('Ocorrência de ponto aprovada e justificada.');
  };

  const exportBackupData = () => {
    try {
      const backupObj = {
        app: 'TIWELLA ERP',
        version: '2.5.0',
        exportedAt: new Date().toISOString(),
        companyConfig,
        products,
        customers,
        employees,
        teamMembers,
        transactions,
        sales,
        commissions,
        auditLogs,
        branches,
        biometricDevices,
        biometricProfiles,
        biometricPunches,
        biometricOccurrences,
        shiftSchedules
      };

      const jsonStr = JSON.stringify(backupObj, null, 2);
      const blob = new Blob([jsonStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      const dateStr = new Date().toISOString().split('T')[0];
      link.href = url;
      link.download = `backup_tiwella_erp_${dateStr}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      showToast('Backup do sistema gerado e descarregado com sucesso!', 'success');
    } catch (err) {
      showToast('Falha ao exportar backup.', 'error');
    }
  };

  const restoreBackupData = (jsonObj: any): boolean => {
    try {
      if (!jsonObj || typeof jsonObj !== 'object') {
        showToast('Ficheiro de backup inválido.', 'error');
        return false;
      }

      if (jsonObj.companyConfig) setCompanyConfig(jsonObj.companyConfig);
      if (Array.isArray(jsonObj.products)) setProducts(jsonObj.products);
      if (Array.isArray(jsonObj.customers)) setCustomers(jsonObj.customers);
      if (Array.isArray(jsonObj.employees)) setEmployees(jsonObj.employees);
      if (Array.isArray(jsonObj.teamMembers)) setTeamMembers(jsonObj.teamMembers);
      if (Array.isArray(jsonObj.transactions)) setTransactions(jsonObj.transactions);
      if (Array.isArray(jsonObj.sales)) setSales(jsonObj.sales);
      if (Array.isArray(jsonObj.commissions)) setCommissions(jsonObj.commissions);
      if (Array.isArray(jsonObj.auditLogs)) setAuditLogs(jsonObj.auditLogs);
      if (Array.isArray(jsonObj.branches)) setBranches(jsonObj.branches);
      if (Array.isArray(jsonObj.biometricDevices)) setBiometricDevices(jsonObj.biometricDevices);
      if (Array.isArray(jsonObj.biometricProfiles)) setBiometricProfiles(jsonObj.biometricProfiles);
      if (Array.isArray(jsonObj.biometricPunches)) setBiometricPunches(jsonObj.biometricPunches);

      showToast('Restauração do backup concluída com sucesso!', 'success');
      return true;
    } catch (e) {
      showToast('Erro ao importar ficheiro de backup.', 'error');
      return false;
    }
  };

  const resetDatabase = (mode: 'FULL' | 'SALES_ONLY' | 'DEMO_RESET') => {
    if (mode === 'SALES_ONLY') {
      setSales([]);
      setTransactions(prev => prev.filter(t => t.id.startsWith('tx-init') || !t.id.startsWith('tx-sale')));
      setCommissions([]);
      showToast('Histórico de vendas e comissões zerado com sucesso!', 'info');
    } else if (mode === 'DEMO_RESET') {
      setProducts(initialProducts);
      setCustomers(initialCustomers);
      setEmployees(initialEmployees);
      setTeamMembers(initialTeamMembers);
      setTransactions(initialTransactions);
      setSales(initialSales);
      setCommissions(initialCommissions);
      setCompanyConfig(initialCompanyConfig);
      setBranches(initialBranches);
      showToast('Banco de dados restaurado para as configurações iniciais de demonstração!', 'success');
    } else if (mode === 'FULL') {
      setProducts([]);
      setCustomers([]);
      setSales([]);
      setTransactions([]);
      setCommissions([]);
      setAuditLogs([]);
      setBiometricPunches([]);
      setBiometricOccurrences([]);
      showToast('Banco de dados totalmente zerado e limpo!', 'info');
    }
  };

  return (
    <ERPContext.Provider value={{
      activeTab,
      setActiveTab,
      isLoggedIn,
      setIsLoggedIn,
      isDarkMode,
      setIsDarkMode,
      userPreferences,
      updateThemeMode,
      isSidebarCollapsed,
      setIsSidebarCollapsed,
      isSearchOpen,
      setIsSearchOpen,
      products,
      customers,
      employees,
      teamMembers,
      transactions,
      sales,
      commissions,
      auditLogs,
      companyConfig,
      notifications,
      branches,
      activeBranchId,
      setActiveBranchId,
      configSubTab,
      setConfigSubTab,
      addBranch,
      updateBranch,
      deleteBranch,
      toggleBranchStatus,
      loadSampleBranches,
      goToFiliaisConfig,
      cart,
      cartClientName,
      setCartClientName,
      cartSellerName,
      setCartSellerName,
      cartOperationDate,
      setCartOperationDate,
      cartNote,
      setCartNote,
      cartIvaOff,
      setCartIvaOff,
      cartGlobalDiscount,
      setCartGlobalDiscount,
      addToCart,
      updateCartQuantity,
      updateCartUnitDiscount,
      removeFromCart,
      clearCart,
      completeSale,
      addCommission,
      payCommissions,
      updateCommissionStatus,
      updateEmployeeCommissionRate,
      cancelCommission,
      activeReceiptSale,
      setActiveReceiptSale,
      addProduct,
      updateProduct,
      deleteProduct,
      addCustomer,
      updateCustomer,
      deleteCustomer,
      addEmployee,
      updateEmployee,
      updateSellerTargets,
      addTeamMember,
      addTransaction,
      updateCompanyConfig,
      markNotificationRead,
      toasts,
      showToast,
      biometricDevices,
      biometricProfiles,
      biometricPunches,
      biometricOccurrences,
      shiftSchedules,
      rejectionAuditLogs,
      addBiometricDevice,
      updateBiometricDevice,
      deleteBiometricDevice,
      pingBiometricDevice,
      ingestGatewayEvent,
      pushUserToDeviceHardware,
      revokeDeviceAccess,
      recordBiometricPunch,
      enrollFingerprint,
      enrollFace,
      updateBiometricCredentials,
      approveOccurrence,
      exportBackupData,
      restoreBackupData,
      resetDatabase,
    }}>
      {children}
    </ERPContext.Provider>
  );
};

export const useERP = () => {
  const context = useContext(ERPContext);
  if (!context) throw new Error('useERP must be used within an ERPProvider');
  return context;
};


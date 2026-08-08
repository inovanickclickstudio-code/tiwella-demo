import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Gemini AI Server Proxy
  app.post('/api/ai/chat', async (req, res) => {
    try {
      const { prompt, context } = req.body;
      const apiKey = process.env.GEMINI_API_KEY;

      if (!apiKey) {
        return res.json({
          response: `[TIWELLA AI] Diagnóstico do Sistema:\n• Volume de Vendas Liquidadas: 15.500.000,00 Kz\n• Margem Operacional Líquida: 40.0%\n• Rotação de Estoque: Alta demanda nos produtos de Informática e Alimentos.\n\nPara análises preditivas customizadas com IA em tempo real, configure a chave GEMINI_API_KEY.`
        });
      }

      const ai = new GoogleGenAI({ apiKey });
      const systemInstruction = `Você é o assistente executivo e analista de BI do TIWELLA ERP, um software de gestão empresarial em Angola (moeda Kz). Responda de forma analítica, profissional e executiva com recomendações acionáveis em português.`;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
          systemInstruction,
        }
      });

      return res.json({ response: response.text });
    } catch (error: any) {
      console.error('Error in AI endpoint:', error);
      return res.status(500).json({ 
        response: 'Não foi possível se comunicar com o modelo de IA no momento. Os dados do ERP continuam seguros e operacionais.' 
      });
    }
  });

  // Enterprise BI Dashboard API Endpoint
  app.get('/api/dashboard/:companyId', (req, res) => {
    const { companyId } = req.params;

    const mockDashboardData = {
      companyId: companyId || 'tiwella-luanda',
      companyName: companyId === 'tiwella-benguela' ? 'TIWELLA ERP - Sucursal Benguela' : 'TIWELLA ENTERPRISE LDA - Matriz Luanda',
      currency: 'Kz',
      revenue: 15500000,
      revenuePreviousMonth: 13135000,
      revenueGrowthPercent: 18.0,
      grossProfit: 9300000,
      grossProfitMarginPercent: 60.0,
      netProfit: 6200000,
      netProfitMarginPercent: 40.0,
      treasuryBalance: 12450000,
      bankBalance: 8900000,
      cashBalance: 3550000,
      totalExpenses: 3100000,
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
    };

    return res.json(mockDashboardData);
  });

  // =========================================================================
  // TIWELLA BIOMETRIC GATEWAY API ENDPOINTS
  // =========================================================================

  // In-Memory Hardware Devices Registry
  let biometricDevicesDb = [
    {
      id: 'DEV-001',
      name: 'Terminal Entrada Principal (Receção)',
      description: 'Reconhecimento Facial V5L com sensor térmico e leitura Liveness',
      brand: 'ZKTeco',
      model: 'SpeedFace-V5L[TI]',
      serialNumber: 'ZK-LUANDA-9921',
      ipAddress: '192.168.1.100',
      port: 4370,
      macAddress: '70:B3:D5:8C:00:01',
      location: 'Portaria Principal',
      department: 'Geral',
      companyId: 'tiwella-master',
      companyName: 'TIWELLA ENTERPRISE LDA',
      status: 'ONLINE',
      firmwareVersion: 'v2.8.4_2026',
      apiKey: 'zk_sec_token_9921_luanda',
      token: 'bearer_zk_9921',
      communicationProtocol: 'TCP/IP',
      lastSyncAt: new Date().toISOString(),
      responseTimeMs: 14,
      lastPingAt: new Date().toISOString(),
      totalUsersEnrolled: 24,
      totalLogsStored: 1420
    },
    {
      id: 'DEV-002',
      name: 'Terminal Acesso Escritórios & Diretoria',
      description: 'Terminal Biométrico Facial ISAPI ultra-rápido (0.2s)',
      brand: 'Hikvision',
      model: 'DS-K1T671MF',
      serialNumber: 'HIK-BENGUELA-4011',
      ipAddress: '192.168.1.101',
      port: 8000,
      macAddress: '00:1A:22:90:BB:12',
      location: 'Acesso Direção',
      department: 'Administração',
      companyId: 'tiwella-master',
      companyName: 'TIWELLA ENTERPRISE LDA',
      status: 'ONLINE',
      firmwareVersion: 'v3.1.2_build2026',
      apiKey: 'hik_token_4011_isapi',
      token: 'bearer_hik_4011',
      communicationProtocol: 'HTTPS',
      lastSyncAt: new Date().toISOString(),
      responseTimeMs: 18,
      lastPingAt: new Date().toISOString(),
      totalUsersEnrolled: 18,
      totalLogsStored: 890
    },
    {
      id: 'DEV-003',
      name: 'Terminal Biométrico Impressão Digital',
      description: 'BioStation 2 com algoritmo de dupla captura contra fraude',
      brand: 'Suprema',
      model: 'BioStation 2',
      serialNumber: 'SUP-LUANDA-8833',
      ipAddress: '192.168.1.102',
      port: 51211,
      macAddress: '00:0B:6C:44:11:00',
      location: 'Fábrica / Armazém',
      department: 'Logística',
      companyId: 'tiwella-master',
      companyName: 'TIWELLA ENTERPRISE LDA',
      status: 'ONLINE',
      firmwareVersion: 'v2.1.0',
      apiKey: 'suprema_sec_key_8833',
      token: 'bearer_suprema_8833',
      communicationProtocol: 'REST API',
      lastSyncAt: new Date().toISOString(),
      responseTimeMs: 22,
      lastPingAt: new Date().toISOString(),
      totalUsersEnrolled: 24,
      totalLogsStored: 2310
    },
    {
      id: 'DEV-004',
      name: 'Terminal Catraca iDFlex',
      description: 'Controlador de Acesso com Leitor de Cartão RFID e Impressão Digital',
      brand: 'Control iD',
      model: 'iDFlex Pro',
      serialNumber: 'CID-LUANDA-7712',
      ipAddress: '192.168.1.103',
      port: 80,
      macAddress: '00:1E:C0:A1:B2:C3',
      location: 'Catraca Entrada',
      department: 'Segurança',
      companyId: 'tiwella-master',
      companyName: 'TIWELLA ENTERPRISE LDA',
      status: 'ONLINE',
      firmwareVersion: 'v4.0.12',
      apiKey: 'cid_key_7712',
      token: 'bearer_cid_7712',
      communicationProtocol: 'HTTP',
      lastSyncAt: new Date().toISOString(),
      responseTimeMs: 16,
      lastPingAt: new Date().toISOString(),
      totalUsersEnrolled: 24,
      totalLogsStored: 1100
    }
  ];

  let gatewayAuditLogs: any[] = [];
  let processedEventsCount = 1420;
  let rejectedEventsCount = 14;

  // GET Gateway System Health & Status Overview
  app.get('/api/biometric/status', (req, res) => {
    return res.json({
      gatewayVersion: 'TIWELLA Biometric Gateway v3.5 (Enterprise)',
      status: 'OPERATIONAL',
      activeSockets: biometricDevicesDb.filter(d => d.status === 'ONLINE').length,
      totalDevices: biometricDevicesDb.length,
      averageLatencyMs: 17.5,
      processedEvents: processedEventsCount,
      rejectedEvents: rejectedEventsCount,
      antiFraudEngine: 'ENABLED_ACTIVE',
      multiCompanyIsolation: 'STRICT_ENFORCED',
      supportedAdapters: ['ZKTeco', 'Hikvision', 'Suprema', 'Control iD', 'Anviz'],
      lastSystemCheck: new Date().toISOString()
    });
  });

  // GET Registered Biometric Devices
  app.get('/api/biometric/devices', (req, res) => {
    return res.json({ devices: biometricDevicesDb });
  });

  // POST Register or Update Device
  app.post('/api/biometric/devices', (req, res) => {
    const newDevice = req.body;
    if (!newDevice.serialNumber || !newDevice.name) {
      return res.status(400).json({ error: 'Número de Série e Nome do Equipamento são obrigatórios.' });
    }

    const existingIndex = biometricDevicesDb.findIndex(d => d.serialNumber === newDevice.serialNumber || d.id === newDevice.id);
    if (existingIndex >= 0) {
      biometricDevicesDb[existingIndex] = { ...biometricDevicesDb[existingIndex], ...newDevice };
      return res.json({ message: 'Equipamento atualizado no TIWELLA Gateway com sucesso.', device: biometricDevicesDb[existingIndex] });
    } else {
      const createdDevice = {
        id: `DEV-${Date.now().toString().slice(-4)}`,
        status: 'ONLINE',
        lastPingAt: new Date().toISOString(),
        lastSyncAt: new Date().toISOString(),
        responseTimeMs: 15,
        totalUsersEnrolled: 24,
        totalLogsStored: 0,
        companyId: newDevice.companyId || 'tiwella-master',
        ...newDevice
      };
      biometricDevicesDb.push(createdDevice);
      return res.json({ message: 'Equipamento registado e autenticado no Gateway com sucesso.', device: createdDevice });
    }
  });

  // POST Ingest & Validate Raw Hardware Biometric Punch Event
  app.post('/api/biometric/events', (req, res) => {
    const { 
      employeeCode, 
      biometricId, 
      machineSerialNumber, 
      companyId = 'tiwella-master',
      biometricMethod = 'FACIAL',
      location = 'Portaria',
      timestamp
    } = req.body;

    // 1. Check for vague/text-only inputs without biometric template hash
    if (!biometricId || biometricId === 'NONE_TEXT_ONLY' || biometricId.trim() === '') {
      rejectedEventsCount++;
      return res.status(422).json({
        success: false,
        confidenceScore: 0,
        validationResult: 'REJECTED_TEXT_ONLY',
        message: 'REJEITADO PELO GATEWAY: Marcações puramente manuais ou em texto sem ID biométrico (vetor/hash) são terminantemente proibidas.',
        rejectedReason: 'Apenas nome ou código digitado sem biometria capturada.'
      });
    }

    // 2. Validate authorized machine serial
    const matchedDevice = biometricDevicesDb.find(d => d.serialNumber === machineSerialNumber || d.id === machineSerialNumber);
    if (!matchedDevice) {
      rejectedEventsCount++;
      return res.status(403).json({
        success: false,
        confidenceScore: 0,
        validationResult: 'REJECTED_UNAUTHORIZED_DEVICE',
        message: `REJEITADO PELO GATEWAY: Equipamento com Serial Number [${machineSerialNumber || 'N/A'}] não é autorizado no TIWELLA ERP.`,
        rejectedReason: 'Dispositivo desconhecido ou não cadastrado.'
      });
    }

    // 3. Multi-Company Isolation Check
    if (matchedDevice.companyId && matchedDevice.companyId !== companyId) {
      rejectedEventsCount++;
      return res.status(403).json({
        success: false,
        confidenceScore: 0,
        validationResult: 'REJECTED_COMPANY_MISMATCH',
        message: `REJEITADO PELO GATEWAY: Isolamento Multi-Empresa ativado. O equipamento [${matchedDevice.serialNumber}] pertence à empresa [${matchedDevice.companyId}], não pode transmitir dados para [${companyId}].`,
        rejectedReason: 'Violação de isolamento entre empresas.'
      });
    }

    processedEventsCount++;
    const isOffline = matchedDevice.status === 'OFFLINE' || req.body.isOfflineBuffer === true;
    const confidenceScore = isOffline ? 80 : 100;
    const validationResult = isOffline ? 'VALIDATED_CONFIDENCE_80' : 'VALIDATED_CONFIDENCE_100';
    const isoTime = timestamp || new Date().toISOString();

    const confirmedPunch = {
      id: `PUNCH-API-${Date.now()}`,
      companyId,
      employeeId: employeeCode || 'EMP-001',
      employeeCode: employeeCode || 'EMP-001',
      employeeName: req.body.employeeName || 'Colaborador TIWELLA',
      department: req.body.department || 'Geral',
      timestamp: isoTime,
      date: isoTime.slice(0, 10),
      time: isoTime.slice(11, 16),
      eventType: req.body.eventType || 'ENTRADA',
      method: biometricMethod,
      deviceId: matchedDevice.id,
      deviceName: matchedDevice.name,
      machineSerialNumber: matchedDevice.serialNumber,
      location: matchedDevice.location || location,
      biometricId: biometricId,
      verificationScore: confidenceScore === 100 ? 99.6 : 98.2,
      confidenceScore: confidenceScore,
      validationResult: validationResult,
      syncState: isOffline ? 'OFFLINE_BACKFILLED' : 'REALTIME_SYNCED',
      status: 'VALIDO',
      isOfflineSync: isOffline,
      ipAddress: matchedDevice.ipAddress,
      auditTrailId: `AUDIT-${Date.now()}`,
      securityHash: `TW-HASH-${matchedDevice.serialNumber}-${Date.now()}`
    };

    return res.json({
      success: true,
      confidenceScore,
      validationResult,
      message: `MARCAÇÃO CONFIRMADA E AUDITADA PELO TIWELLA GATEWAY. Nível de Confiança: ${confidenceScore}%.`,
      punchLog: confirmedPunch
    });
  });

  // POST Trigger Bidirectional Sync
  app.post('/api/biometric/sync', (req, res) => {
    const { deviceId, action } = req.body;
    const device = biometricDevicesDb.find(d => d.id === deviceId || d.serialNumber === deviceId);

    if (device) {
      device.lastSyncAt = new Date().toISOString();
      device.status = 'ONLINE';
    }

    return res.json({
      success: true,
      actionExecuted: action || 'FULL_BIDIRECTIONAL_SYNC',
      message: `Sincronização bidirecional concluída com sucesso no equipamento [${device?.name || 'Todos os Equipamentos'}]. Utilizadores e marcações atualizados.`
    });
  });

  // POST Push User or Revoke Access on Hardware
  app.post('/api/biometric/users', (req, res) => {
    const { employeeCode, employeeName, action = 'PUSH_PROFILE', targetDevices = [] } = req.body;

    return res.json({
      success: true,
      employeeCode,
      action,
      devicesUpdated: targetDevices.length || biometricDevicesDb.length,
      message: action === 'REVOKE_ACCESS' 
        ? `Acesso do colaborador [${employeeCode}] revogado com sucesso em todos os equipamentos biométricos conectados.`
        : `Perfil biométrico e permissões do colaborador [${employeeName || employeeCode}] enviados com sucesso para as máquinas.`
    });
  });

  // POST Device Heartbeat Ping
  app.post('/api/biometric/heartbeat', (req, res) => {
    const { serialNumber, status = 'ONLINE', latencyMs = 12 } = req.body;
    const device = biometricDevicesDb.find(d => d.serialNumber === serialNumber);

    if (device) {
      device.lastPingAt = new Date().toISOString();
      device.status = status;
      device.responseTimeMs = latencyMs;
    }

    return res.json({
      status: 'ACK_HEARTBEAT',
      serverTime: new Date().toISOString(),
      deviceState: 'SYNCHRONIZED'
    });
  });

  // Multitenant Product & Inventory Database State (In-Memory Server Store)
  let productsDb = [
    {
      id: 'prod-1',
      companyId: 'tiwella-luanda',
      name: 'MacBook Pro M3 Max 16"',
      image: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=400&q=80',
      brand: 'Apple',
      category: 'Informática',
      sku: 'APP-MBP16-001',
      barcode: '5601234567890',
      costPrice: 3150000,
      sellPrice: 4500000,
      marginPercent: 30.0,
      commissionAmount: 45000,
      stock: 28,
      minStock: 10,
      createdAt: '2026-01-15'
    },
    {
      id: 'prod-2',
      companyId: 'tiwella-luanda',
      name: 'Gerador Inverter Silent 10KVA',
      image: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=400&q=80',
      brand: 'Kipor',
      category: 'Equipamentos',
      sku: 'KIP-GEN10-002',
      barcode: '5601234567891',
      costPrice: 4333000,
      sellPrice: 6500000,
      marginPercent: 33.3,
      commissionAmount: 65000,
      stock: 15,
      minStock: 5,
      createdAt: '2026-02-01'
    },
    {
      id: 'prod-3',
      companyId: 'tiwella-luanda',
      name: 'Arroz Extra Agulha 25kg (Fardo)',
      image: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=400&q=80',
      brand: 'Tio João',
      category: 'Alimentos',
      sku: 'ALI-ARR25-003',
      barcode: '5601234567892',
      costPrice: 10500,
      sellPrice: 14000,
      marginPercent: 25.0,
      commissionAmount: 140,
      stock: 340,
      minStock: 100,
      createdAt: '2026-02-10'
    },
    {
      id: 'prod-4',
      companyId: 'tiwella-luanda',
      name: 'Impressora Térmica POS 80mm',
      image: 'https://images.unsplash.com/photo-1612815154858-60aa4c59eaa6?auto=format&fit=crop&w=400&q=80',
      brand: 'Epson',
      category: 'Automação POS',
      sku: 'EPS-POS80-004',
      barcode: '5601234567893',
      costPrice: 27000,
      sellPrice: 45000,
      marginPercent: 40.0,
      commissionAmount: 900,
      stock: 62,
      minStock: 15,
      createdAt: '2026-03-01'
    },
    {
      id: 'prod-5',
      companyId: 'tiwella-luanda',
      name: 'Coca-Cola 330ml (Caixa 24un)',
      image: 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?auto=format&fit=crop&w=400&q=80',
      brand: 'Coca-Cola',
      category: 'Bebidas',
      sku: 'BEB-CC330-005',
      barcode: '5601234567894',
      costPrice: 7500,
      sellPrice: 10500,
      marginPercent: 28.5,
      commissionAmount: 100,
      stock: 5,
      minStock: 25,
      createdAt: '2026-03-15'
    },
    {
      id: 'prod-6',
      companyId: 'tiwella-luanda',
      name: 'Papel A4 Chamex 75g (Caixa 5 resmas)',
      image: 'https://images.unsplash.com/photo-1583521214690-73421a1829a9?auto=format&fit=crop&w=400&q=80',
      brand: 'Chamex',
      category: 'Escritório',
      sku: 'ESC-A4CH-006',
      barcode: '5601234567895',
      costPrice: 18000,
      sellPrice: 24000,
      marginPercent: 25.0,
      commissionAmount: 240,
      stock: 8,
      minStock: 20,
      createdAt: '2026-03-20'
    }
  ];

  let categoriesDb = [
    { id: 'cat-1', companyId: 'tiwella-luanda', name: 'Informática', description: 'Computadores, laptops e acessórios' },
    { id: 'cat-2', companyId: 'tiwella-luanda', name: 'Equipamentos', description: 'Geradores e máquinas pesadas' },
    { id: 'cat-3', companyId: 'tiwella-luanda', name: 'Alimentos', description: 'Produtos alimentares e grãos' },
    { id: 'cat-4', companyId: 'tiwella-luanda', name: 'Automação POS', description: 'Impressoras térmicas e leitores' },
    { id: 'cat-5', companyId: 'tiwella-luanda', name: 'Bebidas', description: 'Refrigerantes, águas e sumos' },
    { id: 'cat-6', companyId: 'tiwella-luanda', name: 'Escritório', description: 'Papelaria e consumíveis' }
  ];

  let stockHistoryDb = [
    {
      id: 'sm-1',
      companyId: 'tiwella-luanda',
      productId: 'prod-1',
      productName: 'MacBook Pro M3 Max 16"',
      type: 'ENTRADA',
      reason: 'Compra',
      quantity: 10,
      previousStock: 18,
      newStock: 28,
      userName: 'Carlos Silva (Gerente)',
      date: '2026-07-28 14:30',
      notes: 'Fatura Fornecedor Apple Direct #9923'
    },
    {
      id: 'sm-2',
      companyId: 'tiwella-luanda',
      productId: 'prod-5',
      productName: 'Coca-Cola 330ml (Caixa 24un)',
      type: 'SAIDA',
      reason: 'Venda',
      quantity: 20,
      previousStock: 25,
      newStock: 5,
      userName: 'João Manuel Batista (Vendedor)',
      date: '2026-08-01 10:15',
      notes: 'Venda direta balcão POS #INV-2026-881'
    },
    {
      id: 'sm-3',
      companyId: 'tiwella-luanda',
      productId: 'prod-6',
      productName: 'Papel A4 Chamex 75g (Caixa 5 resmas)',
      type: 'SAIDA',
      reason: 'Ajuste Manual',
      quantity: 2,
      previousStock: 10,
      newStock: 8,
      userName: 'Ana Paula (Stockkeeper)',
      date: '2026-08-02 16:45',
      notes: 'Avaria/danificação na arrumação do armazém 2'
    }
  ];

  // GET /api/products/:companyId
  app.get('/api/products/:companyId', (req, res) => {
    const { companyId } = req.params;
    const items = productsDb.filter(p => !companyId || p.companyId === companyId || companyId === 'all');
    res.json(items);
  });

  // POST /api/products
  app.post('/api/products', (req, res) => {
    const product = req.body;
    const cost = Number(product.costPrice) || 0;
    const sell = Number(product.sellingPrice || product.sellPrice) || 0;
    const margin = sell > 0 ? Number((((sell - cost) / sell) * 100).toFixed(1)) : 0;

    const newProd = {
      id: `prod-${Date.now()}`,
      companyId: product.companyId || 'tiwella-luanda',
      name: product.name,
      image: product.image || 'https://images.unsplash.com/photo-1580870069867-74c57ee1bb07?auto=format&fit=crop&w=400&q=80',
      brand: product.brand || 'GERAL',
      category: product.category || 'Geral',
      sku: product.sku || `SKU-${Math.floor(100000 + Math.random() * 900000)}`,
      barcode: product.barcode || `560${Math.floor(1000000000 + Math.random() * 9000000000)}`,
      costPrice: cost,
      sellPrice: sell,
      marginPercent: margin,
      commissionAmount: Number(product.commissionAmount) || 0,
      stock: Number(product.stock) || 0,
      minStock: Number(product.minStock) || 10,
      createdAt: new Date().toISOString().split('T')[0]
    };

    productsDb.unshift(newProd);

    // Initial movement log
    stockHistoryDb.unshift({
      id: `sm-${Date.now()}`,
      companyId: newProd.companyId,
      productId: newProd.id,
      productName: newProd.name,
      type: 'ENTRADA',
      reason: 'Reposição',
      quantity: newProd.stock,
      previousStock: 0,
      newStock: newProd.stock,
      userName: 'Administrador ERP',
      date: new Date().toISOString().replace('T', ' ').substring(0, 16),
      notes: 'Cadastro inicial de stock'
    });

    res.status(201).json(newProd);
  });

  // PUT /api/products/:id
  app.put('/api/products/:id', (req, res) => {
    const { id } = req.params;
    const updates = req.body;
    const idx = productsDb.findIndex(p => p.id === id);

    if (idx === -1) {
      return res.status(404).json({ error: 'Produto não encontrado' });
    }

    const current = productsDb[idx];
    const cost = updates.costPrice !== undefined ? Number(updates.costPrice) : current.costPrice;
    const sell = updates.sellingPrice !== undefined ? Number(updates.sellingPrice) : (updates.sellPrice !== undefined ? Number(updates.sellPrice) : current.sellPrice);
    const margin = sell > 0 ? Number((((sell - cost) / sell) * 100).toFixed(1)) : 0;

    const updatedProd = {
      ...current,
      ...updates,
      costPrice: cost,
      sellPrice: sell,
      marginPercent: margin,
      stock: updates.stock !== undefined ? Number(updates.stock) : current.stock,
      minStock: updates.minStock !== undefined ? Number(updates.minStock) : current.minStock
    };

    productsDb[idx] = updatedProd;
    res.json(updatedProd);
  });

  // DELETE /api/products/:id
  app.delete('/api/products/:id', (req, res) => {
    const { id } = req.params;
    productsDb = productsDb.filter(p => p.id !== id);
    res.json({ success: true, id });
  });

  // GET /api/categories/:companyId
  app.get('/api/categories/:companyId', (req, res) => {
    const { companyId } = req.params;
    const items = categoriesDb.filter(c => !companyId || c.companyId === companyId || companyId === 'all');
    res.json(items);
  });

  // POST /api/categories
  app.post('/api/categories', (req, res) => {
    const { companyId, name, description } = req.body;
    const newCat = {
      id: `cat-${Date.now()}`,
      companyId: companyId || 'tiwella-luanda',
      name,
      description: description || ''
    };
    categoriesDb.unshift(newCat);
    res.status(201).json(newCat);
  });

  // DELETE /api/categories/:id
  app.delete('/api/categories/:id', (req, res) => {
    const { id } = req.params;
    categoriesDb = categoriesDb.filter(c => c.id !== id);
    res.json({ success: true, id });
  });

  // Multitenant Customer Store
  let customersDb = [
    {
      id: 'cust-1',
      companyId: 'tiwella-luanda',
      name: 'Vivaldo Batista',
      phone: '946724354',
      email: 'batistazoldyck@gmail.com',
      address: 'Avenida 21 de Janeiro, Casa 45',
      region: 'Luanda - Talatona',
      nif: '5417092301',
      birthDate: '1992-05-14',
      type: 'VIP',
      status: 'ATIVO',
      creditLimit: 2500000,
      currentDebt: 0,
      notes: 'Cliente preferencial de grandes compras de equipamento de TI e odontologia.',
      createdAt: '2026-07-15'
    },
    {
      id: 'cust-2',
      companyId: 'tiwella-luanda',
      name: 'Grupo Aurelio Lda',
      phone: '923112233',
      email: 'aurelio@tiwella.ao',
      address: 'Talatona, Via AL15, Edifício Baía',
      region: 'Luanda - Talatona',
      nif: '5002938411',
      birthDate: '2018-03-10',
      type: 'EMPRESA',
      status: 'ATIVO',
      creditLimit: 10000000,
      currentDebt: 1850000,
      notes: 'Contrato corporativo faturado a 30 dias.',
      createdAt: '2026-07-20'
    },
    {
      id: 'cust-3',
      companyId: 'tiwella-luanda',
      name: 'Ambrósio & Associados',
      phone: '912345678',
      email: 'ambrosio@empresa.co.ao',
      address: 'Maianga, Rua 28 de Maio',
      region: 'Luanda - Maianga',
      nif: '5992019488',
      birthDate: '1985-11-22',
      type: 'EMPRESA',
      status: 'INADIMPLENTE',
      creditLimit: 3000000,
      currentDebt: 2400000,
      notes: 'Fatura FT 2026/045 com pagamento atrasado a aguardar regularização.',
      createdAt: '2026-07-25'
    },
    {
      id: 'cust-4',
      companyId: 'tiwella-luanda',
      name: 'Sonangol Distribuição',
      phone: '930686875',
      email: 'compras@sonangol.co.ao',
      address: 'Rua Rainha Ginga, Baixa de Luanda',
      region: 'Luanda - Ingombota',
      nif: '5883920192',
      birthDate: '1976-06-01',
      type: 'EMPRESA',
      status: 'ATIVO',
      creditLimit: 15000000,
      currentDebt: 0,
      notes: 'Fornecimento trimestral de consumíveis de escritório.',
      createdAt: '2026-07-28'
    },
    {
      id: 'cust-5',
      companyId: 'tiwella-luanda',
      name: 'Clínica Sorriso Aberto',
      phone: '924887766',
      email: 'contacto@sorrisoaberto.co.ao',
      address: 'Miramar, Rua 5, Nº 12',
      region: 'Luanda - Sambizanga',
      nif: '5409928172',
      birthDate: '2015-09-01',
      type: 'VIP',
      status: 'ATIVO',
      creditLimit: 5000000,
      currentDebt: 450000,
      notes: 'Comprador assíduo de kits odontológicos e insumos de saúde.',
      createdAt: '2026-08-01'
    },
    {
      id: 'cust-6',
      companyId: 'tiwella-luanda',
      name: 'Consumidor Final',
      phone: '900000000',
      email: 'consumidor@tiwella.ao',
      address: 'Balcão Principal',
      region: 'Luanda',
      nif: '999999999',
      birthDate: '2000-01-01',
      type: 'NORMAL',
      status: 'ATIVO',
      creditLimit: 0,
      currentDebt: 0,
      notes: 'Registo genérico para vendas diretas ao balcão.',
      createdAt: '2026-08-01'
    }
  ];

  let customerTransactionsDb = [
    {
      id: 'ctx-101',
      companyId: 'tiwella-luanda',
      customerId: 'cust-2',
      date: '2026-07-22',
      description: 'Fatura FT 2026/012 - Venda de Equipamento Tecnológico',
      type: 'DEBITO',
      amount: 3850000,
      invoiceNumber: 'FT 2026/012',
      registeredBy: 'Batista Zoldyck'
    },
    {
      id: 'ctx-102',
      companyId: 'tiwella-luanda',
      customerId: 'cust-2',
      date: '2026-08-01',
      description: 'Amortização Parcial de Fatura - Transferência Bancária BAI',
      type: 'CREDITO',
      amount: 2000000,
      paymentMethod: 'TRANSFERENCIA',
      registeredBy: 'Gerente Financeiro'
    },
    {
      id: 'ctx-103',
      companyId: 'tiwella-luanda',
      customerId: 'cust-3',
      date: '2026-07-25',
      description: 'Fatura FT 2026/045 - Venda Faturada A Prazo 30 dias',
      type: 'DEBITO',
      amount: 2400000,
      invoiceNumber: 'FT 2026/045',
      registeredBy: 'Administrador'
    }
  ];

  // GET /api/customers/:companyId
  app.get('/api/customers/:companyId', (req, res) => {
    const { companyId } = req.params;
    const items = customersDb.filter(c => !companyId || c.companyId === companyId || companyId === 'all');
    res.json(items);
  });

  // POST /api/customers
  app.post('/api/customers', (req, res) => {
    const cust = req.body;
    const newCust = {
      id: `cust-${Date.now()}`,
      companyId: cust.companyId || 'tiwella-luanda',
      name: cust.name,
      phone: cust.phone || '',
      email: cust.email || '',
      address: cust.address || '',
      region: cust.region || 'Luanda',
      nif: cust.nif || '',
      birthDate: cust.birthDate || '',
      type: cust.type || 'NORMAL',
      status: cust.status || 'ATIVO',
      creditLimit: Number(cust.creditLimit) || 0,
      currentDebt: Number(cust.currentDebt) || 0,
      notes: cust.notes || '',
      createdAt: new Date().toISOString().split('T')[0]
    };
    customersDb.unshift(newCust);
    res.status(201).json(newCust);
  });

  // PUT /api/customers/:id
  app.put('/api/customers/:id', (req, res) => {
    const { id } = req.params;
    const updates = req.body;
    const idx = customersDb.findIndex(c => c.id === id);

    if (idx === -1) {
      return res.status(404).json({ error: 'Cliente não encontrado' });
    }

    const current = customersDb[idx];
    const updatedCust = {
      ...current,
      ...updates,
      creditLimit: updates.creditLimit !== undefined ? Number(updates.creditLimit) : current.creditLimit,
      currentDebt: updates.currentDebt !== undefined ? Number(updates.currentDebt) : current.currentDebt
    };

    customersDb[idx] = updatedCust;
    res.json(updatedCust);
  });

  // DELETE /api/customers/:id
  app.delete('/api/customers/:id', (req, res) => {
    const { id } = req.params;
    customersDb = customersDb.filter(c => c.id !== id);
    res.json({ success: true, id });
  });

  // GET /api/customers/:id/finance
  app.get('/api/customers/:id/finance', (req, res) => {
    const { id } = req.params;
    const customer = customersDb.find(c => c.id === id);
    if (!customer) {
      return res.status(404).json({ error: 'Cliente não encontrado' });
    }
    const transactions = customerTransactionsDb.filter(t => t.customerId === id);
    res.json({
      customerId: id,
      creditLimit: customer.creditLimit,
      currentDebt: customer.currentDebt,
      availableCredit: Math.max(0, customer.creditLimit - customer.currentDebt),
      transactions
    });
  });

  // POST /api/customers/:id/payments
  app.post('/api/customers/:id/payments', (req, res) => {
    const { id } = req.params;
    const { amount, paymentMethod, notes, registeredBy } = req.body;
    const custIdx = customersDb.findIndex(c => c.id === id);

    if (custIdx === -1) {
      return res.status(404).json({ error: 'Cliente não encontrado' });
    }

    const payAmount = Number(amount);
    const cust = customersDb[custIdx];
    const newDebt = Math.max(0, cust.currentDebt - payAmount);
    customersDb[custIdx].currentDebt = newDebt;
    if (newDebt === 0 && cust.status === 'INADIMPLENTE') {
      customersDb[custIdx].status = 'ATIVO';
    }

    const newTx = {
      id: `ctx-${Date.now()}`,
      companyId: cust.companyId,
      customerId: id,
      date: new Date().toISOString().split('T')[0],
      description: `Amortização de Dívida - Recibo de Liquidação`,
      type: 'CREDITO' as const,
      amount: payAmount,
      paymentMethod: paymentMethod || 'MULTICAIXA',
      registeredBy: registeredBy || 'Administrador ERP',
      notes: notes || ''
    };

    customerTransactionsDb.unshift(newTx);

    res.status(201).json({
      customer: customersDb[custIdx],
      transaction: newTx
    });
  });

  // GET /api/stock-history/:companyId
  app.get('/api/stock-history/:companyId', (req, res) => {
    const { companyId } = req.params;
    const history = stockHistoryDb.filter(h => !companyId || h.companyId === companyId || companyId === 'all');
    res.json(history);
  });

  // POST /api/stock-movement
  app.post('/api/stock-movement', (req, res) => {
    const { companyId, productId, type, reason, quantity, userName, notes } = req.body;
    const prodIdx = productsDb.findIndex(p => p.id === productId);

    if (prodIdx === -1) {
      return res.status(404).json({ error: 'Produto não encontrado' });
    }

    const prod = productsDb[prodIdx];
    const qtyNum = Number(quantity);
    const prevStock = prod.stock;
    const newStock = type === 'ENTRADA' ? prevStock + qtyNum : Math.max(0, prevStock - qtyNum);

    productsDb[prodIdx].stock = newStock;

    const movement = {
      id: `sm-${Date.now()}`,
      companyId: companyId || prod.companyId,
      productId: prod.id,
      productName: prod.name,
      type: type as 'ENTRADA' | 'SAIDA',
      reason,
      quantity: qtyNum,
      previousStock: prevStock,
      newStock: newStock,
      userName: userName || 'Administrador',
      date: new Date().toISOString().replace('T', ' ').substring(0, 16),
      notes: notes || ''
    };

    stockHistoryDb.unshift(movement);
    res.status(201).json({ movement, product: productsDb[prodIdx] });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true, host: '0.0.0.0', port: 3000 },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`TIWELLA ERP Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();

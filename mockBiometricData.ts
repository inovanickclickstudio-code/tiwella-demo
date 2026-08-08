import { 
  BiometricDevice, 
  EmployeeBiometricProfile, 
  BiometricPunchLog, 
  AttendanceOccurrence, 
  ShiftSchedule 
} from '../types/biometrics';

export const initialBiometricDevices: BiometricDevice[] = [
  {
    id: 'DEV-001',
    name: 'Recepção Principal (ZKTeco)',
    description: 'Terminal biométrico com leitor facial e digital na entrada principal',
    brand: 'ZKTeco',
    model: 'SpeedFace-V5L',
    serialNumber: 'ZKT-983271-LU',
    ipAddress: '192.168.1.150',
    port: 4370,
    macAddress: '70:B3:D5:8C:11:01',
    location: 'Receção Central',
    department: 'Administração',
    companyId: 'tiwella-master',
    companyName: 'TIWELLA ERP',
    status: 'ONLINE',
    firmwareVersion: 'Ver 8.0.4.2-ZKT',
    apiKey: 'zk_live_key_991823',
    token: 'tok_zk_981273',
    communicationProtocol: 'TCP/IP',
    lastSyncAt: new Date().toISOString(),
    responseTimeMs: 14,
    lastPingAt: new Date().toISOString(),
    totalUsersEnrolled: 18,
    totalLogsStored: 1420
  },
  {
    id: 'DEV-002',
    name: 'Fábrica & Produção (Hikvision)',
    description: 'Terminal IP65 antivandálico com reconhecimento facial 3D',
    brand: 'Hikvision',
    model: 'DS-K1T671MF',
    serialNumber: 'HIK-771822-AO',
    ipAddress: '192.168.1.151',
    port: 8000,
    macAddress: '70:B3:D5:8C:11:02',
    location: 'Portaria da Fábrica',
    department: 'Produção',
    companyId: 'tiwella-master',
    companyName: 'TIWELLA ERP',
    status: 'ONLINE',
    firmwareVersion: 'V4.2.0_build231018',
    apiKey: 'hik_isapi_sec_1029',
    token: 'tok_hik_3391',
    communicationProtocol: 'HTTPS',
    lastSyncAt: new Date().toISOString(),
    responseTimeMs: 9,
    lastPingAt: new Date().toISOString(),
    totalUsersEnrolled: 25,
    totalLogsStored: 3890
  },
  {
    id: 'DEV-003',
    name: 'Armazém & Logística (Control iD)',
    description: 'Catraca e Leitor com controle de acesso integrado iDFace',
    brand: 'Control iD',
    model: 'iDFace Pro',
    serialNumber: 'CID-554190-ST',
    ipAddress: '192.168.1.152',
    port: 80,
    macAddress: '70:B3:D5:8C:11:03',
    location: 'Acesso Armazém',
    department: 'Logística',
    companyId: 'tiwella-master',
    companyName: 'TIWELLA ERP',
    status: 'ONLINE',
    firmwareVersion: 'iDFace-v3.1.2-CID',
    apiKey: 'cid_app_key_8812',
    token: 'tok_cid_9912',
    communicationProtocol: 'REST API',
    lastSyncAt: new Date().toISOString(),
    responseTimeMs: 16,
    lastPingAt: new Date().toISOString(),
    totalUsersEnrolled: 12,
    totalLogsStored: 980
  },
  {
    id: 'DEV-004',
    name: 'Escritório Executivo (Suprema)',
    description: 'Leitor ultra-rápido BioStation 3 com biometria facial e RFID',
    brand: 'Suprema',
    model: 'BioStation 3',
    serialNumber: 'SUP-302911-EX',
    ipAddress: '192.168.1.153',
    port: 443,
    macAddress: '70:B3:D5:8C:11:04',
    location: 'Piso Executivo - 3º Andar',
    department: 'Direção',
    companyId: 'tiwella-master',
    companyName: 'TIWELLA ERP',
    status: 'ONLINE',
    firmwareVersion: 'BS3-v2.1.0-SUP',
    apiKey: 'sup_biostar_8812',
    token: 'tok_sup_1120',
    communicationProtocol: 'HTTPS',
    lastSyncAt: new Date().toISOString(),
    responseTimeMs: 7,
    lastPingAt: new Date().toISOString(),
    totalUsersEnrolled: 8,
    totalLogsStored: 450
  },
  {
    id: 'DEV-005',
    name: 'Câmera Kiosk Web (TIWELLA Native)',
    description: 'Terminal de consulta e marcação via Câmera do Computador/Kiosk',
    brand: 'Webcam AI',
    model: 'TIWELLA Web Cam AI',
    serialNumber: 'TWL-WEBCAM-01',
    ipAddress: '127.0.0.1',
    port: 3000,
    macAddress: '00:00:00:00:00:00',
    location: 'Totem RH Virtual',
    department: 'Geral',
    companyId: 'tiwella-master',
    companyName: 'TIWELLA ERP',
    status: 'ONLINE',
    firmwareVersion: 'TIWELLA-AI-Face-v2.5',
    apiKey: 'twl_internal_key',
    token: 'tok_twl_native',
    communicationProtocol: 'WebSocket',
    lastSyncAt: new Date().toISOString(),
    responseTimeMs: 4,
    lastPingAt: new Date().toISOString(),
    totalUsersEnrolled: 30,
    totalLogsStored: 2100
  }
];

export const initialBiometricProfiles: EmployeeBiometricProfile[] = [
  {
    id: 'BIO-EMP-001',
    employeeId: 'EMP-001',
    employeeCode: 'EMP-001',
    employeeName: 'Administrador',
    department: 'Administração',
    role: 'Administrador do Sistema',
    companyId: 'tiwella-master',
    status: 'ATIVO',
    rfidCardNumber: 'RFID-10029381',
    nfcTagId: 'NFC-882910',
    pinCode: '1234',
    qrCodeData: 'TIWELLA-EMP-001-QR',
    fingerprints: [
      { fingerIndex: 1, fingerName: 'Indicador Direito', qualityScore: 98, templateData: 'TMP_FING_001_A', enrolledAt: '2026-01-10' },
      { fingerIndex: 0, fingerName: 'Polegar Direito', qualityScore: 95, templateData: 'TMP_FING_001_B', enrolledAt: '2026-01-10' }
    ],
    facialTemplates: [
      { id: 'FACE-001', photoUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150', vectorData: 'VEC_FACE_001', qualityScore: 99, enrolledAt: '2026-01-10' }
    ],
    lastPunchAt: `${new Date().toISOString().split('T')[0]} 08:02:15`
  },
  {
    id: 'BIO-EMP-002',
    employeeId: 'EMP-002',
    employeeCode: 'EMP-002',
    employeeName: 'Super Admin',
    department: 'Tecnologia',
    role: 'Engenheiro de Sistemas',
    companyId: 'tiwella-master',
    status: 'ATIVO',
    rfidCardNumber: 'RFID-50012934',
    pinCode: '2026',
    fingerprints: [
      { fingerIndex: 1, fingerName: 'Indicador Direito', qualityScore: 96, templateData: 'TMP_FING_002_A', enrolledAt: '2026-02-01' }
    ],
    facialTemplates: [
      { id: 'FACE-002', photoUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150', vectorData: 'VEC_FACE_002', qualityScore: 97, enrolledAt: '2026-02-01' }
    ],
    lastPunchAt: `${new Date().toISOString().split('T')[0]} 07:58:30`
  },
  {
    id: 'BIO-EMP-003',
    employeeId: 'EMP-003',
    employeeCode: 'EMP-003',
    employeeName: 'Batista Zoldyck',
    department: 'Vendas & Operações',
    role: 'Gerente Comercial',
    companyId: 'tiwella-master',
    status: 'ATIVO',
    rfidCardNumber: 'RFID-99882211',
    pinCode: '8888',
    fingerprints: [
      { fingerIndex: 1, fingerName: 'Indicador Direito', qualityScore: 99, templateData: 'TMP_FING_003_A', enrolledAt: '2026-02-15' }
    ],
    facialTemplates: [
      { id: 'FACE-003', photoUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150', vectorData: 'VEC_FACE_003', qualityScore: 98, enrolledAt: '2026-02-15' }
    ],
    lastPunchAt: `${new Date().toISOString().split('T')[0]} 08:14:02`
  },
  {
    id: 'BIO-EMP-004',
    employeeId: 'EMP-004',
    employeeCode: 'EMP-004',
    employeeName: 'Maria Silva',
    department: 'Recursos Humanos',
    role: 'Especialista em RH',
    companyId: 'tiwella-master',
    status: 'ATIVO',
    rfidCardNumber: 'RFID-33445566',
    pinCode: '4455',
    fingerprints: [
      { fingerIndex: 1, fingerName: 'Indicador Direito', qualityScore: 94, templateData: 'TMP_FING_004_A', enrolledAt: '2026-03-01' }
    ],
    facialTemplates: [
      { id: 'FACE-004', photoUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150', vectorData: 'VEC_FACE_004', qualityScore: 96, enrolledAt: '2026-03-01' }
    ],
    lastPunchAt: `${new Date().toISOString().split('T')[0]} 08:00:10`
  },
  {
    id: 'BIO-EMP-005',
    employeeId: 'EMP-005',
    employeeCode: 'EMP-005',
    employeeName: 'Macedo Martins',
    department: 'Direção Executiva',
    role: 'CEO / Diretor Geral',
    companyId: 'tiwella-master',
    status: 'ATIVO',
    rfidCardNumber: 'RFID-11112222',
    pinCode: '9999',
    fingerprints: [
      { fingerIndex: 0, fingerName: 'Polegar Direito', qualityScore: 100, templateData: 'TMP_FING_005_A', enrolledAt: '2026-01-01' }
    ],
    facialTemplates: [
      { id: 'FACE-005', photoUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150', vectorData: 'VEC_FACE_005', qualityScore: 100, enrolledAt: '2026-01-01' }
    ],
    lastPunchAt: `${new Date().toISOString().split('T')[0]} 07:50:00`
  }
];

export const initialShiftSchedules: ShiftSchedule[] = [
  {
    id: 'SHIFT-001',
    name: 'Horário Comercial Geral (08:00 - 17:00)',
    department: 'Geral',
    entryTime: '08:00',
    breakStartTime: '12:00',
    breakEndTime: '13:00',
    exitTime: '17:00',
    graceMinutes: 15,
    workingDays: [1, 2, 3, 4, 5]
  },
  {
    id: 'SHIFT-002',
    name: 'Turno Fabril / Armazém (07:00 - 16:00)',
    department: 'Produção',
    entryTime: '07:00',
    breakStartTime: '12:00',
    breakEndTime: '13:00',
    exitTime: '16:00',
    graceMinutes: 10,
    workingDays: [1, 2, 3, 4, 5, 6]
  }
];

const todayStr = new Date().toISOString().split('T')[0];

export const initialBiometricPunchLogs: BiometricPunchLog[] = [
  {
    id: 'LOG-1001',
    companyId: 'tiwella-master',
    employeeId: 'EMP-005',
    employeeCode: 'EMP-005',
    employeeName: 'Macedo Martins',
    department: 'Direção Executiva',
    timestamp: `${todayStr}T07:50:00.000Z`,
    eventType: 'ENTRADA',
    method: 'FACIAL',
    deviceId: 'DEV-004',
    deviceName: 'Escritório Executivo (Suprema)',
    location: 'Piso Executivo',
    verificationScore: 99.8,
    status: 'VALIDO',
    isOfflineSync: false,
    ipAddress: '192.168.1.153',
    auditTrailId: 'AUD-9901',
    notes: 'Entrada pontual antes do horário.'
  },
  {
    id: 'LOG-1002',
    companyId: 'tiwella-master',
    employeeId: 'EMP-002',
    employeeCode: 'EMP-002',
    employeeName: 'Super Admin',
    department: 'Tecnologia',
    timestamp: `${todayStr}T07:58:30.000Z`,
    eventType: 'ENTRADA',
    method: 'FINGERPRINT',
    deviceId: 'DEV-001',
    deviceName: 'Recepção Principal (ZKTeco)',
    location: 'Receção Central',
    verificationScore: 98.2,
    status: 'VALIDO',
    isOfflineSync: false,
    ipAddress: '192.168.1.150',
    auditTrailId: 'AUD-9902'
  },
  {
    id: 'LOG-1003',
    companyId: 'tiwella-master',
    employeeId: 'EMP-004',
    employeeCode: 'EMP-004',
    employeeName: 'Maria Silva',
    department: 'Recursos Humanos',
    timestamp: `${todayStr}T08:00:10.000Z`,
    eventType: 'ENTRADA',
    method: 'FACIAL',
    deviceId: 'DEV-001',
    deviceName: 'Recepção Principal (ZKTeco)',
    location: 'Receção Central',
    verificationScore: 97.9,
    status: 'VALIDO',
    isOfflineSync: false,
    ipAddress: '192.168.1.150',
    auditTrailId: 'AUD-9903'
  },
  {
    id: 'LOG-1004',
    companyId: 'tiwella-master',
    employeeId: 'EMP-001',
    employeeCode: 'EMP-001',
    employeeName: 'Administrador',
    department: 'Administração',
    timestamp: `${todayStr}T08:02:15.000Z`,
    eventType: 'ENTRADA',
    method: 'FACIAL',
    deviceId: 'DEV-005',
    deviceName: 'Câmera Kiosk Web (TIWELLA Native)',
    location: 'Totem RH Virtual',
    verificationScore: 99.1,
    status: 'VALIDO',
    isOfflineSync: false,
    ipAddress: '127.0.0.1',
    auditTrailId: 'AUD-9904'
  },
  {
    id: 'LOG-1005',
    companyId: 'tiwella-master',
    employeeId: 'EMP-003',
    employeeCode: 'EMP-003',
    employeeName: 'Batista Zoldyck',
    department: 'Vendas & Operações',
    timestamp: `${todayStr}T08:18:02.000Z`,
    eventType: 'ENTRADA',
    method: 'RFID',
    deviceId: 'DEV-003',
    deviceName: 'Armazém & Logística (Control iD)',
    location: 'Acesso Armazém',
    verificationScore: 100.0,
    status: 'ATRASADO',
    isOfflineSync: false,
    ipAddress: '192.168.1.152',
    auditTrailId: 'AUD-9905',
    notes: 'Atraso de 18 min registrado no sistema.'
  }
];

export const initialBiometricOccurrences: AttendanceOccurrence[] = [
  {
    id: 'OCC-001',
    employeeId: 'EMP-003',
    employeeCode: 'EMP-003',
    employeeName: 'Batista Zoldyck',
    department: 'Vendas & Operações',
    date: todayStr,
    type: 'ATRASO',
    durationMinutes: 18,
    status: 'PENDENTE',
    justification: 'Trânsito intenso na Avenida 21 de Janeiro.',
    createdAt: new Date().toISOString()
  },
  {
    id: 'OCC-002',
    employeeId: 'EMP-002',
    employeeCode: 'EMP-002',
    employeeName: 'Super Admin',
    department: 'Tecnologia',
    date: todayStr,
    type: 'HORA_EXTRA_PENDENTE',
    durationMinutes: 90,
    status: 'APROVADO',
    justification: 'Manutenção de emergência do servidor de banco de dados.',
    approvedBy: 'Macedo Martins',
    createdAt: new Date().toISOString()
  }
];

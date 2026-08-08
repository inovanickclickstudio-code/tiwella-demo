export type BiometricBrand = 
  | 'ZKTeco' 
  | 'Hikvision' 
  | 'Suprema' 
  | 'Control iD' 
  | 'Anviz' 
  | 'Nitgen' 
  | 'FingerTech' 
  | 'Webcam AI'
  | 'Outro';

export type CommunicationProtocol = 
  | 'TCP/IP' 
  | 'UDP' 
  | 'HTTP' 
  | 'HTTPS' 
  | 'REST API' 
  | 'SDK / DLL' 
  | 'WebSocket' 
  | 'Serial USB' 
  | 'Cloud API';

export type BiometricAuthMethod = 
  | 'FINGERPRINT' 
  | 'FACIAL' 
  | 'RFID' 
  | 'NFC' 
  | 'PIN' 
  | 'QR_CODE' 
  | 'MANUAL';

export type PunchEventType = 
  | 'ENTRADA' 
  | 'SAIDA' 
  | 'ENTRADA_INTERVALO' 
  | 'SAIDA_INTERVALO' 
  | 'HORA_EXTRA' 
  | 'ENTRADA_NOTURNA' 
  | 'SAIDA_NOTURNA';

export type DeviceStatus = 'ONLINE' | 'OFFLINE' | 'SYNCING' | 'MAINTENANCE';

export interface BiometricDevice {
  id: string;
  name: string;
  description: string;
  brand: BiometricBrand;
  model: string;
  serialNumber: string;
  ipAddress: string;
  port: number;
  macAddress: string;
  location: string;
  department: string;
  companyId: string;
  companyName?: string;
  status: DeviceStatus;
  firmwareVersion: string;
  apiKey: string;
  token: string;
  communicationProtocol: CommunicationProtocol;
  lastSyncAt: string;
  responseTimeMs: number;
  lastPingAt: string;
  totalUsersEnrolled: number;
  totalLogsStored: number;
}

export interface FingerprintTemplate {
  fingerIndex: number; // 0 to 9 (0: Polegar D, 1: Indicador D, etc.)
  fingerName: string;  // e.g., "Indicador Direito"
  qualityScore: number; // 0-100%
  templateData: string; // Base64 or Hash vector
  enrolledAt: string;
}

export interface FacialTemplate {
  id: string;
  photoUrl: string;
  vectorData: string;
  qualityScore: number;
  enrolledAt: string;
}

export interface EmployeeBiometricProfile {
  id: string;
  employeeId: string;
  employeeCode: string; // e.g. EMP-001
  employeeName: string;
  department: string;
  role: string;
  companyId?: string;
  photoUrl?: string;
  fingerprints: FingerprintTemplate[];
  facialTemplates: FacialTemplate[];
  rfidCardNumber?: string;
  nfcTagId?: string;
  pinCode?: string;
  qrCodeData?: string;
  status: 'ATIVO' | 'BLOQUEADO' | 'PENDENTE_CADASTRO';
  lastPunchAt?: string;
}

export type BiometricValidationResult = 
  | 'VALIDATED_CONFIDENCE_100'
  | 'VALIDATED_CONFIDENCE_80'
  | 'REJECTED_NO_BIOMETRIC_ID'
  | 'REJECTED_TEXT_ONLY'
  | 'REJECTED_UNAUTHORIZED_DEVICE'
  | 'REJECTED_COMPANY_MISMATCH'
  | 'REJECTED_INACTIVE_USER'
  | 'REJECTED_DUPLICATE_EVENT'
  | 'REJECTED_SPOOF_SUSPECT';

export interface GatewayValidationPayload {
  employeeId?: string;
  employeeCode?: string;
  biometricId?: string; // Biometric Hash / Template vector ID
  deviceId?: string;
  machineSerialNumber?: string;
  companyId?: string;
  date?: string;
  time?: string;
  timestamp?: string;
  location?: string;
  biometricMethod?: BiometricAuthMethod;
  rawPayload?: any;
}

export interface GatewayIngestResponse {
  success: boolean;
  confidenceScore: number; // 100, 80, 0
  validationResult: BiometricValidationResult;
  message: string;
  punchLog?: BiometricPunchLog;
  auditRecord?: BiometricAuditRecord;
  rejectedReason?: string;
}

export interface BiometricPunchLog {
  id: string;
  companyId: string;
  employeeId: string;
  employeeCode: string;
  employeeName: string;
  department: string;
  timestamp: string; // ISO String
  date?: string;
  time?: string;
  eventType: PunchEventType;
  method: BiometricAuthMethod;
  deviceId: string;
  deviceName: string;
  machineSerialNumber?: string;
  location: string;
  biometricId?: string;
  verificationScore: number; // e.g. 98.5%
  confidenceScore?: number; // 100%, 80%, 0%
  validationResult?: BiometricValidationResult;
  syncState?: 'REALTIME_SYNCED' | 'OFFLINE_BACKFILLED' | 'SYNC_PENDING';
  status: 'VALIDO' | 'ATRASADO' | 'HORA_EXTRA' | 'FORA_DE_ESCALA' | 'SUSPEITO' | 'REJEITADO';
  isOfflineSync: boolean;
  ipAddress: string;
  auditTrailId?: string;
  securityHash?: string;
  notes?: string;
}

export interface AttendanceOccurrence {
  id: string;
  employeeId: string;
  employeeCode: string;
  employeeName: string;
  department: string;
  date: string;
  type: 'ATRASO' | 'FALTA_JUSTIFICADA' | 'FALTA_INJUSTIFICADA' | 'SAIDA_ANTECIPADA' | 'HORA_EXTRA_PENDENTE';
  durationMinutes: number;
  status: 'PENDENTE' | 'APROVADO' | 'REJEITADO';
  justification?: string;
  approvedBy?: string;
  createdAt: string;
}

export interface ShiftSchedule {
  id: string;
  name: string; // e.g. "Horário Geral Comercial"
  department?: string;
  entryTime: string;    // "08:00"
  breakStartTime: string; // "12:00"
  breakEndTime: string;   // "13:00"
  exitTime: string;     // "17:00"
  graceMinutes: number; // e.g. 15 min tolerance
  workingDays: number[]; // [1,2,3,4,5] (Monday to Friday)
}

export interface BiometricAuditRecord {
  id: string;
  timestamp: string;
  employeeName: string;
  action: string;
  methodUsed: BiometricAuthMethod;
  deviceId: string;
  deviceName: string;
  ipAddress: string;
  verificationResult: string;
  integrityHash: string;
}

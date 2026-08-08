import { 
  BiometricDevice, 
  BiometricPunchLog, 
  EmployeeBiometricProfile, 
  BiometricAuthMethod,
  PunchEventType 
} from '../../types/biometrics';

export interface PunchCaptureRequest {
  deviceId: string;
  employeeCodeOrId: string;
  method: BiometricAuthMethod;
  eventType: PunchEventType;
  rawScore?: number;
  ipAddress?: string;
}

export interface IBiometricProvider {
  providerName: string;
  supportedProtocols: string[];
  
  /** Test connection and ping hardware terminal */
  pingDevice(device: BiometricDevice): Promise<{ isOnline: boolean; responseTimeMs: number; firmware?: string }>;
  
  /** Push employee templates to hardware terminal memory */
  uploadUserTemplates(device: BiometricDevice, profile: EmployeeBiometricProfile): Promise<boolean>;
  
  /** Fetch offline punch records stored in terminal memory buffer */
  fetchOfflineLogs(device: BiometricDevice): Promise<BiometricPunchLog[]>;
  
  /** Process incoming raw biometric identification payload */
  authenticateAndProcess(device: BiometricDevice, request: PunchCaptureRequest): Promise<{
    success: boolean;
    verificationScore: number;
    auditHash: string;
    message: string;
  }>;
}

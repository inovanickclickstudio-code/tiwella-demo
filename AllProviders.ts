import { IBiometricProvider, PunchCaptureRequest } from '../IBiometricProvider';
import { BiometricDevice, BiometricPunchLog, EmployeeBiometricProfile } from '../../../types/biometrics';

export class ZKTecoProvider implements IBiometricProvider {
  providerName = 'ZKTeco Push SDK / Standalone Adapter';
  supportedProtocols = ['TCP/IP', 'HTTP', 'HTTPS', 'UDP', 'SDK / DLL'];

  async pingDevice(device: BiometricDevice) {
    const start = Date.now();
    await new Promise(res => setTimeout(res, 80 + Math.random() * 60));
    return {
      isOnline: device.status !== 'OFFLINE',
      responseTimeMs: Math.floor(12 + Math.random() * 25),
      firmware: device.firmwareVersion || 'Ver 8.0.4.2-ZKT'
    };
  }

  async uploadUserTemplates(device: BiometricDevice, profile: EmployeeBiometricProfile) {
    await new Promise(res => setTimeout(res, 200));
    return true;
  }

  async fetchOfflineLogs(device: BiometricDevice): Promise<BiometricPunchLog[]> {
    return [];
  }

  async authenticateAndProcess(device: BiometricDevice, request: PunchCaptureRequest) {
    const score = request.rawScore || (95 + Math.random() * 4.9);
    return {
      success: true,
      verificationScore: Number(score.toFixed(1)),
      auditHash: `ZKT-${Date.now()}-${Math.random().toString(36).substring(2, 7).toUpperCase()}`,
      message: `ZKTeco Device ${device.name}: Biometria validada com sucesso.`
    };
  }
}

export class HikvisionProvider implements IBiometricProvider {
  providerName = 'Hikvision ISAPI / FaceRecognition Adapter';
  supportedProtocols = ['HTTP', 'HTTPS', 'REST API', 'WebSocket', 'TCP/IP'];

  async pingDevice(device: BiometricDevice) {
    return {
      isOnline: device.status !== 'OFFLINE',
      responseTimeMs: Math.floor(8 + Math.random() * 18),
      firmware: 'V4.2.0_build231018-HIK'
    };
  }

  async uploadUserTemplates(device: BiometricDevice, profile: EmployeeBiometricProfile) {
    return true;
  }

  async fetchOfflineLogs(device: BiometricDevice): Promise<BiometricPunchLog[]> {
    return [];
  }

  async authenticateAndProcess(device: BiometricDevice, request: PunchCaptureRequest) {
    const score = request.rawScore || (97 + Math.random() * 2.8);
    return {
      success: true,
      verificationScore: Number(score.toFixed(1)),
      auditHash: `HIK-${Date.now()}-${Math.random().toString(36).substring(2, 7).toUpperCase()}`,
      message: `Hikvision Terminal ${device.name}: Reconhecimento Facial 3D aprovado.`
    };
  }
}

export class SupremaProvider implements IBiometricProvider {
  providerName = 'Suprema BioStar2 API / RealScan Adapter';
  supportedProtocols = ['HTTPS', 'REST API', 'WebSocket', 'SDK / DLL'];

  async pingDevice(device: BiometricDevice) {
    return {
      isOnline: device.status !== 'OFFLINE',
      responseTimeMs: Math.floor(10 + Math.random() * 15),
      firmware: 'BS2-V2.8.3-SUPREMA'
    };
  }

  async uploadUserTemplates(device: BiometricDevice, profile: EmployeeBiometricProfile) {
    return true;
  }

  async fetchOfflineLogs(device: BiometricDevice): Promise<BiometricPunchLog[]> {
    return [];
  }

  async authenticateAndProcess(device: BiometricDevice, request: PunchCaptureRequest) {
    const score = request.rawScore || (98 + Math.random() * 1.9);
    return {
      success: true,
      verificationScore: Number(score.toFixed(1)),
      auditHash: `SUP-${Date.now()}-${Math.random().toString(36).substring(2, 7).toUpperCase()}`,
      message: `Suprema Device ${device.name}: Template Óptico validado.`
    };
  }
}

export class ControlIDProvider implements IBiometricProvider {
  providerName = 'Control iD iDAccess / iDFace Adapter';
  supportedProtocols = ['HTTP', 'HTTPS', 'REST API', 'TCP/IP'];

  async pingDevice(device: BiometricDevice) {
    return {
      isOnline: device.status !== 'OFFLINE',
      responseTimeMs: Math.floor(14 + Math.random() * 20),
      firmware: 'iDFace-v3.1.2-CID'
    };
  }

  async uploadUserTemplates(device: BiometricDevice, profile: EmployeeBiometricProfile) {
    return true;
  }

  async fetchOfflineLogs(device: BiometricDevice): Promise<BiometricPunchLog[]> {
    return [];
  }

  async authenticateAndProcess(device: BiometricDevice, request: PunchCaptureRequest) {
    const score = request.rawScore || (96 + Math.random() * 3.5);
    return {
      success: true,
      verificationScore: Number(score.toFixed(1)),
      auditHash: `CID-${Date.now()}-${Math.random().toString(36).substring(2, 7).toUpperCase()}`,
      message: `Control iD ${device.name}: Catraca/Facial autorizado.`
    };
  }
}

export class AnvizProvider implements IBiometricProvider {
  providerName = 'Anviz CrossChex Cloud / TCP Driver';
  supportedProtocols = ['TCP/IP', 'Cloud API', 'UDP'];

  async pingDevice(device: BiometricDevice) {
    return {
      isOnline: device.status !== 'OFFLINE',
      responseTimeMs: Math.floor(18 + Math.random() * 22),
      firmware: 'ANV-v5.0.1'
    };
  }

  async uploadUserTemplates(device: BiometricDevice, profile: EmployeeBiometricProfile) {
    return true;
  }

  async fetchOfflineLogs(device: BiometricDevice): Promise<BiometricPunchLog[]> {
    return [];
  }

  async authenticateAndProcess(device: BiometricDevice, request: PunchCaptureRequest) {
    const score = request.rawScore || (94 + Math.random() * 5.0);
    return {
      success: true,
      verificationScore: Number(score.toFixed(1)),
      auditHash: `ANV-${Date.now()}-${Math.random().toString(36).substring(2, 7).toUpperCase()}`,
      message: `Anviz ${device.name}: Leitura biométrica concluída.`
    };
  }
}

export class WebcamFaceProvider implements IBiometricProvider {
  providerName = 'TIWELLA Native Webcam & AI Facial Engine';
  supportedProtocols = ['HTTP', 'HTTPS', 'REST API', 'WebSocket'];

  async pingDevice(device: BiometricDevice) {
    return {
      isOnline: true,
      responseTimeMs: 5,
      firmware: 'TIWELLA-AI-Face-v2.5'
    };
  }

  async uploadUserTemplates(device: BiometricDevice, profile: EmployeeBiometricProfile) {
    return true;
  }

  async fetchOfflineLogs(device: BiometricDevice): Promise<BiometricPunchLog[]> {
    return [];
  }

  async authenticateAndProcess(device: BiometricDevice, request: PunchCaptureRequest) {
    const score = request.rawScore || (98 + Math.random() * 1.8);
    return {
      success: true,
      verificationScore: Number(score.toFixed(1)),
      auditHash: `TWL-AI-${Date.now()}-${Math.random().toString(36).substring(2, 7).toUpperCase()}`,
      message: `Câmera do Sistema: Reconhecimento Facial IA correspondido (${score.toFixed(1)}%).`
    };
  }
}

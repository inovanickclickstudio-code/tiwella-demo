import { 
  BiometricBrand, 
  BiometricDevice, 
  GatewayValidationPayload, 
  BiometricAuthMethod, 
  PunchEventType 
} from '../types/biometrics';

export interface RawHardwarePayload {
  rawBody: any;
  headers?: Record<string, string>;
  sourceIp?: string;
}

export interface NormalizedAdapterOutput {
  employeeCode?: string;
  employeeId?: string;
  biometricId?: string;
  serialNumber?: string;
  macAddress?: string;
  timestamp?: string;
  authMethod?: BiometricAuthMethod;
  eventType?: PunchEventType;
  rawScore?: number;
  location?: string;
  companyId?: string;
  isOfflineBuffer?: boolean;
}

export interface BiometricAdapter {
  brandName: BiometricBrand;
  parseIncomingPayload(raw: RawHardwarePayload): NormalizedAdapterOutput;
  formatUserSyncPayload(user: { code: string; name: string; department: string; photoUrl?: string; fingerprints?: any[]; facialTemplates?: any[] }): any;
  formatRevokeAccessPayload(userCode: string): any;
  buildHeartbeatPingCommand(): any;
}

/**
 * 1. ZKTeco Adapter (Push SDK / UDP Protocol)
 */
export class ZKTecoAdapter implements BiometricAdapter {
  brandName: BiometricBrand = 'ZKTeco';

  parseIncomingPayload(raw: RawHardwarePayload): NormalizedAdapterOutput {
    const body = raw.rawBody || {};
    return {
      employeeCode: body.pin || body.user_id || body.employeeCode,
      employeeId: body.employeeId,
      biometricId: body.bio_template_id || body.fp_hash || body.face_vector_id || body.biometricId,
      serialNumber: body.sn || body.serialNumber || body.mac,
      timestamp: body.time || body.timestamp || new Date().toISOString(),
      authMethod: body.verify_type === 15 ? 'FACIAL' : body.verify_type === 1 ? 'FINGERPRINT' : body.verify_type === 2 ? 'RFID' : 'FACIAL',
      eventType: body.state === 1 ? 'SAIDA' : 'ENTRADA',
      rawScore: body.score || 99.2,
      isOfflineBuffer: body.offline === true || body.is_offline === 1
    };
  }

  formatUserSyncPayload(user: any) {
    return {
      cmd: 'SET_USER_INFO',
      PIN: user.code,
      Name: user.name,
      Dept: user.department,
      Privilege: 0,
      CardNo: user.rfidCardNumber || '',
      FaceTemplate: user.facialTemplates?.[0]?.vectorData || '',
      FpTemplates: user.fingerprints || []
    };
  }

  formatRevokeAccessPayload(userCode: string) {
    return {
      cmd: 'DELETE_USER',
      PIN: userCode,
      Action: 'BLOCK_ACCESS'
    };
  }

  buildHeartbeatPingCommand() {
    return { cmd: 'CHECK_STATUS', timestamp: Date.now() };
  }
}

/**
 * 2. Hikvision Adapter (ISAPI REST / XML)
 */
export class HikvisionAdapter implements BiometricAdapter {
  brandName: BiometricBrand = 'Hikvision';

  parseIncomingPayload(raw: RawHardwarePayload): NormalizedAdapterOutput {
    const body = raw.rawBody || {};
    const eventInfo = body.AccessControllerEvent || body;

    return {
      employeeCode: eventInfo.employeeNoString || eventInfo.cardNo || eventInfo.employeeCode,
      biometricId: eventInfo.faceModelID || eventInfo.fingerPrintID || eventInfo.biometricId,
      serialNumber: eventInfo.serialNo || eventInfo.devSerial || body.serialNumber,
      timestamp: eventInfo.time || new Date().toISOString(),
      authMethod: eventInfo.subEventType === 75 ? 'FACIAL' : eventInfo.subEventType === 38 ? 'FINGERPRINT' : 'RFID',
      eventType: eventInfo.currentVerifyMode === 'exit' ? 'SAIDA' : 'ENTRADA',
      rawScore: eventInfo.faceSimilarity ? Math.round(eventInfo.faceSimilarity * 100) : 98.8,
      isOfflineBuffer: eventInfo.storageType === 'offline'
    };
  }

  formatUserSyncPayload(user: any) {
    return {
      UserInfo: {
        employeeNo: user.code,
        name: user.name,
        userType: 'normal',
        Valid: { enable: true },
        RightPlan: [{ doorNo: 1, planTemplateNo: '1' }]
      }
    };
  }

  formatRevokeAccessPayload(userCode: string) {
    return {
      UserInfoDel: {
        EmployeeNoList: [{ employeeNo: userCode }]
      }
    };
  }

  buildHeartbeatPingCommand() {
    return { GET: '/ISAPI/System/status' };
  }
}

/**
 * 3. Suprema Adapter (BioStar API)
 */
export class SupremaAdapter implements BiometricAdapter {
  brandName: BiometricBrand = 'Suprema';

  parseIncomingPayload(raw: RawHardwarePayload): NormalizedAdapterOutput {
    const body = raw.rawBody || {};

    return {
      employeeCode: body.user_id?.code || body.user_id || body.employeeCode,
      biometricId: body.biometric_template_id || body.bs_hash || body.biometricId,
      serialNumber: body.device_id?.serial_number || body.device_id || body.serialNumber,
      timestamp: body.event_time || new Date().toISOString(),
      authMethod: body.event_code === 4096 ? 'FACIAL' : 'FINGERPRINT',
      eventType: body.door_direction === 'out' ? 'SAIDA' : 'ENTRADA',
      rawScore: body.match_score || 99.5,
      isOfflineBuffer: body.is_queued === true
    };
  }

  formatUserSyncPayload(user: any) {
    return {
      User: {
        name: user.name,
        user_id: user.code,
        department: user.department,
        access_groups: ['ALL_DOORS']
      }
    };
  }

  formatRevokeAccessPayload(userCode: string) {
    return {
      User: {
        user_id: userCode,
        status: 'DISABLED'
      }
    };
  }

  buildHeartbeatPingCommand() {
    return { action: 'PING_BIOSTAR', time: Date.now() };
  }
}

/**
 * 4. Control iD Adapter (iDFlex / iDAccess API)
 */
export class ControlIDAdapter implements BiometricAdapter {
  brandName: BiometricBrand = 'Control iD';

  parseIncomingPayload(raw: RawHardwarePayload): NormalizedAdapterOutput {
    const body = raw.rawBody || {};

    return {
      employeeCode: body.user_id || body.registration || body.employeeCode,
      biometricId: body.biometric_id || body.card_id || body.biometricId,
      serialNumber: body.device_sn || body.device_id || body.serialNumber,
      timestamp: body.time ? new Date(body.time * 1000).toISOString() : new Date().toISOString(),
      authMethod: body.portal_id === 1 ? 'FACIAL' : 'FINGERPRINT',
      eventType: body.event === 1 ? 'ENTRADA' : 'SAIDA',
      rawScore: 99.0,
      isOfflineBuffer: body.pending_offline === true
    };
  }

  formatUserSyncPayload(user: any) {
    return {
      object: 'users',
      values: [{ id: user.code, name: user.name, registration: user.code }]
    };
  }

  formatRevokeAccessPayload(userCode: string) {
    return {
      object: 'users',
      where: { users: { id: userCode } },
      values: { blocked: 1 }
    };
  }

  buildHeartbeatPingCommand() {
    return { action: 'get_status' };
  }
}

/**
 * 5. Anviz Adapter (C2 / TCP Protocol)
 */
export class AnvizAdapter implements BiometricAdapter {
  brandName: BiometricBrand = 'Anviz';

  parseIncomingPayload(raw: RawHardwarePayload): NormalizedAdapterOutput {
    const body = raw.rawBody || {};

    return {
      employeeCode: body.EmployeeCode || body.UserCode || body.employeeCode,
      biometricId: body.BioDataId || body.TemplateVector || body.biometricId,
      serialNumber: body.DeviceSN || body.serialNumber,
      timestamp: body.RecordTime || new Date().toISOString(),
      authMethod: body.RecordType === 1 ? 'FINGERPRINT' : 'RFID',
      eventType: body.Direction === 1 ? 'SAIDA' : 'ENTRADA',
      rawScore: 98.5,
      isOfflineBuffer: body.IsOfflineLog === 1
    };
  }

  formatUserSyncPayload(user: any) {
    return {
      Header: { Command: 'ADD_EMPLOYEE' },
      Data: { Code: user.code, Name: user.name, Dept: user.department }
    };
  }

  formatRevokeAccessPayload(userCode: string) {
    return {
      Header: { Command: 'DELETE_EMPLOYEE' },
      Data: { Code: userCode }
    };
  }

  buildHeartbeatPingCommand() {
    return { Command: 'QUERY_STATE' };
  }
}

/**
 * Adapter Factory
 */
export class BiometricAdapterFactory {
  private static adapters: Map<BiometricBrand, BiometricAdapter> = new Map<BiometricBrand, BiometricAdapter>([
    ['ZKTeco', new ZKTecoAdapter() as BiometricAdapter],
    ['Hikvision', new HikvisionAdapter() as BiometricAdapter],
    ['Suprema', new SupremaAdapter() as BiometricAdapter],
    ['Control iD', new ControlIDAdapter() as BiometricAdapter],
    ['Anviz', new AnvizAdapter() as BiometricAdapter],
  ]);

  public static getAdapter(brand: BiometricBrand): BiometricAdapter {
    return this.adapters.get(brand) || new ZKTecoAdapter();
  }
}

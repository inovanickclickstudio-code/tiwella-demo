import { IBiometricProvider, PunchCaptureRequest } from './IBiometricProvider';
import { 
  ZKTecoProvider, 
  HikvisionProvider, 
  SupremaProvider, 
  ControlIDProvider, 
  AnvizProvider, 
  WebcamFaceProvider 
} from './providers/AllProviders';
import { BiometricDevice, BiometricPunchLog, BiometricBrand } from '../../types/biometrics';

export class BiometricIntegrationLayer {
  private static instance: BiometricIntegrationLayer;
  private providers: Map<BiometricBrand, IBiometricProvider> = new Map();

  private constructor() {
    this.providers.set('ZKTeco', new ZKTecoProvider());
    this.providers.set('Hikvision', new HikvisionProvider());
    this.providers.set('Suprema', new SupremaProvider());
    this.providers.set('Control iD', new ControlIDProvider());
    this.providers.set('Anviz', new AnvizProvider());
    this.providers.set('Webcam AI', new WebcamFaceProvider());
    this.providers.set('Nitgen', new ZKTecoProvider()); // Compatible fallback
    this.providers.set('FingerTech', new ZKTecoProvider());
    this.providers.set('Outro', new ZKTecoProvider());
  }

  public static getInstance(): BiometricIntegrationLayer {
    if (!BiometricIntegrationLayer.instance) {
      BiometricIntegrationLayer.instance = new BiometricIntegrationLayer();
    }
    return BiometricIntegrationLayer.instance;
  }

  public getProvider(brand: BiometricBrand): IBiometricProvider {
    return this.providers.get(brand) || this.providers.get('ZKTeco')!;
  }

  /** Ping a terminal device using its respective brand driver */
  public async pingDevice(device: BiometricDevice) {
    const provider = this.getProvider(device.brand);
    return await provider.pingDevice(device);
  }

  /** Process punch request through driver pipeline */
  public async processPunch(device: BiometricDevice, request: PunchCaptureRequest) {
    const provider = this.getProvider(device.brand);
    return await provider.authenticateAndProcess(device, request);
  }
}

export const biometricIntegrationLayer = BiometricIntegrationLayer.getInstance();

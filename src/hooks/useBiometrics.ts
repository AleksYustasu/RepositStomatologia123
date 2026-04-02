import { useState, useEffect, useCallback } from 'react';
import * as LocalAuthentication from 'expo-local-authentication';

type BiometricType = 'face-id' | 'touch-id' | 'iris' | 'none';

interface UseBiometricsReturn {
  isAvailable: boolean;
  biometricType: BiometricType;
  isEnrolled: boolean;
  authenticate: (promptMessage?: string) => Promise<boolean>;
  checkAvailability: () => Promise<boolean>;
  getType: () => BiometricType;
}

export function useBiometrics(): UseBiometricsReturn {
  const [isAvailable, setIsAvailable] = useState(false);
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [biometricType, setBiometricType] = useState<BiometricType>('none');

  const mapAuthenticationType = useCallback(
    (types: LocalAuthentication.AuthenticationType[]): BiometricType => {
      if (types.includes(LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION)) {
        return 'face-id';
      }
      if (types.includes(LocalAuthentication.AuthenticationType.FINGERPRINT)) {
        return 'touch-id';
      }
      if (types.includes(LocalAuthentication.AuthenticationType.IRIS)) {
        return 'iris';
      }
      return 'none';
    },
    [],
  );

  const checkAvailability = useCallback(async (): Promise<boolean> => {
    try {
      const compatible = await LocalAuthentication.hasHardwareAsync();
      setIsAvailable(compatible);

      if (!compatible) {
        setBiometricType('none');
        setIsEnrolled(false);
        return false;
      }

      const enrolled = await LocalAuthentication.isEnrolledAsync();
      setIsEnrolled(enrolled);

      const types = await LocalAuthentication.supportedAuthenticationTypesAsync();
      const detectedType = mapAuthenticationType(types);
      setBiometricType(detectedType);

      return compatible && enrolled;
    } catch {
      setIsAvailable(false);
      setIsEnrolled(false);
      setBiometricType('none');
      return false;
    }
  }, [mapAuthenticationType]);

  useEffect(() => {
    checkAvailability();
  }, [checkAvailability]);

  const authenticate = useCallback(
    async (promptMessage: string = 'Authenticate to continue'): Promise<boolean> => {
      if (!isAvailable || !isEnrolled) {
        return false;
      }

      try {
        const result = await LocalAuthentication.authenticateAsync({
          promptMessage,
          cancelLabel: 'Cancel',
          disableDeviceFallback: false,
          fallbackLabel: 'Use passcode',
        });

        return result.success;
      } catch {
        return false;
      }
    },
    [isAvailable, isEnrolled],
  );

  const getType = useCallback((): BiometricType => {
    return biometricType;
  }, [biometricType]);

  return {
    isAvailable,
    biometricType,
    isEnrolled,
    authenticate,
    checkAvailability,
    getType,
  };
}

export default useBiometrics;

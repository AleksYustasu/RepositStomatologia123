import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors } from '@/constants/colors';
import { FontSize, FontWeight } from '@/constants/fonts';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import { useAuth } from '@/hooks/useAuth';

type LoginStep = 'phone' | 'otp';

const OTP_LENGTH = 4;
const COUNTDOWN_SECONDS = 60;

export default function LoginScreen() {
  const { t } = useTranslation();
  const { loginWithOtp, loginWithBiometrics, biometricAvailable, biometricEnabled, isLoading } = useAuth();

  const [step, setStep] = useState<LoginStep>('phone');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState<string[]>(Array(OTP_LENGTH).fill(''));
  const [countdown, setCountdown] = useState(0);
  const [loading, setLoading] = useState(false);

  const otpRefs = useRef<(TextInput | null)[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, []);

  const startCountdown = useCallback(() => {
    setCountdown(COUNTDOWN_SECONDS);
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    timerRef.current = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          if (timerRef.current) {
            clearInterval(timerRef.current);
            timerRef.current = null;
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  }, []);

  const handleSendCode = useCallback(() => {
    if (!phone || phone.length < 10) return;
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setStep('otp');
      startCountdown();
      setTimeout(() => {
        otpRefs.current[0]?.focus();
      }, 100);
    }, 1000);
  }, [phone, startCountdown]);

  const handleOtpChange = useCallback(
    (text: string, index: number) => {
      const newOtp = [...otp];
      newOtp[index] = text;
      setOtp(newOtp);

      if (text && index < OTP_LENGTH - 1) {
        otpRefs.current[index + 1]?.focus();
      }

      if (newOtp.every((digit) => digit !== '') && newOtp.join('').length === OTP_LENGTH) {
        handleVerifyOtp(newOtp.join(''));
      }
    },
    [otp],
  );

  const handleOtpKeyPress = useCallback(
    (key: string, index: number) => {
      if (key === 'Backspace' && !otp[index] && index > 0) {
        otpRefs.current[index - 1]?.focus();
      }
    },
    [otp],
  );

  const handleVerifyOtp = useCallback(
    async (otpCode: string) => {
      setLoading(true);
      try {
        const rawPhone = phone.replace(/\D/g, '');
        await loginWithOtp(rawPhone, otpCode);
        router.replace('/(tabs)');
      } catch {
        setOtp(Array(OTP_LENGTH).fill(''));
        otpRefs.current[0]?.focus();
      } finally {
        setLoading(false);
      }
    },
    [phone, loginWithOtp],
  );

  const handleResendCode = useCallback(() => {
    setOtp(Array(OTP_LENGTH).fill(''));
    startCountdown();
  }, [startCountdown]);

  const handleBiometricLogin = useCallback(async () => {
    setLoading(true);
    try {
      const success = await loginWithBiometrics();
      if (success) {
        router.replace('/(tabs)');
      }
    } catch {
      // Biometric login failed
    } finally {
      setLoading(false);
    }
  }, [loginWithBiometrics]);

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.logoContainer}>
            <View style={styles.logoIcon}>
              <Ionicons name="medical" size={48} color={Colors.primary} />
            </View>
            <Text style={styles.appName}>{t('common.appName', 'DentalClinic')}</Text>
          </View>

          {step === 'phone' && (
            <View style={styles.formContainer}>
              <Text style={styles.title}>{t('auth.login', 'Войти')}</Text>
              <Input
                label={t('auth.phone', 'Номер телефона')}
                type="phone"
                value={phone}
                onChangeText={setPhone}
                placeholder="+7 (___) ___-__-__"
                iconLeft="call-outline"
              />
              <Button
                title={t('auth.getCode', 'Получить код')}
                onPress={handleSendCode}
                loading={loading || isLoading}
                disabled={phone.replace(/\D/g, '').length < 11}
                fullWidth
                size="lg"
              />

              {biometricAvailable && biometricEnabled && (
                <Pressable style={styles.biometricButton} onPress={handleBiometricLogin}>
                  <Ionicons name="finger-print-outline" size={28} color={Colors.primary} />
                  <Text style={styles.biometricText}>
                    {t('auth.biometricLogin', 'Войти по биометрии')}
                  </Text>
                </Pressable>
              )}
            </View>
          )}

          {step === 'otp' && (
            <View style={styles.formContainer}>
              <Text style={styles.title}>{t('auth.otp', 'Код подтверждения')}</Text>
              <Text style={styles.subtitle}>
                {t('auth.otpSent', { phone, defaultValue: 'Код отправлен на номер {{phone}}' })}
              </Text>

              <View style={styles.otpContainer}>
                {Array.from({ length: OTP_LENGTH }).map((_, index) => (
                  <TextInput
                    key={index}
                    ref={(ref) => {
                      otpRefs.current[index] = ref;
                    }}
                    style={[
                      styles.otpInput,
                      otp[index] ? styles.otpInputFilled : null,
                    ]}
                    value={otp[index]}
                    onChangeText={(text) => handleOtpChange(text.replace(/\D/g, '').slice(-1), index)}
                    onKeyPress={({ nativeEvent }) => handleOtpKeyPress(nativeEvent.key, index)}
                    keyboardType="number-pad"
                    maxLength={1}
                    selectTextOnFocus
                    textContentType="oneTimeCode"
                  />
                ))}
              </View>

              {countdown > 0 ? (
                <Text style={styles.countdownText}>
                  {t('auth.resendIn', { seconds: countdown, defaultValue: 'Отправить повторно через {{seconds}} сек' })}
                </Text>
              ) : (
                <Pressable onPress={handleResendCode}>
                  <Text style={styles.resendText}>
                    {t('auth.resendCode', 'Отправить повторно')}
                  </Text>
                </Pressable>
              )}

              <Pressable onPress={() => setStep('phone')} style={styles.backToPhone}>
                <Ionicons name="arrow-back" size={18} color={Colors.primary} />
                <Text style={styles.backToPhoneText}>{t('common.back', 'Назад')}</Text>
              </Pressable>
            </View>
          )}

          <View style={styles.bottomLink}>
            <Text style={styles.bottomLinkText}>
              {t('auth.noAccount', 'Нет аккаунта?')}{' '}
            </Text>
            <Pressable onPress={() => router.push('/(auth)/register')}>
              <Text style={styles.bottomLinkAction}>
                {t('auth.register', 'Регистрация')}
              </Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 40,
    paddingBottom: 24,
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 40,
  },
  logoIcon: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: Colors.primarySurface,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  appName: {
    fontSize: FontSize['3xl'],
    fontWeight: FontWeight.bold,
    color: Colors.text,
  },
  formContainer: {
    flex: 1,
  },
  title: {
    fontSize: FontSize['2xl'],
    fontWeight: FontWeight.bold,
    color: Colors.text,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
    marginBottom: 24,
  },
  otpContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
    marginBottom: 24,
    marginTop: 8,
  },
  otpInput: {
    width: 56,
    height: 56,
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: 12,
    textAlign: 'center',
    fontSize: FontSize['2xl'],
    fontWeight: FontWeight.bold,
    color: Colors.text,
    backgroundColor: Colors.surface,
  },
  otpInputFilled: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primarySurface,
  },
  countdownText: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: 16,
  },
  resendText: {
    fontSize: FontSize.md,
    color: Colors.primary,
    fontWeight: FontWeight.semibold,
    textAlign: 'center',
    marginBottom: 16,
  },
  backToPhone: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
    gap: 4,
  },
  backToPhoneText: {
    fontSize: FontSize.md,
    color: Colors.primary,
    fontWeight: FontWeight.medium,
  },
  biometricButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 24,
    padding: 12,
    gap: 8,
  },
  biometricText: {
    fontSize: FontSize.md,
    color: Colors.primary,
    fontWeight: FontWeight.medium,
  },
  bottomLink: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 24,
    paddingVertical: 16,
  },
  bottomLinkText: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
  },
  bottomLinkAction: {
    fontSize: FontSize.md,
    color: Colors.primary,
    fontWeight: FontWeight.semibold,
  },
});

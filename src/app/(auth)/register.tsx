import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  KeyboardAvoidingView,
  Platform,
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

export default function RegisterScreen() {
  const { t } = useTranslation();
  const { registerUser, isLoading } = useAuth();

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = useCallback((): boolean => {
    const newErrors: Record<string, string> = {};

    if (!firstName.trim()) {
      newErrors.firstName = t('validation.nameRequired', 'Введите имя');
    }
    if (!lastName.trim()) {
      newErrors.lastName = t('validation.nameRequired', 'Введите имя');
    }
    if (phone.replace(/\D/g, '').length < 11) {
      newErrors.phone = t('validation.phoneInvalid', 'Неверный формат номера');
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = t('validation.emailInvalid', 'Неверный формат email');
    }
    if (!password || password.length < 6) {
      newErrors.password = t('validation.nameInvalid', 'Пароль должен быть не менее 6 символов');
    }
    if (password !== confirmPassword) {
      newErrors.confirmPassword = t('validation.nameInvalid', 'Пароли не совпадают');
    }
    if (!agreeTerms) {
      newErrors.terms = t('auth.agreeTerms', 'Необходимо согласиться с условиями');
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [firstName, lastName, phone, email, password, confirmPassword, agreeTerms, t]);

  const handleRegister = useCallback(async () => {
    if (!validate()) return;

    try {
      await registerUser({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        phone: phone.replace(/\D/g, ''),
        email: email.trim(),
        password,
        dateOfBirth: dateOfBirth || undefined,
      } as any);
      router.replace('/(tabs)');
    } catch {
      // Error handled by store
    }
  }, [validate, registerUser, firstName, lastName, phone, email, password, dateOfBirth]);

  const formatDateInput = useCallback((text: string) => {
    const digits = text.replace(/\D/g, '');
    let formatted = '';
    if (digits.length > 0) {
      formatted = digits.substring(0, 2);
    }
    if (digits.length > 2) {
      formatted += '.' + digits.substring(2, 4);
    }
    if (digits.length > 4) {
      formatted += '.' + digits.substring(4, 8);
    }
    setDateOfBirth(formatted);
  }, []);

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
          <View style={styles.header}>
            <Pressable onPress={() => router.back()} style={styles.backButton}>
              <Ionicons name="arrow-back" size={24} color={Colors.text} />
            </Pressable>
            <Text style={styles.title}>{t('auth.register', 'Регистрация')}</Text>
            <View style={styles.backButton} />
          </View>

          <Input
            label={t('auth.firstName', 'Имя')}
            value={firstName}
            onChangeText={setFirstName}
            placeholder={t('auth.firstName', 'Имя')}
            iconLeft="person-outline"
            error={errors.firstName}
          />

          <Input
            label={t('auth.lastName', 'Фамилия')}
            value={lastName}
            onChangeText={setLastName}
            placeholder={t('auth.lastName', 'Фамилия')}
            iconLeft="person-outline"
            error={errors.lastName}
          />

          <Input
            label={t('auth.phone', 'Номер телефона')}
            type="phone"
            value={phone}
            onChangeText={setPhone}
            placeholder="+7 (___) ___-__-__"
            iconLeft="call-outline"
            error={errors.phone}
          />

          <Input
            label={t('auth.email', 'Электронная почта')}
            type="email"
            value={email}
            onChangeText={setEmail}
            placeholder="email@example.com"
            iconLeft="mail-outline"
            error={errors.email}
          />

          <Input
            label={t('auth.password', 'Пароль')}
            type="password"
            value={password}
            onChangeText={setPassword}
            placeholder={t('auth.password', 'Пароль')}
            iconLeft="lock-closed-outline"
            error={errors.password}
          />

          <Input
            label={t('auth.password', 'Подтвердите пароль')}
            type="password"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            placeholder={t('auth.password', 'Подтвердите пароль')}
            iconLeft="lock-closed-outline"
            error={errors.confirmPassword}
          />

          <Input
            label={t('auth.dateOfBirth', 'Дата рождения')}
            value={dateOfBirth}
            onChangeText={formatDateInput}
            placeholder="ДД.ММ.ГГГГ"
            iconLeft="calendar-outline"
            keyboardType="number-pad"
            maxLength={10}
          />

          <Pressable
            style={styles.checkboxRow}
            onPress={() => setAgreeTerms(!agreeTerms)}
          >
            <View style={[styles.checkbox, agreeTerms && styles.checkboxChecked]}>
              {agreeTerms && (
                <Ionicons name="checkmark" size={16} color={Colors.white} />
              )}
            </View>
            <Text style={[styles.checkboxLabel, errors.terms ? styles.checkboxError : null]}>
              {t('auth.agreeTerms', 'Нажимая "Регистрация", вы соглашаетесь с условиями использования')}
            </Text>
          </Pressable>

          <Button
            title={t('auth.register', 'Зарегистрироваться')}
            onPress={handleRegister}
            loading={isLoading}
            fullWidth
            size="lg"
            style={styles.registerButton}
          />

          <View style={styles.bottomLink}>
            <Text style={styles.bottomLinkText}>
              {t('auth.haveAccount', 'Уже есть аккаунт?')}{' '}
            </Text>
            <Pressable onPress={() => router.push('/(auth)/login')}>
              <Text style={styles.bottomLinkAction}>
                {t('auth.login', 'Войти')}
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
    paddingHorizontal: 24,
    paddingTop: 8,
    paddingBottom: 32,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 24,
    paddingVertical: 8,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: FontSize['2xl'],
    fontWeight: FontWeight.bold,
    color: Colors.text,
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 24,
    gap: 12,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: Colors.border,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 2,
  },
  checkboxChecked: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  checkboxLabel: {
    flex: 1,
    fontSize: FontSize.md,
    color: Colors.textSecondary,
    lineHeight: 20,
  },
  checkboxError: {
    color: Colors.error,
  },
  registerButton: {
    marginBottom: 16,
  },
  bottomLink: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 8,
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

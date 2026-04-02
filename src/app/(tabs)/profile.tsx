import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Switch,
  Modal,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors } from '@/constants/colors';
import { FontSize, FontWeight } from '@/constants/fonts';
import Button from '@/components/ui/Button';
import { useAuth } from '@/hooks/useAuth';
import { router } from 'expo-router';

interface LanguageOption {
  code: string;
  name: string;
}

const LANGUAGES: LanguageOption[] = [
  { code: 'ru', name: 'Русский' },
  { code: 'en', name: 'English' },
  { code: 'zh-Hans', name: '简体中文' },
  { code: 'zh-Hant', name: '繁體中文' },
  { code: 'ar', name: 'العربية' },
];

export default function ProfileScreen() {
  const { t } = useTranslation();
  const {
    user,
    language,
    biometricEnabled,
    logoutUser,
    changeLanguage,
    toggleBiometrics,
  } = useAuth();

  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [showLanguagePicker, setShowLanguagePicker] = useState(false);

  const userName = user
    ? `${user.firstName || ''} ${user.lastName || ''}`.trim()
    : t('common.appName', 'DentalClinic');
  const userPhone = user?.phone || '+7 (900) 123-45-67';

  const currentLanguageName =
    LANGUAGES.find((l) => l.code === language)?.name || 'Русский';

  const handleLogout = useCallback(async () => {
    await logoutUser();
    router.replace('/(auth)/login');
  }, [logoutUser]);

  const handleLanguageSelect = useCallback(
    async (code: string) => {
      await changeLanguage(code as any);
      setShowLanguagePicker(false);
    },
    [changeLanguage],
  );

  const renderInfoRow = useCallback(
    (label: string, value: string) => (
      <Pressable style={styles.infoRow}>
        <Text style={styles.infoLabel}>{label}</Text>
        <View style={styles.infoRight}>
          <Text style={styles.infoValue}>{value}</Text>
          <Ionicons
            name="chevron-forward"
            size={18}
            color={Colors.textTertiary}
          />
        </View>
      </Pressable>
    ),
    [],
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.profileHeader}>
          <View style={styles.avatarLarge}>
            <Text style={styles.avatarLargeText}>
              {(user?.firstName?.[0] || 'D').toUpperCase()}
              {(user?.lastName?.[0] || 'C').toUpperCase()}
            </Text>
          </View>
          <Text style={styles.userName}>{userName}</Text>
          <Text style={styles.userPhone}>{userPhone}</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            {t('profile.personalInfo', 'Личные данные')}
          </Text>
          <View style={styles.sectionCard}>
            {renderInfoRow(
              t('auth.firstName', 'Имя'),
              user?.firstName || '-',
            )}
            <View style={styles.divider} />
            {renderInfoRow(
              t('auth.phone', 'Телефон'),
              userPhone,
            )}
            <View style={styles.divider} />
            {renderInfoRow(
              t('auth.email', 'Email'),
              user?.email || '-',
            )}
            <View style={styles.divider} />
            {renderInfoRow(
              t('auth.dateOfBirth', 'Дата рождения'),
              user?.dateOfBirth || '-',
            )}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            {t('profile.settings', 'Настройки')}
          </Text>
          <View style={styles.sectionCard}>
            <View style={styles.settingRow}>
              <Text style={styles.settingLabel}>
                {t('profile.pushNotifications', 'Уведомления')}
              </Text>
              <Switch
                value={notificationsEnabled}
                onValueChange={setNotificationsEnabled}
                trackColor={{
                  false: Colors.border,
                  true: Colors.primaryLight,
                }}
                thumbColor={
                  notificationsEnabled ? Colors.primary : Colors.white
                }
              />
            </View>
            <View style={styles.divider} />
            <View style={styles.settingRow}>
              <Text style={styles.settingLabel}>
                {t('profile.biometrics', 'Вход по биометрии')}
              </Text>
              <Switch
                value={biometricEnabled}
                onValueChange={toggleBiometrics}
                trackColor={{
                  false: Colors.border,
                  true: Colors.primaryLight,
                }}
                thumbColor={
                  biometricEnabled ? Colors.primary : Colors.white
                }
              />
            </View>
            <View style={styles.divider} />
            <Pressable
              style={styles.settingRow}
              onPress={() => setShowLanguagePicker(true)}
            >
              <Text style={styles.settingLabel}>
                {t('profile.language', 'Язык')}
              </Text>
              <View style={styles.infoRight}>
                <Text style={styles.infoValue}>{currentLanguageName}</Text>
                <Ionicons
                  name="chevron-forward"
                  size={18}
                  color={Colors.textTertiary}
                />
              </View>
            </Pressable>
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionCard}>
            <View style={styles.settingRow}>
              <Text style={styles.settingLabel}>
                {t('profile.about', 'О приложении')}
              </Text>
              <Text style={styles.infoValue}>
                {t('profile.version', {
                  version: '1.0.0',
                  defaultValue: 'Версия 1.0.0',
                })}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.logoutContainer}>
          <Button
            title={t('auth.logout', 'Выйти')}
            onPress={handleLogout}
            variant="danger"
            fullWidth
            size="lg"
          />
        </View>

        <View style={styles.bottomSpacer} />
      </ScrollView>

      <Modal
        visible={showLanguagePicker}
        transparent
        animationType="slide"
        onRequestClose={() => setShowLanguagePicker(false)}
      >
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setShowLanguagePicker(false)}
        >
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {t('profile.selectLanguage', 'Выбрать язык')}
              </Text>
              <Pressable onPress={() => setShowLanguagePicker(false)}>
                <Ionicons
                  name="close"
                  size={24}
                  color={Colors.text}
                />
              </Pressable>
            </View>
            {LANGUAGES.map((lang) => (
              <Pressable
                key={lang.code}
                style={styles.languageOption}
                onPress={() => handleLanguageSelect(lang.code)}
              >
                <Text
                  style={[
                    styles.languageOptionText,
                    language === lang.code && styles.languageOptionTextActive,
                  ]}
                >
                  {lang.name}
                </Text>
                {language === lang.code && (
                  <Ionicons
                    name="checkmark"
                    size={22}
                    color={Colors.primary}
                  />
                )}
              </Pressable>
            ))}
          </View>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.surface,
  },
  scrollContent: {
    paddingTop: 16,
  },
  profileHeader: {
    alignItems: 'center',
    paddingVertical: 20,
    paddingHorizontal: 20,
  },
  avatarLarge: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: Colors.primarySurface,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  avatarLargeText: {
    fontSize: FontSize['3xl'],
    fontWeight: FontWeight.bold,
    color: Colors.primary,
  },
  userName: {
    fontSize: FontSize.xl,
    fontWeight: FontWeight.bold,
    color: Colors.text,
    marginBottom: 4,
  },
  userPhone: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
  },
  section: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semibold,
    color: Colors.textSecondary,
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  sectionCard: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    ...Colors.cardShadow,
    overflow: 'hidden',
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  infoLabel: {
    fontSize: FontSize.base,
    color: Colors.text,
  },
  infoRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  infoValue: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.borderLight,
    marginLeft: 16,
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  settingLabel: {
    fontSize: FontSize.base,
    color: Colors.text,
  },
  logoutContainer: {
    paddingHorizontal: 20,
    marginTop: 8,
  },
  bottomSpacer: {
    height: 120,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: Colors.overlay,
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: Colors.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingBottom: 40,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  modalTitle: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    color: Colors.text,
  },
  languageOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  languageOptionText: {
    fontSize: FontSize.base,
    color: Colors.text,
  },
  languageOptionTextActive: {
    color: Colors.primary,
    fontWeight: FontWeight.semibold,
  },
});

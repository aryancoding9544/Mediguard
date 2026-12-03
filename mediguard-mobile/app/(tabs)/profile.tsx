import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  Linking,
  ActivityIndicator,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Constants from 'expo-constants';
import { Feather, MaterialCommunityIcons, Ionicons } from '@expo/vector-icons';
import { Colors } from '../../constants/Colors';
import { useProfileStore } from '../../store/useProfileStore';
import { useOrdersStore } from '../../store/useOrdersStore';
import {
  checkBackendHealth,
  PRIVACY_POLICY_URL,
  TERMS_URL,
} from '../../services/api';
import { MedicalDisclaimerModal } from '../../components/common/MedicalDisclaimerModal';

export default function ProfileScreen() {
  const { name, location, updateProfile, resetProfile, acceptDisclaimer } =
    useProfileStore();
  const { orders, clearAllOrders } = useOrdersStore();

  const [editModalVisible, setEditModalVisible] = useState(false);
  const [draftName, setDraftName] = useState(name);
  const [draftLocation, setDraftLocation] = useState(location);
  const [disclaimerVisible, setDisclaimerVisible] = useState(false);

  const [checkingHealth, setCheckingHealth] = useState(false);
  const [healthStatus, setHealthStatus] = useState<'unknown' | 'online' | 'offline'>('unknown');

  useEffect(() => {
    setDraftName(name);
    setDraftLocation(location);
  }, [name, location]);

  const appVersion = Constants.expoConfig?.version || '1.0.0';

  const handleSaveProfile = async () => {
    await updateProfile(draftName, draftLocation);
    setEditModalVisible(false);
  };

  const handleCheckServer = async () => {
    setCheckingHealth(true);
    const res = await checkBackendHealth(15000);
    setHealthStatus(res.ok ? 'online' : 'offline');
    setCheckingHealth(false);
    Alert.alert(
      res.ok ? 'Service Online' : 'Service Unreachable',
      res.ok
        ? 'MediGuard AI Vision and Consultation services are connected and ready.'
        : 'Could not reach MediGuard servers right now. Please check your internet connection.'
    );
  };

  const handleDeleteAllData = () => {
    Alert.alert(
      'Delete All My Data',
      'This will permanently delete all saved prescription scans, medicine verification audits, local photos, and reset your profile on this device. This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete Everything',
          style: 'destructive',
          onPress: async () => {
            await clearAllOrders();
            await resetProfile();
            await acceptDisclaimer();
            Alert.alert(
              'Data Deleted',
              'All locally stored scans, images, and profile details have been permanently removed from this device.'
            );
          },
        },
      ]
    );
  };

  const openUrl = async (url: string, fallbackTitle: string) => {
    try {
      await Linking.openURL(url);
    } catch {
      Alert.alert(fallbackTitle, `Visit: ${url}`);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.title}>Profile &amp; Settings</Text>
        </View>

        {/* Profile Card */}
        <View style={styles.profileCard}>
          <View style={styles.avatarCircle}>
            <Feather name="user" size={32} color={Colors.tealDark} />
          </View>
          <View style={styles.profileInfo}>
            <Text style={styles.name} numberOfLines={1}>
              {name}
            </Text>
            <Text style={styles.subtitle} numberOfLines={1}>
              {location}
            </Text>
            <Text style={styles.recordsCount}>
              {orders.length} saved {orders.length === 1 ? 'record' : 'records'} on device
            </Text>
          </View>
          <TouchableOpacity
            style={styles.editBtn}
            activeOpacity={0.75}
            onPress={() => {
              setDraftName(name);
              setDraftLocation(location);
              setEditModalVisible(true);
            }}
          >
            <Feather name="edit-2" size={16} color={Colors.charcoal} />
          </TouchableOpacity>
        </View>

        {/* Safety & Legal Section */}
        <Text style={styles.sectionHeader}>SAFETY &amp; LEGAL</Text>
        <View style={styles.menuCard}>
          <TouchableOpacity
            style={styles.menuRow}
            activeOpacity={0.75}
            onPress={() => setDisclaimerVisible(true)}
          >
            <View style={[styles.menuIcon, { backgroundColor: '#FFFBEB' }]}>
              <Feather name="alert-triangle" size={18} color={Colors.warningAmber} />
            </View>
            <View style={styles.menuTextCol}>
              <Text style={styles.menuTitle}>Medical &amp; AI Disclaimer</Text>
              <Text style={styles.menuSub}>Important safety guidance &amp; limitations</Text>
            </View>
            <Feather name="chevron-right" size={18} color={Colors.textMuted} />
          </TouchableOpacity>

          <View style={styles.rowDivider} />

          <TouchableOpacity
            style={styles.menuRow}
            activeOpacity={0.75}
            onPress={() => openUrl(PRIVACY_POLICY_URL, 'Privacy Policy')}
          >
            <View style={[styles.menuIcon, { backgroundColor: Colors.mintBg }]}>
              <Feather name="shield" size={18} color={Colors.tealDark} />
            </View>
            <View style={styles.menuTextCol}>
              <Text style={styles.menuTitle}>Privacy Policy</Text>
              <Text style={styles.menuSub}>How camera photos &amp; queries are handled</Text>
            </View>
            <Feather name="external-link" size={16} color={Colors.textMuted} />
          </TouchableOpacity>

          <View style={styles.rowDivider} />

          <TouchableOpacity
            style={styles.menuRow}
            activeOpacity={0.75}
            onPress={() => openUrl(TERMS_URL, 'Terms of Use')}
          >
            <View style={[styles.menuIcon, { backgroundColor: '#EFF6FF' }]}>
              <Feather name="file-text" size={18} color="#2563EB" />
            </View>
            <View style={styles.menuTextCol}>
              <Text style={styles.menuTitle}>Terms of Use</Text>
              <Text style={styles.menuSub}>Informational service terms</Text>
            </View>
            <Feather name="external-link" size={16} color={Colors.textMuted} />
          </TouchableOpacity>
        </View>

        {/* System & Data Section */}
        <Text style={styles.sectionHeader}>DATA &amp; SUPPORT</Text>
        <View style={styles.menuCard}>
          <TouchableOpacity
            style={styles.menuRow}
            activeOpacity={0.75}
            onPress={handleCheckServer}
            disabled={checkingHealth}
          >
            <View style={[styles.menuIcon, { backgroundColor: '#F0FDF4' }]}>
              <MaterialCommunityIcons name="server-network" size={18} color={Colors.successGreen} />
            </View>
            <View style={styles.menuTextCol}>
              <Text style={styles.menuTitle}>Check AI Service Status</Text>
              <Text style={styles.menuSub}>
                {healthStatus === 'online'
                  ? 'Connected & healthy'
                  : healthStatus === 'offline'
                  ? 'Currently unreachable'
                  : 'Tap to test connection'}
              </Text>
            </View>
            {checkingHealth ? (
              <ActivityIndicator size="small" color={Colors.tealDark} />
            ) : (
              <Ionicons
                name={
                  healthStatus === 'online'
                    ? 'checkmark-circle'
                    : healthStatus === 'offline'
                    ? 'alert-circle'
                    : 'refresh-circle-outline'
                }
                size={20}
                color={
                  healthStatus === 'online'
                    ? Colors.successGreen
                    : healthStatus === 'offline'
                    ? Colors.alertRed
                    : Colors.textMuted
                }
              />
            )}
          </TouchableOpacity>

          <View style={styles.rowDivider} />

          <TouchableOpacity
            style={styles.menuRow}
            activeOpacity={0.75}
            onPress={() =>
              openUrl(
                'mailto:aryancoding77@gmail.com?subject=MediGuard%20App%20Support',
                'Support Contact'
              )
            }
          >
            <View style={[styles.menuIcon, { backgroundColor: '#F5F3FF' }]}>
              <Feather name="mail" size={18} color="#7C3AED" />
            </View>
            <View style={styles.menuTextCol}>
              <Text style={styles.menuTitle}>Contact Support</Text>
              <Text style={styles.menuSub}>aryancoding77@gmail.com</Text>
            </View>
            <Feather name="chevron-right" size={18} color={Colors.textMuted} />
          </TouchableOpacity>

          <View style={styles.rowDivider} />

          <TouchableOpacity
            style={styles.menuRow}
            activeOpacity={0.75}
            onPress={handleDeleteAllData}
          >
            <View style={[styles.menuIcon, { backgroundColor: '#FEF2F2' }]}>
              <Feather name="trash-2" size={18} color={Colors.alertRed} />
            </View>
            <View style={styles.menuTextCol}>
              <Text style={[styles.menuTitle, { color: Colors.alertRed }]}>
                Delete All My Data
              </Text>
              <Text style={styles.menuSub}>
                Wipe local scan history, images &amp; profile
              </Text>
            </View>
            <Feather name="chevron-right" size={18} color={Colors.alertRed} />
          </TouchableOpacity>
        </View>

        <Text style={styles.versionText}>MediGuard v{appVersion} • Android Production</Text>
      </ScrollView>

      {/* Edit Profile Modal */}
      <Modal
        visible={editModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setEditModalVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Edit Profile</Text>

            <Text style={styles.inputLabel}>Display Name</Text>
            <TextInput
              style={styles.input}
              value={draftName}
              onChangeText={setDraftName}
              placeholder="Your name"
              maxLength={40}
            />

            <Text style={styles.inputLabel}>Region / Note</Text>
            <TextInput
              style={styles.input}
              value={draftLocation}
              onChangeText={setDraftLocation}
              placeholder="e.g. Personal Health Vault"
              maxLength={40}
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={() => setEditModalVisible(false)}
              >
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.saveBtn}
                onPress={handleSaveProfile}
              >
                <Text style={styles.saveBtnText}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <MedicalDisclaimerModal
        visible={disclaimerVisible}
        onAccept={() => setDisclaimerVisible(false)}
        onClose={() => setDisclaimerVisible(false)}
        requireAcknowledgement={false}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.canvas },
  scroll: { flex: 1 },
  scrollContent: { paddingBottom: 120 },
  header: { paddingHorizontal: 22, paddingTop: 18, paddingBottom: 14 },
  title: {
    fontSize: 28,
    fontFamily: 'PlusJakartaSans_800ExtraBold',
    color: Colors.textPrimary,
  },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.cardWhite,
    marginHorizontal: 22,
    marginBottom: 22,
    padding: 18,
    borderRadius: 24,
    gap: 14,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 2,
  },
  avatarCircle: {
    width: 62,
    height: 62,
    borderRadius: 31,
    backgroundColor: Colors.mintBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileInfo: {
    flex: 1,
    gap: 2,
  },
  name: {
    fontSize: 18,
    fontFamily: 'PlusJakartaSans_800ExtraBold',
    color: Colors.textPrimary,
  },
  subtitle: {
    fontSize: 13,
    fontFamily: 'PlusJakartaSans_500Medium',
    color: Colors.textSecondary,
  },
  recordsCount: {
    fontSize: 12,
    fontFamily: 'PlusJakartaSans_600SemiBold',
    color: Colors.tealDark,
    marginTop: 2,
  },
  editBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionHeader: {
    fontSize: 11.5,
    fontFamily: 'PlusJakartaSans_700Bold',
    color: Colors.textSecondary,
    letterSpacing: 1,
    marginHorizontal: 24,
    marginBottom: 8,
  },
  menuCard: {
    backgroundColor: Colors.cardWhite,
    marginHorizontal: 22,
    marginBottom: 22,
    borderRadius: 22,
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 13,
    gap: 12,
  },
  menuIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuTextCol: {
    flex: 1,
    gap: 2,
  },
  menuTitle: {
    fontSize: 15,
    fontFamily: 'PlusJakartaSans_700Bold',
    color: Colors.textPrimary,
  },
  menuSub: {
    fontSize: 12,
    fontFamily: 'PlusJakartaSans_500Medium',
    color: Colors.textSecondary,
  },
  rowDivider: {
    height: 1,
    backgroundColor: '#F1F5F9',
  },
  versionText: {
    textAlign: 'center',
    fontSize: 12,
    fontFamily: 'PlusJakartaSans_500Medium',
    color: Colors.textMuted,
    marginTop: 4,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.55)',
    justifyContent: 'center',
    paddingHorizontal: 22,
  },
  modalCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 20,
  },
  modalTitle: {
    fontSize: 18,
    fontFamily: 'PlusJakartaSans_800ExtraBold',
    color: Colors.textPrimary,
    marginBottom: 14,
  },
  inputLabel: {
    fontSize: 12,
    fontFamily: 'PlusJakartaSans_700Bold',
    color: Colors.textSecondary,
    marginBottom: 6,
  },
  input: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: Colors.borderLight,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    fontFamily: 'PlusJakartaSans_500Medium',
    color: Colors.textPrimary,
    marginBottom: 14,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
  cancelBtn: {
    flex: 1,
    backgroundColor: '#F1F5F9',
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  cancelBtnText: {
    fontSize: 14,
    fontFamily: 'PlusJakartaSans_700Bold',
    color: Colors.textSecondary,
  },
  saveBtn: {
    flex: 1,
    backgroundColor: Colors.charcoal,
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  saveBtnText: {
    fontSize: 14,
    fontFamily: 'PlusJakartaSans_700Bold',
    color: '#FFFFFF',
  },
});

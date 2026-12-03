import React from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Linking,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors } from '../../constants/Colors';
import { PRIVACY_POLICY_URL, TERMS_URL } from '../../services/api';

interface MedicalDisclaimerModalProps {
  visible: boolean;
  onAccept: () => void;
  requireAcknowledgement?: boolean;
  onClose?: () => void;
}

export const MedicalDisclaimerModal: React.FC<MedicalDisclaimerModalProps> = ({
  visible,
  onAccept,
  requireAcknowledgement = true,
  onClose,
}) => {
  const openExternal = async (url: string) => {
    try {
      await Linking.openURL(url);
    } catch {
      // ignore if browser unavailable
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={requireAcknowledgement ? undefined : onClose}
    >
      <View style={styles.backdrop}>
        <SafeAreaView style={styles.safeWrap}>
          <View style={styles.card}>
            <View style={styles.iconCircle}>
              <MaterialCommunityIcons
                name="shield-alert-outline"
                size={30}
                color={Colors.tealDark}
              />
            </View>

            <Text style={styles.title}>Medical &amp; AI Safety Notice</Text>
            <Text style={styles.subtitle}>
              Please review before using MediGuard
            </Text>

            <ScrollView
              style={styles.scrollArea}
              showsVerticalScrollIndicator={false}
            >
              <View style={styles.pointBox}>
                <Feather name="info" size={16} color={Colors.tealDark} />
                <Text style={styles.pointText}>
                  <Text style={styles.bold}>Informational Use Only: </Text>
                  MediGuard uses AI to read handwritten prescriptions, compare
                  medicine packaging, and answer general medication questions. AI
                  results may contain inaccuracies.
                </Text>
              </View>

              <View style={styles.pointBox}>
                <Feather name="user-check" size={16} color={Colors.tealDark} />
                <Text style={styles.pointText}>
                  <Text style={styles.bold}>Not a Doctor or Pharmacist: </Text>
                  MediGuard does not provide medical diagnoses or replace
                  professional medical advice. Always verify medication names,
                  dosages, and expiry dates with a licensed doctor or
                  pharmacist.
                </Text>
              </View>

              <View style={[styles.pointBox, styles.emergencyBox]}>
                <Feather name="alert-triangle" size={16} color={Colors.alertRed} />
                <Text style={[styles.pointText, { color: '#7F1D1D' }]}>
                  <Text style={[styles.bold, { color: '#991B1B' }]}>
                    Medical Emergencies:{' '}
                  </Text>
                  Do not use this app in an emergency. Contact local emergency
                  services (112 / 911) or visit the nearest hospital immediately.
                </Text>
              </View>

              <View style={styles.pointBox}>
                <Feather name="lock" size={16} color={Colors.tealDark} />
                <Text style={styles.pointText}>
                  <Text style={styles.bold}>Privacy &amp; Data: </Text>
                  Uploaded photos and chat messages are sent over encrypted HTTPS
                  for AI analysis. Your history is stored locally on your device
                  and can be deleted anytime in History or Profile.
                </Text>
              </View>

              <View style={styles.linksRow}>
                <TouchableOpacity
                  onPress={() => openExternal(PRIVACY_POLICY_URL)}
                  activeOpacity={0.7}
                >
                  <Text style={styles.linkText}>Privacy Policy</Text>
                </TouchableOpacity>
                <Text style={styles.linkDot}>•</Text>
                <TouchableOpacity
                  onPress={() => openExternal(TERMS_URL)}
                  activeOpacity={0.7}
                >
                  <Text style={styles.linkText}>Terms of Use</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>

            <TouchableOpacity
              style={styles.acceptButton}
              activeOpacity={0.85}
              onPress={requireAcknowledgement ? onAccept : onClose || onAccept}
            >
              <Text style={styles.acceptButtonText}>
                {requireAcknowledgement ? 'I Understand & Continue' : 'Close'}
              </Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.65)',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  safeWrap: {
    width: '100%',
    maxHeight: '88%',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 26,
    padding: 22,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.2,
    shadowRadius: 24,
    elevation: 10,
    maxHeight: '100%',
  },
  iconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.mintBg,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginBottom: 12,
  },
  title: {
    fontSize: 20,
    fontFamily: 'PlusJakartaSans_800ExtraBold',
    color: Colors.textPrimary,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 13,
    fontFamily: 'PlusJakartaSans_500Medium',
    color: Colors.textSecondary,
    textAlign: 'center',
    marginTop: 4,
    marginBottom: 14,
  },
  scrollArea: {
    maxHeight: 360,
    marginBottom: 16,
  },
  pointBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    backgroundColor: '#F8FAFC',
    borderRadius: 14,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  emergencyBox: {
    backgroundColor: '#FEF2F2',
    borderColor: '#FECACA',
  },
  pointText: {
    flex: 1,
    fontSize: 12.5,
    lineHeight: 18,
    fontFamily: 'PlusJakartaSans_500Medium',
    color: Colors.textPrimary,
  },
  bold: {
    fontFamily: 'PlusJakartaSans_700Bold',
    color: Colors.textPrimary,
  },
  linksRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 6,
  },
  linkText: {
    fontSize: 13,
    fontFamily: 'PlusJakartaSans_700Bold',
    color: Colors.tealDark,
    textDecorationLine: 'underline',
  },
  linkDot: {
    color: Colors.textMuted,
  },
  acceptButton: {
    backgroundColor: Colors.charcoal,
    borderRadius: 16,
    paddingVertical: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  acceptButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontFamily: 'PlusJakartaSans_700Bold',
  },
});

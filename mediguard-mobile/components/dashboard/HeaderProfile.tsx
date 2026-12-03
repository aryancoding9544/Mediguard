import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors } from '../../constants/Colors';
import { useProfileStore } from '../../store/useProfileStore';
import { useOrdersStore } from '../../store/useOrdersStore';
import { useVerifyStore } from '../../store/useVerifyStore';
import { useScanStore } from '../../store/useScanStore';

export const HeaderProfile: React.FC = () => {
  const router = useRouter();
  const { name, location } = useProfileStore();
  const { orders } = useOrdersStore();
  const { loadVerificationFromOrder } = useVerifyStore();
  const { loadAnalysisFromOrder } = useScanStore();
  const [alertsVisible, setAlertsVisible] = useState(false);

  const safetyAlerts = useMemo(() => {
    return orders.filter(
      (o) =>
        o.status === 'MISMATCH' ||
        o.status === 'PARTIAL_MATCH' ||
        o.recallStatus === 'EXPIRED' ||
        o.recallStatus === 'RECALLED' ||
        (o.confidenceScore > 0 && o.confidenceScore < 0.7)
    );
  }, [orders]);

  return (
    <>
      <View style={styles.container}>
        <TouchableOpacity
          style={styles.left}
          activeOpacity={0.75}
          onPress={() => router.push('/(tabs)/profile')}
        >
          <View style={styles.avatar}>
            <Feather name="user" size={22} color={Colors.cardWhite} />
          </View>
          <View style={styles.textContainer}>
            <Text style={styles.name} numberOfLines={1}>
              {name}
            </Text>
            <View style={styles.locationRow}>
              <Feather name="shield" size={12} color={Colors.tealDark} />
              <Text style={styles.location} numberOfLines={1}>
                {location}
              </Text>
            </View>
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.bellButton}
          activeOpacity={0.7}
          onPress={() => setAlertsVisible(true)}
        >
          <Feather name="bell" size={22} color={Colors.textPrimary} />
          {safetyAlerts.length > 0 && <View style={styles.notificationDot} />}
        </TouchableOpacity>
      </View>

      <Modal
        visible={alertsVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setAlertsVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <SafeAreaView style={styles.modalSafe}>
            <View style={styles.modalCard}>
              <View style={styles.modalHeader}>
                <View style={styles.modalTitleRow}>
                  <MaterialCommunityIcons
                    name="bell-ring-outline"
                    size={22}
                    color={Colors.tealDark}
                  />
                  <Text style={styles.modalTitle}>Safety Notifications</Text>
                </View>
                <TouchableOpacity
                  style={styles.modalCloseBtn}
                  onPress={() => setAlertsVisible(false)}
                >
                  <Feather name="x" size={18} color={Colors.textPrimary} />
                </TouchableOpacity>
              </View>

              <ScrollView
                style={styles.modalScroll}
                showsVerticalScrollIndicator={false}
              >
                {safetyAlerts.length === 0 ? (
                  <View style={styles.allClearBox}>
                    <Feather name="check-circle" size={32} color={Colors.successGreen} />
                    <Text style={styles.allClearTitle}>No Active Safety Warnings</Text>
                    <Text style={styles.allClearDesc}>
                      {orders.length === 0
                        ? 'Scan a prescription or run a Dual Audit to monitor your medicines for mismatches, low-readability warnings, or expiry risks.'
                        : 'All saved prescription scans and medicine verification checks look clear. Always confirm dosages with your pharmacist.'}
                    </Text>
                  </View>
                ) : (
                  safetyAlerts.map((item) => (
                    <TouchableOpacity
                      key={item.id}
                      style={styles.alertItem}
                      activeOpacity={0.8}
                      onPress={() => {
                        setAlertsVisible(false);
                        if (item.type === 'verification' && item.verificationResult) {
                          loadVerificationFromOrder(
                            item.verificationResult,
                            item.imageUri,
                            item.medicineImageUris
                          );
                          router.push('/verify/result');
                        } else if (item.analysisResult) {
                          loadAnalysisFromOrder(item.analysisResult, item.imageUri);
                          router.push('/scan/result');
                        } else {
                          router.push('/(tabs)/orders');
                        }
                      }}
                    >
                      <View style={styles.alertItemTop}>
                        <Text style={styles.alertOrderNum}>{item.orderNumber}</Text>
                        <View style={styles.alertBadge}>
                          <Text style={styles.alertBadgeText}>
                            {item.recallStatus === 'EXPIRED'
                              ? 'EXPIRED'
                              : item.status === 'MISMATCH'
                              ? 'MISMATCH'
                              : item.status === 'PARTIAL_MATCH'
                              ? 'SUBSTITUTE'
                              : 'LOW CONFIDENCE'}
                          </Text>
                        </View>
                      </View>
                      <Text style={styles.alertSummary} numberOfLines={2}>
                        {item.patientConcern || 'Review this verification record carefully.'}
                      </Text>
                    </TouchableOpacity>
                  ))
                )}
              </ScrollView>
            </View>
          </SafeAreaView>
        </View>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 22,
    paddingTop: 14,
    paddingBottom: 16,
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
    marginRight: 12,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.charcoal,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textContainer: {
    gap: 3,
    flex: 1,
  },
  name: {
    fontSize: 16,
    fontFamily: 'PlusJakartaSans_700Bold',
    color: Colors.textPrimary,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  location: {
    fontSize: 13,
    fontFamily: 'PlusJakartaSans_500Medium',
    color: Colors.textSecondary,
  },
  bellButton: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: Colors.cardWhite,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 3,
  },
  notificationDot: {
    position: 'absolute',
    top: 11,
    right: 12,
    width: 9,
    height: 9,
    borderRadius: 4.5,
    backgroundColor: Colors.alertRed,
    borderWidth: 1.5,
    borderColor: Colors.cardWhite,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.55)',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  modalSafe: {
    maxHeight: '80%',
  },
  modalCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.16,
    shadowRadius: 20,
    elevation: 8,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  modalTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  modalTitle: {
    fontSize: 17,
    fontFamily: 'PlusJakartaSans_700Bold',
    color: Colors.textPrimary,
  },
  modalCloseBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalScroll: {
    maxHeight: 340,
  },
  allClearBox: {
    alignItems: 'center',
    paddingVertical: 20,
    paddingHorizontal: 10,
    gap: 8,
  },
  allClearTitle: {
    fontSize: 16,
    fontFamily: 'PlusJakartaSans_700Bold',
    color: Colors.textPrimary,
  },
  allClearDesc: {
    fontSize: 13,
    lineHeight: 19,
    fontFamily: 'PlusJakartaSans_500Medium',
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  alertItem: {
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 14,
    padding: 12,
    marginBottom: 10,
  },
  alertItemTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  alertOrderNum: {
    fontSize: 13,
    fontFamily: 'PlusJakartaSans_700Bold',
    color: Colors.textPrimary,
  },
  alertBadge: {
    backgroundColor: Colors.alertRed,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  alertBadgeText: {
    fontSize: 10,
    fontFamily: 'PlusJakartaSans_800ExtraBold',
    color: '#FFFFFF',
  },
  alertSummary: {
    fontSize: 12.5,
    fontFamily: 'PlusJakartaSans_500Medium',
    color: '#7F1D1D',
    lineHeight: 18,
  },
});

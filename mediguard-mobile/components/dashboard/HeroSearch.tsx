import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  TextInput,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors } from '../../constants/Colors';
import { useOrdersStore } from '../../store/useOrdersStore';
import { useVerifyStore } from '../../store/useVerifyStore';
import { useScanStore } from '../../store/useScanStore';

export const HeroSearch: React.FC = () => {
  const router = useRouter();
  const { orders } = useOrdersStore();
  const { loadVerificationFromOrder } = useVerifyStore();
  const { loadAnalysisFromOrder } = useScanStore();

  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');

  const matchingOrders = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return orders.slice(0, 5);
    return orders.filter((o) => {
      const medsMatch = o.medicineNames?.some((m) => m.toLowerCase().includes(q));
      const concernMatch = o.patientConcern?.toLowerCase().includes(q);
      const numMatch = o.orderNumber?.toLowerCase().includes(q);
      return medsMatch || concernMatch || numMatch;
    });
  }, [orders, query]);

  const askAi = () => {
    const trimmed = query.trim();
    setSearchOpen(false);
    setQuery('');
    if (trimmed) {
      router.push({ pathname: '/(tabs)/chat', params: { prompt: trimmed } });
    } else {
      router.push('/(tabs)/chat');
    }
  };

  return (
    <>
      <View style={styles.container}>
        <View style={styles.textContainer}>
          <Text style={styles.lightText}>Verify Your</Text>
          <Text style={styles.boldText} numberOfLines={1} adjustsFontSizeToFit>
            Prescriptions Safely
          </Text>
        </View>
        <TouchableOpacity
          style={styles.searchButton}
          activeOpacity={0.8}
          onPress={() => setSearchOpen(true)}
        >
          <Feather name="search" size={24} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      <Modal
        visible={searchOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setSearchOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <SafeAreaView style={styles.modalSafe}>
            <View style={styles.modalCard}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Search Medicines &amp; History</Text>
                <TouchableOpacity
                  style={styles.closeBtn}
                  onPress={() => setSearchOpen(false)}
                >
                  <Feather name="x" size={18} color={Colors.textPrimary} />
                </TouchableOpacity>
              </View>

              <View style={styles.searchInputRow}>
                <Feather name="search" size={18} color={Colors.textMuted} />
                <TextInput
                  style={styles.searchInput}
                  placeholder="Search medicine name, symptom, or ask AI..."
                  placeholderTextColor={Colors.textMuted}
                  value={query}
                  onChangeText={setQuery}
                  autoFocus
                  returnKeyType="search"
                  onSubmitEditing={askAi}
                />
                {query.length > 0 && (
                  <TouchableOpacity onPress={() => setQuery('')}>
                    <Feather name="x-circle" size={16} color={Colors.textMuted} />
                  </TouchableOpacity>
                )}
              </View>

              <TouchableOpacity
                style={styles.askAiRow}
                activeOpacity={0.8}
                onPress={askAi}
              >
                <MaterialCommunityIcons
                  name="stethoscope"
                  size={18}
                  color={Colors.tealDark}
                />
                <Text style={styles.askAiText} numberOfLines={1}>
                  {query.trim()
                    ? `Ask MediGuard AI about "${query.trim()}"`
                    : 'Open MediGuard AI Medication Assistant'}
                </Text>
                <Feather name="arrow-right" size={16} color={Colors.tealDark} />
              </TouchableOpacity>

              <ScrollView
                style={styles.resultsScroll}
                showsVerticalScrollIndicator={false}
              >
                {matchingOrders.length > 0 ? (
                  <>
                    <Text style={styles.sectionLabel}>
                      {query.trim() ? 'Matching Records' : 'Recent Scans & Audits'}
                    </Text>
                    {matchingOrders.map((item) => (
                      <TouchableOpacity
                        key={item.id}
                        style={styles.resultItem}
                        activeOpacity={0.75}
                        onPress={() => {
                          setSearchOpen(false);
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
                        <View style={{ flex: 1 }}>
                          <Text style={styles.resultOrder}>{item.orderNumber}</Text>
                          <Text style={styles.resultTitle} numberOfLines={1}>
                            {item.medicineNames?.join(', ') ||
                              item.patientConcern ||
                              'Saved Record'}
                          </Text>
                        </View>
                        <Feather
                          name="chevron-right"
                          size={18}
                          color={Colors.textMuted}
                        />
                      </TouchableOpacity>
                    ))}
                  </>
                ) : (
                  <Text style={styles.emptyText}>
                    {orders.length === 0
                      ? 'No saved scans yet. Tap Scan Rx or Ask AI above.'
                      : 'No saved records match that search.'}
                  </Text>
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
    alignItems: 'flex-end',
    paddingHorizontal: 22,
    paddingTop: 14,
    paddingBottom: 24,
  },
  textContainer: {
    flex: 1,
    marginRight: 12,
    gap: 4,
  },
  lightText: {
    fontSize: 28,
    fontFamily: 'PlusJakartaSans_400Regular',
    color: Colors.textMuted,
    lineHeight: 34,
  },
  boldText: {
    fontSize: 30,
    fontFamily: 'PlusJakartaSans_800ExtraBold',
    color: Colors.textPrimary,
    lineHeight: 36,
  },
  searchButton: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: Colors.charcoal,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.18,
    shadowRadius: 10,
    elevation: 5,
    marginBottom: 2,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.55)',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  modalSafe: {
    maxHeight: '82%',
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
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  modalTitle: {
    fontSize: 17,
    fontFamily: 'PlusJakartaSans_700Bold',
    color: Colors.textPrimary,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: Colors.borderLight,
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    fontFamily: 'PlusJakartaSans_500Medium',
    color: Colors.textPrimary,
  },
  askAiRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Colors.mintBg,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 14,
  },
  askAiText: {
    flex: 1,
    fontSize: 13,
    fontFamily: 'PlusJakartaSans_700Bold',
    color: Colors.tealDark,
  },
  resultsScroll: {
    maxHeight: 240,
  },
  sectionLabel: {
    fontSize: 11,
    fontFamily: 'PlusJakartaSans_700Bold',
    color: Colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: 8,
  },
  resultItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: '#F8FAFC',
    marginBottom: 8,
  },
  resultOrder: {
    fontSize: 11,
    fontFamily: 'PlusJakartaSans_700Bold',
    color: Colors.tealDark,
  },
  resultTitle: {
    fontSize: 13.5,
    fontFamily: 'PlusJakartaSans_600SemiBold',
    color: Colors.textPrimary,
  },
  emptyText: {
    fontSize: 13,
    fontFamily: 'PlusJakartaSans_500Medium',
    color: Colors.textSecondary,
    textAlign: 'center',
    paddingVertical: 16,
  },
});

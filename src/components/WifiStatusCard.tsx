import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import type { CurrentWifiStatus } from '../types/wifi';

interface WifiStatusCardProps {
  status: CurrentWifiStatus;
  loading: boolean;
  onRefresh: () => void;
}

export const WifiStatusCard: React.FC<WifiStatusCardProps> = ({
  status,
  loading,
  onRefresh,
}) => {
  const wifiStateText =
    status.wifiEnabled === 'No disponible'
      ? 'No disponible'
      : status.wifiEnabled
      ? 'Encendido'
      : 'Apagado';

  const internetText =
    status.isInternetReachable === null
      ? 'No disponible'
      : status.isInternetReachable
      ? 'Con acceso a Internet'
      : 'Sin salida verificada';

  const indicatorColor =
    status.wifiEnabled === false
      ? '#DC2626'
      : status.isConnectedToWifi
      ? '#16A34A'
      : '#D97706';

  return (
    <View style={styles.card} accessible accessibilityRole="summary">
      <View style={styles.headerRow}>
        <View style={styles.titleGroup}>
          <View
            style={[styles.statusDot, { backgroundColor: indicatorColor }]}
          />
          <Text style={styles.cardTitle}>Estado Wi‑Fi del teléfono</Text>
        </View>

        <Pressable
          onPress={onRefresh}
          disabled={loading}
          style={({ pressed }) => [
            styles.refreshButton,
            pressed && styles.refreshButtonPressed,
          ]}
          accessibilityRole="button"
          accessibilityLabel="Actualizar estado del Wi-Fi del teléfono"
        >
          {loading ? (
            <ActivityIndicator size="small" color="#1D4ED8" />
          ) : (
            <Text style={styles.refreshButtonText}>Actualizar</Text>
          )}
        </Pressable>
      </View>

      <Text style={styles.summaryText}>{status.statusSummary}</Text>

      <View style={styles.grid}>
        <View style={styles.gridItem}>
          <Text style={styles.label}>Antena Wi‑Fi</Text>
          <Text style={styles.value}>{wifiStateText}</Text>
        </View>

        <View style={styles.gridItem}>
          <Text style={styles.label}>Red actual (SSID)</Text>
          <Text style={styles.value} numberOfLines={2}>
            {status.currentSsid}
          </Text>
        </View>

        <View style={styles.gridItem}>
          <Text style={styles.label}>Acceso a Internet</Text>
          <Text style={styles.value}>{internetText}</Text>
        </View>

        <View style={styles.gridItem}>
          <Text style={styles.label}>Dirección IP local</Text>
          <Text style={styles.value}>{status.ipAddress}</Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 6,
  },
  titleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexShrink: 1,
  },
  statusDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
  },
  refreshButton: {
    minHeight: 36,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    justifyContent: 'center',
    alignItems: 'center',
  },
  refreshButtonPressed: {
    backgroundColor: '#DBEAFE',
  },
  refreshButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1D4ED8',
  },
  summaryText: {
    fontSize: 14,
    color: '#334155',
    marginBottom: 12,
    lineHeight: 20,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  gridItem: {
    flexGrow: 1,
    flexBasis: '45%',
    backgroundColor: '#F8FAFC',
    borderRadius: 10,
    padding: 10,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  label: {
    fontSize: 12,
    color: '#64748B',
    marginBottom: 2,
    fontWeight: '500',
  },
  value: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0F172A',
  },
});

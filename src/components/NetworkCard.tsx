import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { RecommendationBadge, ScoredWifiNetwork } from '../types/wifi';

interface NetworkCardProps {
  network: ScoredWifiNetwork;
  rank: number;
  onPressConnect: (network: ScoredWifiNetwork) => void;
}

function getBadgeStyle(badge: RecommendationBadge): {
  bg: string;
  border: string;
  text: string;
} {
  switch (badge) {
    case 'Recomendada':
      return { bg: '#DCFCE7', border: '#86EFAC', text: '#166534' };
    case 'Buena opción':
      return { bg: '#DBEAFE', border: '#93C5FD', text: '#1E40AF' };
    case 'Opción aceptable':
      return { bg: '#CCFBF1', border: '#5EEAD4', text: '#115E59' };
    case 'Riesgo de seguridad':
      return { bg: '#FEF3C7', border: '#FCD34D', text: '#92400E' };
    case 'Señal débil':
    default:
      return { bg: '#F1F5F9', border: '#CBD5E1', text: '#334155' };
  }
}

export const NetworkCard: React.FC<NetworkCardProps> = ({
  network,
  rank,
  onPressConnect,
}) => {
  const badgeStyle = getBadgeStyle(network.badge);
  const isRecommended = network.badge === 'Recomendada';
  const isInsecure =
    network.securityType === 'Abierta' || network.securityType === 'WEP';

  const signalDisplay =
    network.rssi !== null
      ? `${network.rssi} dBm (${network.signalQualityLabel} · ${
          network.signalPercentage ?? 0
        }%)`
      : 'No disponible';

  const frequencyDisplay =
    network.frequency !== null
      ? `${network.frequencyBand} (${network.frequency} MHz)`
      : 'No disponible';

  return (
    <View
      style={[
        styles.card,
        isRecommended && styles.cardRecommended,
        isInsecure && styles.cardInsecure,
      ]}
    >
      {/* Cabecera de etiquetas superiores */}
      <View style={styles.topTagsRow}>
        <View
          style={[
            styles.badgePill,
            {
              backgroundColor: badgeStyle.bg,
              borderColor: badgeStyle.border,
            },
          ]}
        >
          <Text style={[styles.badgeText, { color: badgeStyle.text }]}>
            #{rank} · {network.badge}
          </Text>
        </View>

        {network.isDemo && (
          <View style={styles.demoTag}>
            <Text style={styles.demoTagText}>DATOS DE DEMOSTRACIÓN</Text>
          </View>
        )}
      </View>

      {/* Nombre de la red y puntaje total */}
      <View style={styles.titleScoreRow}>
        <View style={styles.ssidBlock}>
          <Text style={styles.ssidText}>{network.ssid}</Text>
          <Text style={styles.bssidText}>
            BSSID: {network.bssid || 'No disponible'}
          </Text>
        </View>

        <View
          style={[
            styles.scoreBox,
            isRecommended && styles.scoreBoxRecommended,
          ]}
        >
          <Text
            style={[
              styles.scoreValue,
              isRecommended && styles.scoreValueRecommended,
            ]}
          >
            {network.score}
          </Text>
          <Text
            style={[
              styles.scoreMax,
              isRecommended && styles.scoreMaxRecommended,
            ]}
          >
            / 100 pts
          </Text>
        </View>
      </View>

      {/* Cuadrícula de datos principales */}
      <View style={styles.metricsGrid}>
        <View style={styles.metricCell}>
          <Text style={styles.metricLabel}>Intensidad de señal</Text>
          <Text style={styles.metricValue}>{signalDisplay}</Text>
        </View>

        <View style={styles.metricCell}>
          <Text style={styles.metricLabel}>Seguridad</Text>
          <Text
            style={[
              styles.metricValue,
              isInsecure && styles.metricValueWarning,
            ]}
          >
            {network.securityType}
          </Text>
        </View>

        <View style={styles.metricCell}>
          <Text style={styles.metricLabel}>Banda / Frecuencia</Text>
          <Text style={styles.metricValue}>{frequencyDisplay}</Text>
        </View>

        <View style={styles.metricCell}>
          <Text style={styles.metricLabel}>Calidad / Internet</Text>
          <Text style={styles.metricValue}>{network.internetVerifyNote}</Text>
        </View>
      </View>

      {/* Desglose del puntaje */}
      <View style={styles.breakdownBar}>
        <Text style={styles.breakdownTitle}>
          Desglose del puntaje ({network.score}/100):
        </Text>
        <View style={styles.breakdownPillsRow}>
          <Text style={styles.breakdownPill}>
            Señal: +{network.scoreBreakdown.signalPoints}/60
          </Text>
          <Text style={styles.breakdownPill}>
            Seguridad: +{network.scoreBreakdown.securityPoints}/30
          </Text>
          <Text style={styles.breakdownPill}>
            Banda: +{network.scoreBreakdown.bandPoints}/10
          </Text>
        </View>
      </View>

      {/* Explicación de factores */}
      <View style={styles.factorsBox}>
        <Text style={styles.factorsTitle}>
          ¿Qué factores influyeron en esta recomendación?
        </Text>
        {network.factors.map((factor, i) => (
          <View key={`${network.id}-factor-${i}`} style={styles.factorRow}>
            <Text style={styles.bulletPoint}>•</Text>
            <Text style={styles.factorText}>{factor}</Text>
          </View>
        ))}

        <Text style={styles.cautionNote}>
          Nota: Una señal fuerte no garantiza que la red tenga acceso a Internet
          o sea segura.
        </Text>
      </View>

      {/* Botón de conexión explícita */}
      <Pressable
        onPress={() => onPressConnect(network)}
        style={({ pressed }) => [
          styles.connectButton,
          isRecommended && styles.connectButtonRecommended,
          pressed && styles.connectButtonPressed,
        ]}
        accessibilityRole="button"
        accessibilityLabel={`Opciones de conexión para la red ${network.ssid}`}
      >
        <Text style={styles.connectButtonText}>
          Conectar / Opciones de conexión
        </Text>
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  cardRecommended: {
    borderColor: '#16A34A',
    backgroundColor: '#F0FDF4',
  },
  cardInsecure: {
    borderColor: '#F59E0B',
  },
  topTagsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 10,
  },
  badgePill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '700',
  },
  demoTag: {
    backgroundColor: '#FEF3C7',
    borderColor: '#F59E0B',
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  demoTagText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#92400E',
  },
  titleScoreRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 12,
  },
  ssidBlock: {
    flex: 1,
    minWidth: 160,
  },
  ssidText: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0F172A',
    marginBottom: 2,
  },
  bssidText: {
    fontSize: 12,
    color: '#64748B',
  },
  scoreBox: {
    backgroundColor: '#0F172A',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 78,
  },
  scoreBoxRecommended: {
    backgroundColor: '#15803D',
  },
  scoreValue: {
    fontSize: 22,
    fontWeight: '800',
    color: '#FFFFFF',
    lineHeight: 24,
  },
  scoreValueRecommended: {
    color: '#FFFFFF',
  },
  scoreMax: {
    fontSize: 11,
    fontWeight: '600',
    color: '#CBD5E1',
  },
  scoreMaxRecommended: {
    color: '#DCFCE7',
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12,
  },
  metricCell: {
    flexGrow: 1,
    flexBasis: '46%',
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    padding: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  metricLabel: {
    fontSize: 11,
    color: '#64748B',
    marginBottom: 2,
    fontWeight: '600',
  },
  metricValue: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0F172A',
  },
  metricValueWarning: {
    color: '#B45309',
  },
  breakdownBar: {
    backgroundColor: '#F8FAFC',
    borderRadius: 10,
    padding: 10,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  breakdownTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#334155',
    marginBottom: 6,
  },
  breakdownPillsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  breakdownPill: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0F172A',
    backgroundColor: '#E2E8F0',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  factorsBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 12,
  },
  factorsTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 6,
  },
  factorRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 4,
    gap: 6,
  },
  bulletPoint: {
    fontSize: 14,
    fontWeight: '700',
    color: '#2563EB',
    lineHeight: 19,
  },
  factorText: {
    flex: 1,
    fontSize: 13,
    color: '#334155',
    lineHeight: 19,
  },
  cautionNote: {
    marginTop: 6,
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    fontSize: 12,
    fontStyle: 'italic',
    color: '#475569',
  },
  connectButton: {
    minHeight: 48,
    borderRadius: 12,
    backgroundColor: '#1E293B',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  connectButtonRecommended: {
    backgroundColor: '#15803D',
  },
  connectButtonPressed: {
    opacity: 0.88,
  },
  connectButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});

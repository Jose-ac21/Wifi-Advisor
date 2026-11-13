import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { RecommendationBadge, ScoredWifiNetwork } from '../types/wifi';

interface ComparisonChartProps {
  networks: ScoredWifiNetwork[];
}

type ChartMetric = 'score' | 'signal';

function getBarColor(badge: RecommendationBadge): string {
  switch (badge) {
    case 'Recomendada':
      return '#16A34A';
    case 'Buena opción':
      return '#2563EB';
    case 'Opción aceptable':
      return '#0D9488';
    case 'Riesgo de seguridad':
      return '#D97706';
    case 'Señal débil':
    default:
      return '#64748B';
  }
}

export const ComparisonChart: React.FC<ComparisonChartProps> = ({
  networks,
}) => {
  const [metric, setMetric] = useState<ChartMetric>('score');

  if (networks.length === 0) {
    return null;
  }

  // Mostrar hasta 8 redes en el gráfico comparativo para mantener máxima legibilidad
  const chartItems = networks.slice(0, 8);

  return (
    <View style={styles.card} accessible accessibilityRole="summary">
      <View style={styles.headerRow}>
        <View style={styles.titleContainer}>
          <Text style={styles.title}>Gráfico comparativo de redes</Text>
          <Text style={styles.subtitle}>
            {metric === 'score'
              ? 'Comparación por puntaje total (0 a 100 pts)'
              : 'Comparación por intensidad de señal (dBm y %)'}
          </Text>
        </View>

        <View style={styles.metricSelector}>
          <Pressable
            onPress={() => setMetric('score')}
            style={[
              styles.metricButton,
              metric === 'score' && styles.metricButtonActive,
            ]}
            accessibilityRole="button"
            accessibilityState={{ selected: metric === 'score' }}
          >
            <Text
              style={[
                styles.metricButtonText,
                metric === 'score' && styles.metricButtonTextActive,
              ]}
            >
              Puntaje
            </Text>
          </Pressable>

          <Pressable
            onPress={() => setMetric('signal')}
            style={[
              styles.metricButton,
              metric === 'signal' && styles.metricButtonActive,
            ]}
            accessibilityRole="button"
            accessibilityState={{ selected: metric === 'signal' }}
          >
            <Text
              style={[
                styles.metricButtonText,
                metric === 'signal' && styles.metricButtonTextActive,
              ]}
            >
              Señal
            </Text>
          </Pressable>
        </View>
      </View>

      <View style={styles.barsContainer}>
        {chartItems.map((net, index) => {
          const barColor = getBarColor(net.badge);
          const percentageWidth =
            metric === 'score'
              ? Math.max(6, Math.min(100, net.score))
              : net.signalPercentage !== null
              ? Math.max(6, Math.min(100, net.signalPercentage))
              : 6;

          const valueLabel =
            metric === 'score'
              ? `${net.score} / 100 pts`
              : net.rssi !== null
              ? `${net.rssi} dBm (${net.signalPercentage ?? 0}%)`
              : 'No disponible';

          return (
            <View key={net.id} style={styles.barRow}>
              <View style={styles.barLabelRow}>
                <Text style={styles.networkName}>
                  {index + 1}. {net.ssid}
                </Text>
                <Text style={styles.valueText}>{valueLabel}</Text>
              </View>

              <View style={styles.barTrack}>
                <View
                  style={[
                    styles.barFill,
                    {
                      width: `${percentageWidth}%`,
                      backgroundColor: barColor,
                    },
                  ]}
                />
              </View>

              <View style={styles.metaRow}>
                <Text style={styles.metaCaption}>
                  Seguridad: {net.securityType} · {net.badge}
                </Text>
              </View>
            </View>
          );
        })}
      </View>

      <View style={styles.legendRow}>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: '#16A34A' }]} />
          <Text style={styles.legendText}>Recomendada</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: '#2563EB' }]} />
          <Text style={styles.legendText}>Buena opción</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: '#D97706' }]} />
          <Text style={styles.legendText}>Riesgo seguridad</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: '#64748B' }]} />
          <Text style={styles.legendText}>Señal débil</Text>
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
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 14,
  },
  titleContainer: {
    flex: 1,
    minWidth: 180,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 2,
  },
  subtitle: {
    fontSize: 12,
    color: '#64748B',
  },
  metricSelector: {
    flexDirection: 'row',
    backgroundColor: '#F1F5F9',
    borderRadius: 10,
    padding: 3,
  },
  metricButton: {
    minHeight: 36,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  metricButtonActive: {
    backgroundColor: '#0F172A',
  },
  metricButtonText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#475569',
  },
  metricButtonTextActive: {
    color: '#FFFFFF',
  },
  barsContainer: {
    gap: 12,
  },
  barRow: {
    backgroundColor: '#F8FAFC',
    borderRadius: 10,
    padding: 10,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  barLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 6,
  },
  networkName: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0F172A',
    flexShrink: 1,
  },
  valueText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1E293B',
  },
  barTrack: {
    height: 12,
    backgroundColor: '#E2E8F0',
    borderRadius: 6,
    overflow: 'hidden',
    marginBottom: 6,
  },
  barFill: {
    height: '100%',
    borderRadius: 6,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
  },
  metaCaption: {
    fontSize: 12,
    color: '#475569',
  },
  legendRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  legendText: {
    fontSize: 12,
    color: '#475569',
  },
});

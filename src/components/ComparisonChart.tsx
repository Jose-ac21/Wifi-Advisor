import React, { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { type AppTheme, useTheme, useThemedStyles } from '../theme';
import type { ScoredWifiNetwork } from '../types';

interface ComparisonChartProps {
  networks: ScoredWifiNetwork[];
}

type Metric = 'score' | 'signal';

const PLOT_H = 180; // alto máximo de las barras
const LABEL_H = 20; // espacio para el valor encima de la barra
const HILT_H = 14; // empuñadura del sable (tema Star Wars)
const MAX_BARS = 8;

export const ComparisonChart: React.FC<ComparisonChartProps> = ({ networks }) => {
  const { theme } = useTheme();
  const styles = useThemedStyles(makeStyles);
  const [metric, setMetric] = useState<Metric>('score');

  // Animación de crecimiento de las barras
  const grow = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    grow.setValue(0);
    Animated.timing(grow, {
      toValue: 1,
      duration: 650,
      useNativeDriver: false,
    }).start();
  }, [grow, metric, networks, theme.id]);

  if (networks.length === 0) return null;

  const items = networks.slice(0, MAX_BARS);
  const yLabels =
    metric === 'score'
      ? ['100', '50', '0']
      : ['−45', '−70', '−95'];

  const bladeMax = theme.saberBars ? PLOT_H - HILT_H : PLOT_H;

  return (
    <View
      style={styles.card}
      accessible
      accessibilityLabel={`Gráfica de barras por ${metric === 'score' ? 'puntaje' : 'señal'}`}
    >
      <View style={styles.header}>
        <Text style={styles.title}>{theme.copy.chartTitle}</Text>
        <View style={styles.toggle}>
          {(['score', 'signal'] as Metric[]).map((m) => (
            <Pressable
              key={m}
              onPress={() => setMetric(m)}
              style={[styles.toggleBtn, metric === m && styles.toggleBtnOn]}
              accessibilityRole="button"
              accessibilityState={{ selected: metric === m }}
            >
              <Text style={[styles.toggleText, metric === m && styles.toggleTextOn]}>
                {m === 'score' ? 'Puntaje' : 'Señal'}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      <View style={styles.chartRow}>
        {/* Eje Y */}
        <View style={styles.yAxis}>
          {yLabels.map((l, i) => (
            <Text
              key={l}
              style={[
                styles.yLabel,
                { top: LABEL_H + (PLOT_H / 2) * i - 7 },
              ]}
            >
              {l}
            </Text>
          ))}
        </View>

        {/* Área de dibujo */}
        <View style={styles.plot}>
          {[0, 0.25, 0.5, 0.75, 1].map((p) => (
            <View
              key={p}
              style={[
                styles.gridLine,
                { top: LABEL_H + PLOT_H * p },
                p === 1 && styles.baseLine,
              ]}
            />
          ))}

          <View style={styles.columns}>
            {items.map((net) => {
              const pct = metric === 'score' ? net.score : net.signalPercentage ?? 0;
              const color = theme.badge[net.badge];
              const h = Math.max(4, (Math.min(100, pct) / 100) * bladeMax);
              const animatedH = grow.interpolate({
                inputRange: [0, 1],
                outputRange: [0, h],
              });
              const value =
                metric === 'score'
                  ? String(net.score)
                  : net.rssi !== null
                  ? String(net.rssi)
                  : 'N/D';

              return (
                <View key={net.id} style={styles.column}>
                  <Text style={styles.value}>{value}</Text>
                  {theme.saberBars ? (
                    <Saber color={color} height={animatedH} />
                  ) : (
                    <Animated.View
                      style={[styles.bar, { height: animatedH, backgroundColor: color }]}
                    />
                  )}
                </View>
              );
            })}
          </View>
        </View>
      </View>

      {/* Eje X: número de cada red */}
      <View style={styles.xAxis}>
        <View style={styles.yAxisSpacer} />
        <View style={styles.xLabels}>
          {items.map((net, i) => (
            <Text key={net.id} style={styles.xLabel}>
              {i + 1}
            </Text>
          ))}
        </View>
      </View>

      {/* Leyenda con nombres completos */}
      <View style={styles.legend}>
        {items.map((net, i) => (
          <View key={net.id} style={styles.legendRow}>
            <Text style={styles.legendNum}>{i + 1}</Text>
            <View style={[styles.legendDot, { backgroundColor: theme.badge[net.badge] }]} />
            <Text style={styles.legendName} numberOfLines={2}>
              {net.ssid}
            </Text>
            <Text style={styles.legendValue}>
              {metric === 'score'
                ? `${net.score} pts`
                : net.rssi !== null
                ? `${net.rssi} dBm`
                : 'No disponible'}
            </Text>
          </View>
        ))}
      </View>

      <Text style={styles.caption}>
        {metric === 'score'
          ? 'Puntaje de 0 a 100'
          : 'Señal en dBm: más cerca de 0 es mejor'}
      </Text>
    </View>
  );
};

/** Barra con forma de sable de luz: núcleo blanco, brillo de color y empuñadura. */
const Saber: React.FC<{ color: string; height: Animated.AnimatedInterpolation<number> }> = ({
  color,
  height,
}) => (
  <View style={saber.wrap}>
    <Animated.View
      style={[
        saber.glow,
        {
          height,
          backgroundColor: color,
          shadowColor: color,
        },
      ]}
    >
      <View style={saber.core} />
    </Animated.View>
    <View style={saber.emitter} />
    <View style={saber.hilt}>
      <View style={saber.grip} />
      <View style={saber.grip} />
    </View>
  </View>
);

const saber = StyleSheet.create({
  wrap: {
    alignItems: 'center',
  },
  glow: {
    width: 12,
    borderTopLeftRadius: 6,
    borderTopRightRadius: 6,
    alignItems: 'center',
    paddingTop: 2,
    opacity: 0.95,
    shadowOpacity: 1,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 0 },
    elevation: 6,
    overflow: 'visible',
  },
  core: {
    flex: 1,
    width: 4,
    borderRadius: 2,
    backgroundColor: '#FFFFFF',
    opacity: 0.9,
  },
  emitter: {
    width: 16,
    height: 3,
    backgroundColor: '#D1D5DB',
  },
  hilt: {
    width: 12,
    height: HILT_H - 3,
    backgroundColor: '#6B7280',
    borderBottomLeftRadius: 2,
    borderBottomRightRadius: 2,
    justifyContent: 'space-evenly',
    alignItems: 'center',
  },
  grip: {
    width: 12,
    height: 2,
    backgroundColor: '#1F2937',
  },
});

const makeStyles = (t: AppTheme) =>
  StyleSheet.create({
    card: {
      backgroundColor: t.colors.card,
      borderRadius: 14,
      padding: 16,
      marginBottom: 20,
      borderWidth: t.starfield ? 1 : 0,
      borderColor: t.colors.border,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      flexWrap: 'wrap',
      gap: 8,
      marginBottom: 8,
    },
    title: {
      fontSize: 16,
      fontWeight: '700',
      color: t.starfield ? t.colors.title : t.colors.text,
      textTransform: t.titleUppercase ? 'uppercase' : 'none',
      letterSpacing: t.titleUppercase ? 1.5 : 0,
    },
    toggle: {
      flexDirection: 'row',
      backgroundColor: t.colors.segmentBg,
      borderRadius: 8,
      padding: 3,
    },
    toggleBtn: {
      paddingHorizontal: 12,
      minHeight: 32,
      justifyContent: 'center',
      borderRadius: 6,
    },
    toggleBtnOn: {
      backgroundColor: t.colors.segmentActive,
    },
    toggleText: {
      fontSize: 13,
      color: t.colors.muted,
      fontWeight: '500',
    },
    toggleTextOn: {
      color: t.starfield ? t.colors.primary : t.colors.text,
      fontWeight: '600',
    },
    chartRow: {
      flexDirection: 'row',
      height: LABEL_H + PLOT_H,
    },
    yAxis: {
      width: 34,
      position: 'relative',
    },
    yAxisSpacer: {
      width: 34,
    },
    yLabel: {
      position: 'absolute',
      right: 6,
      fontSize: 11,
      color: t.colors.muted,
    },
    plot: {
      flex: 1,
      position: 'relative',
    },
    gridLine: {
      position: 'absolute',
      left: 0,
      right: 0,
      height: 1,
      backgroundColor: t.colors.grid,
    },
    baseLine: {
      backgroundColor: t.colors.border,
    },
    columns: {
      ...StyleSheet.absoluteFillObject,
      flexDirection: 'row',
      alignItems: 'flex-end',
    },
    column: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'flex-end',
    },
    value: {
      fontSize: 12,
      fontWeight: '700',
      color: t.colors.text,
      marginBottom: 4,
    },
    bar: {
      width: '60%',
      maxWidth: 30,
      borderTopLeftRadius: 6,
      borderTopRightRadius: 6,
    },
    xAxis: {
      flexDirection: 'row',
      marginTop: 6,
    },
    xLabels: {
      flex: 1,
      flexDirection: 'row',
    },
    xLabel: {
      flex: 1,
      textAlign: 'center',
      fontSize: 13,
      fontWeight: '700',
      color: t.colors.muted,
    },
    legend: {
      marginTop: 14,
      gap: 8,
    },
    legendRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    legendNum: {
      width: 16,
      fontSize: 13,
      fontWeight: '700',
      color: t.colors.muted,
      textAlign: 'right',
    },
    legendDot: {
      width: 10,
      height: 10,
      borderRadius: 5,
    },
    legendName: {
      flex: 1,
      fontSize: 14,
      color: t.colors.text,
    },
    legendValue: {
      fontSize: 14,
      fontWeight: '600',
      color: t.colors.text,
    },
    caption: {
      fontSize: 12,
      color: t.colors.muted,
      marginTop: 12,
    },
  });

import React, { memo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { type AppTheme, useTheme, useThemedStyles } from '../theme';
import type { ScoredWifiNetwork } from '../types';
import { SignalBars } from './SignalBars';

interface NetworkCardProps {
  network: ScoredWifiNetwork;
  onPressConnect: (network: ScoredWifiNetwork) => void;
}

const NetworkCardBase: React.FC<NetworkCardProps> = ({
  network,
  onPressConnect,
}) => {
  const { theme } = useTheme();
  const styles = useThemedStyles(makeStyles);
  const [open, setOpen] = useState(false);

  const tint = theme.badge[network.badge];
  const insecure =
    network.securityType === 'Abierta' || network.securityType === 'WEP';

  return (
    <View style={styles.card}>
      <Pressable
        onPress={() => setOpen((v) => !v)}
        style={styles.main}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        accessibilityLabel={`${network.ssid}, ${network.score} puntos, ${network.badge}`}
      >
        <SignalBars percentage={network.signalPercentage} color={tint} />

        <View style={styles.info}>
          <Text style={styles.name} numberOfLines={2}>
            {network.ssid}
          </Text>
          <Text style={styles.meta}>
            {network.rssi !== null ? `${network.rssi} dBm` : 'Señal no disponible'}
            {'  ·  '}
            <Text style={insecure ? styles.warn : undefined}>
              {network.securityType}
            </Text>
          </Text>
          <Text style={[styles.badge, { color: tint }]}>{network.badge}</Text>
        </View>

        <View style={styles.scoreBox}>
          <Text style={styles.score}>{network.score}</Text>
          <Text style={styles.scoreUnit}>/100</Text>
        </View>
      </Pressable>

      {open && (
        <View style={styles.details}>
          <Text style={styles.detailsTitle}>Por qué este puntaje</Text>
          <Factor
            text={network.factors[0]}
            pts={`${network.scoreBreakdown.signalPoints}/60`}
            styles={styles}
          />
          <Factor
            text={network.factors[1]}
            pts={`${network.scoreBreakdown.securityPoints}/30`}
            styles={styles}
          />
          <Factor
            text={network.factors[2]}
            pts={`${network.scoreBreakdown.bandPoints}/10`}
            styles={styles}
          />
          <Text style={styles.internet}>
            Internet: {network.internetVerifyNote}
          </Text>

          <Pressable
            onPress={() => onPressConnect(network)}
            style={({ pressed }) => [styles.connect, pressed && { opacity: 0.8 }]}
            accessibilityRole="button"
          >
            <Text style={styles.connectText}>Conectar…</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
};

const Factor = ({
  text,
  pts,
  styles,
}: {
  text: string;
  pts: string;
  styles: ReturnType<typeof makeStyles>;
}) => (
  <View style={styles.factor}>
    <Text style={styles.factorText}>{text}</Text>
    <Text style={styles.factorPts}>{pts}</Text>
  </View>
);

export const NetworkCard = memo(NetworkCardBase);

const makeStyles = (t: AppTheme) =>
  StyleSheet.create({
    card: {
      backgroundColor: t.colors.card,
      borderRadius: 14,
      padding: 14,
      marginBottom: 10,
      borderWidth: t.starfield ? 1 : 0,
      borderColor: t.colors.border,
    },
    main: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 14,
    },
    info: {
      flex: 1,
    },
    name: {
      fontSize: 16,
      fontWeight: '600',
      color: t.colors.text,
    },
    meta: {
      fontSize: 13,
      color: t.colors.muted,
      marginTop: 2,
    },
    warn: {
      color: t.colors.amber,
      fontWeight: '600',
    },
    badge: {
      fontSize: 13,
      fontWeight: '600',
      marginTop: 4,
    },
    scoreBox: {
      alignItems: 'flex-end',
    },
    score: {
      fontSize: 24,
      fontWeight: '700',
      color: t.colors.text,
    },
    scoreUnit: {
      fontSize: 12,
      color: t.colors.muted,
      marginTop: -2,
    },
    details: {
      marginTop: 14,
      paddingTop: 12,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: t.colors.border,
      gap: 8,
    },
    detailsTitle: {
      fontSize: 13,
      fontWeight: '600',
      color: t.colors.muted,
    },
    factor: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      gap: 10,
    },
    factorText: {
      flex: 1,
      fontSize: 14,
      color: t.colors.text,
    },
    factorPts: {
      fontSize: 14,
      fontWeight: '600',
      color: t.colors.text,
    },
    internet: {
      fontSize: 13,
      color: t.colors.muted,
    },
    connect: {
      marginTop: 4,
      minHeight: 44,
      borderRadius: 10,
      backgroundColor: t.colors.primarySoft,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: t.starfield ? 1 : 0,
      borderColor: t.colors.primary,
    },
    connectText: {
      fontSize: 15,
      fontWeight: '600',
      color: t.colors.primary,
    },
  });

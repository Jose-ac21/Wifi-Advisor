import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { type AppTheme, useTheme, useThemedStyles } from '../theme';
import type { CurrentWifiStatus } from '../types';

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
  const { theme } = useTheme();
  const styles = useThemedStyles(makeStyles);

  let title = 'Wi‑Fi: No disponible';
  let dot = theme.colors.gray;

  if (status.wifiEnabled === false) {
    title = 'Wi‑Fi apagado';
    dot = theme.colors.red;
  } else if (status.isConnectedToWifi) {
    const name = status.currentSsid.startsWith('No disponible')
      ? 'una red Wi‑Fi'
      : status.currentSsid;
    title = `Conectado a ${name}`;
    dot = theme.colors.green;
  } else if (status.wifiEnabled === true) {
    title = 'Wi‑Fi encendido, sin conexión';
    dot = theme.colors.amber;
  }

  const internet =
    status.isInternetReachable === null
      ? 'No disponible'
      : status.isInternetReachable
      ? 'Sí'
      : 'No';

  return (
    <View style={styles.card}>
      <View style={[styles.dot, { backgroundColor: dot }]} />
      <View style={styles.texts}>
        <Text style={styles.title} numberOfLines={2}>
          {title}
        </Text>
        <Text style={styles.sub}>
          Internet: {internet} · IP: {status.ipAddress}
        </Text>
      </View>
      <Pressable
        onPress={onRefresh}
        disabled={loading}
        hitSlop={8}
        style={styles.refresh}
        accessibilityRole="button"
        accessibilityLabel="Actualizar estado del Wi-Fi"
      >
        {loading ? (
          <ActivityIndicator size="small" color={theme.colors.primary} />
        ) : (
          <Text style={styles.refreshText}>↻</Text>
        )}
      </Pressable>
    </View>
  );
};

const makeStyles = (t: AppTheme) =>
  StyleSheet.create({
    card: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: t.colors.card,
      borderRadius: 14,
      padding: 14,
      gap: 12,
      marginBottom: 12,
      borderWidth: t.starfield ? 1 : 0,
      borderColor: t.colors.border,
    },
    dot: {
      width: 10,
      height: 10,
      borderRadius: 5,
    },
    texts: {
      flex: 1,
    },
    title: {
      fontSize: 15,
      fontWeight: '600',
      color: t.colors.text,
    },
    sub: {
      fontSize: 13,
      color: t.colors.muted,
      marginTop: 2,
    },
    refresh: {
      width: 40,
      height: 40,
      borderRadius: 20,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: t.colors.track,
    },
    refreshText: {
      fontSize: 20,
      color: t.colors.primary,
      fontWeight: '600',
    },
  });

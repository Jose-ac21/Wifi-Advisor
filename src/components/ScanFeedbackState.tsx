import React from 'react';
import { ActivityIndicator, Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { type AppTheme, useTheme, useThemedStyles } from '../theme';
import type { ScanErrorCode } from '../types';
import {
  openAndroidLocationSettings,
  openAndroidWifiSettings,
} from '../wifiScanner';

interface ScanFeedbackStateProps {
  scanning: boolean;
  hasScannedOnce: boolean;
  errorCode?: ScanErrorCode;
  errorMessage?: string;
  onRetryScan: () => void;
}

const TITLES: Record<ScanErrorCode, string> = {
  PERMISSION_DENIED: 'Falta el permiso de ubicación',
  PERMISSION_BLOCKED: 'Permiso de ubicación bloqueado',
  WIFI_DISABLED: 'El Wi‑Fi está apagado',
  LOCATION_DISABLED: 'La ubicación está apagada',
  NATIVE_MODULE_UNAVAILABLE: 'Escaneo no disponible aquí',
  THROTTLED: 'Demasiadas búsquedas seguidas',
  EMPTY_RESULTS: 'No se encontraron redes',
  UNKNOWN_ERROR: 'No se pudo buscar',
};

export const ScanFeedbackState: React.FC<ScanFeedbackStateProps> = ({
  scanning,
  hasScannedOnce,
  errorCode,
  errorMessage,
  onRetryScan,
}) => {
  const { theme } = useTheme();
  const styles = useThemedStyles(makeStyles);

  if (scanning) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
        <Text style={styles.centerText}>{theme.copy.scanning}</Text>
      </View>
    );
  }

  if (!hasScannedOnce || !errorCode) return null;

  let action: { label: string; onPress: () => void } | null = null;
  if (errorCode === 'PERMISSION_DENIED' || errorCode === 'PERMISSION_BLOCKED') {
    action = { label: 'Abrir permisos', onPress: () => Linking.openSettings() };
  } else if (errorCode === 'WIFI_DISABLED') {
    action = { label: 'Abrir ajustes de Wi‑Fi', onPress: openAndroidWifiSettings };
  } else if (errorCode === 'LOCATION_DISABLED' || errorCode === 'EMPTY_RESULTS') {
    action = { label: 'Abrir ubicación', onPress: openAndroidLocationSettings };
  }

  return (
    <View style={styles.card}>
      <Text style={styles.title}>{TITLES[errorCode]}</Text>
      {!!errorMessage && <Text style={styles.message}>{errorMessage}</Text>}

      <View style={styles.actions}>
        {action && (
          <Pressable onPress={action.onPress} style={styles.btnPrimary} accessibilityRole="button">
            <Text style={styles.btnPrimaryText}>{action.label}</Text>
          </Pressable>
        )}
        <Pressable onPress={onRetryScan} style={styles.btnGhost} accessibilityRole="button">
          <Text style={styles.btnGhostText}>Reintentar</Text>
        </Pressable>
      </View>
    </View>
  );
};

const makeStyles = (t: AppTheme) =>
  StyleSheet.create({
    center: {
      alignItems: 'center',
      paddingVertical: 32,
      gap: 10,
    },
    centerText: {
      fontSize: 15,
      color: t.colors.muted,
    },
    card: {
      backgroundColor: t.colors.card,
      borderRadius: 14,
      padding: 16,
      marginBottom: 16,
      borderWidth: t.starfield ? 1 : 0,
      borderColor: t.colors.border,
    },
    title: {
      fontSize: 16,
      fontWeight: '700',
      color: t.colors.text,
    },
    message: {
      fontSize: 14,
      color: t.colors.muted,
      marginTop: 4,
      lineHeight: 20,
    },
    actions: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
      marginTop: 14,
    },
    btnPrimary: {
      minHeight: 44,
      paddingHorizontal: 16,
      borderRadius: 10,
      backgroundColor: t.colors.primary,
      justifyContent: 'center',
    },
    btnPrimaryText: {
      color: t.colors.onPrimary,
      fontSize: 14,
      fontWeight: '600',
    },
    btnGhost: {
      minHeight: 44,
      paddingHorizontal: 16,
      borderRadius: 10,
      backgroundColor: t.colors.track,
      justifyContent: 'center',
    },
    btnGhostText: {
      color: t.colors.text,
      fontSize: 14,
      fontWeight: '600',
    },
  });

import React from 'react';
import {
  ActivityIndicator,
  Linking,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  openAndroidLocationSettings,
  openAndroidWifiSettings,
} from '../services/wifiScanner';
import type { ScanErrorCode, ScanMode } from '../types/wifi';

interface ScanFeedbackStateProps {
  scanning: boolean;
  hasScannedOnce: boolean;
  mode: ScanMode;
  errorCode?: ScanErrorCode;
  errorMessage?: string;
  onRetryScan: () => void;
  onSwitchToDemo: () => void;
}

export const ScanFeedbackState: React.FC<ScanFeedbackStateProps> = ({
  scanning,
  hasScannedOnce,
  mode,
  errorCode,
  errorMessage,
  onRetryScan,
  onSwitchToDemo,
}) => {
  if (scanning) {
    return (
      <View style={styles.stateCard}>
        <ActivityIndicator size="large" color="#2563EB" />
        <Text style={styles.stateTitle}>
          {mode === 'demo'
            ? 'Generando escenario de demostración...'
            : 'Escaneando redes Wi‑Fi cercanas en Android...'}
        </Text>
        <Text style={styles.stateDescription}>
          {mode === 'demo'
            ? 'Analizando intensidad de señal, seguridad y banda de frecuencia de las redes de prueba.'
            : 'Consultando el módulo Wi‑Fi del teléfono y calculando el puntaje de cada red detectada.'}
        </Text>
      </View>
    );
  }

  if (!hasScannedOnce) {
    return (
      <View style={styles.stateCard}>
        <Text style={styles.stateTitle}>Listo para analizar redes</Text>
        <Text style={styles.stateDescription}>
          Toca el botón principal{' '}
          <Text style={styles.boldText}>“Buscar redes”</Text> para detectar,
          comparar y ordenar las redes según su intensidad de señal, protocolo
          de seguridad y banda de frecuencia.
        </Text>
      </View>
    );
  }

  if (!errorCode) {
    return null;
  }

  return (
    <View style={[styles.stateCard, styles.errorCard]}>
      <Text style={styles.errorTitle}>
        {errorCode === 'PERMISSION_DENIED' || errorCode === 'PERMISSION_BLOCKED'
          ? 'Permiso de ubicación requerido por Android'
          : errorCode === 'WIFI_DISABLED'
          ? 'El Wi‑Fi del teléfono está apagado'
          : errorCode === 'LOCATION_DISABLED'
          ? 'La Ubicación (GPS) está desactivada'
          : errorCode === 'NATIVE_MODULE_UNAVAILABLE'
          ? 'Se requiere Development Build para el Escaneo real'
          : errorCode === 'THROTTLED'
          ? 'Límite de frecuencia de escaneo de Android'
          : errorCode === 'EMPTY_RESULTS'
          ? 'No se encontraron redes Wi‑Fi cercanas'
          : 'No se pudo completar el escaneo'}
      </Text>

      <Text style={styles.errorDescription}>{errorMessage}</Text>

      <View style={styles.actionsColumn}>
        {(errorCode === 'PERMISSION_DENIED' ||
          errorCode === 'PERMISSION_BLOCKED') && (
          <Pressable
            onPress={() => Linking.openSettings()}
            style={({ pressed }) => [
              styles.primaryActionBtn,
              pressed && styles.btnPressed,
            ]}
            accessibilityRole="button"
          >
            <Text style={styles.primaryActionBtnText}>
              Abrir permisos de la aplicación
            </Text>
          </Pressable>
        )}

        {errorCode === 'WIFI_DISABLED' && (
          <Pressable
            onPress={openAndroidWifiSettings}
            style={({ pressed }) => [
              styles.primaryActionBtn,
              pressed && styles.btnPressed,
            ]}
            accessibilityRole="button"
          >
            <Text style={styles.primaryActionBtnText}>
              Abrir Ajustes de Wi‑Fi de Android
            </Text>
          </Pressable>
        )}

        {(errorCode === 'LOCATION_DISABLED' ||
          errorCode === 'EMPTY_RESULTS') && (
          <Pressable
            onPress={openAndroidLocationSettings}
            style={({ pressed }) => [
              styles.primaryActionBtn,
              pressed && styles.btnPressed,
            ]}
            accessibilityRole="button"
          >
            <Text style={styles.primaryActionBtnText}>
              Abrir Ajustes de Ubicación (GPS)
            </Text>
          </Pressable>
        )}

        <Pressable
          onPress={onRetryScan}
          style={({ pressed }) => [
            styles.secondaryActionBtn,
            pressed && styles.btnPressed,
          ]}
          accessibilityRole="button"
        >
          <Text style={styles.secondaryActionBtnText}>
            Reintentar búsqueda
          </Text>
        </Pressable>

        {mode === 'real' && (
          <Pressable
            onPress={onSwitchToDemo}
            style={({ pressed }) => [
              styles.demoFallbackBtn,
              pressed && styles.btnPressed,
            ]}
            accessibilityRole="button"
          >
            <Text style={styles.demoFallbackBtnText}>
              Probar en Modo demostración (para exposición)
            </Text>
          </Pressable>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  stateCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
  },
  errorCard: {
    borderColor: '#FCA5A5',
    backgroundColor: '#FFFBFB',
    alignItems: 'stretch',
  },
  stateTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
    marginTop: 10,
    marginBottom: 6,
    textAlign: 'center',
  },
  stateDescription: {
    fontSize: 14,
    color: '#475569',
    textAlign: 'center',
    lineHeight: 20,
  },
  boldText: {
    fontWeight: '700',
    color: '#0F172A',
  },
  errorTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#991B1B',
    marginBottom: 8,
  },
  errorDescription: {
    fontSize: 14,
    color: '#7F1D1D',
    lineHeight: 20,
    marginBottom: 16,
  },
  actionsColumn: {
    gap: 10,
  },
  primaryActionBtn: {
    minHeight: 48,
    backgroundColor: '#DC2626',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  primaryActionBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  secondaryActionBtn: {
    minHeight: 48,
    backgroundColor: '#0F172A',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  secondaryActionBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  demoFallbackBtn: {
    minHeight: 48,
    backgroundColor: '#FEF3C7',
    borderWidth: 1,
    borderColor: '#F59E0B',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  demoFallbackBtnText: {
    color: '#92400E',
    fontSize: 13,
    fontWeight: '700',
  },
  btnPressed: {
    opacity: 0.85,
  },
});

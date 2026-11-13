import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { ScanMode } from '../types/wifi';

interface ModeSelectorProps {
  mode: ScanMode;
  onSelectMode: (mode: ScanMode) => void;
  nativeModuleAvailable: boolean;
}

export const ModeSelector: React.FC<ModeSelectorProps> = ({
  mode,
  onSelectMode,
  nativeModuleAvailable,
}) => {
  return (
    <View style={styles.container}>
      <Text style={styles.sectionLabel}>Modo de operación</Text>

      <View style={styles.segmentedControl} accessibilityRole="radiogroup">
        <Pressable
          onPress={() => onSelectMode('demo')}
          style={[
            styles.optionButton,
            mode === 'demo' && styles.optionButtonActiveDemo,
          ]}
          accessibilityRole="radio"
          accessibilityState={{ checked: mode === 'demo' }}
          accessibilityLabel="Modo demostración"
        >
          <Text
            style={[
              styles.optionTitle,
              mode === 'demo' && styles.optionTitleActive,
            ]}
          >
            Modo demostración
          </Text>
          <Text
            style={[
              styles.optionSubtitle,
              mode === 'demo' && styles.optionSubtitleActive,
            ]}
          >
            Sin permisos · Datos de prueba
          </Text>
        </Pressable>

        <Pressable
          onPress={() => onSelectMode('real')}
          style={[
            styles.optionButton,
            mode === 'real' && styles.optionButtonActiveReal,
          ]}
          accessibilityRole="radio"
          accessibilityState={{ checked: mode === 'real' }}
          accessibilityLabel="Escaneo real"
        >
          <Text
            style={[
              styles.optionTitle,
              mode === 'real' && styles.optionTitleActive,
            ]}
          >
            Escaneo real
          </Text>
          <Text
            style={[
              styles.optionSubtitle,
              mode === 'real' && styles.optionSubtitleActive,
            ]}
          >
            Android Wi‑Fi · Permiso GPS
          </Text>
        </Pressable>
      </View>

      {mode === 'demo' ? (
        <View style={styles.demoNoticeBox}>
          <Text style={styles.demoNoticeTitle}>
            Modo demostración activo (Ideal para exposición)
          </Text>
          <Text style={styles.demoNoticeText}>
            Genera 6 redes ficticias variadas sin requerir permisos de Android
            ni conexión a Internet, permitiendo demostrar cómo se comparan
            señales fuertes, redes abiertas e inseguras y bandas de 2.4 / 5 GHz.
          </Text>
        </View>
      ) : (
        <View
          style={[
            styles.realNoticeBox,
            !nativeModuleAvailable && styles.realNoticeBoxWarning,
          ]}
        >
          <Text
            style={[
              styles.realNoticeTitle,
              !nativeModuleAvailable && styles.realNoticeTitleWarning,
            ]}
          >
            {nativeModuleAvailable
              ? 'Escaneo real de Android listo (Módulo nativo activo)'
              : 'Escaneo real seleccionado (Requiere Development Build)'}
          </Text>
          <Text
            style={[
              styles.realNoticeText,
              !nativeModuleAvailable && styles.realNoticeTextWarning,
            ]}
          >
            {nativeModuleAvailable
              ? 'Consultará las antenas Wi‑Fi reales cercanas usando el hardware de Android. Requiere permiso de Ubicación precisa y que el Wi‑Fi y GPS estén encendidos.'
              : 'Estás ejecutando la app sin el módulo nativo compilado (por ejemplo, en Expo Go). Al buscar redes verás los pasos para compilar la Development Build, o puedes cambiar al Modo demostración.'}
          </Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  sectionLabel: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 10,
  },
  segmentedControl: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 12,
  },
  optionButton: {
    flex: 1,
    minWidth: 140,
    minHeight: 56,
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
    backgroundColor: '#F8FAFC',
    borderWidth: 1.5,
    borderColor: '#CBD5E1',
    justifyContent: 'center',
  },
  optionButtonActiveDemo: {
    backgroundColor: '#1E293B',
    borderColor: '#0F172A',
  },
  optionButtonActiveReal: {
    backgroundColor: '#0F766E',
    borderColor: '#115E59',
  },
  optionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1E293B',
    marginBottom: 2,
  },
  optionTitleActive: {
    color: '#FFFFFF',
  },
  optionSubtitle: {
    fontSize: 12,
    color: '#64748B',
  },
  optionSubtitleActive: {
    color: '#E2E8F0',
  },
  demoNoticeBox: {
    backgroundColor: '#FFFBEB',
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  demoNoticeTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#92400E',
    marginBottom: 4,
  },
  demoNoticeText: {
    fontSize: 13,
    color: '#78350F',
    lineHeight: 19,
  },
  realNoticeBox: {
    backgroundColor: '#F0FDFA',
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: '#99F6E4',
  },
  realNoticeBoxWarning: {
    backgroundColor: '#FEF2F2',
    borderColor: '#FECACA',
  },
  realNoticeTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#115E59',
    marginBottom: 4,
  },
  realNoticeTitleWarning: {
    color: '#991B1B',
  },
  realNoticeText: {
    fontSize: 13,
    color: '#134E4A',
    lineHeight: 19,
  },
  realNoticeTextWarning: {
    color: '#7F1D1D',
  },
});

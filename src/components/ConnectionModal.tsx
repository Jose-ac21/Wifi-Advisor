import React, { useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import {
  attemptExplicitWifiConnection,
  openAndroidWifiSettings,
} from '../services/wifiScanner';
import type { ScoredWifiNetwork } from '../types/wifi';

interface ConnectionModalProps {
  visible: boolean;
  network: ScoredWifiNetwork | null;
  nativeModuleAvailable: boolean;
  onClose: () => void;
  onConnectionStatusChanged: () => void;
}

export const ConnectionModal: React.FC<ConnectionModalProps> = ({
  visible,
  network,
  nativeModuleAvailable,
  onClose,
  onConnectionStatusChanged,
}) => {
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    isSuccess: boolean;
    text: string;
  } | null>(null);

  if (!network) {
    return null;
  }

  const isOpen = network.securityType === 'Abierta';
  const isWep = network.securityType === 'WEP';

  const handleClose = () => {
    setPassword('');
    setFeedback(null);
    setSubmitting(false);
    onClose();
  };

  const handleDirectAttempt = async () => {
    if (!isOpen && password.trim().length < 1) {
      setFeedback({
        isSuccess: false,
        text: 'Ingresa la contraseña de la red para solicitar la conexión a Android, o usa el botón de Ajustes de Wi‑Fi.',
      });
      return;
    }

    setSubmitting(true);
    setFeedback(null);

    const res = await attemptExplicitWifiConnection({
      ssid: network.ssid,
      password: password.trim(),
      isOpenNetwork: isOpen,
      isWepNetwork: isWep,
    });

    setSubmitting(false);
    setFeedback({
      isSuccess: res.success,
      text: res.message,
    });

    if (res.success) {
      onConnectionStatusChanged();
    }
  };

  const handleOpenSettings = async () => {
    await openAndroidWifiSettings();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={handleClose}
    >
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
          >
            <Text style={styles.modalTitle}>Confirmación de conexión</Text>
            <Text style={styles.ssidHeading}>{network.ssid}</Text>

            <View style={styles.summaryBox}>
              <Text style={styles.summaryLine}>
                • Puntaje WiFi Advisor: {network.score} / 100 pts (
                {network.badge})
              </Text>
              <Text style={styles.summaryLine}>
                • Intensidad de señal:{' '}
                {network.rssi !== null
                  ? `${network.rssi} dBm (${network.signalQualityLabel})`
                  : 'No disponible'}
              </Text>
              <Text style={styles.summaryLine}>
                • Tipo de seguridad: {network.securityType}
              </Text>
            </View>

            {(isOpen || isWep) && (
              <View style={styles.securityWarningBox}>
                <Text style={styles.securityWarningTitle}>
                  Advertencia de seguridad
                </Text>
                <Text style={styles.securityWarningText}>
                  Esta red utiliza seguridad "{network.securityType}". No se
                  recomienda transmitir contraseñas, datos bancarios ni
                  información sensible en redes abiertas o WEP.
                </Text>
              </View>
            )}

            {network.isDemo ? (
              <View style={styles.demoExplanationBox}>
                <Text style={styles.demoExplanationTitle}>
                  Red ficticia del Modo demostración
                </Text>
                <Text style={styles.demoExplanationText}>
                  "{network.ssid}" es una red de ejemplo para exposición
                  académica y no existe físicamente. WiFi Advisor no simula
                  conexiones falsas. Si deseas conectarte a una red real de tu
                  entorno, puedes abrir los Ajustes de Wi‑Fi de tu teléfono
                  Android o cambiar al modo "Escaneo real".
                </Text>
              </View>
            ) : (
              <View style={styles.realConnectionSection}>
                <View style={styles.androidPolicyBox}>
                  <Text style={styles.androidPolicyTitle}>
                    Sobre la conexión en Android 10 o superior
                  </Text>
                  <Text style={styles.androidPolicyText}>
                    Por seguridad del sistema operativo Android, las
                    aplicaciones no pueden cambiar la red Wi‑Fi de forma
                    silenciosa. Puedes conectarte de forma 100% confiable desde
                    los Ajustes de Wi‑Fi del sistema o solicitar el diálogo
                    nativo de Android aquí debajo.
                  </Text>
                </View>

                {nativeModuleAvailable && (
                  <View style={styles.directConnectForm}>
                    {!isOpen && (
                      <View style={styles.inputGroup}>
                        <Text style={styles.inputLabel}>
                          Contraseña de "{network.ssid}"
                        </Text>
                        <TextInput
                          value={password}
                          onChangeText={setPassword}
                          placeholder="Escribe la contraseña de la red"
                          placeholderTextColor="#94A3B8"
                          secureTextEntry
                          autoCapitalize="none"
                          autoCorrect={false}
                          style={styles.textInput}
                        />
                      </View>
                    )}

                    <Pressable
                      onPress={handleDirectAttempt}
                      disabled={submitting}
                      style={({ pressed }) => [
                        styles.secondaryActionButton,
                        pressed && styles.buttonPressed,
                      ]}
                      accessibilityRole="button"
                    >
                      {submitting ? (
                        <ActivityIndicator size="small" color="#0F172A" />
                      ) : (
                        <Text style={styles.secondaryActionText}>
                          Solicitar diálogo de conexión a Android
                        </Text>
                      )}
                    </Pressable>
                  </View>
                )}
              </View>
            )}

            {feedback && (
              <View
                style={[
                  styles.feedbackBox,
                  feedback.isSuccess
                    ? styles.feedbackSuccess
                    : styles.feedbackInfo,
                ]}
              >
                <Text style={styles.feedbackText}>{feedback.text}</Text>
              </View>
            )}

            <Pressable
              onPress={handleOpenSettings}
              style={({ pressed }) => [
                styles.primarySettingsButton,
                pressed && styles.buttonPressed,
              ]}
              accessibilityRole="button"
            >
              <Text style={styles.primarySettingsButtonText}>
                Abrir Ajustes de Wi‑Fi de Android
              </Text>
            </Pressable>

            <Pressable
              onPress={handleClose}
              style={({ pressed }) => [
                styles.closeButton,
                pressed && styles.buttonPressed,
              ]}
              accessibilityRole="button"
            >
              <Text style={styles.closeButtonText}>Cerrar</Text>
            </Pressable>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.6)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 28,
    maxHeight: '88%',
  },
  scrollContent: {
    paddingBottom: 12,
  },
  modalTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#64748B',
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  ssidHeading: {
    fontSize: 20,
    fontWeight: '800',
    color: '#0F172A',
    marginBottom: 12,
  },
  summaryBox: {
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 12,
    gap: 4,
  },
  summaryLine: {
    fontSize: 13,
    color: '#334155',
    fontWeight: '600',
  },
  securityWarningBox: {
    backgroundColor: '#FEF3C7',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#F59E0B',
    marginBottom: 12,
  },
  securityWarningTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#92400E',
    marginBottom: 4,
  },
  securityWarningText: {
    fontSize: 13,
    color: '#78350F',
    lineHeight: 18,
  },
  demoExplanationBox: {
    backgroundColor: '#EFF6FF',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#BFDBFE',
    marginBottom: 14,
  },
  demoExplanationTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1E3A8A',
    marginBottom: 4,
  },
  demoExplanationText: {
    fontSize: 13,
    color: '#1E40AF',
    lineHeight: 19,
  },
  realConnectionSection: {
    marginBottom: 12,
  },
  androidPolicyBox: {
    backgroundColor: '#F1F5F9',
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
  },
  androidPolicyTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 4,
  },
  androidPolicyText: {
    fontSize: 12,
    color: '#475569',
    lineHeight: 18,
  },
  directConnectForm: {
    gap: 10,
  },
  inputGroup: {
    gap: 6,
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1E293B',
  },
  textInput: {
    minHeight: 48,
    borderWidth: 1.5,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    paddingHorizontal: 12,
    fontSize: 14,
    color: '#0F172A',
    backgroundColor: '#FFFFFF',
  },
  secondaryActionButton: {
    minHeight: 48,
    borderRadius: 12,
    backgroundColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  secondaryActionText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0F172A',
  },
  feedbackBox: {
    borderRadius: 10,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
  },
  feedbackSuccess: {
    backgroundColor: '#DCFCE7',
    borderColor: '#86EFAC',
  },
  feedbackInfo: {
    backgroundColor: '#FEF2F2',
    borderColor: '#FECACA',
  },
  feedbackText: {
    fontSize: 13,
    color: '#0F172A',
    lineHeight: 18,
  },
  primarySettingsButton: {
    minHeight: 50,
    borderRadius: 12,
    backgroundColor: '#2563EB',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    marginBottom: 10,
  },
  primarySettingsButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  closeButton: {
    minHeight: 48,
    borderRadius: 12,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#334155',
  },
  buttonPressed: {
    opacity: 0.85,
  },
});

import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { type AppTheme, useTheme, useThemedStyles } from '../theme';
import type { ScoredWifiNetwork } from '../types';
import {
  attemptExplicitWifiConnection,
  openAndroidWifiSettings,
} from '../wifiScanner';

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
  const { theme } = useTheme();
  const styles = useThemedStyles(makeStyles);
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (!visible) {
      setPassword('');
      setFeedback(null);
      setBusy(false);
    }
  }, [visible]);

  if (!network) return null;

  const isOpen = network.securityType === 'Abierta';
  const isWep = network.securityType === 'WEP';

  const connect = async () => {
    if (!isOpen && !password.trim()) {
      setFeedback('Escribe la contraseña.');
      return;
    }
    setBusy(true);
    const res = await attemptExplicitWifiConnection({
      ssid: network.ssid,
      password: password.trim(),
      isOpenNetwork: isOpen,
      isWepNetwork: isWep,
    });
    setBusy(false);
    setFeedback(res.message);
    if (res.success) onConnectionStatusChanged();
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable style={styles.sheet} onPress={() => {}}>
          <View style={styles.handle} />
          <Text style={styles.title}>{network.ssid}</Text>
          <Text style={styles.sub}>
            {network.score}/100 · {network.securityType}
          </Text>

          {(isOpen || isWep) && (
            <Text style={styles.warning}>
              Red {isOpen ? 'sin contraseña' : 'con cifrado WEP'}: evita ingresar
              datos personales.
            </Text>
          )}

          {nativeModuleAvailable && (
            <View style={styles.form}>
              {!isOpen && (
                <TextInput
                  value={password}
                  onChangeText={setPassword}
                  placeholder="Contraseña"
                  placeholderTextColor={theme.colors.gray}
                  secureTextEntry
                  autoCapitalize="none"
                  autoCorrect={false}
                  style={styles.input}
                />
              )}
              <Pressable
                onPress={connect}
                disabled={busy}
                style={styles.btnPrimary}
                accessibilityRole="button"
              >
                {busy ? (
                  <ActivityIndicator color={theme.colors.onPrimary} />
                ) : (
                  <Text style={styles.btnPrimaryText}>Conectar</Text>
                )}
              </Pressable>
            </View>
          )}

          {!!feedback && <Text style={styles.feedback}>{feedback}</Text>}

          <Pressable
            onPress={openAndroidWifiSettings}
            style={nativeModuleAvailable ? styles.btnGhost : styles.btnPrimary}
            accessibilityRole="button"
          >
            <Text style={nativeModuleAvailable ? styles.btnGhostText : styles.btnPrimaryText}>
              Abrir ajustes de Wi‑Fi
            </Text>
          </Pressable>

          <Pressable onPress={onClose} style={styles.cancel} accessibilityRole="button">
            <Text style={styles.cancelText}>Cancelar</Text>
          </Pressable>
        </Pressable>
      </Pressable>
    </Modal>
  );
};

const makeStyles = (t: AppTheme) =>
  StyleSheet.create({
    backdrop: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.55)',
      justifyContent: 'flex-end',
    },
    sheet: {
      width: '100%',
      maxWidth: 520,
      alignSelf: 'center',
      backgroundColor: t.dark ? '#14141A' : '#FFFFFF',
      borderTopLeftRadius: 20,
      borderTopRightRadius: 20,
      padding: 20,
      paddingBottom: 28,
      gap: 10,
      borderTopWidth: t.dark ? 1 : 0,
      borderColor: t.colors.border,
    },
    handle: {
      alignSelf: 'center',
      width: 36,
      height: 4,
      borderRadius: 2,
      backgroundColor: t.colors.border,
      marginBottom: 6,
    },
    title: {
      fontSize: 20,
      fontWeight: '700',
      color: t.colors.text,
    },
    sub: {
      fontSize: 14,
      color: t.colors.muted,
      marginTop: -6,
    },
    warning: {
      fontSize: 14,
      color: t.colors.amber,
      lineHeight: 20,
    },
    form: {
      gap: 10,
    },
    input: {
      minHeight: 48,
      borderWidth: 1,
      borderColor: t.colors.border,
      borderRadius: 10,
      paddingHorizontal: 12,
      fontSize: 15,
      color: t.colors.text,
    },
    feedback: {
      fontSize: 13,
      color: t.colors.muted,
      lineHeight: 18,
    },
    btnPrimary: {
      minHeight: 48,
      borderRadius: 12,
      backgroundColor: t.colors.primary,
      alignItems: 'center',
      justifyContent: 'center',
    },
    btnPrimaryText: {
      color: t.colors.onPrimary,
      fontSize: 15,
      fontWeight: '600',
    },
    btnGhost: {
      minHeight: 48,
      borderRadius: 12,
      backgroundColor: t.colors.primarySoft,
      alignItems: 'center',
      justifyContent: 'center',
    },
    btnGhostText: {
      color: t.colors.primary,
      fontSize: 15,
      fontWeight: '600',
    },
    cancel: {
      minHeight: 44,
      alignItems: 'center',
      justifyContent: 'center',
    },
    cancelText: {
      color: t.colors.muted,
      fontSize: 15,
      fontWeight: '500',
    },
  });

import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { type AppTheme, THEME_LIST, useTheme, useThemedStyles } from '../theme';

interface ThemeMenuProps {
  visible: boolean;
  onClose: () => void;
}

/** Botón compacto para abrir el menú de temas. */
export const ThemeButton: React.FC<{ onPress: () => void }> = ({ onPress }) => {
  const { theme } = useTheme();
  const styles = useThemedStyles(makeStyles);
  return (
    <Pressable
      onPress={onPress}
      style={styles.button}
      hitSlop={6}
      accessibilityRole="button"
      accessibilityLabel={`Cambiar tema. Tema actual: ${theme.name}`}
    >
      <Swatch theme={theme} small />
      <Text style={styles.buttonText}>Tema</Text>
    </Pressable>
  );
};

export const ThemeMenu: React.FC<ThemeMenuProps> = ({ visible, onClose }) => {
  const { theme, setThemeId } = useTheme();
  const styles = useThemedStyles(makeStyles);

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable style={styles.sheet} onPress={() => {}}>
          <Text style={styles.title}>Elige un tema</Text>

          {THEME_LIST.map((opt) => {
            const active = opt.id === theme.id;
            return (
              <Pressable
                key={opt.id}
                onPress={() => {
                  setThemeId(opt.id);
                  onClose();
                }}
                style={[styles.option, active && styles.optionActive]}
                accessibilityRole="radio"
                accessibilityState={{ checked: active }}
              >
                <Swatch theme={opt} />
                <View style={styles.optionTexts}>
                  <Text style={styles.optionName}>{opt.name}</Text>
                  <Text style={styles.optionDesc}>{opt.description}</Text>
                </View>
                <View style={[styles.radio, active && styles.radioOn]}>
                  {active && <View style={styles.radioDot} />}
                </View>
              </Pressable>
            );
          })}
        </Pressable>
      </Pressable>
    </Modal>
  );
};

/** Muestra de colores de un tema. */
const Swatch: React.FC<{ theme: AppTheme; small?: boolean }> = ({ theme, small }) => {
  const size = small ? 18 : 40;
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 4,
        backgroundColor: theme.colors.bg,
        borderWidth: 1,
        borderColor: theme.colors.border,
        flexDirection: 'row',
        alignItems: 'flex-end',
        justifyContent: 'center',
        gap: small ? 1.5 : 3,
        paddingBottom: small ? 3 : 6,
        overflow: 'hidden',
      }}
    >
      {[0.5, 0.85, 0.65].map((h, i) => (
        <View
          key={i}
          style={{
            width: small ? 3 : 6,
            height: size * h * 0.6,
            borderRadius: 2,
            backgroundColor:
              i === 0
                ? theme.badge['Buena opción']
                : i === 1
                ? theme.badge.Recomendada
                : theme.badge['Riesgo de seguridad'],
          }}
        />
      ))}
    </View>
  );
};

const makeStyles = (t: AppTheme) =>
  StyleSheet.create({
    button: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      minHeight: 36,
      paddingHorizontal: 10,
      borderRadius: 999,
      backgroundColor: t.colors.card,
      borderWidth: 1,
      borderColor: t.colors.border,
    },
    buttonText: {
      fontSize: 13,
      fontWeight: '600',
      color: t.colors.text,
    },
    backdrop: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.55)',
      justifyContent: 'center',
      padding: 24,
    },
    sheet: {
      width: '100%',
      maxWidth: 420,
      alignSelf: 'center',
      backgroundColor: t.dark ? '#14141A' : '#FFFFFF',
      borderRadius: 18,
      padding: 18,
      gap: 10,
      borderWidth: t.dark ? 1 : 0,
      borderColor: t.colors.border,
    },
    title: {
      fontSize: 18,
      fontWeight: '700',
      color: t.colors.title,
      marginBottom: 4,
      textTransform: t.titleUppercase ? 'uppercase' : 'none',
      letterSpacing: t.titleUppercase ? 1.5 : 0,
    },
    option: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      padding: 12,
      borderRadius: 12,
      borderWidth: 1.5,
      borderColor: t.colors.border,
      minHeight: 64,
    },
    optionActive: {
      borderColor: t.colors.primary,
      backgroundColor: t.colors.primarySoft,
    },
    optionTexts: {
      flex: 1,
    },
    optionName: {
      fontSize: 15,
      fontWeight: '600',
      color: t.colors.text,
    },
    optionDesc: {
      fontSize: 13,
      color: t.colors.muted,
      marginTop: 1,
    },
    radio: {
      width: 22,
      height: 22,
      borderRadius: 11,
      borderWidth: 2,
      borderColor: t.colors.border,
      alignItems: 'center',
      justifyContent: 'center',
    },
    radioOn: {
      borderColor: t.colors.primary,
    },
    radioDot: {
      width: 10,
      height: 10,
      borderRadius: 5,
      backgroundColor: t.colors.primary,
    },
  });

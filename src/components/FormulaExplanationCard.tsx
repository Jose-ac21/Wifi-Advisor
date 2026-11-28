import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { type AppTheme, useThemedStyles } from '../theme';

/** Nota breve de que la recomendación es orientativa + fórmula plegable. */
export const FormulaExplanationCard: React.FC = () => {
  const [open, setOpen] = useState(false);
  const styles = useThemedStyles(makeStyles);

  return (
    <View style={styles.wrap}>
      <Text style={styles.note}>
        La recomendación es orientativa: una señal fuerte no garantiza Internet
        ni seguridad.
      </Text>

      <Pressable
        onPress={() => setOpen((v) => !v)}
        hitSlop={8}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
      >
        <Text style={styles.link}>
          {open ? 'Ocultar fórmula' : '¿Cómo se calcula el puntaje?'}
        </Text>
      </Pressable>

      {open && (
        <View style={styles.formula}>
          <Row label="Señal" value="hasta 60" styles={styles} />
          <Row label="Seguridad" value="hasta 30" styles={styles} />
          <Row label="Banda (5 GHz > 2.4 GHz)" value="hasta 10" styles={styles} />
          <Text style={styles.formulaFoot}>
            Señal: de −95 dBm (0) a −45 dBm (60). Seguridad: WPA3 30, WPA2 25,
            WEP 5, abierta 0.
          </Text>
        </View>
      )}
    </View>
  );
};

const Row = ({
  label,
  value,
  styles,
}: {
  label: string;
  value: string;
  styles: ReturnType<typeof makeStyles>;
}) => (
  <View style={styles.row}>
    <Text style={styles.rowLabel}>{label}</Text>
    <Text style={styles.rowValue}>{value}</Text>
  </View>
);

const makeStyles = (t: AppTheme) =>
  StyleSheet.create({
    wrap: {
      paddingHorizontal: 4,
      marginBottom: 16,
    },
    note: {
      fontSize: 13,
      color: t.colors.muted,
      lineHeight: 18,
    },
    link: {
      fontSize: 13,
      color: t.colors.primary,
      fontWeight: '600',
      marginTop: 6,
    },
    formula: {
      marginTop: 10,
      backgroundColor: t.colors.card,
      borderRadius: 12,
      padding: 12,
      gap: 6,
      borderWidth: t.starfield ? 1 : 0,
      borderColor: t.colors.border,
    },
    row: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      gap: 8,
    },
    rowLabel: {
      fontSize: 14,
      color: t.colors.text,
      flexShrink: 1,
    },
    rowValue: {
      fontSize: 14,
      fontWeight: '600',
      color: t.colors.text,
    },
    formulaFoot: {
      fontSize: 12,
      color: t.colors.muted,
      marginTop: 4,
      lineHeight: 17,
    },
  });

import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useTheme } from '../theme';

interface SignalBarsProps {
  /** Porcentaje de señal 0-100, o null si no está disponible */
  percentage: number | null;
  color?: string;
}

/** Icono simple de 4 barras de señal, dibujado con Views. */
export const SignalBars: React.FC<SignalBarsProps> = ({ percentage, color }) => {
  const { theme } = useTheme();
  const activeColor = color ?? theme.colors.text;
  const active =
    percentage === null ? 0 : Math.max(1, Math.ceil(percentage / 25));

  return (
    <View
      style={styles.row}
      accessible
      accessibilityLabel={
        percentage === null ? 'Señal no disponible' : `Señal ${percentage}%`
      }
    >
      {[1, 2, 3, 4].map((level) => (
        <View
          key={level}
          style={[
            styles.bar,
            {
              height: 4 + level * 4,
              backgroundColor:
                level <= active ? activeColor : theme.colors.border,
            },
          ]}
        />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 2,
    height: 20,
  },
  bar: {
    width: 4,
    borderRadius: 1,
  },
});

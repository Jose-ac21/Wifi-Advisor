import React, { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';

/** Fondo de estrellas estático (posiciones pseudoaleatorias deterministas). */
export const StarField: React.FC = () => {
  const stars = useMemo(() => {
    let seed = 42;
    const rand = () => {
      seed = (seed * 9301 + 49297) % 233280;
      return seed / 233280;
    };
    return Array.from({ length: 90 }, (_, i) => ({
      key: i,
      left: `${rand() * 100}%` as const,
      top: `${rand() * 100}%` as const,
      size: rand() < 0.85 ? 1.5 : 2.5,
      opacity: 0.35 + rand() * 0.65,
    }));
  }, []);

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {stars.map((s) => (
        <View
          key={s.key}
          style={{
            position: 'absolute',
            left: s.left,
            top: s.top,
            width: s.size,
            height: s.size,
            borderRadius: s.size,
            backgroundColor: '#FFFFFF',
            opacity: s.opacity,
          }}
        />
      ))}
    </View>
  );
};

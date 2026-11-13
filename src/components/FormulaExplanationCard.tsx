import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

export const FormulaExplanationCard: React.FC = () => {
  const [expanded, setExpanded] = useState(false);

  return (
    <View style={styles.card}>
      <View style={styles.disclaimerBanner}>
        <Text style={styles.disclaimerTitle}>
          Aviso importante: Recomendación orientativa
        </Text>
        <Text style={styles.disclaimerBody}>
          WiFi Advisor compara las redes detectadas según su señal, seguridad y
          banda de frecuencia. Recuerda que{' '}
          <Text style={styles.boldText}>
            una señal fuerte no garantiza que la red tenga acceso a Internet ni
            que sea segura
          </Text>
          .
        </Text>
      </View>

      <Pressable
        onPress={() => setExpanded((prev) => !prev)}
        style={({ pressed }) => [
          styles.toggleButton,
          pressed && styles.toggleButtonPressed,
        ]}
        accessibilityRole="button"
        accessibilityState={{ expanded }}
        accessibilityLabel="Ver cómo se calcula el puntaje de 0 a 100"
      >
        <Text style={styles.toggleButtonText}>
          {expanded
            ? 'Ocultar fórmula de puntuación (0 a 100 pts)'
            : 'Ver cómo se calcula el puntaje (0 a 100 pts)'}
        </Text>
        <Text style={styles.chevron}>{expanded ? '▲' : '▼'}</Text>
      </Pressable>

      {expanded && (
        <View style={styles.formulaContent}>
          <Text style={styles.formulaEquation}>
            Puntaje Total (100) = Señal (60) + Seguridad (30) + Banda (10)
          </Text>

          <View style={styles.factorItem}>
            <Text style={styles.factorHeader}>
              1. Intensidad de señal (0 a 60 puntos)
            </Text>
            <Text style={styles.factorDescription}>
              Se normaliza el nivel RSSI entre -95 dBm (0 pts, señal mínima) y
              -45 dBm o superior (60 pts, señal excelente).
            </Text>
          </View>

          <View style={styles.factorItem}>
            <Text style={styles.factorHeader}>
              2. Tipo de seguridad (0 a 30 puntos)
            </Text>
            <Text style={styles.factorDescription}>
              • WPA3: 30 pts | WPA2/WPA3: 28 pts | WPA2: 25 pts{'\n'}• WPA: 12
              pts | WEP: 5 pts | Abierta (sin clave): 0 pts{'\n'}• No
              disponible: 10 pts
            </Text>
          </View>

          <View style={styles.factorItem}>
            <Text style={styles.factorHeader}>
              3. Banda de frecuencia (0 a 10 puntos)
            </Text>
            <Text style={styles.factorDescription}>
              • 5 GHz / 6 GHz: 10 pts (menor congestión e interferencia){'\n'}•
              2.4 GHz: 6 pts (mayor alcance pero más saturación){'\n'}• No
              disponible: 5 pts
            </Text>
          </View>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  disclaimerBanner: {
    backgroundColor: '#EFF6FF',
    borderRadius: 12,
    padding: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#2563EB',
    marginBottom: 10,
  },
  disclaimerTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1E3A8A',
    marginBottom: 4,
  },
  disclaimerBody: {
    fontSize: 13,
    color: '#1E40AF',
    lineHeight: 19,
  },
  boldText: {
    fontWeight: '700',
  },
  toggleButton: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#F8FAFC',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#CBD5E1',
  },
  toggleButtonPressed: {
    backgroundColor: '#F1F5F9',
  },
  toggleButtonText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0F172A',
    flex: 1,
    paddingRight: 8,
  },
  chevron: {
    fontSize: 13,
    color: '#475569',
    fontWeight: '700',
  },
  formulaContent: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    gap: 10,
  },
  formulaEquation: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0F172A',
    backgroundColor: '#F1F5F9',
    padding: 10,
    borderRadius: 8,
    textAlign: 'center',
  },
  factorItem: {
    backgroundColor: '#F8FAFC',
    padding: 10,
    borderRadius: 8,
  },
  factorHeader: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1E293B',
    marginBottom: 3,
  },
  factorDescription: {
    fontSize: 12,
    color: '#475569',
    lineHeight: 18,
  },
});


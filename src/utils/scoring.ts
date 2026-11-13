import type {
  FrequencyBand,
  RawWifiNetwork,
  RecommendationBadge,
  ScoreBreakdown,
  ScoredWifiNetwork,
  SecurityType,
} from '../types/wifi';

/**
 * Analiza la cadena de capacidades (capabilities) que entrega Android WifiManager
 * y devuelve un tipo de seguridad estandarizado en español.
 */
export function parseSecurityType(capabilities: string | null | undefined): {
  type: SecurityType;
  description: string;
  points: number;
} {
  if (!capabilities || capabilities.trim() === '') {
    return {
      type: 'No disponible',
      description: 'Seguridad no reportada por el sistema',
      points: 10,
    };
  }

  const caps = capabilities.toUpperCase();
  const hasWPA3 = caps.includes('WPA3') || caps.includes('SAE');
  const hasWPA2 = caps.includes('WPA2') || caps.includes('RSN');
  const hasWPA = caps.includes('WPA-') || caps.includes('[WPA');
  const hasWEP = caps.includes('WEP');
  const hasOWE = caps.includes('OWE');

  if (hasWPA3 && hasWPA2) {
    return {
      type: 'WPA2/WPA3',
      description: 'Cifrado moderno compatible (WPA2/WPA3)',
      points: 28,
    };
  }

  if (hasWPA3 || hasOWE) {
    return {
      type: 'WPA3',
      description: 'Máxima seguridad actual (WPA3 / SAE)',
      points: 30,
    };
  }

  if (hasWPA2) {
    return {
      type: 'WPA2',
      description: 'Seguridad estándar recomendada (WPA2-AES)',
      points: 25,
    };
  }

  if (hasWPA) {
    return {
      type: 'WPA',
      description: 'Seguridad antigua (WPA original)',
      points: 12,
    };
  }

  if (hasWEP) {
    return {
      type: 'WEP',
      description: 'Protocolo obsoleto y fácil de vulnerar (WEP)',
      points: 5,
    };
  }

  return {
    type: 'Abierta',
    description: 'Red sin contraseña ni cifrado (tráfico expuesto)',
    points: 0,
  };
}

/**
 * Clasifica la frecuencia en MHz en una banda comprensible (2.4 GHz, 5 GHz, 6 GHz)
 * y asigna hasta 10 puntos según su resistencia a interferencias.
 */
export function parseFrequencyBand(frequency: number | null | undefined): {
  band: FrequencyBand;
  points: number;
  explanation: string;
} {
  if (frequency === null || frequency === undefined || Number.isNaN(frequency) || frequency <= 0) {
    return {
      band: 'No disponible',
      points: 5,
      explanation: 'Banda de frecuencia no disponible (puntaje neutro: +5 pts)',
    };
  }

  if (frequency >= 5925) {
    return {
      band: '6 GHz',
      points: 10,
      explanation: `Banda 6 GHz (${frequency} MHz): mínima congestión (+10 pts)`,
    };
  }

  if (frequency >= 4900 && frequency < 5925) {
    return {
      band: '5 GHz',
      points: 10,
      explanation: `Banda 5 GHz (${frequency} MHz): menor interferencia y mayor estabilidad (+10 pts)`,
    };
  }

  if (frequency >= 2400 && frequency <= 2500) {
    return {
      band: '2.4 GHz',
      points: 6,
      explanation: `Banda 2.4 GHz (${frequency} MHz): buen alcance pero mayor saturación (+6 pts)`,
    };
  }

  return {
    band: 'No disponible',
    points: 5,
    explanation: `Frecuencia ${frequency} MHz (+5 pts)`,
  };
}

/**
 * Convierte el nivel RSSI (dBm) en:
 * - Porcentaje estimado (0 a 100%)
 * - Puntaje de señal (0 a 60 puntos)
 * - Etiqueta de calidad estimada en español
 *
 * Escala lineal entre -95 dBm (0%) y -45 dBm (100%).
 */
export function evaluateSignal(rssi: number | null | undefined): {
  percentage: number | null;
  points: number;
  qualityLabel: string;
} {
  if (rssi === null || rssi === undefined || Number.isNaN(rssi)) {
    return {
      percentage: null,
      points: 0,
      qualityLabel: 'No disponible',
    };
  }

  const clamped = Math.max(-95, Math.min(-45, rssi));
  const normalized = (clamped - -95) / (-45 - -95); // 0.0 a 1.0
  const percentage = Math.round(normalized * 100);
  const points = Math.round(normalized * 60);

  let qualityLabel = 'Débil';
  if (rssi >= -55) {
    qualityLabel = 'Excelente';
  } else if (rssi >= -67) {
    qualityLabel = 'Buena';
  } else if (rssi >= -77) {
    qualityLabel = 'Regular';
  } else {
    qualityLabel = 'Débil';
  }

  return {
    percentage,
    points,
    qualityLabel,
  };
}

/**
 * Evalúa y ordena una lista de redes Wi-Fi calculando su puntaje de 0 a 100
 * mediante la fórmula transparente:
 *   Puntaje Total (0-100) = Señal (0-60) + Seguridad (0-30) + Banda (0-10)
 */
export function scoreAndRankNetworks(
  networks: RawWifiNetwork[],
  currentConnectedSsid?: string
): ScoredWifiNetwork[] {
  const scored: ScoredWifiNetwork[] = networks.map((net) => {
    const signal = evaluateSignal(net.rssi);
    const security = parseSecurityType(net.capabilities);
    const freq = parseFrequencyBand(net.frequency);

    const total = Math.max(
      0,
      Math.min(100, signal.points + security.points + freq.points)
    );

    const scoreBreakdown: ScoreBreakdown = {
      signalPoints: signal.points,
      securityPoints: security.points,
      bandPoints: freq.points,
      total,
    };

    const factors: string[] = [];

    // Factor 1: Intensidad de señal
    if (net.rssi !== null && net.rssi !== undefined) {
      factors.push(
        `Intensidad de señal ${signal.qualityLabel.toLowerCase()} (${net.rssi} dBm / ${signal.percentage}%): aporta +${signal.points} de 60 pts.`
      );
    } else {
      factors.push('Intensidad de señal: No disponible (+0 de 60 pts).');
    }

    // Factor 2: Seguridad
    if (security.type === 'Abierta') {
      factors.push(
        'Seguridad Abierta: +0 de 30 pts. Cualquier persona cercana podría interceptar datos no cifrados.'
      );
    } else if (security.type === 'WEP') {
      factors.push(
        'Seguridad WEP obsoleta: +5 de 30 pts. Se recomienda evitarla salvo que no exista otra alternativa.'
      );
    } else {
      factors.push(
        `Seguridad ${security.type}: aporta +${security.points} de 30 pts (${security.description.toLowerCase()}).`
      );
    }

    // Factor 3: Banda de frecuencia
    factors.push(freq.explanation);

    // Nota sobre acceso a Internet sin inventar datos
    const isCurrentNet =
      currentConnectedSsid &&
      currentConnectedSsid !== 'No disponible' &&
      net.ssid.trim() === currentConnectedSsid.trim();

    const internetVerifyNote = net.isDemo
      ? net.demoQualityDescription ||
        'Calidad estimada de demostración (sin prueba activa de Internet)'
      : isCurrentNet
      ? 'Red conectada actualmente en este teléfono'
      : 'Acceso a Internet y velocidad: No disponible sin conectarse a la red';

    // Etiqueta preliminar (la mejor red segura recibirá "Recomendada" tras ordenar)
    let badge: RecommendationBadge = 'Opción aceptable';
    if (signal.qualityLabel === 'Débil' || (net.rssi !== null && net.rssi < -78)) {
      badge = 'Señal débil';
    } else if (security.type === 'Abierta' || security.type === 'WEP') {
      badge = 'Riesgo de seguridad';
    } else if (total >= 75) {
      badge = 'Buena opción';
    } else if (total >= 55) {
      badge = 'Opción aceptable';
    } else {
      badge = 'Señal débil';
    }

    return {
      ...net,
      ssid: net.ssid && net.ssid.trim().length > 0 ? net.ssid : 'Red oculta (SSID no disponible)',
      securityType: security.type,
      securityDescription: security.description,
      frequencyBand: freq.band,
      signalQualityLabel: signal.qualityLabel,
      signalPercentage: signal.percentage,
      score: total,
      scoreBreakdown,
      badge,
      factors,
      internetVerifyNote,
    };
  });

  // Ordenar de mayor a menor puntaje (y en caso de empate, por mayor señal RSSI)
  scored.sort((a, b) => {
    if (b.score !== a.score) {
      return b.score - a.score;
    }
    const rssiA = a.rssi ?? -100;
    const rssiB = b.rssi ?? -100;
    return rssiB - rssiA;
  });

  // Asignar la etiqueta "Recomendada" a la mejor red que tenga puntaje >= 65 y no sea insegura ni débil
  const topCandidate = scored.find(
    (item) =>
      item.score >= 65 &&
      item.securityType !== 'Abierta' &&
      item.securityType !== 'WEP' &&
      item.signalQualityLabel !== 'Débil'
  );

  if (topCandidate) {
    topCandidate.badge = 'Recomendada';
  } else if (scored.length > 0 && scored[0].score >= 60) {
    scored[0].badge = 'Recomendada';
  }

  return scored;
}

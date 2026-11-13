export type ScanMode = 'demo' | 'real';

export type SecurityType =
  | 'WPA3'
  | 'WPA2/WPA3'
  | 'WPA2'
  | 'WPA'
  | 'WEP'
  | 'Abierta'
  | 'No disponible';

export type FrequencyBand = '5 GHz' | '2.4 GHz' | '6 GHz' | 'No disponible';

export type RecommendationBadge =
  | 'Recomendada'
  | 'Buena opción'
  | 'Opción aceptable'
  | 'Señal débil'
  | 'Riesgo de seguridad';

export interface RawWifiNetwork {
  id: string;
  ssid: string;
  bssid: string;
  /** Intensidad de señal en dBm (ej. -45 a -95), o null si no está disponible */
  rssi: number | null;
  /** Capacidades de seguridad crudas (ej. "[WPA2-PSK-CCMP][RSN-PSK-CCMP][ESS]") */
  capabilities: string | null;
  /** Frecuencia en MHz (ej. 2412, 5180) o null si el dispositivo no la reporta */
  frequency: number | null;
  /** Indica si proviene del modo demostración */
  isDemo: boolean;
  /** Nota descriptiva opcional (usada en el modo demostración para la exposición) */
  demoQualityDescription?: string;
}

export interface ScoreBreakdown {
  /** Puntaje de señal (0 a 60 puntos) */
  signalPoints: number;
  /** Puntaje de seguridad (0 a 30 puntos) */
  securityPoints: number;
  /** Puntaje de banda de frecuencia (0 a 10 puntos) */
  bandPoints: number;
  /** Puntaje final redondeado (0 a 100 puntos) */
  total: number;
}

export interface ScoredWifiNetwork extends RawWifiNetwork {
  securityType: SecurityType;
  securityDescription: string;
  frequencyBand: FrequencyBand;
  /** Calidad estimada legible (ej. "Excelente", "Buena", "Regular", "Débil", "No disponible") */
  signalQualityLabel: string;
  /** Porcentaje aproximado de señal (0 a 100) para visualización rápida */
  signalPercentage: number | null;
  score: number;
  scoreBreakdown: ScoreBreakdown;
  badge: RecommendationBadge;
  /** Factores explicativos que influyeron en la calificación de esta red */
  factors: string[];
  /** Estado de acceso a Internet: nunca se inventa en redes no conectadas */
  internetVerifyNote: string;
}

export interface CurrentWifiStatus {
  /** Indica si la interfaz Wi-Fi del teléfono está encendida ('No disponible' si no se puede consultar) */
  wifiEnabled: boolean | 'No disponible';
  /** Indica si el dispositivo está conectado actualmente a una red Wi-Fi */
  isConnectedToWifi: boolean;
  /** Indica si la conexión actual tiene salida a Internet según expo-network */
  isInternetReachable: boolean | null;
  /** Nombre (SSID) de la red actual si está disponible */
  currentSsid: string;
  /** Dirección IP local si está disponible */
  ipAddress: string;
  /** Fuente de la lectura del estado */
  statusSummary: string;
}

export type ScanErrorCode =
  | 'PERMISSION_DENIED'
  | 'PERMISSION_BLOCKED'
  | 'WIFI_DISABLED'
  | 'LOCATION_DISABLED'
  | 'NATIVE_MODULE_UNAVAILABLE'
  | 'THROTTLED'
  | 'EMPTY_RESULTS'
  | 'UNKNOWN_ERROR';

export interface ScanResultPayload {
  networks: RawWifiNetwork[];
  timestamp: string;
  isDemo: boolean;
  warningMessage?: string;
  errorCode?: ScanErrorCode;
  errorMessage?: string;
}


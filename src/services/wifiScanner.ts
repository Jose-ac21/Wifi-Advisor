import {
  Alert,
  Linking,
  NativeModules,
  PermissionsAndroid,
  Platform,
} from 'react-native';
import * as Network from 'expo-network';
import { DEMO_WIFI_NETWORKS } from '../data/demoNetworks';
import type {
  CurrentWifiStatus,
  RawWifiNetwork,
  ScanResultPayload,
} from '../types/wifi';

interface NativeWifiEntry {
  SSID?: string;
  BSSID?: string;
  capabilities?: string;
  frequency?: number;
  level?: number;
  timestamp?: number;
}

interface WifiRebornModule {
  loadWifiList: () => Promise<NativeWifiEntry[] | string>;
  reScanAndLoadWifiList: () => Promise<NativeWifiEntry[] | string>;
  isEnabled: () => Promise<boolean>;
  setEnabled: (enabled: boolean) => void;
  getCurrentWifiSSID: () => Promise<string>;
  connectToProtectedSSID: (
    SSID: string,
    password: string | null,
    isWep: boolean,
    isHidden: boolean
  ) => Promise<void>;
}

/**
 * Obtiene de forma segura la instancia de react-native-wifi-reborn
 * únicamente si el módulo nativo está compilado en la app (Development Build / APK).
 * En Expo Go devuelve null para evitar cierres inesperados y mostrar una guía clara.
 */
function getNativeWifiManager(): WifiRebornModule | null {
  if (Platform.OS !== 'android') {
    return null;
  }
  try {
    // Verificamos si el módulo nativo existe en el bridge de React Native
    const hasNativeBridge = Boolean(
      NativeModules?.WifiManager || NativeModules?.RNWifi
    );
    if (!hasNativeBridge) {
      return null;
    }
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const mod = require('react-native-wifi-reborn');
    const manager: WifiRebornModule | undefined = mod?.default ?? mod;
    if (manager && typeof manager.reScanAndLoadWifiList === 'function') {
      return manager;
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Indica si el entorno actual cuenta con el módulo nativo de escaneo Wi-Fi compilado.
 */
export function isNativeWifiScanAvailable(): boolean {
  return getNativeWifiManager() !== null;
}

/**
 * Consulta el estado de la conexión actual del teléfono combinando:
 * - `expo-network`: para saber si hay conexión Wi-Fi activa, IP local y salida a Internet.
 * - `react-native-wifi-reborn` (si está disponible y con permisos): para saber si el interruptor Wi-Fi está encendido y el SSID actual.
 * Nunca inventa datos: si el sistema o la versión de Android restringe un valor, devuelve "No disponible".
 */
export async function fetchCurrentWifiStatus(): Promise<CurrentWifiStatus> {
  let isConnectedToWifi = false;
  let isInternetReachable: boolean | null = null;
  let ipAddress = 'No disponible';
  let wifiEnabled: boolean | 'No disponible' = 'No disponible';
  let currentSsid = 'No disponible';

  try {
    const netState = await Network.getNetworkStateAsync();
    isConnectedToWifi =
      Boolean(netState.isConnected) &&
      netState.type === Network.NetworkStateType.WIFI;
    isInternetReachable = netState.isInternetReachable ?? null;

    if (isConnectedToWifi) {
      try {
        const ip = await Network.getIpAddressAsync();
        if (ip && ip !== '0.0.0.0') {
          ipAddress = ip;
        }
      } catch {
        ipAddress = 'No disponible';
      }
    }
  } catch {
    // Si expo-network falla, conservamos valores seguros "No disponible"
  }

  const wifiManager = getNativeWifiManager();
  if (wifiManager) {
    try {
      const enabled = await wifiManager.isEnabled();
      if (typeof enabled === 'boolean') {
        wifiEnabled = enabled;
      }
    } catch {
      wifiEnabled = isConnectedToWifi ? true : 'No disponible';
    }

    if (isConnectedToWifi) {
      try {
        const ssid = await wifiManager.getCurrentWifiSSID();
        if (
          ssid &&
          ssid.trim() !== '' &&
          ssid !== '<unknown ssid>' &&
          ssid.toLowerCase() !== 'unknown ssid'
        ) {
          currentSsid = ssid.replace(/^"|"$/g, '');
        }
      } catch {
        currentSsid = 'No disponible (requiere permiso de ubicación)';
      }
    }
  } else if (isConnectedToWifi) {
    // Si estamos conectados por Wi-Fi sabemos que el adaptador Wi-Fi está activo
    wifiEnabled = true;
  }

  let statusSummary = 'Sin conexión Wi‑Fi activa';
  if (wifiEnabled === false) {
    statusSummary = 'El Wi‑Fi del teléfono está apagado';
  } else if (isConnectedToWifi) {
    if (isInternetReachable === true) {
      statusSummary = 'Conectado a Wi‑Fi (con acceso a Internet)';
    } else if (isInternetReachable === false) {
      statusSummary = 'Conectado a Wi‑Fi (sin salida a Internet verificada)';
    } else {
      statusSummary = 'Conectado a una red Wi‑Fi';
    }
  } else if (wifiEnabled === true) {
    statusSummary = 'Wi‑Fi encendido (no conectado a ninguna red)';
  }

  return {
    wifiEnabled,
    isConnectedToWifi,
    isInternetReachable,
    currentSsid,
    ipAddress,
    statusSummary,
  };
}

/**
 * Solicita los permisos de ubicación en tiempo de ejecución requeridos por Android
 * para poder escanear redes Wi-Fi cercanas (ACCESS_FINE_LOCATION y ACCESS_COARSE_LOCATION).
 */
export async function requestAndroidWifiScanPermissions(): Promise<{
  granted: boolean;
  blocked: boolean;
}> {
  if (Platform.OS !== 'android') {
    return { granted: false, blocked: false };
  }

  try {
    const finePerm = PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION;
    const coarsePerm = PermissionsAndroid.PERMISSIONS.ACCESS_COARSE_LOCATION;

    const alreadyGranted = await PermissionsAndroid.check(finePerm);
    if (alreadyGranted) {
      return { granted: true, blocked: false };
    }

    const results = await PermissionsAndroid.requestMultiple([
      finePerm,
      coarsePerm,
    ]);

    const fineResult = results[finePerm];
    if (fineResult === PermissionsAndroid.RESULTS.GRANTED) {
      return { granted: true, blocked: false };
    }

    const isBlocked =
      fineResult === PermissionsAndroid.RESULTS.NEVER_ASK_AGAIN;
    return {
      granted: false,
      blocked: isBlocked,
    };
  } catch {
    return { granted: false, blocked: false };
  }
}

/**
 * Ejecuta la búsqueda en "Modo demostración".
 * No requiere permisos ni conexión a Internet. Simula una breve pausa de escaneo
 * para que la experiencia sea clara durante la exposición académica.
 */
export async function runDemoWifiScan(): Promise<ScanResultPayload> {
  await new Promise((resolve) => setTimeout(resolve, 750));

  const now = new Date();
  const timeStr = now.toLocaleTimeString('es-ES', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });

  return {
    networks: DEMO_WIFI_NETWORKS.map((net) => ({ ...net })),
    timestamp: timeStr,
    isDemo: true,
  };
}

/**
 * Normaliza la respuesta cruda de `react-native-wifi-reborn` (que en distintas versiones
 * puede devolver un arreglo de objetos o un JSON string) y agrupa por SSID conservando
 * el punto de acceso con mejor señal cuando hay repetidores con el mismo nombre.
 */
function normalizeNativeWifiList(
  rawList: NativeWifiEntry[] | string
): RawWifiNetwork[] {
  let parsed: NativeWifiEntry[] = [];
  if (typeof rawList === 'string') {
    try {
      parsed = JSON.parse(rawList);
    } catch {
      parsed = [];
    }
  } else if (Array.isArray(rawList)) {
    parsed = rawList;
  }

  const byKey = new Map<string, RawWifiNetwork>();

  parsed.forEach((entry, idx) => {
    const rawSsid = typeof entry.SSID === 'string' ? entry.SSID.trim() : '';
    const ssid =
      rawSsid && rawSsid !== '<unknown ssid>'
        ? rawSsid
        : 'Red oculta (SSID no disponible)';
    const bssid =
      typeof entry.BSSID === 'string' && entry.BSSID.trim() !== ''
        ? entry.BSSID.trim()
        : 'No disponible';
    const rssi =
      typeof entry.level === 'number' && !Number.isNaN(entry.level)
        ? entry.level
        : null;
    const frequency =
      typeof entry.frequency === 'number' && !Number.isNaN(entry.frequency)
        ? entry.frequency
        : null;
    const capabilities =
      typeof entry.capabilities === 'string' && entry.capabilities.trim() !== ''
        ? entry.capabilities.trim()
        : null;

    // Clave por SSID visible (o por BSSID si es red oculta) para evitar duplicados confusos de repetidores
    const key =
      ssid !== 'Red oculta (SSID no disponible)'
        ? `ssid:${ssid}`
        : `bssid:${bssid}-${idx}`;

    const existing = byKey.get(key);
    if (!existing) {
      byKey.set(key, {
        id: bssid !== 'No disponible' ? `${bssid}-${idx}` : `real-${idx}`,
        ssid,
        bssid,
        rssi,
        capabilities,
        frequency,
        isDemo: false,
      });
    } else {
      // Conservamos el repetidor con señal más fuerte
      const existingRssi = existing.rssi ?? -120;
      const candidateRssi = rssi ?? -120;
      if (candidateRssi > existingRssi) {
        byKey.set(key, {
          id: bssid !== 'No disponible' ? `${bssid}-${idx}` : `real-${idx}`,
          ssid,
          bssid,
          rssi,
          capabilities,
          frequency,
          isDemo: false,
        });
      }
    }
  });

  return Array.from(byKey.values());
}

/**
 * Ejecuta el "Escaneo real" de redes Wi-Fi cercanas en Android.
 * Maneja detalladamente todos los casos reales:
 * - Módulo nativo no disponible (por ejemplo, si se abre en Expo Go en vez de Development Build).
 * - Permiso de ubicación denegado o bloqueado permanentemente.
 * - Interruptor Wi-Fi apagado.
 * - Ubicación (GPS) del sistema desactivada (exigida por Android 6+ para ver redes Wi-Fi).
 * - Restricción de frecuencia de escaneo de Android 9+ (throttling de 4 escaneos cada 2 minutos),
 *   recurriendo a la caché del sistema si el escaneo activo es limitado por Android.
 * - Lista vacía de resultados.
 */
export async function runRealWifiScan(): Promise<ScanResultPayload> {
  const now = new Date();
  const timeStr = now.toLocaleTimeString('es-ES', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });

  const wifiManager = getNativeWifiManager();
  if (!wifiManager) {
    return {
      networks: [],
      timestamp: timeStr,
      isDemo: false,
      errorCode: 'NATIVE_MODULE_UNAVAILABLE',
      errorMessage:
        'El módulo nativo de escaneo Wi‑Fi (react-native-wifi-reborn) no está disponible en este entorno (por ejemplo, Expo Go). Para usar el Escaneo real en Android debes ejecutar una compilación de desarrollo (Development Build) con "npx expo run:android". Mientras tanto, puedes usar el Modo demostración.',
    };
  }

  // 1. Solicitar permisos de ubicación en Android
  const permStatus = await requestAndroidWifiScanPermissions();
  if (!permStatus.granted) {
    return {
      networks: [],
      timestamp: timeStr,
      isDemo: false,
      errorCode: permStatus.blocked ? 'PERMISSION_BLOCKED' : 'PERMISSION_DENIED',
      errorMessage: permStatus.blocked
        ? 'El permiso de ubicación fue bloqueado permanentemente. Android exige este permiso para detectar redes Wi‑Fi cercanas. Ábrelo desde los Ajustes de la aplicación para habilitarlo.'
        : 'Permiso de ubicación denegado. Android requiere permiso de ubicación precisa para escanear redes Wi‑Fi cercanas porque los puntos de acceso permiten inferir la posición del teléfono.',
    };
  }

  // 2. Comprobar si el Wi-Fi del teléfono está encendido
  try {
    const enabled = await wifiManager.isEnabled();
    if (enabled === false) {
      return {
        networks: [],
        timestamp: timeStr,
        isDemo: false,
        errorCode: 'WIFI_DISABLED',
        errorMessage:
          'El Wi‑Fi del teléfono está apagado. Enciende el Wi‑Fi en los ajustes de tu dispositivo Android e inténtalo de nuevo.',
      };
    }
  } catch {
    // Continuar si isEnabled no es soportado en alguna versión específica
  }

  // 3. Ejecutar reScanAndLoadWifiList y manejar throttling o ubicación apagada
  try {
    const rawScan = await wifiManager.reScanAndLoadWifiList();
    const networks = normalizeNativeWifiList(rawScan);

    if (networks.length === 0) {
      return {
        networks: [],
        timestamp: timeStr,
        isDemo: false,
        errorCode: 'EMPTY_RESULTS',
        errorMessage:
          'No se encontraron redes Wi‑Fi cercanas. Verifica que la Ubicación (GPS) del teléfono esté activada en la barra de estado de Android, ya que sin ella Android devuelve una lista vacía.',
      };
    }

    return {
      networks,
      timestamp: timeStr,
      isDemo: false,
    };
  } catch (err: unknown) {
    const rawMsg =
      err instanceof Error ? err.message : String(err ?? 'Error desconocido');
    const lowerMsg = rawMsg.toLowerCase();

    // Detectar si el servicio de Ubicación (GPS) de Android está apagado
    if (
      lowerMsg.includes('location') ||
      lowerMsg.includes('gps') ||
      lowerMsg.includes('ubicacion')
    ) {
      return {
        networks: [],
        timestamp: timeStr,
        isDemo: false,
        errorCode: 'LOCATION_DISABLED',
        errorMessage:
          'La Ubicación (GPS) del teléfono está desactivada. Desde Android 6.0+, el sistema operativo exige que el servicio de Ubicación esté encendido para listar redes Wi‑Fi cercanas.',
      };
    }

    // Intentar recuperar la última lista en caché si Android aplicó restricción de frecuencia (throttling)
    try {
      const cachedRaw = await wifiManager.loadWifiList();
      const cachedNetworks = normalizeNativeWifiList(cachedRaw);

      if (cachedNetworks.length > 0) {
        return {
          networks: cachedNetworks,
          timestamp: timeStr,
          isDemo: false,
          warningMessage:
            'Aviso de Android: El sistema limitó la frecuencia de escaneo activo (Android 9+ permite máximo 4 escaneos cada 2 minutos). Se muestran los resultados más recientes reportados por el teléfono.',
        };
      }
    } catch {
      // Si tampoco hay caché disponible, devolvemos el error explicativo
    }

    if (
      lowerMsg.includes('throttle') ||
      lowerMsg.includes('wait') ||
      lowerMsg.includes('startscan')
    ) {
      return {
        networks: [],
        timestamp: timeStr,
        isDemo: false,
        errorCode: 'THROTTLED',
        errorMessage:
          'Android limitó temporalmente el escaneo (máximo 4 búsquedas cada 2 minutos en primer plano). Espera unos segundos y vuelve a tocar "Buscar redes".',
      };
    }

    return {
      networks: [],
      timestamp: timeStr,
      isDemo: false,
      errorCode: 'UNKNOWN_ERROR',
      errorMessage: `No fue posible completar el escaneo en Android (${rawMsg}). Verifica que el Wi‑Fi y la Ubicación estén encendidos.`,
    };
  }
}

/**
 * Abre directamente la pantalla de Ajustes de Wi-Fi del sistema Android.
 * Si el intent específico falla en algún fabricante, abre los Ajustes generales.
 */
export async function openAndroidWifiSettings(): Promise<void> {
  if (Platform.OS === 'web') {
    Alert.alert(
      'Ajustes de Wi‑Fi (Android)',
      'En un teléfono Android, este botón abre directamente los Ajustes de Wi‑Fi del sistema (android.settings.WIFI_SETTINGS).'
    );
    return;
  }
  try {
    if (Platform.OS === 'android') {
      await Linking.sendIntent('android.settings.WIFI_SETTINGS');
      return;
    }
    await Linking.openSettings();
  } catch {
    try {
      await Linking.openSettings();
    } catch {
      // Ignorar si no está soportado
    }
  }
}

/**
 * Abre directamente la pantalla de Ajustes de Ubicación (GPS) de Android.
 */
export async function openAndroidLocationSettings(): Promise<void> {
  if (Platform.OS === 'web') {
    Alert.alert(
      'Ajustes de Ubicación (Android)',
      'En un teléfono Android, este botón abre directamente los Ajustes de Ubicación / GPS del sistema (android.settings.LOCATION_SOURCE_SETTINGS).'
    );
    return;
  }
  try {
    if (Platform.OS === 'android') {
      await Linking.sendIntent('android.settings.LOCATION_SOURCE_SETTINGS');
      return;
    }
    await Linking.openSettings();
  } catch {
    try {
      await Linking.openSettings();
    } catch {
      // Ignorar si no está soportado
    }
  }
}

/**
 * Intenta conectar a una red Wi-Fi únicamente bajo confirmación explícita del usuario.
 * Respeta las restricciones de Android 10+ (API 29+) e informa con honestidad si el
 * sistema requiere realizar la conexión desde los Ajustes de Wi-Fi del teléfono.
 */
export async function attemptExplicitWifiConnection(params: {
  ssid: string;
  password: string;
  isOpenNetwork: boolean;
  isWepNetwork: boolean;
}): Promise<{
  success: boolean;
  message: string;
}> {
  const wifiManager = getNativeWifiManager();
  if (!wifiManager) {
    return {
      success: false,
      message:
        'El módulo nativo no está activo en este entorno. Usa el botón "Abrir ajustes de Wi‑Fi" para conectarte desde el sistema Android.',
    };
  }

  try {
    await wifiManager.connectToProtectedSSID(
      params.ssid,
      params.isOpenNetwork ? null : params.password,
      params.isWepNetwork,
      false
    );
    return {
      success: true,
      message: `Android procesó la solicitud de conexión a "${params.ssid}". Verifica en la barra de estado si la conexión quedó establecida.`,
    };
  } catch (err: unknown) {
    const detail = err instanceof Error ? err.message : String(err ?? '');
    return {
      success: false,
      message:
        `No se pudo completar la conexión directa desde la app (${detail || 'restricción del sistema Android 10+'}). ` +
        'Por políticas de seguridad de Android, algunas redes requieren conectarse manualmente desde los Ajustes de Wi‑Fi del teléfono.',
    };
  }
}

import {
  Alert,
  Linking,
  NativeModules,
  PermissionsAndroid,
  Platform,
} from 'react-native';
import * as Network from 'expo-network';
import type {
  CurrentWifiStatus,
  RawWifiNetwork,
  ScanResultPayload,
} from './types';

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
 */
function getNativeWifiManager(): WifiRebornModule | null {
  if (Platform.OS !== 'android') {
    return null;
  }
  try {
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
 * Consulta el estado de la conexión actual del teléfono combinando `expo-network`
 * y `react-native-wifi-reborn` (si está disponible). Nunca inventa datos.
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
 * para poder escanear redes Wi-Fi cercanas.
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

    return {
      granted: false,
      blocked: fineResult === PermissionsAndroid.RESULTS.NEVER_ASK_AGAIN,
    };
  } catch {
    return { granted: false, blocked: false };
  }
}

/**
 * Normaliza la respuesta cruda de `react-native-wifi-reborn` y agrupa por SSID
 * conservando el punto de acceso con mejor señal cuando hay repetidores.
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
      });
    } else {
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
        });
      }
    }
  });

  return Array.from(byKey.values());
}

/**
 * Ejecuta el escaneo real de redes Wi-Fi cercanas en Android.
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
      errorCode: 'NATIVE_MODULE_UNAVAILABLE',
      errorMessage:
        'El escaneo real solo funciona en la app instalada en Android (no en Expo Go ni en el navegador).',
    };
  }

  const permStatus = await requestAndroidWifiScanPermissions();
  if (!permStatus.granted) {
    return {
      networks: [],
      timestamp: timeStr,
      errorCode: permStatus.blocked ? 'PERMISSION_BLOCKED' : 'PERMISSION_DENIED',
      errorMessage: permStatus.blocked
        ? 'Activa el permiso de ubicación desde los ajustes de la app. Android lo exige para ver redes cercanas.'
        : 'Android pide el permiso de ubicación para mostrar las redes Wi‑Fi cercanas.',
    };
  }




  try {
    const enabled = await wifiManager.isEnabled();
    if (enabled === false) {
      return {
        networks: [],
        timestamp: timeStr,
        errorCode: 'WIFI_DISABLED',
        errorMessage: 'Enciende el Wi‑Fi e inténtalo de nuevo.',
      };
    }
  } catch {
    // Continuar si isEnabled no es soportado
  }

  try {
    const rawScan = await wifiManager.reScanAndLoadWifiList();
    const networks = normalizeNativeWifiList(rawScan);

    if (networks.length === 0) {
      return {
        networks: [],
        timestamp: timeStr,
        errorCode: 'EMPTY_RESULTS',
        errorMessage:
          'Revisa que la ubicación del teléfono esté activada; sin ella Android devuelve la lista vacía.',
      };
    }

    return {
      networks,
      timestamp: timeStr,
    };
  } catch (err: unknown) {
    const rawMsg =
      err instanceof Error ? err.message : String(err ?? 'Error desconocido');
    const lowerMsg = rawMsg.toLowerCase();

    if (
      lowerMsg.includes('location') ||
      lowerMsg.includes('gps') ||
      lowerMsg.includes('ubicacion')
    ) {
      return {
        networks: [],
        timestamp: timeStr,
        errorCode: 'LOCATION_DISABLED',
        errorMessage:
          'Android necesita la ubicación encendida para listar redes Wi‑Fi.',
      };
    }

    try {
      const cachedRaw = await wifiManager.loadWifiList();
      const cachedNetworks = normalizeNativeWifiList(cachedRaw);

      if (cachedNetworks.length > 0) {
        return {
          networks: cachedNetworks,
          timestamp: timeStr,
          warningMessage:
            'Android limita los escaneos (4 cada 2 min). Se muestran los últimos resultados.',
        };
      }
    } catch {
      // Sin caché disponible
    }

    if (
      lowerMsg.includes('throttle') ||
      lowerMsg.includes('wait') ||
      lowerMsg.includes('startscan')
    ) {
      return {
        networks: [],
        timestamp: timeStr,
        errorCode: 'THROTTLED',
        errorMessage:
          'Android permite 4 búsquedas cada 2 minutos. Espera un momento y vuelve a intentar.',
      };
    }

    return {
      networks: [],
      timestamp: timeStr,
      errorCode: 'UNKNOWN_ERROR',
      errorMessage: `Revisa que el Wi‑Fi y la ubicación estén encendidos. (${rawMsg})`,
    };
  }
}

/**
 * Abre directamente la pantalla de Ajustes de Wi-Fi del sistema Android.
 */
export async function openAndroidWifiSettings(): Promise<void> {
  if (Platform.OS === 'web') {
    Alert.alert(
      'Ajustes de Wi‑Fi (Android)',
      'En un teléfono Android, este botón abre directamente los Ajustes de Wi‑Fi del sistema.'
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
      'En un teléfono Android, este botón abre directamente los Ajustes de Ubicación / GPS del sistema.'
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
        'El módulo nativo no está activo en este entorno. Usa "Abrir ajustes de Wi‑Fi".',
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
      message: `Android procesó la solicitud para "${params.ssid}". Verifica en la barra de estado si quedó conectada.`,
    };
  } catch (err: unknown) {
    const detail = err instanceof Error ? err.message : String(err ?? '');
    return {
      success: false,
      message: `No se pudo conectar desde la app (${detail || 'restricción de Android 10+'}). Puedes conectarte desde los Ajustes de Wi‑Fi.`,
    };
  }
}

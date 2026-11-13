import type { RawWifiNetwork } from '../types/wifi';

/**
 * Conjunto de 6 redes ficticias diseñadas para el "Modo demostración".
 * Permite exponer y comparar distintos escenarios académicos:
 * - Red óptima (señal alta + WPA3 + 5 GHz)
 * - Red buena (señal media-alta + WPA2/WPA3)
 * - Red trampa (señal muy fuerte pero Abierta / sin cifrado)
 * - Red estándar en 2.4 GHz (WPA2 con señal moderada)
 * - Red obsoleta (cifrado WEP antiguo)
 * - Red con señal muy débil (-86 dBm)
 */
export const DEMO_WIFI_NETWORKS: RawWifiNetwork[] = [
  {
    id: 'demo-1',
    ssid: 'Campus_Academico_5G',
    bssid: 'A4:83:E7:11:20:01',
    rssi: -48,
    capabilities: '[WPA3-SAE-CCMP][ESS]',
    frequency: 5180,
    isDemo: true,
    demoQualityDescription: 'Señal excelente y cifrado WPA3 moderno en banda de 5 GHz',
  },
  {
    id: 'demo-2',
    ssid: 'Biblioteca_Central_WiFi',
    bssid: 'B8:27:EB:45:92:10',
    rssi: -58,
    capabilities: '[WPA2-PSK-CCMP][WPA3-SAE-CCMP][RSN-PSK-CCMP][ESS]',
    frequency: 5240,
    isDemo: true,
    demoQualityDescription: 'Buena cobertura y seguridad mixta WPA2/WPA3 de alta confiabilidad',
  },
  {
    id: 'demo-3',
    ssid: 'Laboratorio_Redes_2.4G',
    bssid: 'C0:56:27:7A:3B:19',
    rssi: -65,
    capabilities: '[WPA2-PSK-CCMP][RSN-PSK-CCMP][ESS]',
    frequency: 2437,
    isDemo: true,
    demoQualityDescription: 'Calidad estable en 2.4 GHz con seguridad estándar WPA2',
  },
  {
    id: 'demo-4',
    ssid: 'Cafeteria_Invitados_Libre',
    bssid: 'D4:6E:0E:99:1C:44',
    rssi: -50,
    capabilities: '[ESS]',
    frequency: 2412,
    isDemo: true,
    demoQualityDescription: 'Señal muy potente, pero red abierta sin cifrado (riesgo de privacidad)',
  },
  {
    id: 'demo-5',
    ssid: 'Auditorio_Respaldo_WEP',
    bssid: 'E8:94:F6:12:88:7C',
    rssi: -73,
    capabilities: '[WEP][ESS]',
    frequency: 2462,
    isDemo: true,
    demoQualityDescription: 'Señal regular y protocolo WEP obsoleto (vulnerable)',
  },
  {
    id: 'demo-6',
    ssid: 'Edificio_C_Pasillo_Lejano',
    bssid: 'F0:9F:C2:31:04:55',
    rssi: -86,
    capabilities: '[WPA2-PSK-CCMP][ESS]',
    frequency: 2412,
    isDemo: true,
    demoQualityDescription: 'Seguridad adecuada (WPA2), pero señal muy débil y propensa a cortes',
  },
];

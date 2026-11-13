import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  ListRenderItemInfo,
  Pressable,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { ComparisonChart } from './src/components/ComparisonChart';
import { ConnectionModal } from './src/components/ConnectionModal';
import { FormulaExplanationCard } from './src/components/FormulaExplanationCard';
import { ModeSelector } from './src/components/ModeSelector';
import { NetworkCard } from './src/components/NetworkCard';
import { ScanFeedbackState } from './src/components/ScanFeedbackState';
import { WifiStatusCard } from './src/components/WifiStatusCard';
import {
  fetchCurrentWifiStatus,
  isNativeWifiScanAvailable,
  runDemoWifiScan,
  runRealWifiScan,
} from './src/services/wifiScanner';
import type {
  CurrentWifiStatus,
  ScanErrorCode,
  ScanMode,
  ScoredWifiNetwork,
} from './src/types/wifi';
import { scoreAndRankNetworks } from './src/utils/scoring';

const INITIAL_STATUS: CurrentWifiStatus = {
  wifiEnabled: 'No disponible',
  isConnectedToWifi: false,
  isInternetReachable: null,
  currentSsid: 'No disponible',
  ipAddress: 'No disponible',
  statusSummary: 'Comprobando estado del Wi‑Fi...',
};

export default function App() {
  const nativeAvailable = useMemo(() => isNativeWifiScanAvailable(), []);

  // Por defecto inicia en Modo demostración si no hay módulo nativo (ej. Expo Go),
  // o permite alternar libremente desde el selector principal.
  const [mode, setMode] = useState<ScanMode>('demo');
  const [wifiStatus, setWifiStatus] =
    useState<CurrentWifiStatus>(INITIAL_STATUS);
  const [statusLoading, setStatusLoading] = useState<boolean>(false);

  const [scanning, setScanning] = useState<boolean>(false);
  const [hasScannedOnce, setHasScannedOnce] = useState<boolean>(false);
  const [networks, setNetworks] = useState<ScoredWifiNetwork[]>([]);
  const [lastScanTime, setLastScanTime] = useState<string | null>(null);
  const [lastScanIsDemo, setLastScanIsDemo] = useState<boolean>(true);
  const [scanWarning, setScanWarning] = useState<string | undefined>(undefined);
  const [scanErrorCode, setScanErrorCode] = useState<ScanErrorCode | undefined>(
    undefined
  );
  const [scanErrorMessage, setScanErrorMessage] = useState<string | undefined>(
    undefined
  );

  const [selectedNetworkForConnect, setSelectedNetworkForConnect] =
    useState<ScoredWifiNetwork | null>(null);

  const refreshPhoneWifiStatus = useCallback(async () => {
    setStatusLoading(true);
    const current = await fetchCurrentWifiStatus();
    setWifiStatus(current);
    setStatusLoading(false);
    return current;
  }, []);

  useEffect(() => {
    refreshPhoneWifiStatus();
  }, [refreshPhoneWifiStatus]);

  const handleSelectMode = useCallback((nextMode: ScanMode) => {
    setMode(nextMode);
    setNetworks([]);
    setScanErrorCode(undefined);
    setScanErrorMessage(undefined);
    setScanWarning(undefined);
    setHasScannedOnce(false);
  }, []);

  const executeScan = useCallback(
    async (overrideMode?: ScanMode) => {
      const targetMode = overrideMode ?? mode;
      setScanning(true);
      setHasScannedOnce(true);
      setScanErrorCode(undefined);
      setScanErrorMessage(undefined);
      setScanWarning(undefined);

      const latestStatus = await refreshPhoneWifiStatus();

      const payload =
        targetMode === 'demo'
          ? await runDemoWifiScan()
          : await runRealWifiScan();

      setLastScanTime(payload.timestamp);
      setLastScanIsDemo(payload.isDemo);
      setScanWarning(payload.warningMessage);

      if (payload.errorCode) {
        setNetworks([]);
        setScanErrorCode(payload.errorCode);
        setScanErrorMessage(payload.errorMessage);
      } else {
        const ranked = scoreAndRankNetworks(
          payload.networks,
          latestStatus.currentSsid
        );
        setNetworks(ranked);
      }

      setScanning(false);
    },
    [mode, refreshPhoneWifiStatus]
  );

  const handleSwitchToDemoAndScan = useCallback(() => {
    setMode('demo');
    executeScan('demo');
  }, [executeScan]);

  const topRecommendation = useMemo(() => {
    if (networks.length === 0) {
      return null;
    }
    return (
      networks.find((n) => n.badge === 'Recomendada') ?? networks[0]
    );
  }, [networks]);

  const renderNetworkItem = useCallback(
    ({ item, index }: ListRenderItemInfo<ScoredWifiNetwork>) => (
      <NetworkCard
        network={item}
        rank={index + 1}
        onPressConnect={(net) => setSelectedNetworkForConnect(net)}
      />
    ),
    []
  );

  const keyExtractor = useCallback((item: ScoredWifiNetwork) => item.id, []);

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor="#0F172A" />

      <FlatList
        data={scanning ? [] : networks}
        keyExtractor={keyExtractor}
        renderItem={renderNetworkItem}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View>
            {/* Cabecera principal */}
            <View style={styles.heroHeader}>
              <View style={styles.heroBadge}>
                <Text style={styles.heroBadgeText}>
                  PROYECTO ACADÉMICO · ANDROID
                </Text>
              </View>
              <Text style={styles.appTitle}>WiFi Advisor</Text>
              <Text style={styles.appSubtitle}>
                Analizador y comparador orientativo de redes Wi‑Fi cercanas
              </Text>
            </View>

            {/* Tarjeta de estado del Wi-Fi del teléfono */}
            <WifiStatusCard
              status={wifiStatus}
              loading={statusLoading}
              onRefresh={refreshPhoneWifiStatus}
            />

            {/* Selector visible entre Modo demostración y Escaneo real */}
            <ModeSelector
              mode={mode}
              onSelectMode={handleSelectMode}
              nativeModuleAvailable={nativeAvailable}
            />

            {/* Explicación breve de recomendación orientativa y fórmula */}
            <FormulaExplanationCard />

            {/* Botón principal "Buscar redes" */}
            <Pressable
              onPress={() => executeScan()}
              disabled={scanning}
              style={({ pressed }) => [
                styles.scanMainButton,
                mode === 'real' && styles.scanMainButtonReal,
                scanning && styles.scanMainButtonDisabled,
                pressed && styles.scanMainButtonPressed,
              ]}
              accessibilityRole="button"
              accessibilityLabel="Buscar redes Wi-Fi"
            >
              {scanning ? (
                <View style={styles.scanButtonInnerRow}>
                  <ActivityIndicator size="small" color="#FFFFFF" />
                  <Text style={styles.scanMainButtonText}>
                    Buscando redes...
                  </Text>
                </View>
              ) : (
                <View style={styles.scanButtonInnerCol}>
                  <Text style={styles.scanMainButtonText}>Buscar redes</Text>
                  <Text style={styles.scanMainButtonSubtext}>
                    {mode === 'demo'
                      ? 'Cargar datos del Modo demostración'
                      : 'Iniciar Escaneo real en Android'}
                  </Text>
                </View>
              )}
            </Pressable>

            {/* Estados de carga, error, permiso denegado o sin búsqueda */}
            <ScanFeedbackState
              scanning={scanning}
              hasScannedOnce={hasScannedOnce}
              mode={mode}
              errorCode={scanErrorCode}
              errorMessage={scanErrorMessage}
              onRetryScan={() => executeScan()}
              onSwitchToDemo={handleSwitchToDemoAndScan}
            />

            {/* Resultados cuando hay redes disponibles */}
            {!scanning && networks.length > 0 && (
              <View>
                {/* Identificador claro del origen de los datos */}
                <View
                  style={[
                    styles.sourceBanner,
                    lastScanIsDemo
                      ? styles.sourceBannerDemo
                      : styles.sourceBannerReal,
                  ]}
                >
                  <Text
                    style={[
                      styles.sourceBannerTitle,
                      lastScanIsDemo
                        ? styles.sourceBannerTitleDemo
                        : styles.sourceBannerTitleReal,
                    ]}
                  >
                    {lastScanIsDemo
                      ? 'Mostrando: DATOS DE DEMOSTRACIÓN (Redes ficticias)'
                      : 'Mostrando: ESCANEO REAL DE ANDROID'}
                  </Text>
                  <Text style={styles.sourceBannerSub}>
                    {networks.length} redes analizadas · Hora: {lastScanTime}
                  </Text>
                </View>

                {/* Aviso de restricción de frecuencia (throttling) de Android si ocurrió */}
                {scanWarning && (
                  <View style={styles.throttleWarningBox}>
                    <Text style={styles.throttleWarningText}>
                      {scanWarning}
                    </Text>
                  </View>
                )}

                {/* Resumen destacado de la mejor recomendación */}
                {topRecommendation && (
                  <View style={styles.topRecommendationBanner}>
                    <Text style={styles.topRecLabel}>
                      RECOMENDACIÓN PRINCIPAL (ORIENTATIVA)
                    </Text>
                    <Text style={styles.topRecSsid}>
                      {topRecommendation.ssid} ({topRecommendation.score}/100
                      pts)
                    </Text>
                    <Text style={styles.topRecDetail}>
                      Señal {topRecommendation.signalQualityLabel.toLowerCase()}{' '}
                      (
                      {topRecommendation.rssi !== null
                        ? `${topRecommendation.rssi} dBm`
                        : 'No disponible'}
                      ) · Seguridad {topRecommendation.securityType} · Banda{' '}
                      {topRecommendation.frequencyBand}.
                    </Text>
                  </View>
                )}

                {/* Gráfico de barras comparativo */}
                <ComparisonChart networks={networks} />

                {/* Encabezado de la lista de tarjetas */}
                <View style={styles.listSectionHeader}>
                  <Text style={styles.listSectionTitle}>
                    Redes ordenadas por puntaje ({networks.length})
                  </Text>
                  <Text style={styles.listSectionSubtitle}>
                    De mayor a menor puntaje. Toca una tarjeta para ver opciones
                    de conexión.
                  </Text>
                </View>
              </View>
            )}
          </View>
        }
      />

      {/* Modal explícito de confirmación de conexión */}
      <ConnectionModal
        visible={selectedNetworkForConnect !== null}
        network={selectedNetworkForConnect}
        nativeModuleAvailable={nativeAvailable}
        onClose={() => setSelectedNetworkForConnect(null)}
        onConnectionStatusChanged={refreshPhoneWifiStatus}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#0F172A',
  },
  listContent: {
    width: '100%',
    maxWidth: 520,
    alignSelf: 'center',
    backgroundColor: '#F1F5F9',
    minHeight: '100%',
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 36,
  },
  heroHeader: {
    backgroundColor: '#0F172A',
    borderRadius: 18,
    padding: 18,
    marginBottom: 14,
  },
  heroBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#1E293B',
    borderColor: '#334155',
    borderWidth: 1,
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
    marginBottom: 8,
  },
  heroBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#93C5FD',
    letterSpacing: 0.4,
  },
  appTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  appSubtitle: {
    fontSize: 14,
    color: '#CBD5E1',
    lineHeight: 20,
  },
  scanMainButton: {
    minHeight: 60,
    backgroundColor: '#2563EB',
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    shadowColor: '#1D4ED8',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
  scanMainButtonReal: {
    backgroundColor: '#0F766E',
    shadowColor: '#0F766E',
  },
  scanMainButtonDisabled: {
    opacity: 0.75,
  },
  scanMainButtonPressed: {
    opacity: 0.9,
  },
  scanButtonInnerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  scanButtonInnerCol: {
    alignItems: 'center',
  },
  scanMainButtonText: {
    fontSize: 18,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  scanMainButtonSubtext: {
    fontSize: 12,
    color: '#DBEAFE',
    marginTop: 2,
    fontWeight: '600',
  },
  sourceBanner: {
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1.5,
  },
  sourceBannerDemo: {
    backgroundColor: '#FEF3C7',
    borderColor: '#F59E0B',
  },
  sourceBannerReal: {
    backgroundColor: '#DCFCE7',
    borderColor: '#22C55E',
  },
  sourceBannerTitle: {
    fontSize: 13,
    fontWeight: '800',
    marginBottom: 2,
  },
  sourceBannerTitleDemo: {
    color: '#92400E',
  },
  sourceBannerTitleReal: {
    color: '#166534',
  },
  sourceBannerSub: {
    fontSize: 12,
    color: '#334155',
    fontWeight: '600',
  },
  throttleWarningBox: {
    backgroundColor: '#FFF7ED',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#FB923C',
    marginBottom: 12,
  },
  throttleWarningText: {
    fontSize: 13,
    color: '#9A3412',
    lineHeight: 18,
  },
  topRecommendationBanner: {
    backgroundColor: '#14532D',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
  },
  topRecLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: '#86EFAC',
    marginBottom: 4,
    letterSpacing: 0.4,
  },
  topRecSsid: {
    fontSize: 20,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  topRecDetail: {
    fontSize: 13,
    color: '#DCFCE7',
    lineHeight: 19,
  },
  listSectionHeader: {
    marginBottom: 12,
  },
  listSectionTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#0F172A',
    marginBottom: 2,
  },
  listSectionSubtitle: {
    fontSize: 13,
    color: '#475569',
  },
});

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  ListRenderItemInfo,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { ComparisonChart } from './src/components/ComparisonChart';
import { ConnectionModal } from './src/components/ConnectionModal';
import { FormulaExplanationCard } from './src/components/FormulaExplanationCard';
import { NetworkCard } from './src/components/NetworkCard';
import { ScanFeedbackState } from './src/components/ScanFeedbackState';
import { StarField } from './src/components/StarField';
import { ThemeButton, ThemeMenu } from './src/components/ThemeMenu';
import { WifiStatusCard } from './src/components/WifiStatusCard';
import { scoreAndRankNetworks } from './src/scoring';
import {
  type AppTheme,
  ThemeProvider,
  useTheme,
  useThemedStyles,
} from './src/theme';
import type {
  CurrentWifiStatus,
  ScanErrorCode,
  ScoredWifiNetwork,
} from './src/types';
import {
  fetchCurrentWifiStatus,
  isNativeWifiScanAvailable,
  runRealWifiScan,
} from './src/wifiScanner';

const INITIAL_STATUS: CurrentWifiStatus = {
  wifiEnabled: 'No disponible',
  isConnectedToWifi: false,
  isInternetReachable: null,
  currentSsid: 'No disponible',
  ipAddress: 'No disponible',
  statusSummary: '',
};

function HomeScreen() {
  const { theme } = useTheme();
  const styles = useThemedStyles(makeStyles);
  const nativeAvailable = useMemo(() => isNativeWifiScanAvailable(), []);

  const [wifiStatus, setWifiStatus] = useState<CurrentWifiStatus>(INITIAL_STATUS);
  const [statusLoading, setStatusLoading] = useState(false);

  const [scanning, setScanning] = useState(false);
  const [hasScannedOnce, setHasScannedOnce] = useState(false);
  const [networks, setNetworks] = useState<ScoredWifiNetwork[]>([]);
  const [warning, setWarning] = useState<string>();
  const [errorCode, setErrorCode] = useState<ScanErrorCode>();
  const [errorMessage, setErrorMessage] = useState<string>();
  const [selected, setSelected] = useState<ScoredWifiNetwork | null>(null);
  const [themeMenuOpen, setThemeMenuOpen] = useState(false);

  const refreshStatus = useCallback(async () => {
    setStatusLoading(true);
    const current = await fetchCurrentWifiStatus();
    setWifiStatus(current);
    setStatusLoading(false);
    return current;
  }, []);

  useEffect(() => {
    refreshStatus();
  }, [refreshStatus]);

  const scan = useCallback(async () => {
    setScanning(true);
    setHasScannedOnce(true);
    setNetworks([]);
    setErrorCode(undefined);
    setErrorMessage(undefined);
    setWarning(undefined);

    const status = await refreshStatus();
    const payload = await runRealWifiScan();

    setWarning(payload.warningMessage);
    if (payload.errorCode) {
      setErrorCode(payload.errorCode);
      setErrorMessage(payload.errorMessage);
    } else {
      setNetworks(scoreAndRankNetworks(payload.networks, status.currentSsid));
    }
    setScanning(false);
  }, [refreshStatus]);

  const best = useMemo(
    () => networks.find((n) => n.badge === 'Recomendada') ?? null,
    [networks]
  );

  const renderItem = useCallback(
    ({ item }: ListRenderItemInfo<ScoredWifiNetwork>) => (
      <NetworkCard network={item} onPressConnect={setSelected} />
    ),
    []
  );

  const showResults = !scanning && networks.length > 0;

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <StatusBar style={theme.dark ? 'light' : 'dark'} />
      {theme.starfield && <StarField />}

      <FlatList
        data={showResults ? networks : []}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View>
            <View style={styles.topRow}>
              <Text style={styles.appTitle}>WiFi Advisor</Text>
              <ThemeButton onPress={() => setThemeMenuOpen(true)} />
            </View>
            <Text style={styles.appSubtitle}>{theme.copy.subtitle}</Text>

            <WifiStatusCard
              status={wifiStatus}
              loading={statusLoading}
              onRefresh={refreshStatus}
            />

            <Pressable
              onPress={scan}
              disabled={scanning}
              style={({ pressed }) => [
                styles.scanBtn,
                (pressed || scanning) && { opacity: 0.85 },
              ]}
              accessibilityRole="button"
            >
              {scanning ? (
                <ActivityIndicator color={theme.colors.onPrimary} />
              ) : (
                <Text style={styles.scanText}>Buscar redes</Text>
              )}
            </Pressable>

            <FormulaExplanationCard />

            <ScanFeedbackState
              scanning={scanning}
              hasScannedOnce={hasScannedOnce}
              errorCode={errorCode}
              errorMessage={errorMessage}
              onRetryScan={scan}
            />

            {showResults && (
              <View>
                {!!warning && <Text style={styles.warning}>{warning}</Text>}

                {best && (
                  <View style={styles.best}>
                    <Text style={styles.bestLabel}>{theme.copy.bestLabel}</Text>
                    <Text style={styles.bestName}>{best.ssid}</Text>
                    <Text style={styles.bestMeta}>
                      {best.score}/100 · Señal{' '}
                      {best.signalQualityLabel.toLowerCase()} · {best.securityType}
                    </Text>
                  </View>
                )}

                <ComparisonChart networks={networks} />

                <View style={styles.listHeader}>
                  <Text style={styles.listTitle}>Redes ({networks.length})</Text>
                  <Text style={styles.listHint}>Toca una para ver detalles</Text>
                </View>
              </View>
            )}
          </View>
        }
      />

      <ConnectionModal
        visible={selected !== null}
        network={selected}
        nativeModuleAvailable={nativeAvailable}
        onClose={() => setSelected(null)}
        onConnectionStatusChanged={refreshStatus}
      />

      <ThemeMenu visible={themeMenuOpen} onClose={() => setThemeMenuOpen(false)} />
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <HomeScreen />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

const makeStyles = (t: AppTheme) =>
  StyleSheet.create({
    safe: {
      flex: 1,
      backgroundColor: t.colors.bg,
    },
    content: {
      width: '100%',
      maxWidth: 520,
      alignSelf: 'center',
      paddingHorizontal: 16,
      paddingTop: 20,
      paddingBottom: 40,
    },
    topRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 12,
    },
    appTitle: {
      flex: 1,
      fontSize: 28,
      fontWeight: '800',
      color: t.colors.title,
      letterSpacing: t.titleUppercase ? 2 : -0.5,
      textTransform: t.titleUppercase ? 'uppercase' : 'none',
    },
    appSubtitle: {
      fontSize: 15,
      color: t.colors.muted,
      marginTop: 2,
      marginBottom: 20,
    },
    scanBtn: {
      minHeight: 54,
      borderRadius: 14,
      backgroundColor: t.colors.primary,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 12,
    },
    scanText: {
      color: t.colors.onPrimary,
      fontSize: 17,
      fontWeight: '700',
    },
    warning: {
      fontSize: 13,
      color: t.colors.amber,
      marginBottom: 12,
      lineHeight: 18,
    },
    best: {
      backgroundColor: t.colors.bestBg,
      borderRadius: 14,
      padding: 16,
      marginBottom: 12,
      borderWidth: t.starfield ? 1 : 0,
      borderColor: t.colors.green,
    },
    bestLabel: {
      fontSize: 13,
      color: t.colors.bestSub,
      fontWeight: '500',
    },
    bestName: {
      fontSize: 20,
      fontWeight: '700',
      color: t.colors.bestText,
      marginTop: 2,
    },
    bestMeta: {
      fontSize: 14,
      color: t.colors.bestSub,
      marginTop: 4,
    },
    listHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'baseline',
      flexWrap: 'wrap',
      gap: 6,
      marginBottom: 10,
    },
    listTitle: {
      fontSize: 17,
      fontWeight: '700',
      color: t.colors.text,
    },
    listHint: {
      fontSize: 13,
      color: t.colors.muted,
    },
  });

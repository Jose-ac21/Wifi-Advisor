# WiFi Advisor — Analizador y Comparador Orientativo de Redes Wi‑Fi (Android)

**WiFi Advisor** es una aplicación móvil académica desarrollada para **Android** con **React Native, Expo y TypeScript**. Detecta las redes Wi‑Fi reales cercanas en tu teléfono Android, las evalúa con una fórmula transparente de **0 a 100 puntos**, las compara en una gráfica de barras vertical y recomienda cuál conviene probar.

---

## 1. ¿Qué hace la aplicación?

1. **Estado actual del Wi‑Fi del teléfono**:
   - Muestra si la antena Wi‑Fi está encendida o apagada, la red actual (SSID), la dirección IP local y si hay acceso a Internet (usando `expo-network` y el módulo nativo en Android).
   - Si Android o el entorno actual restringen algún dato, muestra **“No disponible”** en lugar de inventarlo.

2. **Escaneo real de redes cercanas en Android**:
   - Utiliza `react-native-wifi-reborn` en una **Development Build / APK de Android** para escanear las redes reales alrededor del teléfono.
   - Maneja permisos de ubicación denegados o bloqueados, GPS apagado, Wi‑Fi desactivado, lista vacía y el límite de frecuencia de escaneo de Android 9+ (*throttling*).

3. **Fórmula de recomendación explicable (0 a 100 puntos)**:
   $$\text{Puntaje Total (100)} = \text{Señal (0–60)} + \text{Seguridad (0–30)} + \text{Banda (0–10)}$$
   - **Intensidad de señal (hasta 60 pts)**: escala lineal de `-95 dBm` (0 pts) a `-45 dBm` (60 pts).
   - **Tipo de seguridad (hasta 30 pts)**: `WPA3` (30 pts), `WPA2/WPA3` (28 pts), `WPA2` (25 pts), `WPA` (12 pts), `WEP` (5 pts), `Abierta` (0 pts), `No disponible` (10 pts).
   - **Banda de frecuencia (hasta 10 pts)**: `5 GHz / 6 GHz` (10 pts), `2.4 GHz` (6 pts), `No disponible` (5 pts).

4. **Gráfica de barras vertical y menú de temas**:
   - Permite alternar entre **Puntaje (0–100)** y **Señal (dBm)** con nombres legibles en la leyenda inferior.
   - Botón **“Tema”** arriba a la derecha para cambiar el diseño entre **Claro**, **Oscuro** y **Star Wars** (con fondo espacial estrellado y barras en forma de sables de luz).

5. **Conexión controlada por el usuario**:
   - Nunca conecta automáticamente. Al tocar una red y elegir **“Conectar…”**, muestra una hoja de confirmación con advertencia si la red es insegura y acceso directo a los **Ajustes de Wi‑Fi de Android**.

---

## 2. Estructura del código

```
Checao/
├── App.tsx                 # Pantalla principal
├── app.json / eas.json     # Configuración de Expo, permisos Android y build APK
├── package.json            # Dependencias del proyecto
└── src/
    ├── types.ts            # Tipos de datos
    ├── scoring.ts          # Fórmula de puntaje de 0 a 100
    ├── wifiScanner.ts      # Escaneo real en Android y estado actual
    ├── theme/              # Temas Claro, Oscuro y Star Wars
    └── components/         # Gráfica, tarjetas, menú de temas y modales
```

---

## 3. Cómo ejecutar e instalar en Android

### Instalar dependencias
```bash
npm install
```

> **Nota sobre Expo Go**: El escaneo real de redes Wi‑Fi usa el módulo nativo `react-native-wifi-reborn`, que **no está incluido en Expo Go** ni en el navegador web. Para probar la interfaz visual en PC puedes usar `npm run web`, pero para escanear redes reales necesitas compilar la app para Android como se indica abajo.

### Opción A: Generar el archivo `.apk` con EAS Build (Sin Android Studio)
1. Inicia sesión en Expo y genera el APK usando el perfil `preview` de `eas.json`:
   ```bash
   npx eas-cli login
   npx eas-cli build --platform android --profile preview
   ```
2. Descarga e instala el `.apk` en tu teléfono Android.

### Opción B: Instalar por cable USB (Con Android Studio instalado)
1. Activa la **Depuración por USB** en tu teléfono y conéctalo a la PC.
2. Ejecuta:
   ```bash
   npx expo run:android
   ```

---

## 4. Permisos de Android utilizados

| Permiso | Motivo |
| :--- | :--- |
| `ACCESS_WIFI_STATE` / `CHANGE_WIFI_STATE` | Consultar el estado del adaptador Wi‑Fi y solicitar el escaneo de redes cercanas. |
| `ACCESS_NETWORK_STATE` / `CHANGE_NETWORK_STATE` | Verificar el estado de la conexión actual y salida a Internet. |
| `ACCESS_FINE_LOCATION` / `ACCESS_COARSE_LOCATION` | Exigidos por Android (6.0+) para poder listar redes Wi‑Fi cercanas y obtener el SSID actual. |

---

## 5. Limitaciones técnicas

- **Frecuencia de escaneo (Android 9+)**: Android limita a 4 escaneos cada 2 minutos en primer plano. Si ocurre, la app muestra un aviso y usa la lista más reciente del sistema.
- **Ubicación (GPS) encendida**: Si el GPS del teléfono está apagado, Android devuelve una lista vacía.
- **Señal ≠ Internet o Seguridad**: Sin conectarse a una red no es posible medir su velocidad ni comprobar si tiene salida a Internet; por eso la recomendación es orientativa.
- **Conexión en Android 10+**: Por políticas del sistema, algunas redes requieren conectarse manualmente desde los **Ajustes de Wi‑Fi**.

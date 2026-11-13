# WiFi Advisor — Analizador y Comparador Orientativo de Redes Wi‑Fi (Android)

**WiFi Advisor** es una aplicación móvil académica desarrollada para **Android** con **React Native, Expo y TypeScript**. Su propósito es detectar redes Wi‑Fi cercanas cuando el hardware y los permisos de Android lo permiten, evaluarlas mediante una fórmula transparente de **0 a 100 puntos**, compararlas visualmente en un gráfico de barras y ofrecer una recomendación orientativa explicando qué factores influyeron en cada calificación.

---

## 1. ¿Qué hace la aplicación?

1. **Estado actual del Wi‑Fi del teléfono**:
   - Muestra si la antena Wi‑Fi está encendida o apagada, si el teléfono está conectado a una red, el nombre de la red actual (SSID), la dirección IP local y si existe acceso verificado a Internet (usando `expo-network` exclusivamente para el estado de la conexión actual y el módulo nativo para el SSID).
   - Si algún dato no es entregado por la versión de Android o por falta de permisos, muestra explícitamente **“No disponible”** en lugar de inventarlo.

2. **Doble modo de operación (`Modo demostración` y `Escaneo real`)**:
   - **Modo demostración**: Funciona sin permisos de ubicación, sin conexión a Internet y en cualquier entorno (incluido Expo Go). Incluye **6 redes ficticias** con características variadas (red óptima WPA3 en 5 GHz, red buena WPA2/WPA3, red estándar en 2.4 GHz, red abierta con señal muy fuerte pero riesgosa, red obsoleta WEP y red con señal muy débil). Identifica claramente en pantalla que se trata de datos de demostración.
   - **Escaneo real**: Utiliza `react-native-wifi-reborn` sobre una **Development Build de Android** para consultar las redes Wi‑Fi reales cercanas, manejando permisos en tiempo de ejecución, GPS apagado, Wi‑Fi desactivado, lista vacía y restricciones de frecuencia de escaneo de Android.

3. **Fórmula de recomendación explicable (0 a 100 puntos)**:
   $$\text{Puntaje Total (100)} = \text{Señal (0–60)} + \text{Seguridad (0–30)} + \text{Banda (0–10)}$$
   - **Intensidad de señal (hasta 60 pts)**: Escala lineal desde `-95 dBm` (0 pts) hasta `-45 dBm` o superior (60 pts).
   - **Tipo de seguridad (hasta 30 pts)**: `WPA3` (30 pts), `WPA2/WPA3` (28 pts), `WPA2` (25 pts), `WPA` (12 pts), `WEP` (5 pts), `Abierta` (0 pts), `No disponible` (10 pts).
   - **Banda de frecuencia (hasta 10 pts)**: `5 GHz / 6 GHz` (10 pts por menor interferencia), `2.4 GHz` (6 pts), `No disponible` (5 pts).
   - Junto a cada red se desglosan los puntos obtenidos, los factores que influyeron y una etiqueta (`Recomendada`, `Buena opción`, `Opción aceptable`, `Riesgo de seguridad` o `Señal débil`).

4. **Gráfico de barras comparativo**:
   - Permite alternar entre **Puntaje total (0–100)** e **Intensidad de señal (dBm / %)** con nombres completos y etiquetas legibles en pantallas pequeñas y con tamaño de texto grande.

5. **Conexión controlada por el usuario**:
   - Nunca conecta automáticamente al usuario.
   - Al tocar **“Conectar / Opciones de conexión”**, abre un cuadro de confirmación explícito que advierte si la red es insegura, explica las políticas de Android 10+ y ofrece acceso directo a los **Ajustes de Wi‑Fi de Android** (además del diálogo nativo cuando se ejecuta en la compilación de desarrollo).

---

## 2. Cómo iniciar el proyecto

### Requisitos previos
- **Node.js** 18 o superior.
- **Teléfonos o emulador Android** (Android Studio / SDK de Android instalado si vas a compilar localmente).

### Instalación de dependencias
En la carpeta raíz del proyecto, ejecuta:

```bash
npm install
```

Para iniciar el servidor de desarrollo de Expo:

```bash
npx expo start
```

> **Nota importante sobre Expo Go vs. Development Build**:
> - En **Expo Go** puedes probar de inmediato toda la interfaz, el estado de red actual (`expo-network`), el gráfico comparativo y el **Modo demostración**.
> - El **Escaneo real** de redes Wi‑Fi cercanas en Android requiere código nativo (`react-native-wifi-reborn` / `Android WifiManager`), el cual **no está incluido dentro de Expo Go**. Para usar el **Escaneo real**, debes ejecutar una **Development Build** (compilación de desarrollo) en Android como se explica a continuación.

---

## 3. Cómo crear y ejecutar la Development Build en Android (para Escaneo real)

Tienes dos formas de generar y ejecutar la compilación nativa de desarrollo en un teléfono Android:

### Opción A: Compilación local directa por USB (Recomendada si tienes Android Studio)
1. Conecta tu teléfono Android por cable USB con la **Depuración por USB** activada (en *Opciones de desarrollador*).
2. Ejecuta en la terminal:
   ```bash
   npx expo run:android
   ```
3. Este comando genera la carpeta nativa `android/` (usando el plugin de configuración de `react-native-wifi-reborn` declarado en `app.json`), compila el APK de desarrollo e instala **WiFi Advisor** en tu teléfono con el módulo nativo de Wi‑Fi activo.

### Opción B: Compilación en la nube con EAS Build (Sin instalar Android Studio)
1. Instala EAS CLI e inicia sesión en tu cuenta de Expo:
   ```bash
   npm install -g eas-cli
   eas login
   ```
2. Genera el APK de desarrollo usando el perfil `development` ya configurado en `eas.json`:
   ```bash
   eas build --platform android --profile development
   ```
3. Descarga e instala el archivo `.apk` generado en tu teléfono Android y luego ejecuta `npx expo start --dev-client`.

---

## 4. Permisos de Android utilizados y por qué

La aplicación declara en `app.json` y solicita en tiempo de ejecución los siguientes permisos:

| Permiso de Android | ¿Por qué es necesario? |
| :--- | :--- |
| `ACCESS_WIFI_STATE` | Permite consultar si el adaptador Wi‑Fi está encendido y leer la información de las redes detectadas. |
| `CHANGE_WIFI_STATE` | Requerido por `WifiManager.startScan()` en Android para solicitar un nuevo barrido de redes cercanas y gestionar sugerencias/conexiones Wi‑Fi. |
| `ACCESS_NETWORK_STATE` / `CHANGE_NETWORK_STATE` | Usados por `expo-network` y el módulo Wi‑Fi para verificar si la conexión actual tiene salida a Internet. |
| `ACCESS_FINE_LOCATION` y `ACCESS_COARSE_LOCATION` | **Exigidos por el sistema operativo Android (desde Android 6.0+ y de forma estricta en Android 10+)** para poder recibir la lista de redes Wi‑Fi cercanas (`ScanResult`) y leer el SSID actual. Android considera que los nombres y direcciones MAC (BSSID) de los routers cercanos pueden usarse para geolocalizar el dispositivo, por lo que bloquea el escaneo si el usuario no concede permiso de Ubicación precisa. |

---

## 5. Limitaciones del escaneo en Android y de la recomendación

Es importante mencionar estas limitaciones técnicas durante la exposición académica:

1. **Restricción de frecuencia de escaneo (Android Scan Throttling)**:
   - Desde **Android 9 (Pie)** en adelante, el sistema operativo limita a las aplicaciones en primer plano a un máximo de **4 escaneos activos cada 2 minutos** para ahorrar batería.
   - Si se supera ese límite, **WiFi Advisor** lo detecta, muestra los resultados más recientes almacenados por Android y presenta un aviso explicativo en pantalla.
2. **Ubicación (GPS) encendida obligatoria**:
   - En Android, además de conceder el permiso a la app, el interruptor general de **Ubicación (GPS)** del teléfono debe estar encendido. Si está apagado, Android devuelve una lista vacía o un error de ubicación; la app ofrece un botón directo para abrir los Ajustes de Ubicación.
3. **La recomendación es orientativa (Señal $\neq$ Internet o Seguridad)**:
   - Un escaneo pasivo de Wi‑Fi solo lee las tramas *Beacon* que emiten los routers cercanos (intensidad en dBm, cifrado anunciado y frecuencia en MHz).
   - **No es técnicamente posible medir la velocidad real de descarga ni saber si un router ajeno tiene salida real a Internet sin conectarse antes a él**. Por ello, la app nunca inventa velocidades ni garantiza acceso a Internet en redes no conectadas.
   - Una red abierta puede tener una señal excelente (`-50 dBm`), pero recibe `0/30` puntos en seguridad porque el tráfico viaja sin cifrar.
4. **Restricciones de conexión en Android 10+ (API 29+)**:
   - Por motivos de seguridad, Android 10+ impide que las aplicaciones cambien silenciosamente la red Wi‑Fi global del teléfono. Por ello, la app solicita confirmación explícita del usuario y facilita un botón directo para abrir los **Ajustes de Wi‑Fi de Android**.

---

## 6. Cómo activar el Modo demostración para la exposición

Para realizar una presentación fluida en el aula o auditorio (incluso sin cobertura Wi‑Fi o sin conceder permisos):

1. Abre la aplicación **WiFi Advisor**.
2. En la sección **“Modo de operación”** de la pantalla de inicio, asegúrate de que esté seleccionado el botón **“Modo demostración”** (viene seleccionado por defecto al abrir la app).
3. Toca el botón azul principal **“Buscar redes”**.
4. Tras una breve animación de análisis, verás:
   - El aviso amarillo **“Mostrando: DATOS DE DEMOSTRACIÓN (Redes ficticias)”**.
   - La recomendación principal (`Campus_Academico_5G` con `96/100 pts`).
   - El **gráfico de barras comparativo** donde puedes alternar en vivo entre **Puntaje** y **Señal** (ideal para mostrar cómo `Cafeteria_Invitados_Libre` tiene un 90% de señal pero baja a 56 puntos por ser una red abierta).
   - Las 6 tarjetas ordenadas con el desglose matemático exacto y los factores explicativos de cada red.


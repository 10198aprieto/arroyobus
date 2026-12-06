# ArroyoBus para Android Studio

## Qué es

Una aplicación Android de ArroyoBus creada con Capacitor. Abre la web publicada en **https://arroyobus.net**, por lo que los cambios publicados en la web llegan también a la aplicación sin volver a compilarla.

Incluye:

- Nombre, icono y pantalla de inicio de ArroyoBus.
- Mapa, paradas, líneas, horarios, planificador y avisos de la web.
- Botón Atrás de Android y apertura de enlaces externos.
- Permiso de ubicación para las funciones de paradas cercanas y planificación.
- Notificaciones nativas de Firebase Cloud Messaging, con avisos y paradas vigiladas.
- Apertura de la página correspondiente al tocar una notificación.

No funciona sin conexión: el mapa, los datos y los avisos se cargan desde la web publicada. No incluye seguimiento permanente de ubicación, Wear OS, iPhone ni publicación automática en Google Play.

## Abrir y ejecutar

1. Instala **Node 24 o posterior**, una versión reciente de **Android Studio** con **JDK 21** y **Android SDK 37** (mira el apartado de abajo si te falta).
2. Descomprime el paquete: ya trae `package.json`, `package-lock.json`, `capacitor.config.ts` y la carpeta `android` juntos.
3. Abre una terminal **dentro de esa carpeta** y ejecuta `npm ci`. Tarda un par de minutos y crea `node_modules`, que es lo que necesitan los complementos nativos.

   En Windows: abre la carpeta en el Explorador, escribe `cmd` en la barra de direcciones y pulsa Enter. En el Mac: botón derecho sobre la carpeta → **Servicios → Nueva ventana de Terminal en la carpeta**. Luego escribe `npm ci` y pulsa Enter.

   Si sale «npm no se reconoce» o `npm: command not found`, instala Node.js LTS desde https://nodejs.org y vuelve a abrir la terminal.
4. Abre la carpeta `android` desde Android Studio.
5. Espera a que termine la sincronización de Gradle.
6. Conecta un teléfono Android con depuración USB o crea un emulador.
7. Pulsa **Run ▶**.

La configuración `google-services.json` ya está incluida en `app/` y corresponde al identificador `com.android.arroyobusproyectoindependiente`. No la sustituyas por la configuración de otro proyecto Firebase.

## Activar notificaciones

1. Abre ArroyoBus en el teléfono y baja hasta **Tu bus, sin estar pendiente**.
2. Pulsa **Activar** y acepta el permiso de Android.
3. Elige avisos, llegadas y paradas; pulsa **Guardar preferencias**.
4. Usa **Probar en este dispositivo** para comprobar la presentación local.

La prueba local no comprueba la entrega remota. Para comprobar Firebase de extremo a extremo, publica o programa un aviso real desde `/admin` cuando el servicio web actualizado esté desplegado.

## Generar un APK de prueba

En Android Studio: **Build → Generate App Bundles or APKs → Build APK(s)**. El APK aparecerá en `app/build/outputs/apk/debug/`.

Para Google Play necesitas una cuenta de desarrollador, una clave de firma propia y generar un **AAB release** firmado. No uses la clave de depuración para publicar.

## Actualizar la cáscara

Los cambios de contenido y diseño de la web no necesitan una nueva APK. Solo hay que recompilar si cambian el nombre, icono, pantalla de inicio, permisos, identificador o complementos nativos.

Si editas `capacitor.config.ts` o los complementos desde la raíz del proyecto web, utiliza **Node 24 o posterior** y ejecuta:

```bash
npx cap sync android
```

Después vuelve a abrir o sincronizar el proyecto en Android Studio.

## Si Android Studio avisa de «AAR metadata» o de compileSdk

Mensajes como estos:

```
Dependency 'androidx.core:core-ktx:1.19.0' requires libraries and applications that
depend on it to compile against version 37 or later of the Android APIs.
:app is currently compiled against android-36.1.
```

significan que **el proyecto pide la API 37, pero en tu ordenador está instalada solo la API 36**. No es un fallo del código: falta el paquete de SDK.

Solución, en Android Studio:

1. **Android Studio → Settings → Languages & Frameworks → Android SDK** (en macOS: **Android Studio → Settings...**).
2. Pestaña **SDK Platforms** y marca **Show Package Details**.
3. Busca **Android 17 (API 37)** y marca **SDK Platform 37** (también sirve **Android SDK Platform 37**).
4. Pulsa **Apply** y espera a que termine la descarga.
5. Vuelve al proyecto y usa **File → Sync Project with Gradle Files**.

Comprueba además que `android/variables.gradle` siga diciendo:

```groovy
compileSdkVersion = 37
targetSdkVersion = 37
```

Si ejecutaste `npx cap add android` sobre una carpeta `android` que ya no existía, Capacitor genera ese archivo con la API 36; vuelve a ponerlo a 37 como arriba.

Si tu Android Studio no ofrece la API 37 en el SDK Manager, dime qué versión tienes y preparo el proyecto para compilar con la API 36 usando las versiones compatibles de AndroidX.

## Compatibilidad

- Android 8.0 (API 26) o posterior.
- SDK de compilación y destino: API 37.
- Java 21.
- Capacitor 9.

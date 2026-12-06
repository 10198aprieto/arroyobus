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

1. Instala **Node 24 o posterior**, una versión reciente de **Android Studio** con **JDK 21** y **Android SDK 37**.
2. En la carpeta raíz del paquete descargado (donde está `package.json`), ejecuta `npm ci`. Si trabajas sobre el repositorio completo, utiliza su instalación habitual de dependencias.
3. Abre la carpeta `android` desde Android Studio.
4. Espera a que termine la sincronización de Gradle.
5. Conecta un teléfono Android con depuración USB o crea un emulador.
6. Pulsa **Run ▶**.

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

## Compatibilidad

- Android 8.0 (API 26) o posterior.
- SDK de compilación y destino: API 37.
- Java 21.
- Capacitor 9.

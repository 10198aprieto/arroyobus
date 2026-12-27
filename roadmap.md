# Aplicación Android de ArroyoBus

## Asistente de consultas
- [x] Crear una única conversación en la cuenta con AI Gateway y fuentes de ArroyoBus.
- [x] Derivar dudas no resueltas a hola@arroyobus.net o +34644869070, recogiendo nombre y correo con consentimiento.
- [x] Guardar consultas pendientes y mostrarlas en Administración → Consultas.
- [x] Configurar correo gestionado, aviso al propietario y confirmación al visitante sin duplicados ni falsas confirmaciones.
- [x] Verificar una respuesta real, recuperación del historial, derivación automática y registro del formulario en la base de datos, con móvil sin desbordamiento.
- [ ] Verificar entrega real de correos (bloqueado por la verificación DNS de notify.arroyobus.net).
- [ ] Mostrar exactamente hola@arroyobus.net como remitente (requiere activar la opción de mostrar el dominio raíz en la configuración del dominio de correo; no disponible mediante las herramientas actuales).

## Android
- [x] Configurar Capacitor para cargar la web publicada en arroyobus.net.
- [x] Crear el proyecto Android Studio con icono, pantalla de inicio y permisos de ubicación.
- [x] Gestionar botón Atrás, enlaces externos y apertura de avisos.
- [x] Adaptar la activación y preferencias de Firebase al dispositivo Android.
- [x] Integrar google-services.json con el paquete com.arroyobus y el mismo proyecto Firebase de la web.
- [x] Verificar la sincronización independiente y las 27 pruebas del proyecto.
- [x] Compilar y verificar la firma de una APK de prueba; empaquetar el proyecto con una guía.
- [x] Generar una segunda APK para Android 15 con empaquetado y firma revalidados; queda por confirmar su instalación en el teléfono.
- [x] Cambiar a com.android.arroyobusproyectoindependiente con el nuevo google-services.json.
- [ ] Comprobar la recepción de una notificación remota real en un teléfono Android (requiere instalar la APK y activar las notificaciones en ese dispositivo).
- [ ] Confirmar que la APK generada por Gradle (ArroyoBus_prueba_v3.apk, paquete com.android.arroyobusproyectoindependiente) se instala en el teléfono de Mateo; en Android Studio hace falta la API 37 del SDK.

## Recap 2026 para redes
- [x] Entregar el recap público 2026 en Stories y carrusel (archivos, sin tocar la web).

## Rediseño pendiente
- [ ] Rehacer la web al estilo de LagunaBUS manteniendo funciones y colores (pedido el 27-12-2026, aún sin empezar).

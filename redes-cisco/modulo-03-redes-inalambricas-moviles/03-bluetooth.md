# 3.2 Conectividad móvil: Bluetooth

[← Anterior: Wi-Fi y datos móviles](02-wifi-y-datos-moviles.md) · [Índice del módulo](README.md)

> **Secciones del curso:** 3.2.5 a 3.2.8
> **Objetivo:** conectar dispositivos y accesorios mediante Bluetooth.

## Por qué existe

Las redes Wi-Fi y celulares pueden ser difíciles de configurar y requieren equipos adicionales, como puntos de acceso y torres. Los cables no siempre son prácticos para auriculares o altavoces. **Bluetooth** ofrece una forma simple de conectar dispositivos móviles entre sí y con accesorios.

Es una tecnología:

- **inalámbrica** y de corto alcance
- **automática**: se reconecta con dispositivos ya emparejados
- de **muy bajo consumo**, lo que preserva la batería

Se pueden conectar **hasta ocho dispositivos** entre sí al mismo tiempo.

> **Complemento.** Ese límite corresponde a una *piconet* de Bluetooth clásico: un dispositivo principal y hasta siete activos conectados a él.

## Usos

| Uso | Descripción |
|---|---|
| **Auriculares manos libres** | Auricular con micrófono para hacer y recibir llamadas |
| **Teclado o mouse** | Facilitan el manejo de un dispositivo móvil |
| **Control del estéreo** | Reproducir música en el equipo de la casa o del auto |
| **Altavoz de automóvil** | Altavoz y micrófono para llamadas |
| **Altavoz móvil** | Audio portátil sin equipo estereofónico |
| **Anclaje de red** (*tethering*) | Compartir la conexión de red con otro dispositivo móvil o computadora |

El anclaje también se puede hacer por **Wi-Fi** o por **cable USB**.

## Emparejamiento

El **emparejamiento** ocurre cuando dos dispositivos Bluetooth establecen una conexión para compartir recursos.

```mermaid
sequenceDiagram
    participant T as Teléfono (busca)
    participant A as Auricular (modo visible)
    T->>A: Busca dispositivos
    A-->>T: Nombre, clase, servicios e información técnica
    T->>A: Solicita emparejarse
    Note over T,A: Puede pedirse un PIN
    Note over T,A: El PIN se guarda para la próxima vez
```

1. Se activa Bluetooth y un dispositivo comienza a buscar.
2. El otro debe estar en **modo visible** (detectable) para que se lo encuentre.
3. Puede solicitarse un **PIN** para autenticar el proceso.
4. El PIN se guarda, y no hace falta ingresarlo en las próximas conexiones.

Por eso un auricular ya emparejado se conecta solo al encenderlo dentro del alcance.

### Información que transmite un dispositivo visible

- nombre
- clase de Bluetooth
- servicios que puede utilizar
- información técnica, como las características o la especificación que admite

### El PIN

Suele ser un número, pero también puede ser un código o una contraseña.

> **Complemento.** Muchos dispositivos actuales no piden escribir un PIN. Muestran un código en ambas pantallas para confirmar que coincide, o se emparejan directamente si el accesorio no tiene pantalla.

## Procedimientos

Antes de empezar, en cualquier sistema:

- Activar el **modo detectable** del accesorio según su manual.
- Buscar en ese manual el **PIN** de conexión.

### Android

1. Seleccionar **Configuración > Conexión inalámbrica y redes**.
2. Tocar **Bluetooth** para activarlo.
3. Tocar la pestaña de Bluetooth.
4. Tocar **Buscar dispositivos**.
5. Tocar el dispositivo detectado.
6. Escribir el PIN.
7. Volver a tocar el nombre del dispositivo para conectarse.

### iOS

1. Seleccionar **Configuración > Bluetooth**.
2. Tocar **Bluetooth** para activarlo.
3. Tocar el dispositivo detectado.
4. Escribir el PIN.

### Windows 10

El video muestra tres formas de llegar a la configuración:

| Camino | Pasos |
|---|---|
| **Centro de actividades** | Esquina inferior derecha. Un clic activa o desactiva Bluetooth. Clic derecho > **Ir a la configuración** |
| **Panel de control** | Inicio > Panel de control > Hardware y sonido > Agregar un dispositivo |
| **Configuración** | Inicio > Configuración > Dispositivos |

Para emparejar un auricular:

1. Ponerlo en **modo de emparejamiento**. En el modelo del video, se mantiene presionado el botón de encendido hasta que la luz parpadea en rojo y azul.
2. En la configuración, hacer clic en **Agregar Bluetooth u otro dispositivo**.
3. Elegir **Bluetooth** como tipo de dispositivo.
4. Seleccionar el auricular en la lista.
5. Hacer clic en **Listo**.

**Resultado esperado:** el auricular aparece conectado para voz y música, y su nombre se ve en el Centro de actividades. Si se apaga Bluetooth, se desconecta. Al activarlo de nuevo con el auricular cerca, debería reconectarse solo.

> **Nota de precisión.** El video usa Windows 10, cuyo soporte general terminó en octubre de 2025. En Windows 11 la sección equivalente es **Configuración > Bluetooth y dispositivos**.

> **Las rutas pueden cambiar.** El curso recomienda consultar siempre la documentación del fabricante para cada modelo.

## Problemas habituales

> **Complemento.** Lista deducida del proceso descrito arriba.

| Síntoma | Qué revisar |
|---|---|
| El dispositivo no aparece en la lista | Que esté en modo visible y dentro del alcance |
| No se completa el emparejamiento | Que el PIN sea el del manual |
| No se reconecta solo | Que Bluetooth esté activado en ambos y que estén cerca |

## Práctica propuesta por el curso

Explorar en el propio teléfono la configuración de Wi-Fi, datos móviles y Bluetooth, y conectar un accesorio si se dispone de uno. Los tres servicios pueden funcionar a la vez:

| Servicio | Ejemplo de uso simultáneo |
|---|---|
| Bluetooth | Escuchar música |
| Wi-Fi | Investigar en Internet |
| Celular | Recibir mensajes de texto |

## Repaso rápido

- Bluetooth conecta accesorios cercanos con poco consumo de energía.
- Para emparejar, un dispositivo busca y el otro debe estar visible.
- El PIN autentica el emparejamiento y queda guardado.
- El anclaje de red comparte la conexión por Bluetooth, Wi-Fi o USB.

---

[← Anterior: Wi-Fi y datos móviles](02-wifi-y-datos-moviles.md) · [Índice y autoevaluación del módulo](README.md) · [Glosario](../referencias/glosario.md)

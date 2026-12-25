# 1.1 Tipos de red: dispositivos conectados

[← Anterior: Internet y redes locales](01-tipos-de-red.md) · [Índice del módulo](README.md) · [Siguiente: Datos y bits →](03-datos-y-bits.md)

> **Secciones del curso:** 1.1.5 a 1.1.7
> **Objetivo:** reconocer qué dispositivos se conectan a Internet y para qué.

Internet no conecta solo computadoras de escritorio y portátiles. También conecta dispositivos móviles, objetos del hogar, vehículos, sensores y equipos médicos.

> **Complemento.** Al conjunto de objetos cotidianos conectados se lo conoce como **Internet de las cosas** (*Internet of Things*, IoT). El material de este módulo no usa el término, pero describe esa idea.

## Dispositivos móviles

| Dispositivo | Características | Usos |
|---|---|---|
| **Teléfono inteligente** | Combina teléfono, cámara, receptor GPS, reproductor multimedia y computadora táctil | Conectarse desde casi cualquier lugar |
| **Tableta** | También reúne varios dispositivos en uno, con pantalla más grande y teclado en pantalla | Ver videos, leer, escribir correos, navegar por la Web |
| **Reloj inteligente** | Se conecta a un teléfono inteligente | Recibir alertas y mensajes, medir la frecuencia cardíaca, contar pasos |
| **Gafas inteligentes** (p. ej., Google Glass) | Pantalla diminuta similar a un HUD y panel táctil lateral | Ver información y navegar por menús sin dejar de ver el entorno |

**HUD** (*Head-Up Display*) es una pantalla de visualización frontal, como la de los pilotos de combate: muestra datos dentro del campo visual.

> **Nota de precisión.** El curso llama a las gafas "computadora portátil en forma de anteojos". Aquí "portátil" se entiende como *wearable* (que se lleva puesta), no como *laptop*.

## Dispositivos domésticos

Su ventaja común es que se pueden **supervisar, controlar y configurar de forma remota**.

| Dispositivo | Qué permite la conexión |
|---|---|
| **Seguridad, iluminación y climatización** | Supervisarlos y configurarlos desde un dispositivo móvil |
| **Electrodomésticos** (refrigerador, horno, lavavajillas) | Encenderlos o apagarlos, consultar su estado y recibir alertas predefinidas, por ejemplo si el refrigerador supera cierta temperatura |
| **Televisor inteligente** | Acceder a contenido sin el equipo del proveedor de TV, navegar, escribir correos y mostrar videos, audio o fotos guardados en una computadora |
| **Consola de juegos** | Descargar juegos y jugar en línea con amigos |

## Otros dispositivos conectados

### Automóviles inteligentes

Pueden conectarse a Internet para:

- acceder a mapas, audio, video e información sobre un destino
- enviar un mensaje de texto o correo si hay un intento de robo
- solicitar asistencia en caso de accidente

También se conectan a teléfonos y tabletas para mostrar información de los sistemas del motor, alertas de mantenimiento o el estado del sistema de seguridad.

### Etiquetas RFID

Las etiquetas de **identificación por radiofrecuencia** se colocan dentro o sobre los objetos para rastrearlos, o para monitorear sensores de muchas condiciones.

> **Nota de precisión.** El material traduce la sigla como *Radio Frequency **Indication***. Lo correcto es *Radio Frequency **Identification***, coherente con el nombre en español.

### Sensores y accionadores

| Componente | Función | Ejemplos |
|---|---|---|
| **Sensor** | Mide una condición del entorno y envía los datos | Temperatura, humedad, velocidad del viento, presión barométrica, humedad del suelo |
| **Accionador** | Ejecuta una acción física, que puede activarse automáticamente según las condiciones | Iniciar o detener el riego |

**Ejemplo: riego automático**

```mermaid
flowchart LR
    S[Sensor de humedad del suelo] -->|1. Envía datos periódicos| E[Estación de monitoreo]
    E -->|2. Ordena iniciar o detener| A[Accionador]
    A -->|3. Riega| T[Suelo]
    T -->|4. Cambia la humedad| S
```

1. El sensor envía periódicamente datos de humedad del suelo a la estación de monitoreo.
2. Cuando hace falta, la estación envía una señal al accionador para comenzar el riego.
3. El sensor sigue enviando datos.
4. Con ellos, la estación determina cuándo desactivar el accionador.

El sensor **informa**, la estación **decide** y el accionador **actúa**. La red es lo que une las tres partes.

### Dispositivos médicos

Los marcapasos, las bombas de insulina y los monitores hospitalarios dan información o alertas directas a los usuarios o al personal médico cuando los signos vitales alcanzan niveles específicos.

Es el caso de Kishori, la enfermera que presenta el módulo: usa equipos hospitalarios conectados a la red, y una falla en ellos puede poner vidas en riesgo.

## Repaso rápido

- Cualquier objeto con capacidad de conexión puede formar parte de una red.
- En el hogar, la conexión aporta sobre todo control y supervisión remotos.
- Un sensor mide y un accionador actúa.
- RFID sirve para identificar y rastrear objetos por radiofrecuencia.

---

[← Anterior: Internet y redes locales](01-tipos-de-red.md) · [Siguiente: Datos y bits →](03-datos-y-bits.md) · [Glosario](../referencias/glosario.md)

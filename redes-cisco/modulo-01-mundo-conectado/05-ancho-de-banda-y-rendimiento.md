# 1.3 Ancho de banda y rendimiento

[← Anterior: Transmisión de señales](04-transmision-de-senales.md) · [Índice del módulo](README.md)

> **Secciones del curso:** 1.3.1 a 1.3.3
> **Objetivo:** explicar la velocidad y la capacidad de transmisión de la red.

Ver una película en línea o jugar en modo multijugador exige conexiones rápidas y confiables. Para describir esa velocidad se usan dos medidas: el **ancho de banda**, que es la capacidad teórica, y el **rendimiento**, que es lo que se transfiere en la práctica.

## Ancho de banda

El **ancho de banda** es la capacidad de un medio para transportar datos. El ancho de banda digital mide cuántos datos pueden ir de un lugar a otro en un tiempo determinado, y se expresa como la cantidad de bits que, **en teoría**, pueden enviarse en un segundo.

### De qué depende

- las propiedades de los [medios físicos](04-transmision-de-senales.md#métodos-de-transmisión)
- las tecnologías actuales
- las leyes de la física

### Unidades de medida

| Unidad | Abreviatura | Equivalencia | Potencia |
|---|---|---|---|
| Bits por segundo | bps | 1 bps (unidad fundamental) | 10⁰ |
| Kilobits por segundo | Kbps | 1,000 bps | 10³ |
| Megabits por segundo | Mbps | 1,000,000 bps | 10⁶ |
| Gigabits por segundo | Gbps | 1,000,000,000 bps | 10⁹ |
| Terabits por segundo | Tbps | 1,000,000,000,000 bps | 10¹² |

Cada unidad es **1,000 veces** mayor que la anterior. Por ejemplo, 2.5 Gbps = 2,500 Mbps.

> **Nota de precisión.** El curso escribe "Kbps". En el Sistema Internacional, el prefijo kilo va en minúscula (**kbps**). Se usan las dos formas y significan lo mismo.

## Rendimiento

El **rendimiento** (*throughput*) mide la transferencia **real** de bits por los medios durante un período determinado. Generalmente no coincide con el ancho de banda especificado.

### Factores que influyen

| Factor | Por qué influye (complemento) |
|---|---|
| Cantidad de datos que se envían y reciben por la conexión | Cuanto más tráfico comparte el enlace, menos capacidad queda para cada comunicación |
| Tipos de datos que se transmiten | Cada tipo de tráfico se comporta distinto y agrega su propia información de control |
| Latencia creada por la cantidad de dispositivos de red entre origen y destino | Cada dispositivo tarda un tiempo en procesar y reenviar los datos |

### Latencia

La **latencia** es el tiempo, incluidas las demoras, que tardan los datos en ir de un punto a otro. Se mide en unidades de tiempo, no en bits por segundo.

> **Complemento.** Una conexión puede tener mucho ancho de banda y también mucha latencia. Un enlace satelital lejano puede descargar archivos a buena velocidad y aun así responder con retraso en una videollamada.

### Bits que no son datos del usuario

El rendimiento cuenta todos los bits, **sin considerar si son válidos o útiles**. Una parte del tráfico no está destinada a las aplicaciones del usuario, como los mensajes de control que regulan el tráfico y corrigen errores.

> **Complemento.** La medida que cuenta solo los datos útiles se llama **capacidad de transferencia útil** (*goodput*). En general: ancho de banda ≥ rendimiento ≥ transferencia útil.

### El enlace más lento marca el límite

En una internetwork, el rendimiento no puede superar al del **enlace más lento de la ruta** entre origen y destino. Basta un solo segmento con poco ancho de banda para limitar toda la comunicación.

> **Complemento.** Ejemplo con tres enlaces:

```mermaid
flowchart LR
    A[Origen] -->|1 Gbps| B[Router 1]
    B -->|50 Mbps| C[Router 2]
    C -->|10 Gbps| D[Destino]
```

> En este ejemplo, el máximo posible es **50 Mbps**, aunque los otros dos enlaces sean mucho más rápidos. Ese punto se conoce como **cuello de botella**.

## Comparación

| | Ancho de banda | Rendimiento | Latencia |
|---|---|---|---|
| **Qué indica** | Capacidad teórica | Transferencia real | Demora |
| **Unidad** | bps y múltiplos | bps y múltiplos | Tiempo, habitualmente ms |
| **Pregunta que responde** | ¿Cuánto podría pasar? | ¿Cuánto pasa realmente? | ¿Cuánto tarda en llegar? |

> **Complemento.** Analogía con una autopista: el ancho de banda es la cantidad de carriles, el rendimiento es cuántos autos pasan realmente por hora y la latencia es cuánto tarda un auto en hacer el recorrido.

## Cómo medir el rendimiento

Existen pruebas en línea que miden el rendimiento de una conexión a Internet. El video usa [speedtest.net](https://www.speedtest.net):

1. Abrir el sitio.
2. Hacer clic en **Comenzar prueba**.
3. Esperar las mediciones de descarga y subida.

| Medición | Qué indica | Resultado del video |
|---|---|---|
| **Descarga** | Bits recibidos por segundo | 35.70 Mbps |
| **Subida** | Bits enviados por segundo | 35.04 Mbps |

En este caso los valores son casi iguales. En los hogares, la velocidad de descarga suele ser **mayor** que la de subida.

La prueba refleja tanto la red local como la conexión a través del **proveedor de servicios de Internet** (ISP).

> **Nota de precisión.** El video llama a estos resultados "velocidad" y también "ancho de banda". Como son valores **medidos**, corresponden al **rendimiento**. El ancho de banda es la capacidad especificada, por ejemplo la que figura en el plan contratado.

## Ejemplo: tiempo de descarga

> **Complemento.** Los tamaños de archivo se expresan en bytes y las velocidades en bits, así que primero hay que multiplicar por 8.

¿Cuánto tarda un archivo de 1 GB a 35.70 Mbps?

1. Pasar a bits: 1 GB = 1,000 MB, y 1,000 MB × 8 = 8,000 megabits.
2. Dividir por la velocidad: 8,000 ÷ 35.70 ≈ 224 segundos.
3. Resultado: unos **3 minutos y 44 segundos**, si el rendimiento se mantiene constante.

## Repaso rápido

- El ancho de banda es lo que el medio podría transportar. El rendimiento es lo que transporta de verdad.
- La latencia mide tiempo, no velocidad de transferencia.
- El enlace más lento limita toda la ruta.
- Una prueba de velocidad mide rendimiento.

---

[← Anterior: Transmisión de señales](04-transmision-de-senales.md) · [Índice y autoevaluación del módulo](README.md) · [Glosario](../referencias/glosario.md)

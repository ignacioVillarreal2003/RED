# 5.3 Modelos TCP/IP y OSI

[← Anterior: La pila de protocolos](04-la-pila-de-protocolos.md) · [Índice del módulo](README.md)

> **Secciones del curso:** 5.3.3 a 5.3.5
> **Objetivo:** comparar los modelos OSI y TCP/IP.

## Para qué sirve un modelo en capas

Describe qué hacen los protocolos en cada capa y cómo interactúan con las capas de arriba y de abajo.

- **Ayuda a diseñar protocolos:** cada capa tiene información e interfaces definidas.
- **Fomenta la competencia:** los productos de distintos proveedores trabajan en conjunto.
- **Aísla los cambios:** un cambio tecnológico en un nivel no afecta a los demás.
- **Da un lenguaje común** para describir funciones y capacidades.

## Modelo TCP/IP

Se creó a principios de la década de 1970 y también se llama **modelo de Internet**.

| Capa | Descripción |
|---|---|
| **Aplicación** | Representa datos para el usuario, más el control de codificación y de diálogo |
| **Transporte** | Admite la comunicación entre distintos dispositivos a través de diversas redes |
| **Internet** | Determina el mejor camino a través de una red |
| **Acceso a la red** | Controla los dispositivos de hardware y los medios que forman la red |

## Modelos de protocolo y de referencia

| | Modelo de protocolo | Modelo de referencia |
|---|---|---|
| **Qué describe** | Las funciones de una suite de protocolos concreta | Las funciones que debe cumplir cada capa |
| **Nivel de detalle** | Coincide con la estructura de la suite | No especifica cómo se realiza cada función |
| **Ejemplo** | TCP/IP | OSI |

## Modelo OSI

Lo creó el proyecto Interconexión de Sistemas Abiertos de la **ISO**. Se usa para diseñar redes, escribir especificaciones y resolver problemas.

| N.º | Capa | Descripción |
|---|---|---|
| 7 | **Aplicación** | Protocolos para comunicaciones proceso a proceso |
| 6 | **Presentación** | Representación común de los datos que se transfieren entre servicios de aplicación |
| 5 | **Sesión** | Organiza el diálogo y administra el intercambio de datos |
| 4 | **Transporte** | Segmenta, transfiere y reensambla los datos entre terminales |
| 3 | **Red** | Intercambia datos entre terminales identificados |
| 2 | **Enlace de datos** | Intercambia tramas entre dispositivos en un medio común |
| 1 | **Física** | Medios mecánicos, eléctricos, funcionales y de procedimiento para transmitir bits |

## Comparación

| OSI | TCP/IP |
|---|---|
| 7 Aplicación, 6 Presentación, 5 Sesión | Aplicación |
| 4 Transporte | Transporte |
| 3 Red | Internet |
| 2 Enlace de datos, 1 Física | Acceso a la red |

- **Capa 3 e Internet:** se corresponden directamente. Direccionan y enrutan mensajes.
- **Capa 4 y transporte:** se corresponden directamente. Entrega ordenada y confiable entre hosts.
- **Capas 5, 6 y 7:** referencia para quienes desarrollan aplicaciones. TCP/IP las reúne en una.
- **Capas 1 y 2:** TCP/IP no especifica qué protocolos usar en el medio físico ni cómo codificar las señales. Por eso se suele citar OSI al hablar de ellas.

> **Nota de precisión.** La entrega confiable es propia de TCP. Otro protocolo de la capa de transporte, **UDP**, no la ofrece.

## Repaso rápido

- TCP/IP tiene cuatro capas y OSI siete.
- TCP/IP es un modelo de protocolo y OSI uno de referencia.
- Transporte coincide en ambos, y la capa de red equivale a la de Internet.

---

[← Anterior: La pila de protocolos](04-la-pila-de-protocolos.md) · [Glosario del módulo](../referencias/glosario-modulo-05.md)

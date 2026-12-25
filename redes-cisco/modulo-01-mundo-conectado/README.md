# Módulo 1: Comunicación en un mundo conectado

[← Índice del curso](../README.md) · [Módulo 2 →](../modulo-02-componentes-y-conexiones/README.md) · [Glosario](../referencias/glosario.md)

> **Objetivo del módulo:** explicar conceptos importantes en la comunicación de red.

## Por qué importa

El curso presenta el módulo con Kishori, enfermera en un hospital de Karnataka (India) desde hace unos 20 años. En su casa usa una portátil, un teléfono y una tableta. En el trabajo usa computadoras, una impresora y equipos hospitalarios conectados a la red. Cuando esos dispositivos no se comunican, puede haber vidas en riesgo, y por eso le interesa entender cómo funciona todo.

## Contenido

| Documento | Secciones | Qué se aprende |
|---|---|---|
| [1. Internet y redes locales](01-tipos-de-red.md) | 1.1.1 a 1.1.4 | Qué es una red, qué es Internet y cómo se clasifican las redes por tamaño |
| [2. Dispositivos conectados](02-dispositivos-conectados.md) | 1.1.5 a 1.1.7 | Dispositivos móviles, domésticos, sensores, RFID y equipos médicos |
| [3. Datos y bits](03-datos-y-bits.md) | 1.2.1 y 1.2.2 | Tipos de datos personales, bit, byte y ASCII |
| [4. Señales y medios](04-transmision-de-senales.md) | 1.2.3 | Señales eléctricas, ópticas e inalámbricas |
| [5. Ancho de banda y rendimiento](05-ancho-de-banda-y-rendimiento.md) | 1.3.1 a 1.3.3 | Capacidad teórica, transferencia real y latencia |

## Cómo se conectan los temas

```mermaid
flowchart LR
    D[Datos] -->|Se codifican en| B[Bits]
    B -->|Se convierten en| S[Señales]
    S -->|Viajan por| M[Medios]
    M -->|Determinan en parte| A[Ancho de banda]
    A -->|Limita| R[Rendimiento]
```

## Autoevaluación

> **Complemento.** Estas preguntas no son del curso. Se basan en el contenido del módulo.

**1. ¿Por qué se dice que Internet es una "red de redes"?**

<details><summary>Ver respuesta</summary>

Porque está formada por miles de redes locales interconectadas que cooperan mediante estándares comunes, sin un dueño único.

</details>

**2. En un sistema de riego automático, ¿qué hacen el sensor y el accionador?**

<details><summary>Ver respuesta</summary>

El sensor mide la humedad del suelo y envía los datos. El accionador inicia o detiene el riego cuando la estación de monitoreo se lo indica.

</details>

**3. ¿Qué tipo de dato es la ubicación que registra un teléfono?**

<details><summary>Ver respuesta</summary>

Un dato observado.

</details>

**4. ¿Cuántos bits ocupa la palabra `Cisco` en ASCII de 8 bits?**

<details><summary>Ver respuesta</summary>

40 bits: 5 caracteres × 8 bits.

</details>

**5. ¿Qué método de transmisión conviene para cubrir grandes distancias de forma confiable?**

<details><summary>Ver respuesta</summary>

Señales ópticas por cable de fibra óptica.

</details>

**6. Una ruta tiene enlaces de 1 Gbps, 100 Mbps y 10 Gbps. ¿Cuál es el rendimiento máximo posible?**

<details><summary>Ver respuesta</summary>

100 Mbps, el valor del enlace más lento.

</details>

**7. Un plan ofrece 100 Mbps y la prueba de velocidad muestra 82 Mbps. ¿Qué representa cada valor?**

<details><summary>Ver respuesta</summary>

100 Mbps es el ancho de banda especificado y 82 Mbps es el rendimiento medido.

</details>

## Material no incluido

- Las figuras, animaciones y el traductor interactivo de ASCII llegaron solo como texto. Los diagramas de estos apuntes son propios.
- El material recibido termina en la sección 1.3.3. Si el módulo tiene un resumen o cuestionario final, falta agregarlo.
- Este módulo no contiene comandos de Cisco IOS.

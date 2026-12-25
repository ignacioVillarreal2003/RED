# 1.2 Transmisión de datos: datos y bits

[← Anterior: Dispositivos conectados](02-dispositivos-conectados.md) · [Índice del módulo](README.md) · [Siguiente: Transmisión de señales →](04-transmision-de-senales.md)

> **Secciones del curso:** 1.2.1 y 1.2.2
> **Objetivo:** describir los datos que circulan por la red y cómo se representan.

## ¿Qué son los datos?

En su forma cruda, los **datos** son la información que se ingresa. Cada vez que alguien presiona *enviar*, *compartir* o *cargar*, envía datos que creó a algún lugar de la red.

## Tipos de datos personales

| Tipo | Cómo se obtienen | ¿La persona los entrega a sabiendas? | Ejemplo |
|---|---|---|---|
| **Voluntarios** | La persona los ofrece y acepta compartirlos o almacenarlos | Sí | Publicar una foto o completar un perfil |
| **Observados** | Se registran mientras se usa un dispositivo o servicio | No necesariamente | La ubicación que registra el teléfono y se transmite al proveedor |
| **Deducidos** (inferidos) | Surgen de la actividad de la persona | No | Las preferencias y lugares habituales que revela el uso de la tarjeta de crédito |

> **Complemento.** Los ejemplos de datos voluntarios (foto y perfil) son agregados. El video solo da la definición.

**Ejemplo del video.** El presentador vive en Florida y usa su tarjeta en un cajero de Portland. Con esa operación, el banco obtiene un dato que él nunca informó: que viajó de Florida a Portland. Esa información pasa a formar parte de un banco de datos mayor, en el banco y en la empresa que procesa las tarjetas.

> **Nota de precisión.** El video presenta el registro de compras como dato deducido. En la clasificación habitual se separan dos pasos: la transacción registrada es un dato **observado**, y la conclusión que se obtiene al analizarla ("viajó", "prefiere tal comida") es el dato **deducido**.

El volumen enorme de información que se recopila y almacena da lugar al término **datos masivos** (*big data*). De ahí la recomendación del video: antes de compartir o almacenar algo, conviene saber adónde va.

## El bit

Las computadoras y las redes trabajan solo con **dígitos binarios**: ceros y unos. Un **bit** (de *binary digit*) es la unidad de datos más pequeña y solo puede valer **0** o **1**.

Las personas interpretamos palabras e imágenes. Las computadoras solo interpretan patrones de bits.

### Por qué dos valores

Un bit puede representarse con cualquier sistema físico que tenga **dos estados discretos**:

| Sistema físico | Dos estados posibles |
|---|---|
| Magnético | Dos direcciones de imantación |
| Eléctrico | Dos niveles de voltaje o corriente |
| Óptico | Dos niveles de intensidad de luz |
| Interruptor | Encendido (1) o apagado (0) |

> **Complemento.** Usar solo dos estados facilita distinguirlos aunque haya algo de ruido o desgaste, lo que hace más confiable la lectura.

### De la persona a la computadora y viceversa

```mermaid
flowchart LR
    P1[Persona] --> E["Entrada: mouse, teclado, voz"]
    E -->|Binario| C["CPU: procesa y guarda"]
    C -->|Binario| S["Salida: impresora, altavoces, monitor"]
    S --> P2[Persona]
```

- Los **dispositivos de entrada** traducen la interacción humana a código binario.
- La **CPU** procesa y guarda los datos en binario.
- Los **dispositivos de salida** traducen el binario a una forma que las personas reconocen.

## Códigos binarios: ASCII

Para representar letras, números y símbolos con bits hace falta un código acordado. Uno muy utilizado es **ASCII** (*American Standard Code for Information Interchange*), que en el curso representa cada carácter con ocho bits:

| Carácter | Tipo | Binario | Decimal (complemento) |
|---|---|---|---|
| `A` | Mayúscula | `01000001` | 65 |
| `9` | Número | `00111001` | 57 |
| `#` | Especial | `00100011` | 35 |

Cada grupo de ocho bits se llama **byte**. Una palabra de cinco letras en ASCII ocupa, entonces, 5 bytes o 40 bits.

> **Nota de precisión.** El estándar ASCII original define **7 bits** (128 caracteres). En la práctica se guarda en un byte de 8 bits con un 0 a la izquierda, como se ve en los tres ejemplos.

Con códigos se puede digitalizar casi cualquier información: datos informáticos, gráficos, fotos, voz, video y música.

### Cómo leer un byte

> **Complemento.** Cada posición vale el doble que la de su derecha. Se suman los valores donde hay un 1.

| Valor de la posición | 128 | 64 | 32 | 16 | 8 | 4 | 2 | 1 |
|---|---|---|---|---|---|---|---|---|
| `A` | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 1 |

64 + 1 = **65**, el código de `A`.

**Ejemplo con una palabra.** `Red` se codifica así:

| Carácter | Decimal | Binario |
|---|---|---|
| `R` | 82 | `01010010` |
| `e` | 101 | `01100101` |
| `d` | 100 | `01100100` |

Las mayúsculas y las minúsculas tienen códigos distintos: `R` es 82 y `r` es 114.

## Bit y byte

| | Bit | Byte |
|---|---|---|
| **Tamaño** | Unidad mínima | 8 bits |
| **Símbolo** (complemento) | `b` | `B` |
| **Uso habitual** (complemento) | Velocidad de transmisión (Mbps) | Tamaño de archivos (MB) |

La diferencia importa al calcular tiempos de descarga, como se ve en [Ancho de banda y rendimiento](05-ancho-de-banda-y-rendimiento.md).

## Repaso rápido

- Los datos personales pueden ser voluntarios, observados o deducidos.
- Un bit vale 0 o 1. Ocho bits forman un byte.
- Cualquier sistema físico con dos estados discretos puede representar bits.
- ASCII asigna un patrón de bits a cada carácter.

---

[← Anterior: Dispositivos conectados](02-dispositivos-conectados.md) · [Siguiente: Transmisión de señales →](04-transmision-de-senales.md) · [Glosario](../referencias/glosario.md)

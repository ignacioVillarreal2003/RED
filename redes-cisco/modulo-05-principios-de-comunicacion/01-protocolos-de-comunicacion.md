# 5.1 Protocolos de comunicación

[Índice del módulo](README.md) · [Siguiente: La burbuja de un dispositivo →](02-la-burbuja-de-un-dispositivo.md)

> **Secciones del curso:** 5.1.1 y 5.1.2
> **Objetivo:** describir los protocolos de comunicación de red.

## Acuerdos antes de hablar

Cada situación tiene su estilo: no se habla igual en un chat que en una entrevista de trabajo. Antes de comunicarse hay que acordar tres cosas:

| Acuerdo | Pregunta | Ejemplo del curso |
|---|---|---|
| **Método** | ¿Cómo nos comunicamos? | Una persona usa lenguaje de señas y la otra no lo entiende. Acuerdan escribir notas |
| **Idioma** | ¿Qué idioma usamos? | Una habla japonés e inglés, la otra español e inglés. Usan inglés |
| **Confirmación** | ¿Hay que confirmar la recepción? | "Tres camisas negras medianas". "Sí, correcto" |

La comunicación es exitosa cuando el mensaje deseado se ha recibido y confirmado.

## Protocolos entre personas

- Un emisor y un receptor identificados
- Un método acordado: en persona, teléfono, carta, fotografía
- Idioma y gramática comunes
- Velocidad y momento de entrega
- Requisitos de confirmación o acuse de recibo

Las redes comparten estos fundamentos.

## Por qué importan en una red

En una red local, cableada o inalámbrica, todos los hosts deben "hablar el mismo idioma", es decir, **compartir un protocolo común**. Si no, no pueden comunicarse, como las personas de una sala que hablan idiomas distintos.

## Características de los protocolos

| Característica | Qué define |
|---|---|
| **Formato del mensaje** | La estructura del mensaje, que depende de su tipo y del canal |
| **Tamaño del mensaje** | El tamaño de las partes. Un mensaje largo puede dividirse para entregarse de forma confiable |
| **Sincronización** | La velocidad de los bits, cuándo puede enviar un host y cuánto en cada transmisión |
| **Codificación** | Cómo se convierten los bits en sonidos, luz o impulsos eléctricos. El destino los decodifica |
| **Encapsulamiento** | El encabezado con las direcciones de origen y destino. Puede llevar además datos para llegar a la aplicación correcta |
| **Patrón del mensaje** | Si se espera una confirmación (solicitud y respuesta) o si el mensaje se envía sin comprobar que llegó |

> **Complemento.** Una videollamada suele preferir el envío sin confirmación, porque un dato que llega tarde ya no sirve. Una descarga necesita que llegue todo.

## Repaso rápido

- Un protocolo es un conjunto de reglas de comunicación.
- Sin un protocolo común no hay comunicación.
- Las reglas cubren formato, tamaño, sincronización, codificación, encapsulamiento y patrón.

---

[Siguiente: La burbuja de un dispositivo →](02-la-burbuja-de-un-dispositivo.md) · [Glosario del módulo](../referencias/glosario-modulo-05.md)

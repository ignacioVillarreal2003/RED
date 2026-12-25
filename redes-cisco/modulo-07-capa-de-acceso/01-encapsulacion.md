# 7.1.2 Encapsulación

[Índice del módulo](README.md) · [Siguiente: La trama de Ethernet →](02-trama-de-ethernet.md)

> **Sección del curso:** 7.1.2
> **Objetivo:** explicar el proceso de encapsulación.

## La carta y el sobre

- **Encapsulamiento:** colocar un formato de mensaje (la carta) dentro de otro (el sobre).
- **Desencapsulamiento:** el destinatario quita la carta del sobre.

Si la dirección o el formato no son correctos, la carta no se entrega.

| En la carta | En la red |
|---|---|
| Dirección del destinatario, en el sobre | Destino |
| Dirección del remitente, en el sobre | Origen |
| Saludo: "Querida" | Indicador de inicio del mensaje |
| Nombre del destinatario: "Jane" | Destino |
| Contenido | Datos encapsulados |
| Firma: "John" | Origen |
| Sello | Fin de la trama |

## Tramas

Cada mensaje se encapsula en un formato llamado **trama** antes de enviarse. La trama actúa como un sobre: lleva las direcciones de destino y de origen. Su formato depende del **tipo de mensaje** y del **canal** que se use. Un mensaje sin el formato correcto no se entrega o no se puede procesar.

## El paquete IP

El protocolo IP cumple una función similar: lleva el mensaje desde el origen hasta el destino **a través de una o más redes**.

La figura del curso muestra el encabezado de un paquete IPv6, de 40 bytes:

| Campo | Posición |
|---|---|
| Versión | Primera mitad del byte 1 |
| Clase de tráfico | De la mitad del byte 1 a la mitad del byte 2 |
| Etiqueta de flujo | Hasta el final del byte 4 |
| Longitud de carga útil | Bytes 1 y 2 de la segunda fila |
| Encabezado siguiente | Byte 3 |
| Límite de saltos | Byte 4 |
| Dirección IP de origen | Tercera sección |
| Dirección IP de destino | Cuarta sección |

> **Complemento.** Cada dirección IPv6 ocupa 16 bytes: 8 + 16 + 16 = 40. La trama cambia en cada tramo del viaje. Las direcciones IP se mantienen, salvo que un equipo haga traducción (NAT).

## Repaso rápido

- Encapsular es poner un mensaje dentro de otro formato.
- La trama es el sobre de cada red y el paquete IP lleva las direcciones de todo el recorrido.

---

[Siguiente: La trama de Ethernet →](02-trama-de-ethernet.md) · [Glosario del módulo](../referencias/glosario-modulo-07.md)

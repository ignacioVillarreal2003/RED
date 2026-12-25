# 15.1.1 TCP y UDP

[Índice del módulo](README.md) · [Siguiente: Cómo trabaja TCP →](02-como-trabaja-tcp.md)

> **Secciones del curso:** 15.0.1 y 15.1.1
> **Objetivo:** comparar las funciones de TCP y UDP.

La capa de transporte recibe los datos de la aplicación, los divide y le agrega a cada parte un puerto de origen y uno de destino. En el camino, algunas partes pueden perderse o llegar desordenadas. TCP y UDP reaccionan de distinta manera.

| | TCP | UDP |
|---|---|---|
| Acuse de recibo | Sí | No |
| Números de secuencia | Sí | No |
| Si algo se pierde | Lo retransmite automáticamente | No hace nada |
| Orden | Lo restablece el destino | No lo garantiza |
| Sobrecarga | Mayor | Menor |
| Se usa para | Páginas web, correo, transferencias | Voz, video y comunicaciones en tiempo real |

- **UDP:** en una llamada, la pérdida de un paquete casi no se nota. Esperarlo sería más molesto que perderlo. Por eso se dice que es de «mejor esfuerzo».
- **TCP:** en una transferencia bancaria no puede faltar nada. TCP repite lo perdido sin que la aplicación tenga que ocuparse.

> **Nota de precisión.** El video usa una consulta DNS como ejemplo de tráfico en tiempo real. DNS usa UDP por otro motivo: la pregunta y la respuesta son cortas, y si se pierden se vuelve a preguntar.

> **Nota de precisión.** El video también habla de segmentos en UDP. El nombre habitual es datagrama.

## Repaso rápido

- TCP prefiere que llegue completo. UDP prefiere que llegue a tiempo.

---

[Siguiente: Cómo trabaja TCP →](02-como-trabaja-tcp.md) · [Glosario del módulo](../referencias/glosario-modulo-15.md)

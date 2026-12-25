# 5.3 La pila de protocolos

[← Anterior: Estándares de comunicación](03-estandares-de-comunicacion.md) · [Índice del módulo](README.md) · [Siguiente: Modelos TCP/IP y OSI →](05-modelos-tcp-ip-y-osi.md)

> **Secciones del curso:** 5.3.1 y 5.3.2 (videos)
> **Objetivo:** explicar cómo varios protocolos colaboran en un mismo mensaje.

## Un mensaje, varios protocolos

Entre personas, los protocolos incluyen el idioma, el saludo, el trato formal o informal e incluso la vestimenta. En las redes, un solo mensaje usa varios a la vez:

| Capa TCP/IP | Protocolo | Qué rige |
|---|---|---|
| Aplicación | **HTTP** | El intercambio o transferencia de HTML |
| Transporte | **TCP** | Que la información llegue de forma confiable y en el orden correcto |
| Internet | **IP** (IPv4 o IPv6) | El trayecto desde el origen hasta el destino final, en la misma red o a través de varias |
| Acceso a la red | **Ethernet** | La comunicación entre tarjetas de red (NIC) de la misma red |

El conjunto se llama **pila de protocolos**.

```mermaid
flowchart LR
  E[Ethernet] --> I[IP] --> T[TCP] --> H[HTTP y datos]
```

> **Nota de precisión.** La transcripción dice que TCP actúa si la información "llega fuera de servicio". Es una traducción errónea de *out of order*: significa **fuera de orden**.

> **Complemento.** HTTP no transporta solo HTML. También lleva imágenes, video y datos de aplicaciones.

## Encapsulamiento

> **Complemento.** El curso define el encapsulamiento en 5.1.2. Este recorrido lo aplica a la pila.

1. La aplicación crea los datos.
2. TCP agrega su encabezado: **segmento**.
3. IP agrega el suyo: **paquete**.
4. Ethernet agrega el suyo: **trama**, que viaja como bits.
5. El destino quita los encabezados en orden inverso.

## Repaso rápido

- Enviar un mensaje requiere varios protocolos.
- Cada uno pertenece a una capa y resuelve un problema.
- Conocerlos ayuda a implementar, configurar y solucionar problemas de red.

---

[← Anterior: Estándares de comunicación](03-estandares-de-comunicacion.md) · [Siguiente: Modelos TCP/IP y OSI →](05-modelos-tcp-ip-y-osi.md) · [Glosario del módulo](../referencias/glosario-modulo-05.md)

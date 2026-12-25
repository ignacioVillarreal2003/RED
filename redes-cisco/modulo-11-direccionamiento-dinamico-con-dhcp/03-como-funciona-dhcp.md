# 11.2.1 Cómo funciona DHCP

[← Anterior: Servidores DHCP](02-servidores-dhcp.md) · [Índice del módulo](README.md) · [Siguiente: Configurar el servicio →](04-configurar-el-servicio-dhcp.md)

> **Sección del curso:** 11.2.1
> **Objetivo:** describir los mensajes entre cliente y servidor.

| Paso | Mensaje | Quién lo envía | Qué dice |
|---|---|---|---|
| 1 | Descubrimiento (*Discover*) | Cliente | Busca un servidor. Es una difusión e incluye su dirección MAC |
| 2 | Oferta (*Offer*) | Servidor | Propone dirección IP, máscara y puerta de enlace |
| 3 | Solicitud (*Request*) | Cliente | Acepta la oferta y pide esa dirección |
| 4 | Reconocimiento (*Acknowledgment*) | Servidor | Confirma y anota la dirección IP junto a la MAC del cliente |

En el ejemplo del video, la dirección ofrecida es 192.168.1.15.

> **Nota de precisión.** En el video, el cliente parece configurar la dirección al enviar la solicitud. En realidad espera el reconocimiento: hasta entonces la dirección no es suya.

> **Complemento.** La solicitud también se difunde, para que otros servidores que hicieron una oferta sepan que no fue elegida. Los mensajes viajan por UDP: el servidor usa el puerto 67 y el cliente, el 68.

## Repaso rápido

- Descubrimiento, oferta, solicitud, reconocimiento. En inglés, las iniciales forman **DORA**.

---

[← Anterior: Servidores DHCP](02-servidores-dhcp.md) · [Siguiente: Configurar el servicio →](04-configurar-el-servicio-dhcp.md) · [Glosario del módulo](../referencias/glosario-modulo-11.md)

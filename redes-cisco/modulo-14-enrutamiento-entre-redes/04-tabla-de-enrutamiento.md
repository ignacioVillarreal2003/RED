# 14.2.4 La tabla de enrutamiento

[← Anterior: Mensajes dentro y entre redes](03-mensajes-dentro-y-entre-redes.md) · [Índice del módulo](README.md) · [Siguiente: Crear una LAN →](05-crear-una-lan.md)

> **Sección del curso:** 14.2.4
> **Objetivo:** explicar cómo usan los routers sus tablas.

Una tabla de enrutamiento contiene **redes**, no hosts individuales, y el mejor camino para llegar a cada una.

| Tipo | Red | Puerto |
|---|---|---|
| C | 10.0.0.0/8 | FastEthernet0/0 |
| C | 172.16.0.0/16 | FastEthernet0/1 |

- **Tipo:** el tipo de conexión. C significa conectada directamente.
- **Red:** la dirección de la red.
- **Puerto:** la interfaz que se usa para reenviar.

En la figura, los hosts H1 a H4 van de 10.1.21.1 a 10.1.21.4, y los hosts H5 a H8, de 172.16.1.3 a 172.16.1.6.

## Cómo se agregan entradas

| Manera | Quién la agrega |
|---|---|
| Dinámica | El router, con información que recibe de otros routers |
| Manual | Un administrador de la red |

## Si la red no está en la tabla

El router descarta el paquete, salvo que tenga una **ruta predeterminada**. Esa ruta normalmente lleva a otro router que puede acercar el paquete a su destino.

> **Nota de precisión.** Las redes conectadas directamente aparecen solas al configurar y activar una interfaz. Las dos maneras de la tabla se refieren a las redes remotas. En los routers Cisco también se ven entradas de una sola dirección (/32), como las del propio router.

> **Complemento.** Si varias rutas coinciden, gana la del prefijo más largo, porque es la más específica. La ruta predeterminada es 0.0.0.0/0: coincide con todo y por eso se usa en último lugar.

## Repaso rápido

- Red, camino y tipo.
- Sin ruta y sin ruta predeterminada, el paquete se descarta.

---

[← Anterior: Mensajes dentro y entre redes](03-mensajes-dentro-y-entre-redes.md) · [Siguiente: Crear una LAN →](05-crear-una-lan.md) · [Glosario del módulo](../referencias/glosario-modulo-14.md)

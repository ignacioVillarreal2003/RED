# 14.3.1 y 14.3.2 Crear una LAN

[← Anterior: La tabla de enrutamiento](04-tabla-de-enrutamiento.md) · [Índice del módulo](README.md)

> **Secciones del curso:** 14.3.1 y 14.3.2
> **Objetivo:** decidir si conviene un solo segmento o varios.

Una **LAN** es una red local, o un grupo de redes locales interconectadas, bajo el **mismo control administrativo**. Al principio eran redes pequeñas en un solo lugar. Hoy pueden incluir cientos de hosts en varios edificios. Suelen usar Ethernet o Wi-Fi y tienen velocidades altas.

Una **intranet** es una LAN privada de una organización, a la que solo acceden personas autorizadas.

En la figura, Router 1 conecta tres redes: 192.168.1.0, 192.168.2.0 y 192.168.3.0.

## Un segmento o varios

| | Todos en un segmento local | Hosts en un segmento remoto |
|---|---|---|
| Ventajas | Redes simples, menor costo, los equipos se ven entre sí, comunicación directa | Redes grandes, menos difusiones, mejor rendimiento por segmento, más seguridad y organización |
| Desventajas | Más tráfico de difusión, más difícil aplicar QoS y seguridad | Requiere enrutamiento, el router puede agregar demora, más complejidad y gasto |

> **Nota de precisión.** «Invisibles» significa que no aparecen en las búsquedas por difusión. Quien conozca la dirección IP puede intentar conectarse a través del router, salvo que una regla lo impida.

> **Nota de precisión.** La figura del segmento remoto solo rotula la red 192.168.1.0. El otro lado del router necesita una red distinta.

## Repaso rápido

- LAN: mismo control administrativo, no necesariamente un solo lugar.
- Un segmento es más simple. Varios escalan mejor.

---

[← Anterior: La tabla de enrutamiento](04-tabla-de-enrutamiento.md) · [Glosario del módulo](../referencias/glosario-modulo-14.md)

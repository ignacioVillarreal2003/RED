# 14.1.2 La necesidad del enrutamiento

[← Anterior: Dividir la red local](01-dividir-la-red-local.md) · [Índice del módulo](README.md) · [Siguiente: Mensajes dentro y entre redes →](03-mensajes-dentro-y-entre-redes.md)

> **Sección del curso:** 14.1.2
> **Objetivo:** explicar cuándo hace falta un router.

- Un **host remoto** es el que no está en el segmento de red local.
- El **enrutamiento** es el proceso de identificar la mejor ruta para llegar a un destino.
- Un **router** conecta varias redes IP de capa 3. En el diseño de una red, trabaja en la capa de distribución.

| | Switch | Router |
|---|---|---|
| Decide según | Dirección MAC (capa 2) | Dirección IP (capa 3) |
| Lee | El encabezado de la trama | El encabezado del paquete |

Se necesita un router siempre que la porción de red del origen y la del destino no coinciden. Por ejemplo, de la red 1.1.1.0 a la 5.5.5.0:

1. El host envía el mensaje al router.
2. El router desencapsula la trama y lee la IP de destino.
3. Determina por dónde reenviarlo.
4. Encapsula el paquete en una trama nueva y la envía.

## La figura del curso

| MAC de destino | MAC de origen | IP de origen | IP de destino | Datos | Tráiler |
|---|---|---|---|---|---|
| BB:BB:BB:BB:BB:BB | AA:AA:AA:AA:AA:AA | 10.0.0.1 | 192.168.1.5 | | |

En 192.168.1.5, la porción de red es 192.168.1 y la de host, 5.

## Repaso rápido

- El switch mira las MAC; el router, las IP.

---

[← Anterior: Dividir la red local](01-dividir-la-red-local.md) · [Siguiente: Mensajes dentro y entre redes →](03-mensajes-dentro-y-entre-redes.md) · [Glosario del módulo](../referencias/glosario-modulo-14.md)

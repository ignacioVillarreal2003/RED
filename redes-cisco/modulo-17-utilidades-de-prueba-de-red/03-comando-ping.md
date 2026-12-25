# 17.1.4 y 17.1.5 El comando ping

[← Anterior: El comando ipconfig](02-comando-ipconfig.md) · [Índice del módulo](README.md) · [Siguiente: Interpretar los resultados →](04-interpretar-los-resultados.md)

> **Secciones del curso:** 17.1.4 y 17.1.5
> **Objetivo:** probar la conectividad con ping.

1. El equipo envía una **solicitud de eco**.
2. El destino contesta con una **respuesta de eco**.
3. Si la respuesta llega, hay conectividad con esa dirección.

Si se usa un nombre, primero se consulta a DNS.

## Los dos ejemplos del curso

| Destino | Tiempo | TTL | Perdidos |
|---|---|---|---|
| 10.10.10.1, la puerta de enlace | 1 ms | 64 | 0 de 4 |
| www.cisco.com, 104.112.72.241 | 24 a 27 ms | 53 | 0 de 4 |

En el segundo aparece otro nombre, `e2867.dsca.akamaiedge.net`.

> **Complemento.** Ese nombre es de una red de distribución de contenido, que guarda copias de los sitios cerca de los usuarios.

## Opciones útiles

| Opción | Qué hace |
|---|---|
| `-t` | Repite hasta que se detiene con Ctrl + C |
| `-n` | Cantidad de solicitudes. Por defecto, 4 |
| `-l` | Tamaño de los datos. Por defecto, 32 bytes |
| `-f` | No permite fragmentar el paquete |
| `-i` | Valor de TTL |
| `-w` | Tiempo máximo de espera, en milisegundos |
| `-a` | Muestra el nombre que corresponde a la dirección |
| `-4` y `-6` | Usa IPv4 o IPv6 |

> **Nota de precisión.** Estas opciones son de Windows. En Linux, `-c` indica la cantidad y el comando no se detiene solo.

## Repaso rápido

- Solicitud de eco, respuesta de eco.
- Con un nombre, ping también prueba DNS.

---

[← Anterior: El comando ipconfig](02-comando-ipconfig.md) · [Siguiente: Interpretar los resultados →](04-interpretar-los-resultados.md) · [Glosario del módulo](../referencias/glosario-modulo-17.md)

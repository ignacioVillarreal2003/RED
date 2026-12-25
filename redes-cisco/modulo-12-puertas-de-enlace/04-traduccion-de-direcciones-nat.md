# 12.2.1 Traducción de direcciones de red

[← Anterior: El límite entre redes](03-limite-entre-redes.md) · [Índice del módulo](README.md)

> **Sección del curso:** 12.2.1
> **Objetivo:** explicar el propósito de NAT en redes pequeñas.

Las direcciones privadas funcionan dentro de una organización y se pueden enrutar entre sus redes, pero Internet solo enruta direcciones públicas registradas. **NAT** permite que un host con dirección privada se comunique a través de Internet.

## Redes privadas según el video

| Red | Bits de red que usa el video | Uso típico |
|---|---|---|
| 192.168.x.x | 24, con 254 hosts | Redes pequeñas |
| 172.16.x.x | 16 | Redes con más dispositivos |
| 10.x.x.x | 8 | Empresas muy grandes |

> **Nota de precisión.** El segundo bloque es 172.16.0.0/12 y llega hasta 172.31.255.255. Las máscaras de la tabla son habituales, no obligatorias: una red 10 también puede usar /24.

## El ejemplo

El router mantiene una tabla de traducción:

| Dirección privada | Dirección registrada |
|---|---|
| 192.168.2.1 | 200.100.58.50 |
| 192.168.1.15 | 200.100.58.51 |

El host 192.168.1.15 consulta el servidor 210.100.5.5:

| Tramo | Origen | Destino |
|---|---|---|
| Del host al router | 192.168.1.15 | 210.100.5.5 |
| Del router al servidor | **200.100.58.51** | 210.100.5.5 |
| Del servidor al router | 210.100.5.5 | 200.100.58.51 |
| Del router al host | 210.100.5.5 | **192.168.1.15** |

> **Nota de precisión.** El video asigna una dirección registrada a cada host. En una casa suele haber una sola, que comparten todos los equipos: el router los distingue por el número de puerto. Se llama PAT o NAT con sobrecarga.

> **Complemento.** Con NAT estático, la pareja de direcciones es fija. Con NAT dinámico, el router toma una dirección libre de un grupo.

## Repaso rápido

- Al salir cambia el origen; al volver cambia el destino.
- La tabla es lo que permite deshacer el cambio.

---

[← Anterior: El límite entre redes](03-limite-entre-redes.md) · [Glosario del módulo](../referencias/glosario-modulo-12.md)

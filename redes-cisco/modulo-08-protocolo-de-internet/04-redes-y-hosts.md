# 8.2.2 Redes y hosts

[← Anterior: La estructura de la dirección](03-estructura-de-la-direccion.md) · [Índice del módulo](README.md)

> **Sección del curso:** 8.2.2
> **Objetivo:** explicar cómo se usan juntas las direcciones IPv4 y las máscaras de subred.

## La máscara de subred

La **máscara de subred** se utiliza para identificar la red a la que está conectado un host.

| | Octeto 1 | Octeto 2 | Octeto 3 | Octeto 4 |
|---|---|---|---|---|
| Dirección | 192 | 168 | 5 | 11 |
| Máscara | 255 | 255 | 255 | 0 |
| Parte | Red | Red | Red | Host |

Otro ejemplo del curso: en 192.168.18.57 con máscara 255.255.255.0, la red es 192.168.18 y el host es 57.

> **Complemento.** Donde la máscara tiene un 1 en binario, el bit es de red. Donde tiene un 0, es de host. La máscara 255.255.255.0 tiene 24 unos y se abrevia /24.

## Direccionamiento jerárquico

La parte de red indica en qué red está cada host. Por eso los routers solo necesitan saber **cómo llegar a cada red**, y no dónde está cada host.

El sistema telefónico es parecido: el código de país, el de área y el de central cumplen el papel de la red, y los dígitos restantes son el número local.

## Varias redes lógicas en una red física

En la figura, los equipos comparten la misma red física pero tienen dos partes de red:

| Red lógica | Direcciones de la figura |
|---|---|
| 192.168.18.0 | 192.168.18.11, .22, .33 y .99 |
| 192.168.5.0 | 192.168.5.11, .22, .33 y .99 |

Los hosts con el mismo número de red se comunican entre sí. Para llegar a la otra red necesitan **enrutamiento**. Hay una red física y dos redes IPv4 lógicas.

> **Nota de precisión.** El texto habla de tres hosts por red y la figura muestra cuatro direcciones. No se aclara a qué equipo corresponde la terminada en .99; podría ser el router.

## Repaso rápido

- La máscara separa la parte de red de la parte de host.
- Los routers guardan redes, no hosts.
- Una red física puede contener varias redes lógicas.

---

[← Anterior: La estructura de la dirección](03-estructura-de-la-direccion.md) · [Glosario del módulo](../referencias/glosario-modulo-08.md)

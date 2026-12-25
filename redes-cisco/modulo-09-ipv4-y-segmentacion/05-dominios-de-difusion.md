# 9.3.1 a 9.3.3 Dominios de difusión

[← Anterior: Clases y asignación](04-clases-y-asignacion.md) · [Índice del módulo](README.md) · [Siguiente: Razones para segmentar →](06-razones-para-segmentar.md)

> **Secciones del curso:** 9.3.1 a 9.3.3
> **Objetivo:** explicar qué es un dominio de difusión y cómo lo reduce la división en subredes.

## Quién usa difusiones

- **ARP:** pregunta a toda la red local qué dirección MAC corresponde a una dirección IPv4 conocida.
- **DHCP:** un host busca un servidor que le dé su configuración.

## Hasta dónde llegan

- Los **switches** las propagan por todas las interfaces, salvo por la que entraron.
- Los **routers** no las propagan. Cada interfaz de un router se conecta a un dominio de difusión distinto.

En la figura, el dominio incluye cuatro switches y la interfaz G0/0 del router R1. La conexión a Internet queda afuera.

## El problema de los dominios grandes

La LAN 1, 172.16.0.0/16, conecta a 400 usuarios. Demasiadas difusiones provocan:

- **Red lenta,** por el tráfico.
- **Dispositivos lentos,** porque cada uno debe aceptar y procesar cada paquete.

## La solución: dividir en subredes

| | Red | Usuarios |
|---|---|---|
| Antes | 172.16.0.0/16 | 400 |
| LAN 1 | 172.16.0.0/24 | 200 |
| LAN 2 | 172.16.1.0/24 | 200 |

Una difusión en la LAN 1 ya no llega a la LAN 2.

El prefijo pasó de /16 a /24. Esa es la base de la división en subredes: **usar bits de host para crear subredes**. Los términos red y subred se suelen usar indistintamente.

## Repaso rápido

- El switch propaga; el router detiene.
- Más subredes, dominios más chicos.

---

[← Anterior: Clases y asignación](04-clases-y-asignacion.md) · [Siguiente: Razones para segmentar →](06-razones-para-segmentar.md) · [Glosario del módulo](../referencias/glosario-modulo-09.md)

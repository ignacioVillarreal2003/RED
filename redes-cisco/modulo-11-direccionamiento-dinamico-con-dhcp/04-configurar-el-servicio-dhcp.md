# 11.2.2 Configurar el servicio DHCP

[← Anterior: Cómo funciona DHCP](03-como-funciona-dhcp.md) · [Índice del módulo](README.md)

> **Sección del curso:** 11.2.2
> **Objetivo:** activar DHCP en un router inalámbrico y comprobarlo.

La demostración usa Packet Tracer, con tres PC conectadas a un router parecido a uno doméstico.

## En el router

1. Abrir la interfaz gráfica y buscar los ajustes básicos.
2. Comprobar que DHCP esté habilitado. Suele estarlo de forma predeterminada.
3. Mirar la dirección de la interfaz LAN. Las PC la recibirán como puerta de enlace.
4. Elegir dónde empieza el rango. En el video, **172.16.0.100**.
5. Guardar la configuración.

## En cada PC

1. Abrir **Escritorio** y luego **Configuración de IP**.
2. Cambiar de estática a DHCP.

| Equipo | Dirección que recibe |
|---|---|
| PC0 | 172.16.0.100 |
| PC1 | 172.16.0.101 |
| PC2 | 172.16.0.102 |

## Comprobar

Desde PC0, hacer ping a 172.16.0.101 y a 172.16.0.102. Si responden, la red funciona.

> **Nota de precisión.** El video habla de un grupo de direcciones "reservadas" para repartir. No hay que confundirlo con una **reserva de DHCP**, que asocia siempre la misma dirección con un equipo. Además, que las direcciones salgan en orden es propio de este ejemplo. No todos los servidores lo hacen así.

> **Complemento.** Las direcciones escritas a mano deben quedar fuera del rango de DHCP, para que no se repitan.

## Repaso rápido

- Activar, elegir el rango, guardar, pasar las PC a DHCP y probar con ping.

---

[← Anterior: Cómo funciona DHCP](03-como-funciona-dhcp.md) · [Glosario del módulo](../referencias/glosario-modulo-11.md)

# 8.1.1 La dirección IPv4

[Índice del módulo](README.md) · [Siguiente: Octetos y notación decimal →](02-octetos-y-notacion-decimal.md)

> **Sección del curso:** 8.1.1
> **Objetivo:** explicar el propósito de una dirección IPv4.

## Para qué sirve

Un host necesita una dirección IPv4 para participar en Internet y en casi todas las LAN. Es una **dirección de red lógica** que identifica a un host en particular. Debe estar bien configurada y ser única:

- **Dentro de la LAN,** para la comunicación local.
- **En el mundo,** para la comunicación remota.

> **Nota de precisión.** Las direcciones privadas, como 192.168.x.x, se repiten en millones de redes. Funciona porque el router las reemplaza por una pública, que sí es única (NAT).

## A qué se asigna

Se asigna a la **conexión de la interfaz de red** de un host, que generalmente es una NIC.

- Tienen interfaces de red las estaciones de trabajo, los servidores, las impresoras de red y los teléfonos IP.
- Un servidor puede tener más de una NIC, y cada una tiene su propia dirección IPv4.
- Las interfaces de un router que conectan con una red IP también tienen una.

## Origen y destino

Cada paquete lleva una dirección IPv4 de **origen** y una de **destino**. Los dispositivos de red las necesitan para que la información llegue y para que la respuesta vuelva al origen.

La animación muestra una PC que envía paquetes a servidores a través de Internet:

| Servidor | Dirección en la figura |
|---|---|
| www.cisco.com | 64.100.0.1 |
| Empresa A | 192.0.0.1 |
| Empresa B | 209.165.200.1 |

> **Nota de precisión.** La descripción en texto de la animación da otras direcciones: PC 192.168.200.8, www.cisco.com 192.168.5.100, Empresa A 172.16.30.5 y Empresa B 10.5.105.50. Esas son privadas y no servirían en Internet, así que se usan las de la figura.

## Repaso rápido

- La dirección pertenece a la interfaz, no al equipo entero.
- Todo paquete lleva origen y destino.

---

[Siguiente: Octetos y notación decimal →](02-octetos-y-notacion-decimal.md) · [Glosario del módulo](../referencias/glosario-modulo-08.md)

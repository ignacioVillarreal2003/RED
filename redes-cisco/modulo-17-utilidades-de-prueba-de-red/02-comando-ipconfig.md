# 17.1.2 El comando ipconfig

[← Anterior: Utilidades de red](01-utilidades-de-red.md) · [Índice del módulo](README.md) · [Siguiente: El comando ping →](03-comando-ping.md)

> **Sección del curso:** 17.1.2
> **Objetivo:** leer y renovar la configuración IP en Windows.

Sin una configuración IP correcta, un equipo no puede comunicarse en la red ni acceder a Internet.

| Comando | Qué hace |
|---|---|
| `ipconfig` | Muestra la dirección IP, la máscara y la puerta de enlace |
| `ipconfig /all` | Agrega la dirección MAC, los servidores DNS, si DHCP está activado, el servidor DHCP y el arrendamiento |
| `ipconfig /release` | Libera la configuración recibida por DHCP |
| `ipconfig /renew` | Pide una configuración nueva al servidor DHCP |

## Ejemplo del curso

```
Adaptador LAN inalámbrico Wi-Fi:

   Sufijo DNS específico de la conexión. : lan
   Dirección IPv6 de enlace local. . . . . : fe80::a1cc:4239:d3ab:2675%6
   Dirección IPv4. . . . . . . . . . . : 10.10.10.130
   Máscara de subred . . . . . . . . . . : 255.255.255.0
   Puerta de enlace predeterminada . . . . . . . . . : 10.10.10.1
```

Con `/all` se ve, además:

| Dato | Valor |
|---|---|
| Dirección física | 00-13-02-47-8C-6A |
| DHCP habilitado | Sí |
| Servidor DHCP | 10.10.10.1 |
| Servidor DNS | 10.10.10.1 |
| Arrendamiento | Del 2 al 11 de septiembre de 2020 |

El adaptador Ethernet aparece con el estado «Medios desconectados», porque no tiene cable.

## Si no se puede renovar

1. Comprueba que la luz de enlace de la NIC esté encendida.
2. Si lo está, el problema puede ser el servidor DHCP o la conexión con él.

> **Complemento.** Una dirección 169.254.x.x indica que el equipo no recibió respuesta de ningún servidor DHCP.

## Repaso rápido

- Primero, la dirección. Después, la puerta de enlace y DNS.

---

[← Anterior: Utilidades de red](01-utilidades-de-red.md) · [Siguiente: El comando ping →](03-comando-ping.md) · [Glosario del módulo](../referencias/glosario-modulo-17.md)

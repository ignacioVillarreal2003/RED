# 12.1.3 El límite entre redes

[← Anterior: Routers como puertas de enlace](02-routers-como-puertas-de-enlace.md) · [Índice del módulo](README.md) · [Siguiente: Traducción de direcciones →](04-traduccion-de-direcciones-nat.md)

> **Sección del curso:** 12.1.3
> **Objetivo:** distinguir la red interna de la externa.

| | Red interna | Red externa |
|---|---|---|
| Qué es | Los hosts locales, por cable o Wi-Fi | El lado de Internet del router |
| Papel del router | Servidor DHCP | Cliente DHCP del ISP |
| Direcciones | Normalmente privadas | Normalmente una enrutable en Internet |
| En la figura | 192.168.1.1 | 192.150.45.3 |

En la figura, los tres clientes tienen las direcciones 192.168.1.2, 192.168.1.3 y 192.168.1.4, con máscara 255.255.255.0 y puerta de enlace 192.168.1.1.

- La dirección interna del router suele ser la primera dirección de host de la red.
- Los hosts internos deben tener direcciones de esa misma red, estáticas o por DHCP.
- Como usan direcciones privadas, en forma predeterminada no se puede acceder a ellos directamente desde Internet.

> **Nota de precisión.** Las direcciones privadas dificultan el acceso, pero no son un sistema de seguridad. La protección la da el firewall del router.

> **Complemento.** La red interna y la externa no pueden usar el mismo rango. Ocurre cuando se conecta un router detrás de otro y los dos usan 192.168.1.0/24.

## Repaso rápido

- El router inalámbrico es el límite: privado adentro, público afuera.

---

[← Anterior: Routers como puertas de enlace](02-routers-como-puertas-de-enlace.md) · [Siguiente: Traducción de direcciones →](04-traduccion-de-direcciones-nat.md) · [Glosario del módulo](../referencias/glosario-modulo-12.md)

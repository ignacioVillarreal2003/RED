# 9.2.4 Direcciones IPv4 de uso especial

[← Anterior: Direcciones públicas y privadas](02-direcciones-publicas-y-privadas.md) · [Índice del módulo](README.md) · [Siguiente: Clases y asignación →](04-clases-y-asignacion.md)

> **Sección del curso:** 9.2.4
> **Objetivo:** reconocer las direcciones de bucle invertido y de enlace local.

La dirección de red y la de difusión no se pueden asignar a un host. Otras se pueden asignar, pero con restricciones.

## Bucle invertido (loopback)

- Bloque 127.0.0.0/8: de 127.0.0.1 a 127.255.255.254. La más conocida es 127.0.0.1.
- Un host la usa para dirigir el tráfico **hacia sí mismo**.
- `ping 127.0.0.1` prueba la configuración IP del propio dispositivo.

```text
C:\Users\NetAcad> ping 127.0.0.1
Pinging 127.0.0.1 with 32 bytes of data:
Reply from 127.0.0.1: bytes=32 time<1ms TTL=128

Ping statistics for 127.0.0.1:
    Packets: Sent = 4, Received = 4, Lost = 0 (0% loss)
```

El curso muestra el mismo resultado con `ping 127.1.1.1`.

> **Nota de precisión.** Una respuesta solo demuestra que el software de red funciona. No prueba la tarjeta, el cable ni la dirección asignada.

## Enlace local (APIPA)

- Bloque 169.254.0.0/16: de 169.254.0.1 a 169.254.255.254.
- La usa un cliente de Windows para configurarse solo cuando no puede obtener una dirección por otros métodos.
- Puede servir en una conexión punto a punto, pero no es lo habitual.

> **Complemento.** Otros sistemas, como macOS, hacen lo mismo. APIPA es el nombre que le da Microsoft.

## Repaso rápido

- 127 es "yo mismo".
- 169.254 suele significar que falló DHCP.

---

[← Anterior: Direcciones públicas y privadas](02-direcciones-publicas-y-privadas.md) · [Siguiente: Clases y asignación →](04-clases-y-asignacion.md) · [Glosario del módulo](../referencias/glosario-modulo-09.md)

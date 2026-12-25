# 16.3.1, 16.3.2 y 16.3.3 Sistema de nombres de dominio

[← Anterior: Partes de una URI](02-partes-de-una-uri.md) · [Índice del módulo](README.md) · [Siguiente: HTTP y HTML →](04-http-y-html.md)

> **Secciones del curso:** 16.3.1, 16.3.2 y 16.3.3
> **Objetivo:** describir DNS y usar nslookup.

La red solo trabaja con direcciones IP. **DNS** asocia cada nombre con su dirección.

1. El usuario escribe www.cisco.com.
2. El equipo pregunta la dirección al servidor DNS.
3. El servidor DNS la busca y la devuelve.
4. El equipo se comunica con el servidor web por esa dirección.

En una casa, el proveedor informa el servidor DNS al router, y el router lo reparte por DHCP.

## nslookup

Permite consultar la dirección de un nombre, en Windows y en Linux.

```
C:\> nslookup www.cisco.com
```

El curso da como ejemplo la dirección 172.230.155.162. Puede ser otra según el lugar y el momento.

## Verificador de sintaxis

Es una herramienta para practicar comandos en un entorno seguro. Exige el comando exacto y completo. Packet Tracer es más avanzado y acepta comandos abreviados.

> **Complemento.** El servidor DNS que consultas no conoce todos los nombres. Si no tiene la respuesta guardada, pregunta a un servidor raíz, luego al del dominio superior (.com) y por último al servidor autoritativo.

## Repaso rápido

- DNS convierte nombres en direcciones.
- `nslookup` permite comprobarlo.

---

[← Anterior: Partes de una URI](02-partes-de-una-uri.md) · [Siguiente: HTTP y HTML →](04-http-y-html.md) · [Glosario del módulo](../referencias/glosario-modulo-16.md)

# 8.2.1 La estructura de la dirección IPv4

[← Anterior: Octetos y notación decimal](02-octetos-y-notacion-decimal.md) · [Índice del módulo](README.md) · [Siguiente: Redes y hosts →](04-redes-y-hosts.md)

> **Sección del curso:** 8.2.1 (video)
> **Objetivo:** distinguir el componente de red y el componente de host.

Cada dirección IP tiene un **componente de red** y un **componente de host**. Así se sabe si otro dispositivo está en una red diferente.

## Ejemplo: tres departamentos

| Departamento | Parte de red |
|---|---|
| Administración de redes | 192.168.1 |
| Contabilidad | 192.168.2 |
| Ventas | 192.168.3 |

- Todos los dispositivos de Ventas tienen los mismos tres primeros octetos: 192.168.3.
- El último octeto debe ser único. Si una computadora usa 192.168.3.10, ninguna otra de esa red puede usarla.

> **Nota de precisión.** El video no asigna un nombre a la red 192.168.2. Se deduce que es Contabilidad porque es el departamento restante.

## Mover una computadora

Si una computadora se traslada a otro departamento y conserva su dirección IP, no podrá comunicarse: su parte de red no coincide con la de la red local.

> **Complemento.** Con DHCP, el equipo recibe una dirección adecuada al conectarse y este problema no aparece.

## Repaso rápido

- En una misma red local, la parte de red es igual y la de host es única.

---

[← Anterior: Octetos y notación decimal](02-octetos-y-notacion-decimal.md) · [Siguiente: Redes y hosts →](04-redes-y-hosts.md) · [Glosario del módulo](../referencias/glosario-modulo-08.md)

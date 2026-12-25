# 17.0.1 y 17.1.1 Utilidades de red

[Índice del módulo](README.md) · [Siguiente: El comando ipconfig →](02-comando-ipconfig.md)

> **Secciones del curso:** 17.0.1 y 17.1.1
> **Objetivo:** reconocer para qué sirve cada comando.

Estos comandos vienen con el sistema operativo. La sintaxis puede cambiar de un sistema a otro.

| Comando | Para qué sirve |
|---|---|
| ipconfig | Mostrar la configuración IP |
| ping | Probar la conexión con otro host IP |
| netstat | Mostrar las conexiones de red |
| tracert | Mostrar la ruta hasta el destino |
| nslookup | Consultar al servidor de nombres por un dominio |

## El caso de Kishori

1. Un sitio web no abre en la computadora de escritorio. El cable está bien.
2. Tampoco abre en la portátil.
3. Un ping a otro sitio de Internet falla.
4. Madhav hace ping a la puerta de enlace y recibe respuesta: el router funciona.
5. Concluye que la falla es del proveedor.

> **Nota de precisión.** La conclusión es probable, pero no segura. Un ping a un sitio por su nombre también falla si DNS no responde, y la conexión entre el router y el proveedor podría estar mal del lado del hospital. Conviene probar además con una dirección IP externa.

> **Nota de precisión.** El curso dice que tracert muestra la ruta «exacta». Muestra los routers que respondieron en ese momento. Algunos no contestan y el camino puede cambiar.

> **Complemento.** En Linux y macOS, los comandos equivalentes son `ip address` (o `ifconfig`) y `traceroute`.

## Repaso rápido

- Cada comando responde una pregunta distinta.

---

[Siguiente: El comando ipconfig →](02-comando-ipconfig.md) · [Glosario del módulo](../referencias/glosario-modulo-17.md)

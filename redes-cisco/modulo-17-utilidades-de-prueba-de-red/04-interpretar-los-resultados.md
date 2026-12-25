# 17.1.4 y 17.1.5 Interpretar los resultados

[← Anterior: El comando ping](03-comando-ping.md) · [Índice del módulo](README.md)

> **Secciones del curso:** 17.1.4 y 17.1.5
> **Objetivo:** deducir dónde está el problema.

| Resultado | Dónde buscar |
|---|---|
| Responde por IP y no por nombre | DNS |
| Responde por IP y por nombre, pero la aplicación no funciona | La aplicación o el servicio del destino |
| No responde por ninguno | La ruta. Hay que probar la puerta de enlace |
| La puerta de enlace responde | El problema no es local |
| La puerta de enlace no responde | El problema está en la red local |

## Cuando ping engaña

Un ping puede fallar aunque la red funcione. Un firewall, en el origen o en el destino, o un router del camino pueden bloquearlo.

> **Nota de precisión.** Por eso, un ping que responde demuestra que hay conexión, pero uno que falla no demuestra lo contrario. Windows, por ejemplo, suele bloquear los pings que recibe.

> **Complemento.** Los mensajes de error no significan lo mismo. «Tiempo de espera agotado» indica que no llegó ninguna respuesta. «Host de destino inaccesible» indica que alguien avisó que no hay cómo llegar. «Error general» apunta al propio equipo.

## Repaso rápido

- Compara IP y nombre, y después prueba la puerta de enlace.
- Un ping fallido no siempre es una red caída.

---

[← Anterior: El comando ping](03-comando-ping.md) · [Glosario del módulo](../referencias/glosario-modulo-17.md)

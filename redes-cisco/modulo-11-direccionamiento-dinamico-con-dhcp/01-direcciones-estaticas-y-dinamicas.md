# 11.1.1 y 11.1.2 Direcciones estáticas y dinámicas

[Índice del módulo](README.md) · [Siguiente: Servidores DHCP →](02-servidores-dhcp.md)

> **Secciones del curso:** 11.1.1 y 11.1.2
> **Objetivo:** comparar el direccionamiento IPv4 estático y el dinámico.

## Asignación estática

El administrador configura a mano cada host. Como mínimo, necesita:

| Dato | Para qué sirve |
|---|---|
| Dirección IP | Identifica al host en la red |
| Máscara de subred | Identifica la red a la que está conectado |
| Puerta de enlace predeterminada | Identifica el dispositivo por el que se llega a Internet o a otra red |

- Es útil para impresoras, servidores y otros equipos que deben estar siempre en la misma dirección.
- Da más control, pero es lenta y es más probable que haya errores. El host solo hace comprobaciones básicas.
- Exige una lista precisa de qué dirección tiene cada equipo.
- Las direcciones son permanentes y, en general, no se reutilizan.

## Asignación dinámica

El **Protocolo de configuración dinámica de host (DHCP)** asigna automáticamente la dirección IPv4, la máscara, la puerta de enlace y otros datos.

- Es el método preferido en redes grandes: reduce el trabajo y casi elimina los errores de escritura.
- Las direcciones no son permanentes: se **arriendan** por un período.
- Cuando se liberan, vuelven al pool. Es ideal para usuarios móviles.

> **Nota de precisión.** El curso dice que la dirección regresa al pool si el host se apaga o se desconecta. Por lo general no es inmediato: el servidor no se entera, y la dirección queda ocupada hasta que vence el arrendamiento. Solo vuelve antes si el equipo avisa que la libera.

## Comparación

| | Estática | Dinámica |
|---|---|---|
| Quién la escribe | Una persona | El servidor DHCP |
| Duración | Permanente | Un período |
| Errores | Más probables | Poco frecuentes |
| Uso típico | Servidores, impresoras | Portátiles, teléfonos |

## Repaso rápido

- Estática para lo que otros deben encontrar. Dinámica para casi todo lo demás.

---

[Siguiente: Servidores DHCP →](02-servidores-dhcp.md) · [Glosario del módulo](../referencias/glosario-modulo-11.md)

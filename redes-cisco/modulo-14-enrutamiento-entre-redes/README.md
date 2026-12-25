# Módulo 14: Enrutamiento entre redes

[← Módulo 13](../modulo-13-proceso-arp/README.md) · [Índice del curso](../README.md) · [Glosario del módulo](../referencias/glosario-modulo-14.md)

> **Objetivo del módulo:** crear una LAN completamente conectada.

## Por qué importa

Una amiga le avisa a Kishori que hay congestión en su camino habitual a casa, y el GPS le propone otro. Kishori se pregunta si en las redes ocurre lo mismo. Las redes también se congestionan, y los routers determinan la mejor ruta.

> **Nota de precisión.** La comparación tiene un límite. Un GPS reacciona al tránsito del momento. La mayoría de los protocolos de enrutamiento reacciona cuando un enlace se cae, no cuando se congestiona.

## Contenido

| Documento | Secciones | Qué se aprende |
|---|---|---|
| [1. Dividir la red local](01-dividir-la-red-local.md) | 14.1.1 | Tres razones para separar una red |
| [2. La necesidad del enrutamiento](02-necesidad-del-enrutamiento.md) | 14.1.2 | Qué lee un switch y qué lee un router |
| [3. Mensajes dentro y entre redes](03-mensajes-dentro-y-entre-redes.md) | 14.2.1, 14.2.2, 14.2.3 y 14.2.5 | El recorrido completo de un paquete |
| [4. La tabla de enrutamiento](04-tabla-de-enrutamiento.md) | 14.2.4 | Cómo elige el router por dónde enviar |
| [5. Crear una LAN](05-crear-una-lan.md) | 14.3.1 y 14.3.2 | Un segmento o varios |

## Autoevaluación

> **Complemento.** Estas preguntas no son del curso. Se basan en el contenido del módulo.

**1. ¿Qué dirección usa un switch para decidir y cuál usa un router?**

<details><summary>Ver respuesta</summary>

El switch usa la dirección MAC de destino. El router usa la dirección IP de destino.

</details>

**2. ¿Qué hace un router si no encuentra la red de destino en su tabla?**

<details><summary>Ver respuesta</summary>

Usa la ruta predeterminada, si tiene una. Si no la tiene, descarta el paquete.

</details>

**3. ¿De qué dos maneras se agregan rutas a redes remotas?**

<details><summary>Ver respuesta</summary>

En forma dinámica, con información de otros routers, o manualmente, por un administrador.

</details>

**4. ¿Qué tienen en común todas las redes locales de una LAN?**

<details><summary>Ver respuesta</summary>

Están bajo el mismo control administrativo.

</details>

## Material no incluido

- Las figuras y las animaciones llegaron solo como texto y los videos, como transcripción.
- El material termina en la sección 14.3.2. Si el módulo tiene una práctica en Packet Tracer, un resumen o un cuestionario final, falta agregarlos.

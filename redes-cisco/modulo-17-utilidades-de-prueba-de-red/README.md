# Módulo 17: Utilidades de prueba de red

[← Módulo 16](../modulo-16-servicios-de-la-capa-de-aplicacion/README.md) · [Índice del curso](../README.md) · [Glosario del módulo](../referencias/glosario-modulo-17.md)

> **Objetivo del módulo:** usar varias herramientas para probar y solucionar problemas de conectividad de red.

## Por qué importa

Un sitio web no abre. Kishori prueba con otro equipo y hace un ping antes de llamar a TI. Cuando llega Madhav, la mitad del diagnóstico ya está hecho.

## Contenido

| Documento | Secciones | Qué se aprende |
|---|---|---|
| [1. Utilidades de red](01-utilidades-de-red.md) | 17.0.1 y 17.1.1 | Qué comando responde cada pregunta |
| [2. El comando ipconfig](02-comando-ipconfig.md) | 17.1.2 | Cómo leer la configuración de un equipo |
| [3. El comando ping](03-comando-ping.md) | 17.1.4 y 17.1.5 | Qué mide ping y cómo ajustarlo |
| [4. Interpretar los resultados](04-interpretar-los-resultados.md) | 17.1.4 y 17.1.5 | Cómo pasar de un resultado a una causa |

## Autoevaluación

> **Complemento.** Estas preguntas no son del curso. Se basan en el contenido del módulo.

**1. El ping a una dirección IP funciona y el ping al nombre falla. ¿Qué revisas?**

<details><summary>Ver respuesta</summary>

El servicio DNS.

</details>

**2. ¿Qué dato muestra `ipconfig /all` y no muestra `ipconfig`?**

<details><summary>Ver respuesta</summary>

Por ejemplo, la dirección MAC, los servidores DNS o el arrendamiento de DHCP.

</details>

**3. La puerta de enlace responde y nada de Internet contesta. ¿Dónde está el problema?**

<details><summary>Ver respuesta</summary>

Más allá de la red local: en la salida del router, su conexión o el proveedor.

</details>

**4. ¿Un ping fallido demuestra que el destino está apagado?**

<details><summary>Ver respuesta</summary>

No. Un firewall puede bloquear los pings.

</details>

## Material no incluido

- La sección 17.1.3 no llegó: la numeración pasa de 17.1.2 a 17.1.4.
- El material termina en la sección 17.1.5. Si el módulo tiene una práctica, un resumen o un cuestionario final, falta agregarlos.

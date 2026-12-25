# Módulo 11: Direccionamiento dinámico con DHCP

[← Módulo 10](../modulo-10-direccionamiento-ipv6/README.md) · [Índice del curso](../README.md) · [Glosario del módulo](../referencias/glosario-modulo-11.md)

> **Objetivo del módulo:** configurar un servidor DHCP.

## Por qué importa

En la estación de enfermería de Kishori hay una computadora portátil nueva que no se conecta. El especialista Madhav comprueba el cable, revisa la lista de direcciones de la planta y encuentra un error en la dirección IPv4. Es posible que alguien la haya escrito a mano en lugar de usar DHCP.

## Contenido

| Documento | Secciones | Qué se aprende |
|---|---|---|
| [1. Direcciones estáticas y dinámicas](01-direcciones-estaticas-y-dinamicas.md) | 11.1.1 y 11.1.2 | Qué ventajas tiene cada forma de asignar |
| [2. Servidores DHCP](02-servidores-dhcp.md) | 11.1.3 | Qué equipos reparten direcciones |
| [3. Cómo funciona DHCP](03-como-funciona-dhcp.md) | 11.2.1 | Los cuatro mensajes |
| [4. Configurar el servicio DHCP](04-configurar-el-servicio-dhcp.md) | 11.2.2 | Activarlo en un router y comprobarlo |

## Autoevaluación

> **Complemento.** Estas preguntas no son del curso. Se basan en el contenido del módulo.

**1. ¿Qué tres datos hay que configurar, como mínimo, en una asignación estática?**

<details><summary>Ver respuesta</summary>

Dirección IP, máscara de subred y puerta de enlace predeterminada.

</details>

**2. ¿En qué orden se envían los cuatro mensajes de DHCP?**

<details><summary>Ver respuesta</summary>

Descubrimiento, oferta, solicitud y reconocimiento.

</details>

**3. ¿Por qué un router inalámbrico doméstico es cliente y servidor DHCP a la vez?**

<details><summary>Ver respuesta</summary>

Es cliente del ISP, que le da una dirección pública, y servidor de la red local, donde reparte direcciones privadas.

</details>

**4. ¿Por qué el descubrimiento es una difusión?**

<details><summary>Ver respuesta</summary>

Porque el cliente todavía no tiene dirección ni sabe cuál es la del servidor.

</details>

## Material no incluido

- Las figuras llegaron solo como texto y los videos, como transcripción.
- El archivo de Packet Tracer que se usa en el video 11.2.2 no está incluido.
- El material termina en la sección 11.2.2. Si el módulo tiene una práctica, un resumen o un cuestionario final, falta agregarlos.

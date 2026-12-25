# Módulo 12: Puertas de enlace a otras redes

[← Módulo 11](../modulo-11-direccionamiento-dinamico-con-dhcp/README.md) · [Índice del curso](../README.md) · [Glosario del módulo](../referencias/glosario-modulo-12.md)

> **Objetivo del módulo:** explicar cómo los routers conectan las redes entre sí.

## Por qué importa

Kishori ya sabe que cada departamento del hospital tiene su propia LAN. En un almuerzo le pregunta a Rina cómo puede enviar y recibir correos de fuera de su red. La respuesta son las puertas de enlace y la traducción de direcciones de red (NAT).

## Contenido

| Documento | Secciones | Qué se aprende |
|---|---|---|
| [1. La puerta de enlace predeterminada](01-puerta-de-enlace-predeterminada.md) | 12.1.1 | Cómo decide un equipo si el destino está en su red |
| [2. Routers como puertas de enlace](02-routers-como-puertas-de-enlace.md) | 12.1.2 | Qué dirección usa cada host para salir |
| [3. El límite entre redes](03-limite-entre-redes.md) | 12.1.3 | Qué queda adentro y qué queda afuera |
| [4. Traducción de direcciones de red](04-traduccion-de-direcciones-nat.md) | 12.2.1 | Cómo sale a Internet una dirección privada |

## Autoevaluación

> **Complemento.** Estas preguntas no son del curso. Se basan en el contenido del módulo.

**1. ¿Qué dirección se configura como puerta de enlace predeterminada de un host?**

<details><summary>Ver respuesta</summary>

La de la interfaz del router conectada a la misma red que el host.

</details>

**2. Si el destino está en otra red, ¿de quién es la dirección MAC que busca el host con ARP?**

<details><summary>Ver respuesta</summary>

De la puerta de enlace, no del destino final.

</details>

**3. ¿Por qué dos departamentos conectados al mismo router tienen puertas de enlace distintas?**

<details><summary>Ver respuesta</summary>

Porque cada uno entra al router por una interfaz diferente, y cada interfaz pertenece a otra red.

</details>

**4. ¿Qué cambia NAT cuando un paquete sale y qué cambia cuando vuelve la respuesta?**

<details><summary>Ver respuesta</summary>

Al salir cambia la dirección de origen: pone la registrada en lugar de la privada. Al volver cambia la de destino: repone la privada.

</details>

## Material no incluido

- Las figuras llegaron solo como texto y los videos, como transcripción. Las direcciones que el video 12.1.1 muestra sin decirlas en voz alta no se conocen.
- El material termina en la sección 12.2.1. Si el módulo tiene una práctica, un resumen o un cuestionario final, falta agregarlos.

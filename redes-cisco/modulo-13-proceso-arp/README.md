# Módulo 13: El proceso ARP

[← Módulo 12](../modulo-12-puertas-de-enlace/README.md) · [Índice del curso](../README.md) · [Glosario del módulo](../referencias/glosario-modulo-13.md)

> **Objetivo del módulo:** explicar cómo ARP permite la comunicación en una red.

## Por qué importa

Kishori nota que la dirección IP de su teléfono cambia entre el hospital y su casa, pero la dirección MAC es siempre la misma. DHCP entrega las direcciones IP. ¿Y cómo conoce la red las direcciones MAC?

> **Nota de precisión.** Muchos teléfonos actuales usan una dirección MAC aleatoria distinta en cada red Wi-Fi para proteger la privacidad. La de fábrica no cambia, pero puede no ser la que ve la red.

## Contenido

| Documento | Secciones | Qué se aprende |
|---|---|---|
| [1. Destino en la misma red](01-destino-en-la-misma-red.md) | 13.0.1 y 13.1.1 | Para qué sirve cada dirección |
| [2. Destino en una red remota](02-destino-en-red-remota.md) | 13.1.2 | Qué direcciones MAC se usan en cada tramo |
| [3. Difusión Ethernet](03-difusion-ethernet.md) | 13.2.1 a 13.2.3 | Quién recibe una difusión y dónde se detiene |
| [4. Cómo funciona ARP](04-como-funciona-arp.md) | 13.2.4 y 13.2.5 | Los tres pasos y la tabla ARP |

## Autoevaluación

> **Complemento.** Estas preguntas no son del curso. Se basan en el contenido del módulo.

**1. ¿Qué tramas acepta una NIC en una red Ethernet?**

<details><summary>Ver respuesta</summary>

Las dirigidas a su propia dirección MAC y las de difusión.

</details>

**2. Si el destino está en una red remota, ¿qué dirección MAC de destino lleva la primera trama?**

<details><summary>Ver respuesta</summary>

La de la puerta de enlace predeterminada.

</details>

**3. ¿Qué hace un host antes de enviar una solicitud ARP?**

<details><summary>Ver respuesta</summary>

Busca la dirección IPv4 en su tabla ARP. Si ya está, no necesita preguntar.

</details>

**4. ¿Por qué una solicitud ARP no llega a otras redes?**

<details><summary>Ver respuesta</summary>

Porque es una difusión Ethernet, y los routers no reenvían las difusiones.

</details>

## Material no incluido

- Las figuras y las animaciones llegaron solo como texto y los videos, como transcripción.
- El material termina en la sección 13.2.5. Si el módulo tiene una práctica, un resumen o un cuestionario final, falta agregarlos.

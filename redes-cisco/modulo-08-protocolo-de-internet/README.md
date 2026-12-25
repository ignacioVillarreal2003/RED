# Módulo 8: El Protocolo de Internet

[← Módulo 7](../modulo-07-capa-de-acceso/README.md) · [Índice del curso](../README.md) · [Glosario del módulo](../referencias/glosario-modulo-08.md)

> **Objetivo del módulo:** explicar las características de una dirección IP.

## Por qué importa

Kishori sabe que el código postal lleva un paquete a la oficina de correos correcta. Le pregunta a Rina si las computadoras usan algo parecido. Rina le explica que una dirección IPv4 identifica a un host en la red, igual que una dirección particular identifica dónde vive alguien. Cada paquete lleva una dirección de origen y otra de destino, para que llegue y para que la respuesta pueda volver.

## Contenido

| Documento | Secciones | Qué se aprende |
|---|---|---|
| [1. La dirección IPv4](01-direccion-ipv4.md) | 8.1.1 | Para qué sirve y a qué se asigna |
| [2. Octetos y notación decimal](02-octetos-y-notacion-decimal.md) | 8.1.2 | De 32 bits a cuatro números |
| [3. La estructura de la dirección](03-estructura-de-la-direccion.md) | 8.2.1 | Parte de red y parte de host |
| [4. Redes y hosts](04-redes-y-hosts.md) | 8.2.2 | Máscara de subred y direccionamiento jerárquico |

## Autoevaluación

> **Complemento.** Estas preguntas no son del curso. Se basan en el contenido del módulo.

**1. ¿A qué se asigna una dirección IPv4?**

<details><summary>Ver respuesta</summary>

A la conexión de una interfaz de red, que generalmente es una NIC. Un servidor con dos NIC tiene dos direcciones.

</details>

**2. ¿Cuántos bits tiene una dirección IPv4 y cómo se agrupan?**

<details><summary>Ver respuesta</summary>

Tiene 32 bits, agrupados en cuatro octetos de 8 bits.

</details>

**3. En una red local, ¿qué parte de la dirección debe coincidir y cuál debe ser única?**

<details><summary>Ver respuesta</summary>

La parte de red debe ser la misma y la parte de host debe ser única.

</details>

**4. Con la máscara 255.255.255.0, ¿cuál es la parte de host de 192.168.5.11?**

<details><summary>Ver respuesta</summary>

El último octeto: 11. La parte de red es 192.168.5.

</details>

## Material no incluido

- Las figuras y animaciones llegaron solo como texto, y el video como transcripción.
- El material recibido termina en la sección 8.2.2. Si el módulo tiene un resumen o un cuestionario final, falta agregarlos.
- El curso aclara que, por ahora, no hace falta saber convertir entre binario y decimal.

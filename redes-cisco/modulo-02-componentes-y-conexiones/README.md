# Módulo 2: Componentes, tipos y conexiones de red

[← Módulo 1](../modulo-01-mundo-conectado/README.md) · [Índice del curso](../README.md) · [Módulo 3 →](../modulo-03-redes-inalambricas-moviles/README.md) · [Glosario](../referencias/glosario.md)

> **Objetivo del módulo:** explicar los tipos de red, los componentes y las conexiones.

## Por qué importa

Kishori conoce bien los dispositivos finales, como su portátil y su teléfono, pero no lo que hay detrás. Sabe que en su casa se conectan a Internet a través de "esa caja" de la sala. En el hospital se pregunta cómo las notas que escribe en una portátil aparecen en otra computadora. Este módulo explica los roles, los componentes y las conexiones que lo hacen posible.

## Contenido

| Documento | Secciones | Qué se aprende |
|---|---|---|
| [1. Clientes y servidores](01-clientes-y-servidores.md) | 2.1.1, 2.1.2 y 2.1.5 | Hosts, roles y servicios habituales |
| [2. Redes entre pares](02-redes-entre-pares.md) | 2.1.3 y 2.1.4 | Redes P2P, aplicaciones P2P y sistemas híbridos |
| [3. Componentes de la red](03-componentes-de-red.md) | 2.2.1 a 2.2.3 | Dispositivos finales, intermediarios y medios |
| [4. Conectividad al ISP](04-conectividad-isp.md) | 2.3.1 a 2.3.4 | ISP, red troncal y tipos de conexión |

## Cómo se conectan los temas

```mermaid
flowchart LR
    C["Host cliente"] --- D["Dispositivos intermediarios y medios"]
    D --- I["ISP"]
    I --- N((Internet))
    N --- S["Host servidor"]
```

## Autoevaluación

> **Complemento.** Estas preguntas no son del curso. Se basan en el contenido del módulo.

**1. ¿Qué determina si una computadora es cliente o servidor?**

<details><summary>Ver respuesta</summary>

El software que tiene instalado. Puede cumplir ambos roles a la vez.

</details>

**2. Un host ofrece páginas web y correo. ¿Le alcanza con un solo software de servidor?**

<details><summary>Ver respuesta</summary>

No. Cada servicio requiere su propio software de servidor.

</details>

**3. ¿Por qué una red P2P no suele ser adecuada para una empresa grande?**

<details><summary>Ver respuesta</summary>

No es escalable, no tiene administración centralizada, es menos segura y el rendimiento baja cuando los equipos son cliente y servidor a la vez.

</details>

**4. En un sistema P2P híbrido, ¿qué parte está centralizada?**

<details><summary>Ver respuesta</summary>

El índice con la ubicación de los recursos. El intercambio ocurre entre los pares.

</details>

**5. Clasificar: impresora de red, router, cable Ethernet, servidor web, switch.**

<details><summary>Ver respuesta</summary>

- Dispositivos finales: impresora de red y servidor web.
- Dispositivos intermediarios: router y switch.
- Medio de red: cable Ethernet.

</details>

**6. ¿Por qué no conviene conectar una computadora directamente al módem?**

<details><summary>Ver respuesta</summary>

Porque queda sin protección en Internet. Un router integrado aporta seguridad y permite conectar varios equipos.

</details>

**7. Dos casas tienen DSL con líneas de igual calidad, pero una va más lenta. ¿Cuál es la causa probable?**

<details><summary>Ver respuesta</summary>

Está más lejos de la oficina central de la compañía telefónica.

</details>

**8. Una casa en una zona rural despejada no tiene cable, DSL ni cobertura celular. ¿Qué opción conviene?**

<details><summary>Ver respuesta</summary>

Satélite, porque hay línea de visión despejada y no existen las otras opciones.

</details>

## Material no incluido

- Las figuras y animaciones llegaron solo como texto. Los diagramas de estos apuntes son propios.
- El material no explica la función de cada dispositivo intermediario. La tabla correspondiente es un complemento.
- El material recibido termina en la sección 2.3.4. Si el módulo tiene un resumen o cuestionario final, falta agregarlo.
- Este módulo no contiene comandos de Cisco IOS.

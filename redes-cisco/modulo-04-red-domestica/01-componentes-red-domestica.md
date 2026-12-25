# 4.1 Conceptos básicos de redes domésticas

[← Índice del módulo](README.md) · [Siguiente: Tecnologías de red en el hogar →](02-tecnologias-del-hogar.md)

> **Secciones del curso:** 4.1.1 a 4.1.3
> **Objetivo:** describir los componentes necesarios para construir una red doméstica.

## Dos redes en una casa

La mayoría de las redes domésticas incluye al menos **dos redes separadas**:

| Red | De dónde viene | Características |
|---|---|---|
| **Pública** | Del proveedor de servicios, por lo general de cable o DSL | Usa protocolos y métodos de transmisión distintos de Ethernet |
| **Local** | De la propia casa | Une los dispositivos por cable Ethernet o de forma inalámbrica |

Como las dos hablan "idiomas" distintos, hacen falta dos funciones para unirlas:

- El **módem** convierte las señales del proveedor. Un cable módem tiene una entrada coaxial y una salida hacia la red local.
- El **router** conecta la red local con la del proveedor.

```mermaid
flowchart LR
    I((ISP)) ---|Coaxial o línea telefónica| M[Módem]
    M ---|Puerto de Internet| R[Router inalámbrico]
    R ---|Puertos LAN| P[PC de escritorio]
    R -.-|Wi-Fi| T[Tableta]
    R -.-|Wi-Fi| V[Televisor inteligente]
```

Algunos equipos traen el **módem integrado**. En ese caso, el cable del proveedor se conecta directamente al router. Ver las opciones en [Conectividad al ISP](../modulo-02-componentes-y-conexiones/04-conectividad-isp.md).

## Dispositivos de una red doméstica

Además del router integrado, pueden conectarse computadoras de escritorio y portátiles, consolas de juegos, televisores inteligentes, sistemas de entretenimiento, impresoras, escáneres, cámaras de seguridad, teléfonos y controles de clima.

Con el tiempo, cada vez más funciones del hogar dependerán de la red para su conectividad y control.

Cuando la red local es inalámbrica, se la llama **WLAN** (*Wireless Local Area Network*).

## El router doméstico

### Puertos

Los routers domésticos se configuran de manera muy similar, sin importar el fabricante. Suelen tener dos tipos de puertos:

| | Puertos Ethernet | Puerto de Internet |
|---|---|---|
| **Etiqueta habitual** | "Ethernet" o "LAN" | "Internet" o "WAN" |
| **Cantidad en la figura del curso** | 4 | 1 |
| **Se conectan a** | El switch interno del router | El cable módem o módem DSL |
| **Red** | Todos en la misma red local | Una red diferente |

### Parte inalámbrica

Muchos routers incluyen una antena de radio y un **punto de acceso inalámbrico** integrado.

De manera predeterminada, los dispositivos inalámbricos están en la **misma red local** que los conectados por cable. Por eso suelen recibir direcciones IP de la misma red. El puerto de Internet es el único que está en una red distinta.

### Por qué se llama "router"

Porque separa sus puertos en **dos redes distintas** y las conecta. Un mismo aparato reúne tres funciones:

| Función | Qué hace |
|---|---|
| **Router** | Conecta la red local con la red del proveedor |
| **Switch** | Une los dispositivos cableados |
| **Punto de acceso** | Une los dispositivos inalámbricos |

## Repaso rápido

- El módem convierte la señal del proveedor y el router conecta las dos redes.
- Los puertos LAN y la red Wi-Fi forman, por defecto, una sola red local.
- El puerto de Internet pertenece a otra red.

---

[← Índice del módulo](README.md) · [Siguiente: Tecnologías de red en el hogar →](02-tecnologias-del-hogar.md) · [Glosario](../referencias/glosario.md)

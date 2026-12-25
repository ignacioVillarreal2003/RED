# 2.2 Componentes de la red

[← Anterior: Redes entre pares](02-redes-entre-pares.md) · [Índice del módulo](README.md) · [Siguiente: Conectividad al ISP →](04-conectividad-isp.md)

> **Secciones del curso:** 2.2.1 a 2.2.3
> **Objetivo:** explicar los roles de los dispositivos de infraestructura de red.

## Infraestructura de red

La **infraestructura de red** es la plataforma que da soporte a la red. Proporciona el canal estable y confiable por el que ocurren las comunicaciones. El trayecto de un mensaje puede ser un solo cable entre dos computadoras o una red que abarca todo el planeta.

Tiene tres categorías de componentes de hardware:

| Categoría | Función | Ejemplos de los símbolos del curso |
|---|---|---|
| **Dispositivos finales** | Son el origen o el destino de los mensajes | Computadora de escritorio, portátil, impresora, teléfono IP, tableta inalámbrica, teléfono inteligente, punto final de TelePresence |
| **Dispositivos intermediarios** | Interconectan los dispositivos finales (complemento) | Router inalámbrico, switch LAN, router, switch multicapa, firewall, punto de acceso inalámbrico |
| **Medios de red** | Transportan las señales | Medios inalámbricos, LAN y WAN |

### Hardware visible e invisible

Los dispositivos y los medios son los elementos **físicos** de la red. Por lo general son visibles, como una PC, un switch o el cableado. Los medios inalámbricos no lo son: los mensajes viajan por el aire mediante radiofrecuencias u ondas infrarrojas. Ver [Señales y medios](../modulo-01-mundo-conectado/04-transmision-de-senales.md).

## Dispositivos finales

Los **dispositivos finales** o **hosts** son los más familiares para las personas. Forman la **interfaz entre los usuarios y la red** de comunicación.

- Computadoras: estaciones de trabajo, portátiles, servidores de archivos y servidores web
- Impresoras de red
- Teléfonos y equipos de teleconferencia
- Cámaras de seguridad
- Dispositivos móviles: teléfonos inteligentes, tabletas, PDA, lectores inalámbricos de tarjetas y escáneres de códigos de barras

> **Nota de precisión.** En 2.1.2 el curso define los hosts como "las PC conectadas a una red". En 2.2.3 amplía el término a cualquier dispositivo final. Conviene quedarse con la segunda definición. Los servidores también son hosts.

### Direcciones

Cada host se identifica de forma exclusiva mediante una **dirección**. Al iniciar una comunicación, el host de origen usa la dirección del host de destino para indicar adónde debe enviarse el mensaje.

## Dispositivos intermediarios

> **Complemento.** El material recibido solo muestra los símbolos de estos dispositivos, sin explicar qué hace cada uno. Esta tabla resume su función básica.

| Dispositivo | Función básica |
|---|---|
| **Switch LAN** (conmutador) | Conecta dispositivos dentro de una misma red local |
| **Router** (enrutador) | Conecta redes distintas y elige por dónde enviar los datos |
| **Router inalámbrico** | Reúne router, switch y punto de acceso en un equipo |
| **Punto de acceso inalámbrico** (AP) | Conecta dispositivos inalámbricos a la red |
| **Switch multicapa** | Switch que también puede realizar funciones de enrutamiento |
| **Firewall** | Filtra el tráfico según reglas de seguridad |

El curso alterna los nombres en español y en inglés: *switch* y *conmutador* son lo mismo, igual que *router* y *enrutador*.

## Medios de red

| Medio | Uso | Símbolo en los diagramas |
|---|---|---|
| **LAN** (red de área local) | Redes locales, comúnmente **Ethernet** | Línea negra sólida |
| **WAN** (red de área amplia) | Comunicaciones de los proveedores de servicios de Internet, entre otras | Rayo rojo |
| **Inalámbrico** | Conexiones por el aire | Ondas azules |

La **nube** no es un medio: representa otra red o Internet, sin mostrar sus detalles.

## Recorrido de un mensaje

La animación del curso muestra dos LAN unidas por una internetwork de cuatro routers en **malla completa**, es decir, cada uno conectado con todos los demás. En cada LAN hay usuarios, un teléfono IP, una PC y un servidor.

```mermaid
flowchart LR
    A[Host de origen] --- S1[Switch] --- R1[Router perimetral]
    subgraph Internetwork
        R1 --- R2[Router]
        R1 --- R3[Router]
        R1 --- R4[Router perimetral]
        R2 --- R3
        R2 --- R4
        R3 --- R4
    end
    R4 --- S2[Switch] --- B[Host de destino]
```

1. El mensaje se origina en un dispositivo final de la primera LAN.
2. Pasa por el switch y llega al router perimetral.
3. La internetwork lo encamina hasta el router perimetral de la segunda LAN.
4. El switch de esa LAN lo entrega al dispositivo final de destino.

Los mensajes pueden tomar **rutas alternativas**.

> **Complemento.** Por eso la malla aporta tolerancia a fallas: si un enlace se cae, queda otro camino disponible. En el diagrama ubiqué los dos routers perimetrales dentro de los cuatro de la malla. La descripción de la figura es ambigua en ese punto.

## Actividad propuesta por el curso

Hacer una lista de los componentes de infraestructura de la red doméstica, incluidos los cables y los puntos de acceso inalámbrico.

| Categoría | En mi red |
|---|---|
| Dispositivos finales | |
| Dispositivos intermediarios | |
| Medios de red | |

## Repaso rápido

- La infraestructura se compone de dispositivos finales, dispositivos intermediarios y medios.
- Los datos se originan en un dispositivo final, fluyen por la red y llegan a otro dispositivo final.
- Cada host se identifica con una dirección.
- La nube representa otra red o Internet.

---

[← Anterior: Redes entre pares](02-redes-entre-pares.md) · [Siguiente: Conectividad al ISP →](04-conectividad-isp.md) · [Glosario](../referencias/glosario.md)

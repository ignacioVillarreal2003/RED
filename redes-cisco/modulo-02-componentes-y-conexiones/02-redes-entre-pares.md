# 2.1 Redes y aplicaciones entre pares (P2P)

[← Anterior: Clientes y servidores](01-clientes-y-servidores.md) · [Índice del módulo](README.md) · [Siguiente: Componentes de la red →](03-componentes-de-red.md)

> **Secciones del curso:** 2.1.3 y 2.1.4
> **Objetivo:** distinguir el modelo entre pares del modelo con servidores dedicados.

## Redes entre pares

El software de cliente y el de servidor suelen ejecutarse en computadoras distintas, pero una misma computadora puede ejecutar ambos a la vez. Una red en la que las PC cumplen los dos roles se llama **red entre pares** (*peer-to-peer*, **P2P**). Es común en hogares y pequeñas empresas.

### Tamaño

- **La más simple:** dos computadoras conectadas directamente, por cable o de forma inalámbrica. Cada una actúa como cliente o servidor según haga falta.
- **Más grande:** varias PC interconectadas mediante un dispositivo de red, como un **switch** (conmutador).

### Ejemplo del curso

```mermaid
flowchart LR
    I[Impresora] --- A["PC 1: comparte la impresora"]
    A --- B["PC 2: comparte archivos"]
```

La PC 1 es servidor de impresión para la PC 2, y la PC 2 es servidor de archivos para la PC 1. Las dos son también clientes.

### Ventajas y desventajas

| Ventajas | Desventajas |
|---|---|
| Fácil de configurar | Sin administración centralizada |
| Menos compleja | Menos segura |
| Menor costo: puede no necesitar dispositivos de red ni servidores dedicados | No es escalable |
| Sirve para tareas sencillas, como transferir archivos y compartir impresoras | Cada equipo puede ser cliente y servidor a la vez, lo que puede reducir su rendimiento |

El impacto en el **rendimiento del host** es la principal desventaja: el mismo equipo atiende a su usuario y a los demás.

### Cuándo usar servidores dedicados

En empresas grandes, con tráfico intenso, suelen necesitarse **servidores dedicados** para responder a la gran cantidad de solicitudes.

| | Red P2P | Red con servidores dedicados |
|---|---|---|
| **Roles** | Cada equipo es cliente y servidor | Roles separados |
| **Administración** (complemento) | En cada equipo | Centralizada |
| **Entorno típico** | Hogares y pequeñas empresas | Empresas grandes |

## Aplicaciones entre pares

Una **aplicación P2P** permite que un dispositivo sea cliente y servidor **dentro de la misma comunicación**. Cada cliente es un servidor y cada servidor es un cliente.

Requiere que cada equipo final:

- proporcione una **interfaz de usuario**
- ejecute un **servicio en segundo plano**

**Ejemplo: mensajería instantánea.** Los dos equipos pueden enviar y recibir mensajes simultáneamente.

```mermaid
sequenceDiagram
    participant A as Equipo A (cliente y servidor)
    participant B as Equipo B (cliente y servidor)
    A->>B: Reunión esta noche.
    B->>A: Bien. Allí estaré.
```

> **Complemento.** El ejemplo describe una mensajería P2P. Muchos servicios actuales de mensajería envían los mensajes a través de servidores.

### Sistemas híbridos

Algunas aplicaciones P2P combinan dos partes:

- El **intercambio de recursos** está descentralizado: ocurre entre los pares.
- El **índice** que indica dónde está cada recurso se guarda en un directorio centralizado.

```mermaid
sequenceDiagram
    participant A as Par A
    participant I as Servidor de índice
    participant B as Par B
    A->>I: ¿Dónde está el recurso?
    I-->>A: Lo tiene el par B
    A->>B: Solicita el recurso
    B-->>A: Envía el recurso
```

El servidor de índice informa la ubicación, pero no almacena el recurso.

## Red P2P y aplicación P2P

| | Red P2P | Aplicación P2P |
|---|---|---|
| **Qué describe** | Cómo se organizan los equipos de una red | Cómo se comunica un programa |
| **Ejemplo** | Dos PC que comparten impresora y archivos | Mensajería instantánea entre dos equipos |

> **Complemento.** No dependen una de otra: una aplicación P2P puede funcionar entre equipos de redes distintas a través de Internet.

## Repaso rápido

- En una red P2P, los equipos cumplen el rol de cliente y de servidor.
- Es simple y económica, pero menos segura, no escalable y sin administración central.
- Una aplicación P2P cumple ambos roles en la misma comunicación.
- En un sistema híbrido, el índice es central y el intercambio es directo entre pares.

---

[← Anterior: Clientes y servidores](01-clientes-y-servidores.md) · [Siguiente: Componentes de la red →](03-componentes-de-red.md) · [Glosario](../referencias/glosario.md)

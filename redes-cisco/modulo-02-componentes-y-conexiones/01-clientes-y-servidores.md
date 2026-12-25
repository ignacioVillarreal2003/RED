# 2.1 Clientes y servidores

[← Índice del módulo](README.md) · [Siguiente: Redes entre pares →](02-redes-entre-pares.md)

> **Secciones del curso:** 2.1.1, 2.1.2 y 2.1.5
> **Objetivo:** explicar los roles de clientes y servidores en una red.

## Hosts

Un **host** es todo equipo conectado a una red que participa directamente en la comunicación: puede enviar y recibir mensajes. En las redes modernas, un host puede actuar como **cliente**, como **servidor** o como ambos.

Lo que determina el rol es el **software instalado**, no el tipo de computadora.

## Los dos roles

| | Cliente | Servidor |
|---|---|---|
| **Qué hace** | Solicita información y la muestra | Proporciona información o servicios a otros hosts |
| **Qué necesita** | Software de cliente | Software de servidor |
| **Ejemplo** | Un navegador web | Un servidor web |

### Cómo se comunican

El cliente inicia la solicitud y el servidor responde:

```mermaid
sequenceDiagram
    participant C as Cliente (navegador)
    participant S as Servidor web
    C->>S: Solicita una página web
    S-->>C: Responde con la página web
    Note over C: Muestra la página
```

Cada destino que se visita en línea lo ofrece un servidor ubicado en alguna red conectada a [Internet](../modulo-01-mundo-conectado/01-tipos-de-red.md#internet).

## Servicios habituales

**Cada servicio requiere su propio software**, tanto en el servidor como en el cliente.

| Servicio | Qué hace el servidor | Software de cliente |
|---|---|---|
| **Correo electrónico** | Ejecuta el software de servidor de correo, desde donde los clientes envían y reciben mensajes | Microsoft Outlook |
| **Web** | Ejecuta el software de servidor web y entrega páginas | Chrome, Edge, Safari, Firefox |
| **Archivos** | Almacena archivos de usuarios y de la empresa en una ubicación central | Explorador de archivos de Windows |

> **Nota de precisión.** El texto del curso también menciona Internet Explorer como navegador. Microsoft lo retiró en 2022 y lo reemplazó por Edge, que es el que nombra el video.

## Múltiples roles en la red

Los roles no son exclusivos ni uno a uno:

| Situación | Ejemplo |
|---|---|
| Un servidor atiende a **uno o muchos clientes** a la vez | Cuatro PC conectadas al mismo servidor |
| Una PC ejecuta **varios tipos de software de servidor** | En un negocio pequeño, una sola PC como servidor de archivos, web y correo |
| Una PC ejecuta **varios tipos de software de cliente** | Consultar el correo y ver una página web mientras se envían mensajes instantáneos y se escucha radio por Internet |

Un host con varios clientes instalados puede conectarse a varios servidores de manera simultánea.

La figura del curso muestra un servidor que ofrece los tres servicios a cuatro clientes. Cada uno accede solo a los servicios para los que tiene software:

| Cliente | Archivos | Web | Correo |
|---|:---:|:---:|:---:|
| PC 1 | ✔ | | |
| PC 2 | | ✔ | ✔ |
| PC 3 | ✔ | ✔ | |
| PC 4 | ✔ | ✔ | ✔ |

## Caso práctico: las notas de Kishori

Kishori escribe notas en una portátil y luego las ve en el registro del paciente desde una computadora de escritorio. El curso plantea la pregunta de cómo es posible.

> **Complemento.** Una explicación probable con lo visto aquí: ambas computadoras son **clientes** de un mismo **servidor** del hospital. La portátil envía las notas, el servidor las guarda y la computadora de escritorio las solicita. Las dos computadoras no necesitan comunicarse directamente entre sí.

## Repaso rápido

- El software instalado define si un host es cliente, servidor o ambos.
- El cliente solicita y el servidor proporciona.
- Cada servicio necesita su propio software de servidor y de cliente.
- Un servidor puede atender a muchos clientes, y un cliente puede usar muchos servidores.

---

[← Índice del módulo](README.md) · [Siguiente: Redes entre pares →](02-redes-entre-pares.md) · [Glosario](../referencias/glosario.md)

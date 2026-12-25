# 2.3 Opciones de conectividad al ISP

[← Anterior: Componentes de la red](03-componentes-de-red.md) · [Índice del módulo](README.md)

> **Secciones del curso:** 2.3.1 a 2.3.4
> **Objetivo:** describir las opciones de conectividad al ISP.

## Qué es un ISP

Un **proveedor de servicios de Internet** (ISP) es el eslabón entre la red doméstica e Internet. Puede ser:

- el proveedor local de televisión por cable
- un proveedor de telefonía fija
- la red celular del teléfono inteligente
- un proveedor independiente que alquila ancho de banda en la infraestructura física de otra empresa

### Servicios que ofrece

Además del acceso a Internet, muchos ISP ofrecen cuentas de correo, almacenamiento en red, copias de respaldo automatizadas y seguridad. La figura del curso agrega estos:

| Servicio | En qué consiste (complemento) |
|---|---|
| **Alojamiento web** | Guardar y publicar sitios web en servidores del ISP |
| **Alojamiento FTP** | Ofrecer servidores para transferir archivos |
| **Alojamiento de aplicaciones y medios** | Ejecutar aplicaciones y distribuir contenido desde el ISP |
| **Coubicación de equipos** | Instalar equipos propios del cliente en las instalaciones del ISP |
| **POP** (punto de presencia) de acceso a Internet | Lugar donde los clientes se conectan a la red del ISP |
| **Voz sobre IP** | Llamadas de voz a través de la red IP |
| **Soporte técnico** | Asistencia a los clientes |

## La red troncal de Internet

Cada ISP se conecta con otros ISP, y juntos forman la red que une a los usuarios de todo el mundo. Es la forma concreta de la "red de redes" vista en el [módulo 1](../modulo-01-mundo-conectado/01-tipos-de-red.md#internet).

- **Organización:** los ISP se conectan de manera jerárquica, para que el tráfico tome generalmente el camino más corto.
- **Red troncal** (*backbone*): enlaces de alta velocidad que conectan las redes de los proveedores en las principales áreas metropolitanas del mundo.
- **Medio principal:** la fibra óptica, bajo tierra para unir ciudades de un continente y bajo el mar para unir continentes, países y ciudades.
- **Equipos:** switches y routers de alto costo que dirigen la información entre los hosts de origen y destino.

> **Nota de precisión.** "El camino más corto" es una simplificación. En la práctica, la ruta entre proveedores también depende de sus acuerdos comerciales y políticas.

## Cómo conectar una red doméstica

| | Conexión directa | Con router integrado |
|---|---|---|
| **Esquema** | PC → módem → ISP | Varias PC → router → módem → ISP |
| **Equipos conectados** | Uno | Varios, por cable o Wi-Fi |
| **Seguridad** | La computadora queda **sin protección** en Internet | Protege a los hosts internos |
| **Recomendación** | No debería utilizarse | Opción segura y la más común |

```mermaid
flowchart LR
    A[PC 1] --- R["Router integrado<br/>switch + AP + seguridad"]
    B[PC 2] --- R
    C[PC 3] --- R
    R --- M[Módem] --- I((ISP))
```

El router inalámbrico integrado aporta:

- un **switch** para conectar los hosts cableados
- un **AP inalámbrico** para conectar los hosts inalámbricos
- la **información de direccionamiento IP** para los clientes
- **seguridad** para los hosts internos

> **Complemento.** El **módem** adapta la señal del proveedor a una que puedan usar los equipos de la red. El **router** conecta la red local con la del ISP. Son funciones distintas, aunque muchos proveedores entregan un solo aparato que cumple ambas.

## Conexiones más comunes: cable y DSL

La mayoría de los usuarios domésticos no se conectan a su proveedor con fibra óptica. Los dos métodos más comunes, según el curso, son cable y DSL.

> **Complemento.** Esto varía mucho según el país y el año. En muchas zonas la fibra hasta el hogar ya es habitual.

| | Cable | DSL (línea de suscriptor digital) |
|---|---|---|
| **Proveedor habitual** | Televisión por cable | Compañía telefónica |
| **Medio** | Cable coaxial, el mismo de la TV | Línea telefónica |
| **Módem** | Separa los datos de las otras señales del cable | Separa la señal DSL de la telefónica |
| **Salida del módem** | Ethernet, a un host o a una LAN | Ethernet, a un host o a una LAN |
| **Siempre activa** | Sí | Sí |
| **Ancho de banda** | Elevado | Elevado, según la línea y la distancia |

### Los tres canales de DSL

| Canal | Uso | Velocidad |
|---|---|---|
| 1. Voz | Llamadas telefónicas, sin desconectarse de Internet | No aplica |
| 2. Descarga | Recibir información | Más rápido |
| 3. Subida | Enviar información | Generalmente algo más lento que el de descarga |

La calidad y la velocidad dependen sobre todo de dos factores: la **calidad de la línea telefónica** y la **distancia a la oficina central** de la compañía. A mayor distancia, menor velocidad.

## Otras opciones

### Red celular

Usa la red de telefonía móvil, así que funciona donde haya cobertura.

- **Ventaja:** sirve en zonas sin otra conectividad y para personas en movimiento.
- **Límite:** el rendimiento depende del teléfono y de la torre a la que se conecta.
- **Desventaja:** el proveedor suele medir el consumo y puede cobrar lo que exceda el plan.

> **Nota de precisión.** El curso dice que se cobra el "ancho de banda" excedente. Lo que se mide en un plan de datos es el **volumen transferido** (por ejemplo, en GB), no el [ancho de banda](../modulo-01-mundo-conectado/05-ancho-de-banda-y-rendimiento.md#ancho-de-banda), que es una capacidad por segundo.

### Satélite

Conecta una antena parabólica y un módem satelital con el proveedor a través de un satélite.

- **Ventaja:** buena opción donde no hay DSL ni cable.
- **Requisito:** línea de visión despejada hasta el satélite. Puede no servir en zonas boscosas o con obstrucciones.
- **Velocidad:** varía según el contrato, pero suele ser buena.
- **Costo:** equipos e instalación pueden ser caros. Luego se paga una tarifa mensual, módica según el curso.

### Acceso telefónico (*dial-up*)

Usa cualquier línea telefónica y un módem que llama al número de acceso del ISP.

- **Ventaja:** es económico y útil para conectarse durante un viaje.
- **Desventaja:** su bajo ancho de banda no alcanza para transferencias grandes.
- **Recomendación:** solo cuando no haya opciones más veloces.

### Fibra óptica directa

En áreas metropolitanas, muchos departamentos y oficinas pequeñas se conectan directamente por fibra. Permite mayor ancho de banda y más servicios, como Internet, teléfono y TV.

> **Nota de precisión.** En el material, este párrafo aparece bajo el título "Conexión satelital", pero describe **fibra óptica**. Parece un error de etiquetado.

## Comparación general

| Opción | Medio | Punto fuerte | Limitación principal |
|---|---|---|---|
| **Cable** | Coaxial | Siempre activa, ancho de banda elevado | Requiere red de TV por cable (complemento) |
| **DSL** | Línea telefónica | Siempre activa, permite llamar a la vez | Pierde velocidad con la distancia |
| **Celular** | Ondas de radio | Movilidad | Consumo medido y dependencia de la cobertura |
| **Satélite** | Ondas de radio | Llega a zonas sin otras opciones | Línea de visión y costo inicial |
| **Dial-up** | Línea telefónica | Económica | Ancho de banda muy bajo |
| **Fibra óptica** | Fibra óptica | Mayor ancho de banda y más servicios | Disponible sobre todo en áreas metropolitanas |

Las opciones reales dependen de la **ubicación geográfica** y de los proveedores disponibles.

## Repaso rápido

- El ISP une la red doméstica con Internet, y los ISP se conectan entre sí.
- La red troncal usa principalmente fibra óptica, terrestre y submarina.
- Conviene conectarse mediante un router, no directamente al módem.
- Cable y DSL son conexiones siempre activas. DSL depende de la distancia a la oficina central.
- Celular y satélite son útiles donde no llegan otras opciones.

---

[← Anterior: Componentes de la red](03-componentes-de-red.md) · [Índice y autoevaluación del módulo](README.md) · [Glosario](../referencias/glosario.md)

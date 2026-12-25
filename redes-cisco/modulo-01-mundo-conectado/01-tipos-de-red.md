# 1.1 Tipos de red: Internet y redes locales

[← Índice del módulo](README.md) · [Siguiente: Dispositivos conectados →](02-dispositivos-conectados.md)

> **Secciones del curso:** 1.1.1 a 1.1.4
> **Objetivo:** explicar el concepto de red.

## ¿Qué es una red?

Una **red** es un conjunto de dispositivos conectados entre sí para intercambiar información y compartir recursos. Puede ser tan simple como dos computadoras o tan grande como una que conecta cientos de miles de dispositivos.

> **Complemento.** El material no da una definición formal de red. La anterior resume lo que describen estas secciones.

Para que haya comunicación no alcanza con la conexión física. Los dispositivos también deben seguir las mismas reglas: los **protocolos**. El video de bienvenida (Rick Graziani) lo explica con dos analogías:

- **Un lenguaje común.** Los protocolos son el idioma que permite comunicarse con cualquiera, sea un vecino o alguien al otro lado del mundo.
- **Un rompecabezas.** Al principio los protocolos y procesos parecen piezas sueltas. A medida que se avanza, encajan y forman la imagen completa.

## Internet

### Qué es

**Internet** es una colección mundial de redes interconectadas que colaboran para intercambiar información mediante **estándares comunes**. El nombre proviene de *internetwork* (interconexión de redes).

Solemos imaginarla como un "lugar" sin forma al que se va a buscar o compartir información. En realidad se apoya en conexiones físicas concretas:

- cables telefónicos
- cables de fibra óptica
- transmisiones inalámbricas
- enlaces satelitales

### Por qué se la llama "red de redes"

Internet está compuesta por miles de redes locales conectadas entre sí. Todo lo que se usa en línea (redes sociales, juegos multijugador, correo electrónico) está en algún punto de ella: cada destino se conecta a una red local que envía y recibe información a través de Internet.

```mermaid
flowchart LR
    A[Red doméstica] --- I((Internet))
    B[Red SOHO] --- I
    C[Red empresarial] --- I
    D[Red de un servicio en línea] --- I
```

### A quién pertenece

**A nadie en particular**: ninguna persona o grupo es su dueño. Funciona porque las redes que la forman cooperan y respetan los mismos estándares.

### Para qué se usa

| Uso | Qué permite |
|---|---|
| Dispositivos móviles | Recibir noticias y correos, enviar mensajes de texto |
| Videoconferencias | Conectar al instante a personas de todo el mundo |
| Telefonía | Compartir voz, texto e imágenes a nivel global |
| Juegos en línea | Conectar a miles de jugadores |

## Redes locales

### Clasificación por tamaño

| Tipo | Alcance | Uso típico |
|---|---|---|
| **Doméstica pequeña** | Unas pocas computadoras | Conectarlas entre sí y a Internet |
| **SOHO** (*Small Office/Home Office*) | Oficina pequeña, doméstica o remota | Conectarse a una red corporativa o acceder a recursos compartidos centralizados |
| **Mediana a grande** | Muchas ubicaciones, con cientos o miles de hosts | Corporaciones y escuelas |
| **Mundial** | Cientos de millones de computadoras | Internet |

> **Complemento.** Un **host** es un dispositivo final conectado a la red, como una computadora, un teléfono o una impresora. El curso lo define en el módulo 2: ver [Componentes de la red](../modulo-02-componentes-y-conexiones/03-componentes-de-red.md#dispositivos-finales).

> **Nota de precisión.** La cifra "cientos de millones de computadoras" es la del curso. Si se cuentan todos los dispositivos conectados, y no solo las computadoras, el orden actual es de miles de millones.

### Para qué sirve cada una

**En una red SOHO**, unos pocos usuarios locales comparten recursos como impresoras, documentos, imágenes y música.

**En una empresa**, la red permite:

- publicitar y vender productos
- hacer pedidos de insumos
- comunicarse con los clientes
- consolidar la información en **servidores de red** y acceder a ella

La comunicación por red suele ser más eficaz y económica que el correo postal o las llamadas de larga distancia. Además es rápida, gracias al correo electrónico y la mensajería instantánea.

Tanto las redes SOHO como las empresariales suelen ofrecer una **conexión compartida a Internet**: varios dispositivos usan un mismo acceso.

## Conceptos que suelen confundirse

| Concepto | Diferencia clave |
|---|---|
| **Red local** e **Internet** | La red local une los dispositivos de un sitio u organización. Internet une esas redes entre sí. |
| **internetwork** e **Internet** | *Internetwork* es cualquier conjunto de redes interconectadas. Internet es la internetwork mundial. |

> **Complemento.** Internet tampoco es lo mismo que la **Web**. La Web (páginas y sitios) es uno de los servicios que funcionan sobre Internet, igual que el correo o los juegos en línea.

## Repaso rápido

- Una red conecta dispositivos para intercambiar información y compartir recursos.
- Los protocolos y estándares son el idioma común que hace posible la comunicación.
- Internet es una red de redes, sin dueño y basada en estándares comunes.
- Las redes van desde dos computadoras hasta el alcance mundial.

---

[← Índice del módulo](README.md) · [Siguiente: Dispositivos conectados →](02-dispositivos-conectados.md) · [Glosario](../referencias/glosario.md)

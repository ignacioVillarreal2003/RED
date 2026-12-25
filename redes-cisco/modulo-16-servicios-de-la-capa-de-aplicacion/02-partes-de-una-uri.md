# 16.1.3 Partes de una URI

[← Anterior: Interacción cliente-servidor](01-interaccion-cliente-servidor.md) · [Índice del módulo](README.md) · [Siguiente: Sistema de nombres de dominio →](03-sistema-de-nombres-de-dominio.md)

> **Sección del curso:** 16.1.3
> **Objetivo:** identificar las partes de una URI.

Una **URI** es una cadena de caracteres que identifica un recurso de red. Tiene dos especializaciones:

- **URN:** nombra el recurso, sin indicar el protocolo.
- **URL:** indica dónde está y cómo llegar.

Ejemplo: `https://www.example.com/author/book.html#page155`

| Parte | En el ejemplo |
|---|---|
| Protocolo o esquema | https |
| Nombre de host | www.example.com |
| Ruta y nombre de archivo | /author/book.html |
| Fragmento | #page155 |

También hay URL con otros protocolos, como `sftp://sftp.example.com`.

> **Nota de precisión.** El curso llama URN a `www.example.com/author/book.html`. Según el estándar, una URN empieza con `urn:`, como `urn:isbn:9780131103627`. Una URL sin el esquema no es una URN.

> **Complemento.** El fragmento no se envía al servidor. Lo usa el navegador para ir a una parte de la página.

## Repaso rápido

- URI identifica. URL, además, indica cómo llegar.

---

[← Anterior: Interacción cliente-servidor](01-interaccion-cliente-servidor.md) · [Siguiente: Sistema de nombres de dominio →](03-sistema-de-nombres-de-dominio.md) · [Glosario del módulo](../referencias/glosario-modulo-16.md)

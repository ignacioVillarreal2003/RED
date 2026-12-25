# 16.4.1 y 16.4.2 HTTP y HTML

[← Anterior: Sistema de nombres de dominio](03-sistema-de-nombres-de-dominio.md) · [Índice del módulo](README.md) · [Siguiente: Transferencia de archivos →](05-transferencia-de-archivos.md)

> **Secciones del curso:** 16.4.1 y 16.4.2
> **Objetivo:** describir HTTP y HTML.

- **HTTP:** las reglas con las que el navegador pide una página y el servidor la envía.
- **HTML:** el lenguaje de etiquetas con el que está escrita. Le indica al navegador cómo mostrarla.

1. El cliente usa DNS para obtener la dirección del servidor.
2. Envía una solicitud HTTP al puerto 80.
3. El servidor envía la página HTML.
4. El navegador interpreta el HTML y la muestra.

## HTTPS

HTTP no es seguro: otros pueden leer lo que se transmite. HTTPS lo combina con un transporte seguro y usa el puerto 443. La dirección empieza con `https`.

> **Nota de precisión.** La traducción dice que «las solicitudes de HTTP se envían al puerto 443». Se refiere a las de HTTPS.

> **Nota de precisión.** HTTPS protege la comunicación, pero no garantiza que el sitio sea honesto. Un sitio falso también puede usarlo.

## Repaso rápido

- HTTP transporta; HTML describe la página.
- HTTPS cifra y usa el puerto 443.

---

[← Anterior: Sistema de nombres de dominio](03-sistema-de-nombres-de-dominio.md) · [Siguiente: Transferencia de archivos →](05-transferencia-de-archivos.md) · [Glosario del módulo](../referencias/glosario-modulo-16.md)

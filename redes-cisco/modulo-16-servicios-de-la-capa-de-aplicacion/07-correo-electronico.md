# 16.7.1 y 16.7.2 Correo electrónico

[← Anterior: Telnet y SSH](06-telnet-y-ssh.md) · [Índice del módulo](README.md) · [Siguiente: Mensajería y voz →](08-mensajeria-y-voz.md)

> **Secciones del curso:** 16.7.1 y 16.7.2
> **Objetivo:** describir los protocolos de correo.

Cada usuario tiene un buzón en un servidor, con el formato `usuario@empresa.dominio`. Lo lee con un cliente de correo o desde un sitio web.

| Protocolo | Puerto | Función |
|---|---|---|
| SMTP | 25 | Enviar: del cliente a su servidor y entre servidores |
| POP3 | 110 | Descargar. De manera predeterminada, el mensaje no queda en el servidor |
| IMAP4 | 143 | Leer. El mensaje queda en el servidor hasta que se elimina |

## El recorrido

1. El emisor envía el mensaje a su servidor por SMTP.
2. Si el buzón es de otro servidor, lo reenvía también por SMTP.
3. El servidor del destinatario lo guarda.
4. El destinatario lo lee con IMAP o POP3.

> **Complemento.** Esos puertos no cifran por sí solos. Hoy los clientes suelen enviar por el 587 o el 465 y leer por el 993 (IMAP) o el 995 (POP3). El 25 se usa sobre todo entre servidores.

## Repaso rápido

- SMTP envía. POP3 e IMAP reciben.
- POP3 descarga; IMAP conserva en el servidor.

---

[← Anterior: Telnet y SSH](06-telnet-y-ssh.md) · [Siguiente: Mensajería y voz →](08-mensajeria-y-voz.md) · [Glosario del módulo](../referencias/glosario-modulo-16.md)

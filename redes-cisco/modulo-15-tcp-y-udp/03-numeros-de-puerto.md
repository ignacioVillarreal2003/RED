# 15.2.1 y 15.2.2 Números de puerto

[← Anterior: Cómo trabaja TCP](02-como-trabaja-tcp.md) · [Índice del módulo](README.md) · [Siguiente: Sockets y netstat →](04-sockets-y-netstat.md)

> **Secciones del curso:** 15.2.1 y 15.2.2
> **Objetivo:** explicar cómo usan los puertos TCP y UDP.

Un **puerto** es un identificador numérico dentro de cada segmento. Permite seguir varias conversaciones a la vez entre clientes y servidores.

- El **servidor** escucha en un puerto fijo para cada servicio.
- El **cliente** ya sabe a qué puerto dirigirse y elige al azar un puerto de origen.
- En la respuesta, los dos puertos se intercambian.

| Mensaje del ejemplo | Puerto de origen | Puerto de destino |
|---|---|---|
| Solicitud web | 5305 | 80 |
| Respuesta web | 80 | 5305 |
| Solicitud FTP | 5307 | 21 |
| Respuesta FTP | 21 | 5307 |

## Categorías

| Categoría | Rango | Uso |
|---|---|---|
| Conocidos | 1 a 1023 | Destino de aplicaciones comunes |
| Registrados | 1024 a 49151 | Aplicaciones específicas; origen o destino |
| Privados | 49152 a 65535 | Con frecuencia, puertos de origen |

## Algunos puertos conocidos

| Puerto | Transporte | Protocolo de aplicación |
|---|---|---|
| 20 | TCP | FTP, datos |
| 21 | TCP | FTP, control |
| 22 | TCP | SSH |
| 23 | TCP | Telnet |
| 25 | TCP | SMTP |
| 53 | UDP, TCP | DNS |
| 67 | UDP | DHCP, servidor |
| 68 | UDP | DHCP, cliente |
| 69 | UDP | TFTP |
| 80 | TCP | HTTP |
| 110 | TCP | POP3 |
| 143 | TCP | IMAP |
| 161 | UDP | SNMP |
| 443 | TCP | HTTPS |

> **Nota de precisión.** El curso dice que la comunicación entre dos servidores DNS siempre usa TCP. Eso vale para copiar una zona completa de un servidor a otro. Las consultas comunes entre servidores suelen usar UDP.

> **Nota de precisión.** La asignación de puertos la lleva IANA, una función que hoy depende de ICANN. El puerto 0 existe, pero está reservado.

> **Complemento.** El rango que usa cada sistema para los puertos de origen varía. Windows actual usa de 49152 a 65535 y Linux, por lo general, de 32768 a 60999.

## Repaso rápido

- El puerto de destino indica el servicio. El de origen, a qué programa devolver la respuesta.

---

[← Anterior: Cómo trabaja TCP](02-como-trabaja-tcp.md) · [Siguiente: Sockets y netstat →](04-sockets-y-netstat.md) · [Glosario del módulo](../referencias/glosario-modulo-15.md)

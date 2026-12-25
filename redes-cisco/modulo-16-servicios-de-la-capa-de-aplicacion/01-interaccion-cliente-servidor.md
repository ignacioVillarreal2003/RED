# 16.1.1, 16.1.2, 16.1.4 y 16.2.1 Interacción cliente-servidor

[Índice del módulo](README.md) · [Siguiente: Partes de una URI →](02-partes-de-una-uri.md)

> **Secciones del curso:** 16.1.1, 16.1.2, 16.1.4 y 16.2.1
> **Objetivo:** explicar la interacción entre el cliente y el servidor, y reconocer los servicios comunes.

Un **servidor** es un host con software que ofrece información o servicios a otros hosts. Un **cliente** usa software que los solicita. Una misma PC puede ejecutar varios clientes a la vez.

| Tipo de servidor | Software del cliente |
|---|---|
| Correo electrónico | Microsoft Outlook |
| Web | Chrome, Firefox |
| Archivos | Explorador de archivos de Windows |

## Una solicitud web, paso a paso

El cliente quiere abrir www.learnip.com.

1. Consulta a DNS y obtiene la dirección 172.16.10.50.
2. Abre una conexión TCP con el puerto 80 del servidor.
3. Envía la solicitud de la página.
4. El servidor responde al puerto de origen del cliente.

| Mensaje | Origen | Destino |
|---|---|---|
| Solicitud | 192.168.10.15:5507 | 172.16.10.50:80 |
| Respuesta | 172.16.10.50:80 | 192.168.10.15:5507 |

Los routers y firewalls reconocen con esos datos qué paquetes son de la misma conversación. En el video de Packet Tracer se ve lo mismo, con el servidor en 172.33.100.50.

> **Nota de precisión.** La transcripción dice que el puerto aleatorio está «abajo de 1024». Debe ser mayor que 1023, como el 5507 del ejemplo. También llama «zócalo» al socket.

## Servicios comunes

| Protocolo | Para qué se usa |
|---|---|
| DNS | Traducir nombres de dominio a direcciones IP |
| SSH | Acceder de forma remota a servidores y dispositivos de red |
| SMTP | Enviar correo, del cliente al servidor y entre servidores |
| POP | Recuperar correo de un servidor |
| IMAP | Recuperar correo de un servidor |
| DHCP | Configurar direcciones IP automáticamente |
| HTTP | Solicitar y transferir páginas web |
| FTP | Transferir archivos entre sistemas |

> **Nota de precisión.** La tabla del curso describe a DNS como el que «recupera los mensajes de correo electrónico». Es un error: esa función es de POP e IMAP.

## Repaso rápido

- El cliente solicita y el servidor responde.
- Primero DNS, después TCP, después la solicitud.

---

[Siguiente: Partes de una URI →](02-partes-de-una-uri.md) · [Glosario del módulo](../referencias/glosario-modulo-16.md)

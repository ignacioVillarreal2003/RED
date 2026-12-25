# Módulo 16: Servicios de la capa de aplicación

[← Módulo 15](../modulo-15-tcp-y-udp/README.md) · [Índice del curso](../README.md) · [Glosario del módulo](../referencias/glosario-modulo-16.md)

> **Objetivo del módulo:** explicar la función de los servicios comunes de la capa de aplicación.

## Por qué importa

Kishori abre el archivo de un paciente, como tantas veces, y se pregunta de dónde viene. Casi siempre que buscas algo que no está en tu computadora, eres un cliente que se lo pide a un servidor.

## Contenido

| Documento | Secciones | Qué se aprende |
|---|---|---|
| [1. Interacción cliente-servidor](01-interaccion-cliente-servidor.md) | 16.1.1, 16.1.2, 16.1.4 y 16.2.1 | Quién pide, quién responde y con qué servicio |
| [2. Partes de una URI](02-partes-de-una-uri.md) | 16.1.3 | Qué dice cada trozo de una dirección |
| [3. Sistema de nombres de dominio](03-sistema-de-nombres-de-dominio.md) | 16.3.1, 16.3.2 y 16.3.3 | Cómo se traduce un nombre |
| [4. HTTP y HTML](04-http-y-html.md) | 16.4.1 y 16.4.2 | Cómo se pide y se muestra una página |
| [5. Transferencia de archivos](05-transferencia-de-archivos.md) | 16.5.1 y 16.5.2 | Las dos conexiones de FTP |
| [6. Telnet y SSH](06-telnet-y-ssh.md) | 16.6.1, 16.6.2 y 16.6.3 | Cómo administrar un equipo a distancia |
| [7. Correo electrónico](07-correo-electronico.md) | 16.7.1 y 16.7.2 | El recorrido de un correo |
| [8. Mensajería y voz](08-mensajeria-y-voz.md) | 16.7.3 y 16.7.4 | Chats y llamadas por la red |

## Autoevaluación

> **Complemento.** Estas preguntas no son del curso. Se basan en el contenido del módulo.

**1. ¿Qué ocurre antes de que el navegador pida una página?**

<details><summary>Ver respuesta</summary>

Consulta a DNS para obtener la dirección IP y abre una conexión TCP con el servidor.

</details>

**2. ¿Cuál es la diferencia entre HTTP y HTML?**

<details><summary>Ver respuesta</summary>

HTTP es el protocolo que transporta la página. HTML es el lenguaje con el que está escrita.

</details>

**3. ¿Por qué se prefiere SSH a Telnet?**

<details><summary>Ver respuesta</summary>

Porque SSH cifra la sesión. Con Telnet, cualquiera que capture el tráfico puede leer la contraseña.

</details>

**4. Lees el correo en la PC y en el teléfono. ¿Conviene POP3 o IMAP?**

<details><summary>Ver respuesta</summary>

IMAP, porque conserva los mensajes en el servidor y los dos dispositivos muestran lo mismo.

</details>

## Material no incluido

- Las figuras y animaciones llegaron solo como texto y los videos, como transcripción.
- Del verificador de sintaxis de nslookup llegó solo la primera instrucción.
- El material termina en la sección 16.7.4. Si el módulo tiene una práctica, un resumen o un cuestionario final, falta agregarlos.

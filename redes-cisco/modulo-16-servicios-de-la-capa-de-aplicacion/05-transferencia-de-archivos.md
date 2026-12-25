# 16.5.1 y 16.5.2 Transferencia de archivos

[← Anterior: HTTP y HTML](04-http-y-html.md) · [Índice del módulo](README.md) · [Siguiente: Telnet y SSH →](06-telnet-y-ssh.md)

> **Secciones del curso:** 16.5.1 y 16.5.2
> **Objetivo:** describir FTP.

**FTP** permite subir y descargar archivos, y también borrarlos o cambiarles el nombre en el servidor. Usa dos conexiones:

| Conexión | Puerto del servidor | Para qué |
|---|---|---|
| Control | TCP 21 | Órdenes: iniciar sesión, listar, descargar |
| Datos | TCP 20 | El contenido de los archivos |

En el video, FileZilla se conecta a ftp.cdc.gov con el usuario `anonymous`, sin contraseña, y descarga un archivo de bienvenida.

> **Nota de precisión.** El texto y la figura describen dos modos distintos. En el **activo**, el servidor abre la conexión de datos desde su puerto 20. En el **pasivo**, la abre el cliente hacia un puerto alto que le indica el servidor. La figura muestra el pasivo, que es el más usado porque los firewalls suelen bloquear conexiones entrantes.

> **Nota de precisión.** Los navegadores actuales ya no incluyen un cliente FTP. Además, FTP no cifra ni la contraseña ni los archivos. Para eso se usan SFTP o FTPS.

## Repaso rápido

- Una conexión para las órdenes y otra para los datos.

---

[← Anterior: HTTP y HTML](04-http-y-html.md) · [Siguiente: Telnet y SSH →](06-telnet-y-ssh.md) · [Glosario del módulo](../referencias/glosario-modulo-16.md)

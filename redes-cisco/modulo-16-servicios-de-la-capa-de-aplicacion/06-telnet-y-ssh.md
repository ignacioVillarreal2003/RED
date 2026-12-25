# 16.6.1, 16.6.2 y 16.6.3 Telnet y SSH

[← Anterior: Transferencia de archivos](05-transferencia-de-archivos.md) · [Índice del módulo](README.md) · [Siguiente: Correo electrónico →](07-correo-electronico.md)

> **Secciones del curso:** 16.6.1, 16.6.2 y 16.6.3
> **Objetivo:** describir el acceso remoto con Telnet y SSH.

Los dos permiten usar la línea de comandos de otro equipo como si se estuviera frente a él. Esa sesión se llama **terminal virtual** (vty).

| | Telnet | SSH |
|---|---|---|
| Puerto | TCP 23 | TCP 22 |
| Cifrado | No, todo viaja como texto normal | Sí |
| Autenticación | Básica | Más sólida |
| Uso recomendado | Solo prácticas | Siempre que sea posible |

En el video se usa Tera Term para conectarse por SSH a un servidor de un colegio, a kilómetros de distancia.

En la figura de seguridad, con Telnet el atacante lee el usuario `cisco` y la contraseña `cisco123`. Con SSH también captura los datos, pero no los entiende.

> **Nota de precisión.** SSH no es una versión de Telnet. Es otro protocolo, creado para reemplazarlo.

> **Complemento.** La primera vez, SSH muestra la huella de la clave del servidor. Conviene verificarla: si cambia sin motivo, podría ser otro equipo.

## Repaso rápido

- Telnet se puede leer; SSH no.

---

[← Anterior: Transferencia de archivos](05-transferencia-de-archivos.md) · [Siguiente: Correo electrónico →](07-correo-electronico.md) · [Glosario del módulo](../referencias/glosario-modulo-16.md)

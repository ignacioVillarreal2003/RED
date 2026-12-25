# 15.2.3 y 15.2.4 Sockets y netstat

[← Anterior: Números de puerto](03-numeros-de-puerto.md) · [Índice del módulo](README.md)

> **Secciones del curso:** 15.2.3 y 15.2.4
> **Objetivo:** identificar cada conexión y revisar las que están activas.

Un **socket** es la combinación de una dirección IP y un número de puerto. El del cliente y el del servidor forman un **par de sockets**.

| | Ejemplo |
|---|---|
| Socket del cliente | 192.168.1.5:1099 |
| Socket del servidor web | 192.168.1.7:80 |
| Par de sockets | 192.168.1.5:1099, 192.168.1.7:80 |

## La figura del curso

Una PC pide a la vez FTP y web al mismo servidor. Las direcciones MAC e IP son iguales en los dos casos. Solo cambian los puertos.

| | Conexión FTP | Conexión web |
|---|---|---|
| MAC de destino | 00-07-E9-42-AC-28 | 00-07-E9-42-AC-28 |
| MAC de origen | 00-07-E9-63-CE-53 | 00-07-E9-63-CE-53 |
| IP de origen | 192.168.1.5 | 192.168.1.5 |
| IP de destino | 192.168.1.7 | 192.168.1.7 |
| Puerto de origen | 1305 | 1099 |
| Puerto de destino | 21 | 80 |

El puerto de origen funciona como dirección de retorno hacia la aplicación que hizo la solicitud.

## netstat

Muestra las conexiones TCP activas del equipo: protocolo, dirección local, dirección externa y estado. Sirve para detectar conexiones que nadie reconoce, que pueden ser una amenaza.

```
C:\> netstat

Active Connections

  Proto Local Address           Foreign Address             State
  TCP   192.168.1.124:3126      192.168.0.2:netbios-ssn     ESTABLISHED
  TCP   192.168.1.124:3158      207.138.126.152:http        ESTABLISHED
  TCP   192.168.1.124:3159      207.138.126.169:http        ESTABLISHED
  TCP   192.168.1.124:3161      sc.msn.com:http             ESTABLISHED
  TCP   192.168.1.124:3166      www.cisco.com:http          ESTABLISHED
```

De forma predeterminada intenta mostrar nombres. Con `-n` muestra las direcciones y los puertos como números.

> **Complemento.** `-a` agrega los puertos que están a la escucha y `-o`, el número del proceso. Una conexión desconocida no siempre es peligrosa: conviene averiguar primero qué programa la abrió.

## Repaso rápido

- IP más puerto: socket. Dos sockets: una conexión.

---

[← Anterior: Números de puerto](03-numeros-de-puerto.md) · [Glosario del módulo](../referencias/glosario-modulo-15.md)

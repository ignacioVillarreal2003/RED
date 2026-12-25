# 7.1.1 La trama de Ethernet

[← Anterior: Encapsulación](01-encapsulacion.md) · [Índice del módulo](README.md) · [Siguiente: Switches Ethernet →](03-switches-ethernet.md)

> **Sección del curso:** 7.1.1
> **Objetivo:** describir los campos de una trama de Ethernet.

## Ethernet, NIC y dirección MAC

Ethernet es la tecnología más usada en redes de área local. Comunica una **tarjeta de red (NIC) con otra, en la misma red**. Cada NIC Ethernet tiene una dirección única integrada, la **dirección MAC** (control de acceso al medio).

> **Nota de precisión.** El curso la describe como permanente. Viene de fábrica en la tarjeta, pero el sistema operativo puede usar otra. Los teléfonos actuales suelen usar una aleatoria en cada red Wi-Fi.

## Campos

| Campo | Bytes | Función |
|---|---|---|
| **Preámbulo** | 7 | Sincroniza la NIC receptora con los bits que llegan |
| **Delimitador de inicio de trama** (SFD) | 1 | Avisa que a continuación empieza la información de la trama |
| **MAC de destino** | 6 | La NIC a la que va la trama en esta red |
| **MAC de origen** | 6 | La NIC que originó la trama |
| **Longitud o tipo** | 2 | La longitud de los datos, o qué son: IPv4, IPv6 |
| **Datos** | 46 a 1500 | El paquete encapsulado, también llamado carga útil |
| **FCS** | 4 | Secuencia de verificación de trama: permite detectar errores |

Para pasar de bytes a bits se multiplica por ocho.

> **Complemento.** Los números de bytes estaban en la figura del video y no en el texto recibido. Los de la tabla son los del estándar Ethernet. El tamaño de una trama va de 64 a 1518 bytes, sin contar el preámbulo ni el SFD.

A Ethernet no le importa qué clase de datos lleva: los entrega de una NIC a otra.

## Repaso rápido

- La trama lleva primero la MAC de destino y después la de origen.
- El campo tipo indica qué hay en los datos.
- La FCS sirve para verificar errores.

---

[← Anterior: Encapsulación](01-encapsulacion.md) · [Siguiente: Switches Ethernet →](03-switches-ethernet.md) · [Glosario del módulo](../referencias/glosario-modulo-07.md)

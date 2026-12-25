# Módulo 4: Crear una red doméstica

[← Módulo 3](../modulo-03-redes-inalambricas-moviles/README.md) · [Índice del curso](../README.md) · [Glosario](../referencias/glosario.md)

> **Objetivo del módulo:** configurar un router inalámbrico integrado y un cliente inalámbrico para conectarse de forma segura a Internet.

## Por qué importa

Kishori mira una película en su tableta y solo sabe que la conexión viene de "esa caja" de la sala. Su hijo Shridhar le explica que es un router doméstico. Como ella no lo sabía, probablemente nunca cambió la contraseña predeterminada, así que Shridhar entra al router y hace ajustes para proteger la red.

## Contenido

| Documento | Secciones | Qué se aprende |
|---|---|---|
| [1. Componentes de una red doméstica](01-componentes-red-domestica.md) | 4.1.1 a 4.1.3 | Módem, router, puertos y dispositivos |
| [2. Tecnologías de red en el hogar](02-tecnologias-del-hogar.md) | 4.2.1 y 4.2.2 | Bandas inalámbricas, Ethernet y tipos de cable |
| [3. Estándares Wi-Fi](03-estandares-wifi.md) | 4.3.1 y 4.3.2 | IEEE 802.11, modo de red y SSID |
| [4. Configurar un router doméstico](04-configurar-router.md) | 4.4.1 y 4.4.2 | Conexión inicial, decisiones y seguridad |
| [5. Práctica en Packet Tracer](05-practica-packet-tracer.md) | 4.4.3 | Red doméstica completa, paso a paso |

## Autoevaluación

> **Complemento.** Estas preguntas no son del curso. Se basan en el contenido del módulo.

**1. ¿Qué diferencia hay entre el módem y el router?**

<details><summary>Ver respuesta</summary>

El módem convierte las señales del proveedor. El router conecta la red local con la red del proveedor.

</details>

**2. Una PC por cable y un teléfono por Wi-Fi usan el mismo router. ¿Están en la misma red?**

<details><summary>Ver respuesta</summary>

Sí, en la configuración predeterminada. Solo el puerto de Internet está en una red diferente.

</details>

**3. Un dispositivo antiguo que solo admite 802.11g no se conecta. ¿Qué se puede revisar?**

<details><summary>Ver respuesta</summary>

El modo de red. Si el router acepta solo estándares más nuevos, hay que habilitar el modo mixto o heredado.

</details>

**4. ¿Alcanza con ocultar el SSID para proteger una red?**

<details><summary>Ver respuesta</summary>

No. Hay que usar el cifrado más sólido disponible.

</details>

**5. ¿Qué función cumplen la IEEE y la Wi-Fi Alliance?**

<details><summary>Ver respuesta</summary>

La IEEE crea los estándares 802.11. La Wi-Fi Alliance prueba los dispositivos de distintos fabricantes.

</details>

**6. ¿Por qué no conviene que el SSID incluya el modelo del router?**

<details><summary>Ver respuesta</summary>

Porque la configuración predeterminada y las debilidades conocidas de ese modelo se encuentran fácilmente en Internet.

</details>

**7. ¿A qué dirección se entra para configurar el router desde un navegador?**

<details><summary>Ver respuesta</summary>

A la de la puerta de enlace predeterminada. En la práctica es `192.168.0.1`, aunque puede variar en otros routers.

</details>

## Material no incluido

- Las figuras y capturas llegaron solo como texto. Los diagramas de estos apuntes son propios.
- La práctica se documenta a partir del video. No se recibió el archivo de la actividad de Packet Tracer.
- El material recibido termina en la sección 4.4.3. Si el módulo tiene más actividades, un resumen o un cuestionario final, falta agregarlos.
- La configuración del router se hace desde una página web. Este módulo no contiene comandos de Cisco IOS.

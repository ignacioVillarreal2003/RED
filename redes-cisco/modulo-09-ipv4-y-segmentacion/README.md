# Módulo 9: IPv4 y segmentación de redes

[← Módulo 8](../modulo-08-protocolo-de-internet/README.md) · [Índice del curso](../README.md) · [Glosario del módulo](../referencias/glosario-modulo-09.md)

> **Objetivo del módulo:** explicar cómo se utilizan las direcciones IPv4 en la comunicación y la segmentación de la red.

## Por qué importa

Kishori tiene una paciente nueva, Divya, que habla telugu y tiene un inglés limitado. Quiere preguntar por correo a las enfermeras del próximo turno si alguna habla ese idioma. Un único mensaje para varias destinatarias específicas es una **multidifusión**. Las direcciones IPv4 también distinguen entre hablarle a uno, a todos o a un grupo.

## Contenido

| Documento | Secciones | Qué se aprende |
|---|---|---|
| [1. Unidifusión, difusión y multidifusión](01-unidifusion-difusion-y-multidifusion.md) | 9.1.1 a 9.1.6 | A quién va dirigido un paquete |
| [2. Direcciones públicas y privadas](02-direcciones-publicas-y-privadas.md) | 9.2.1 y 9.2.2 | Rangos privados y NAT |
| [3. Direcciones de uso especial](03-direcciones-de-uso-especial.md) | 9.2.4 | Bucle invertido y enlace local |
| [4. Clases y asignación de direcciones](04-clases-y-asignacion.md) | 9.2.5 y 9.2.6 | Clases A, B y C, IANA y RIR |
| [5. Dominios de difusión](05-dominios-de-difusion.md) | 9.3.1 a 9.3.3 | Hasta dónde llega una difusión y cómo reducirla |
| [6. Razones para segmentar](06-razones-para-segmentar.md) | 9.3.4 | Criterios para crear subredes |

## Autoevaluación

> **Complemento.** Estas preguntas no son del curso. Se basan en el contenido del módulo.

**1. ¿Qué dirección de origen puede tener un paquete de difusión?**

<details><summary>Ver respuesta</summary>

Solo una de unidifusión, porque un paquete se origina en un único dispositivo.

</details>

**2. ¿Cuál es la diferencia entre 172.16.4.255 y 255.255.255.255 en la red 172.16.4.0/24?**

<details><summary>Ver respuesta</summary>

La primera es una difusión dirigida, para todos los hosts de una red específica. La segunda es una difusión limitada, para la red local.

</details>

**3. ¿Cuáles son los tres bloques de direcciones privadas?**

<details><summary>Ver respuesta</summary>

10.0.0.0/8, 172.16.0.0/12 y 192.168.0.0/16.

</details>

**4. ¿Qué indica una dirección que empieza con 169.254?**

<details><summary>Ver respuesta</summary>

Que el equipo se la asignó solo porque no pudo obtener una por otros medios.

</details>

**5. ¿Qué dispositivo separa los dominios de difusión?**

<details><summary>Ver respuesta</summary>

El router. Los switches propagan las difusiones; los routers no.

</details>

## Material no incluido

- **La sección 9.2.3 no estaba en el material recibido:** se pasa de la 9.2.2 a la 9.2.4.
- **El video 9.1.5, de multidifusión, llegó con la transcripción del de difusión (9.1.3).** Los apuntes de multidifusión se basan en el texto de 9.1.6.
- Las figuras y animaciones llegaron solo como texto.
- El material termina en la sección 9.3.4. Si el módulo tiene un resumen o un cuestionario final, falta agregarlos.

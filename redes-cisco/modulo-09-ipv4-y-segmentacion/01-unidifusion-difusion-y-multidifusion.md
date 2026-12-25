# 9.1 Unidifusión, difusión y multidifusión

[Índice del módulo](README.md) · [Siguiente: Direcciones públicas y privadas →](02-direcciones-publicas-y-privadas.md)

> **Secciones del curso:** 9.1.1 a 9.1.6
> **Objetivo:** comparar las características y los usos de cada tipo de transmisión.

## Comparación

| | Unidifusión | Difusión | Multidifusión |
|---|---|---|---|
| Alcance | Uno a uno | Uno a todos los de la red | Uno a un grupo |
| Destino de ejemplo | 172.16.4.253 | 255.255.255.255 | 224.0.0.5 |
| Quién lo procesa | Un dispositivo | Todos | Los suscriptos |
| ¿Existe en IPv6? | Sí | No | Sí |

La dirección de **origen** siempre es de unidifusión, porque un paquete solo puede salir de un dispositivo.

## Unidifusión

El host 172.16.4.1 envía un paquete a la impresora 172.16.4.253. El switch lo reenvía solo a ella.

Las direcciones de host de unidifusión van de 1.1.1.1 a 223.255.255.255, según el curso. Dentro del rango hay muchas reservadas.

> **Nota de precisión.** El rango empieza en 1.0.0.0, y direcciones como 1.0.0.1 están en uso.

La notación **/24** indica que la máscara tiene 24 bits en uno: 255.255.255.0.

## Difusión

El destino tiene **todos los bits de host en 1**.

- **Limitada:** a 255.255.255.255.
- **Dirigida:** a todos los hosts de una red específica. Por ejemplo, 172.16.4.255 para la red 172.16.4.0/24.

El switch la envía por todos los puertos excepto el de entrada. Los routers, de manera predeterminada, no la reenvían. Todos los dispositivos del mismo **dominio de difusión** deben procesarla, y por eso conviene limitarla.

> **Nota de precisión.** El texto habla de comunicaciones "unipersonales". El sentido es "de uno a todos".

## Multidifusión

Un host envía **un único paquete** a un grupo de hosts suscriptos. Eso reduce el tráfico.

- El rango va de 224.0.0.0 a 239.255.255.255.
- Cada grupo tiene una sola dirección de destino.
- Un host suscripto (cliente de multidifusión) procesa los paquetes del grupo y también los dirigidos a su propia dirección.
- Los routers con OSPF se comunican mediante 224.0.0.5. Los demás dispositivos ignoran esos paquetes.

## Repaso rápido

- Uno, todos o un grupo: lo decide la dirección de destino.
- Los routers no reenvían difusiones.

---

[Siguiente: Direcciones públicas y privadas →](02-direcciones-publicas-y-privadas.md) · [Glosario del módulo](../referencias/glosario-modulo-09.md)

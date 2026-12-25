# 14.1.1 Dividir la red local

[Índice del módulo](README.md) · [Siguiente: La necesidad del enrutamiento →](02-necesidad-del-enrutamiento.md)

> **Sección del curso:** 14.1.1
> **Objetivo:** explicar por qué una red grande se divide en varias.

El video usa una empresa con tres departamentos: Administración de redes, Contabilidad y Ventas. Si todos están conectados solo con switches, forman un único dominio de difusión.

| Razón para dividir | Explicación |
|---|---|
| Limitar las difusiones | Todos los dispositivos deben aceptarlas y procesarlas, aunque casi nunca les sirvan |
| Seguridad | Ventas no debería usar las impresoras o los servidores de Contabilidad |
| Ubicación | Un departamento se muda a otro piso o edificio, fuera del alcance de la red local |

La división se hace con un **router**. Cada una de sus interfaces conecta y define una red independiente, que es a la vez:

- un dominio de difusión propio;
- una red IP con su propio conjunto de direcciones.

También es un router lo que separa la red de una casa o empresa de Internet.

> **Nota de precisión.** El router separa las redes, pero también las comunica. Para que Ventas no llegue a Contabilidad hacen falta reglas, como una lista de acceso o un firewall.

## Repaso rápido

- Difusiones, seguridad y ubicación.
- Una interfaz del router, una red.

---

[Siguiente: La necesidad del enrutamiento →](02-necesidad-del-enrutamiento.md) · [Glosario del módulo](../referencias/glosario-modulo-14.md)

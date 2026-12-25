# 1.2 Transmisión de datos: señales y medios

[← Anterior: Datos y bits](03-datos-y-bits.md) · [Índice del módulo](README.md) · [Siguiente: Ancho de banda y rendimiento →](05-ancho-de-banda-y-rendimiento.md)

> **Sección del curso:** 1.2.3
> **Objetivo:** explicar cómo viajan los bits por los medios de red.

## De los bits a las señales

Una vez que los datos se transforman en [bits](03-datos-y-bits.md#el-bit), hay que convertirlos en **señales** para enviarlos hasta su destino.

| Concepto | Qué es | Ejemplo |
|---|---|---|
| **Datos** | La información, representada en bits | `01000001` (la letra `A`) |
| **Señal** | Patrón eléctrico u óptico, u onda de radio, que representa esos bits | Pulsos de electricidad o de luz |
| **Medio** | El medio físico por el que se transmite la señal | Cobre, fibra óptica, ondas electromagnéticas por el aire |

## Métodos de transmisión

| Método | Cómo se representan los datos | Medio | Uso habitual |
|---|---|---|---|
| **Señales eléctricas** | Pulsos eléctricos | Cable de cobre | Hogares y pequeñas empresas |
| **Señales ópticas** | Pulsos de luz, obtenidos al convertir las señales eléctricas | Cable de fibra óptica | Redes más grandes, por su confiabilidad a mayores distancias |
| **Señales inalámbricas** | Ondas infrarrojas, de microondas o de radio | Aire | Hogares y pequeñas empresas (Wi-Fi) |

## Las señales cambian en el camino

Una señal puede **convertirse muchas veces** antes de llegar, porque el medio puede cambiar entre el origen y el destino. Cambia la forma física de la señal, pero los bits que representa son los mismos.

> **Complemento.** Ejemplo de un recorrido posible, desde un teléfono hasta un servidor:

```mermaid
flowchart LR
    T[Teléfono] -->|Ondas de radio: Wi-Fi| R[Router doméstico]
    R -->|Pulsos eléctricos: cobre| M[Equipo del proveedor en el hogar]
    M -->|Pulsos de luz: fibra óptica| P[Red del proveedor]
    P -->|Pulsos eléctricos: cobre| S[Servidor]
```

En este recorrido hay tres conversiones: radio a electricidad, electricidad a luz y luz a electricidad.

## Conexión con el tema siguiente

El medio también influye en la velocidad: cada uno admite la transferencia de bits a un ritmo distinto. De eso trata [Ancho de banda y rendimiento](05-ancho-de-banda-y-rendimiento.md).

## Repaso rápido

- Los datos son la información, la señal es su representación física y el medio es por donde viaja.
- Hay tres métodos comunes: eléctrico (cobre), óptico (fibra) e inalámbrico (aire).
- En hogares predominan el cobre y Wi-Fi. En redes grandes se usa fibra óptica.
- La señal puede cambiar de forma varias veces sin que cambien los datos.

---

[← Anterior: Datos y bits](03-datos-y-bits.md) · [Siguiente: Ancho de banda y rendimiento →](05-ancho-de-banda-y-rendimiento.md) · [Glosario](../referencias/glosario.md)

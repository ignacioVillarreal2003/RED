# 4.2 Tecnologías de red en el hogar

[← Anterior: Componentes de una red doméstica](01-componentes-red-domestica.md) · [Índice del módulo](README.md) · [Siguiente: Estándares Wi-Fi →](03-estandares-wifi.md)

> **Secciones del curso:** 4.2.1 y 4.2.2
> **Objetivo:** describir las tecnologías de red cableada e inalámbrica.

## Tecnologías inalámbricas

### Bandas de frecuencia

Las tecnologías inalámbricas más usadas en el hogar funcionan en los rangos de **2.4 GHz** y **5 GHz**. Ciertas zonas del espectro electromagnético pueden usarse **sin permiso**, y estas bandas son un ejemplo.

> **Complemento.** Diferencias generales entre las dos bandas:

| | 2.4 GHz | 5 GHz |
|---|---|---|
| **Alcance** | Mayor, atraviesa mejor las paredes | Menor |
| **Velocidad** | Menor | Mayor |
| **Interferencias** | Más: la comparten Bluetooth y muchos aparatos | Menos |

### Bluetooth y Wi-Fi

| | Bluetooth | Wi-Fi (IEEE 802.11) |
|---|---|---|
| **Banda** | 2.4 GHz | 2.4 GHz y 5 GHz |
| **Potencia de transmisión** | Baja | Mucho más alta |
| **Alcance** | Corto | Grande |
| **Velocidad** | Baja | Mayor rendimiento |
| **Uso típico** | Mouse, teclados, impresoras, altavoces y auriculares | Red local e Internet |

Bluetooth se prefiere para periféricos porque puede comunicarse con varios dispositivos a la vez. Ver [Bluetooth](../modulo-03-redes-inalambricas-moviles/03-bluetooth.md).

### Ubicación en el espectro

La figura del curso ordena las tecnologías de menor a mayor frecuencia:

| Porción del espectro | Tecnologías |
|---|---|
| Extremadamente baja a baja | Audio |
| Media a alta | Radio AM |
| Alta | Radio de onda corta |
| Muy alta | Radio FM, televisión |
| Ultra alta | Televisión, celular (840 MHz), NPCS (930 MHz) |
| Entre ultra alta y súper alta | Teléfonos inalámbricos (902 a 928 MHz), Wi-Fi de 2.4 GHz (2.4 a 2.4835 GHz) y Wi-Fi de 5 GHz (5.725 a 5.850 GHz) |
| Infrarrojo | LAN inalámbrica infrarroja |
| Por encima del infrarrojo | Luz visible, ultravioleta, rayos X |

> **Nota de precisión.**
> - **802.11ad:** la figura lo ubica en 2.4 y 5 GHz, pero su banda característica es la de **60 GHz**.
> - **Banda de 5 GHz:** el rango de la figura es solo una parte. Wi-Fi también usa frecuencias desde unos 5.15 GHz, según el país.
> - **Celular:** la descripción de la figura dice "B40megahertz". Es un error de transcripción por 840 MHz.

## Tecnologías cableadas

Algunas aplicaciones se benefician del cable, porque ofrece una conexión al switch que **no se comparte** con otros usuarios.

### Ethernet

**Ethernet** es el protocolo cableado más común. Es un conjunto de protocolos que permite comunicarse a través de una LAN cableada y admite distintos tipos de cable.

Los dispositivos se conectan con un cable de conexión Ethernet, por lo general de **par trenzado no blindado** (UTP) con conectores **RJ-45**. Se vende armado y en varias longitudes. Muchas viviendas modernas ya tienen tomas Ethernet en las paredes.

Si no hay cableado UTP, otras tecnologías pueden distribuir la conexión, como la que usa las **líneas eléctricas** de la casa.

> **Complemento.** Esa tecnología se conoce como **PLC** (*Power Line Communication*). Usa adaptadores que se enchufan a la corriente.

### Tipos de cable

| Cable | Estructura | Características | Uso habitual |
|---|---|---|---|
| **Categoría 5e** | Cuatro pares de hilos trenzados | El trenzado reduce la interferencia eléctrica | El más común en una LAN, según el curso |
| **Coaxial** | Alambre interno, capa aislante, blindaje conductor y, en general, revestimiento exterior | El blindaje rodea al conductor | Conexión del proveedor de cable |
| **Fibra óptica** | Vidrio o plástico, con diámetro similar al de un cabello | Ancho de banda muy alto a grandes distancias | Redes de proveedores y enlaces largos |

> **Complemento.** Cat 5e admite 1 Gbps hasta 100 metros. En instalaciones nuevas también es frecuente la categoría 6 o superior.

Cada cable transporta un tipo de señal: eléctrica en el par trenzado y el coaxial, y luminosa en la fibra. Ver [Señales y medios](../modulo-01-mundo-conectado/04-transmision-de-senales.md).

## Cuándo elegir cada una

> **Complemento.** Criterio práctico basado en las características anteriores.

| Situación | Opción adecuada |
|---|---|
| PC fija o consola que necesita estabilidad | Ethernet |
| Teléfonos, tabletas y portátiles | Wi-Fi |
| Teclado, mouse, auriculares | Bluetooth |
| Habitación sin cableado y con mala señal | Líneas eléctricas |

## Repaso rápido

- Bluetooth usa 2.4 GHz. Wi-Fi usa 2.4 y 5 GHz, con más potencia y alcance.
- Ethernet es el protocolo cableado más común y suele usar cable UTP con conectores RJ-45.
- Cat 5e, coaxial y fibra tienen estructuras y usos diferentes.

---

[← Anterior: Componentes de una red doméstica](01-componentes-red-domestica.md) · [Siguiente: Estándares Wi-Fi →](03-estandares-wifi.md) · [Glosario](../referencias/glosario.md)

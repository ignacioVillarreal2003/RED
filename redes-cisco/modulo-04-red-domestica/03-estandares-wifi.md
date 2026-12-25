# 4.3 Estándares inalámbricos (Wi-Fi)

[← Anterior: Tecnologías de red en el hogar](02-tecnologias-del-hogar.md) · [Índice del módulo](README.md) · [Siguiente: Configurar un router doméstico →](04-configurar-router.md)

> **Secciones del curso:** 4.3.1 y 4.3.2
> **Objetivo:** describir Wi-Fi, sus estándares y sus ajustes principales.

## Por qué hacen falta estándares

Los estándares garantizan que dispositivos de distintos fabricantes puedan comunicarse. Definen, entre otras cosas, el espectro de radiofrecuencia (RF), las velocidades y cómo se transmite la información.

| Organización | Función |
|---|---|
| **IEEE** (Instituto de Ingenieros Eléctricos y Electrónicos) | **Crea** los estándares técnicos. El **802.11** rige las WLAN |
| **Wi-Fi Alliance** | **Prueba** los dispositivos de distintos fabricantes |

El **logotipo Wi-Fi** indica que un equipo cumple los estándares y debería interoperar con otros del mismo estándar.

**Wi-Fi** es el nombre que reciben en conjunto las tecnologías basadas en 802.11, que usan las bandas de 2.4 y 5 GHz.

## Versiones de 802.11

Las distintas modificaciones del estándar se identifican con letras. El curso menciona a, b, g, n, ac y ad.

> **Complemento.** Las bandas y velocidades máximas teóricas no están en el material. El [rendimiento](../modulo-01-mundo-conectado/05-ancho-de-banda-y-rendimiento.md#rendimiento) real es bastante menor.

| Estándar | Nombre comercial | Banda | Velocidad máxima teórica |
|---|---|---|---|
| 802.11b | | 2.4 GHz | 11 Mbps |
| 802.11a | | 5 GHz | 54 Mbps |
| 802.11g | | 2.4 GHz | 54 Mbps |
| 802.11n | Wi-Fi 4 | 2.4 y 5 GHz | 600 Mbps |
| 802.11ac | Wi-Fi 5 | 5 GHz | Unos 6.9 Gbps |
| 802.11ax | Wi-Fi 6 / 6E | 2.4, 5 y 6 GHz | Unos 9.6 Gbps |

Los fabricantes adoptan rápido los estándares nuevos, por lo que conviene saber cuáles admite cada equipo.

> **Nota de precisión.** El curso menciona solo 2.4 y 5 GHz. Desde Wi-Fi 6E también se usa la banda de **6 GHz**. Ya existe además 802.11be (Wi-Fi 7).

## Ajustes de una red inalámbrica

La figura del curso muestra la pantalla de configuración inalámbrica básica de Packet Tracer:

| Ajuste | Qué determina | Valor habitual |
|---|---|---|
| **Modo de red** | Qué estándares se admiten: 802.11b, g, n o mixto | Según los dispositivos |
| **Nombre de la red (SSID)** | Identifica la WLAN. Todos los dispositivos deben usar el mismo | Elegido por el usuario |
| **Canal estándar** | El canal de comunicación | Auto: el AP elige el óptimo |
| **Difusión de SSID** | Si el nombre se anuncia a los dispositivos al alcance | Activado |

### Modo de red

| | Un solo estándar | Modo mixto (o heredado) |
|---|---|---|
| **Quién se conecta** | Solo los dispositivos compatibles con ese estándar | Dispositivos de distintos estándares |
| **Rendimiento** | Permite alcanzar la velocidad máxima del estándar | Puede ser menor |
| **Cuándo usarlo** | Todos los equipos son compatibles | Hay dispositivos antiguos |

### SSID

El **SSID** (*Service Set Identifier*) es el nombre de la red inalámbrica:

- es una cadena alfanumérica de **hasta 32 caracteres**
- **distingue mayúsculas de minúsculas**
- indica a los dispositivos a qué WLAN pertenecen y con qué otros pueden comunicarse

Los dispositivos inalámbricos también se llaman **estaciones** (**STA**).

> **Nota de precisión.** El curso dice que el SSID viaja en el encabezado de **todas** las tramas. En realidad aparece en ciertas tramas de administración, como las que anuncian la red o solicitan conectarse. Las tramas de datos identifican la red con otro valor, el **BSSID**.

### Difusión del SSID

| | Activada (predeterminado) | Desactivada |
|---|---|---|
| **Detección** | Automática | No se muestra el nombre |
| **Conexión** | Se elige de la lista | Hay que [ingresar el SSID manualmente](../modulo-03-redes-inalambricas-moviles/02-wifi-y-datos-moviles.md#conexión-manual) |

**Ocultar el SSID no protege la red.** Les complica la conexión a los usuarios legítimos, pero no alcanza para impedir el acceso no autorizado. La protección real es usar el **cifrado más sólido disponible**.

> **Complemento.** El nombre se puede descubrir igual, porque los dispositivos lo transmiten al conectarse.

## Repaso rápido

- IEEE crea los estándares 802.11 y la Wi-Fi Alliance prueba los dispositivos.
- El modo mixto da compatibilidad. Un solo estándar permite el máximo rendimiento.
- El SSID es el nombre de la red: hasta 32 caracteres y sensible a mayúsculas.
- Ocultar el SSID no reemplaza al cifrado.

---

[← Anterior: Tecnologías de red en el hogar](02-tecnologias-del-hogar.md) · [Siguiente: Configurar un router doméstico →](04-configurar-router.md) · [Glosario](../referencias/glosario.md)

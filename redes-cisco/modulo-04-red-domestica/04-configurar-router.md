# 4.4 Configurar un router doméstico

[← Anterior: Estándares Wi-Fi](03-estandares-wifi.md) · [Índice del módulo](README.md) · [Siguiente: Práctica en Packet Tracer →](05-practica-packet-tracer.md)

> **Secciones del curso:** 4.4.1 y 4.4.2
> **Objetivo:** preparar el router y decidir cómo configurarlo de forma segura.

## Conexión inicial

Muchos routers domésticos traen una **utilidad de configuración automática** para los ajustes básicos. Suele requerir una computadora conectada por cable. Si no hay ninguna, puede ser necesario configurar primero el cliente inalámbrico de una portátil o tableta.

### Conectar los cables

| Desde | Hasta |
|---|---|
| Puerto de red de la computadora | Un puerto **LAN** del router |
| Puerto de **Internet** del router | Cable módem o módem DSL |

**Error habitual:** conectar la computadora al puerto de Internet. Ese puerto es solo para el módem.

Si el router tiene **módem incorporado**, hay que verificar que corresponda al servicio contratado:

| Servicio | Conector |
|---|---|
| **Cable** | Terminal coaxial |
| **DSL** | Puerto de tipo telefónico, generalmente **RJ-11** |

> **Nota de precisión.** El curso dice que el terminal coaxial acepta un conector "de tipo BNC". Los cable módem domésticos usan normalmente el **conector F**, de rosca. El BNC es otro conector coaxial, que se fija con un giro.

### Verificar la conexión

1. Confirmar que se encienden las **luces de enlace** de la NIC (la tarjeta de red).
2. Confirmar que la computadora tiene una **dirección IP**.

La mayoría de los routers la asigna automáticamente mediante un **servidor DHCP** local. Si no ocurre, hay que consultar la documentación del router y configurar a mano estos datos:

| Dato | Para qué sirve (complemento) |
|---|---|
| **Dirección IP única** | Identifica al dispositivo en la red |
| **Máscara de subred** | Indica qué parte de la dirección corresponde a la red |
| **Puerta de enlace predeterminada** | Dirección del router, que da salida a otras redes |
| **DNS** | Traduce nombres, como los de los sitios web, a direcciones IP |

## Decisiones antes de configurar

Conviene pensar cómo se usará la red. El objetivo es un equilibrio: ni limitar sus capacidades ni dejarla desprotegida.

### ¿Cómo se debería llamar la red?

Si la difusión está activada, cualquiera al alcance ve el SSID. No se recomienda incluir la **marca ni el modelo** del equipo, porque sus configuraciones predeterminadas y debilidades conocidas se encuentran fácilmente en Internet.

| SSID | ¿Conviene? |
|---|---|
| `MarcaX-AC1200` | No: revela marca y modelo |
| `CasaAzul` | Sí: no da información del equipo |

> **Complemento.** Los nombres de la tabla son ejemplos propios. Tampoco conviene incluir el apellido o la dirección.

### ¿Qué dispositivos se conectarán?

Cada dispositivo funciona solo en ciertas frecuencias y estándares. Uno que solo admite 802.11b/g no podrá conectarse a un router configurado únicamente para 802.11n o 802.11ac.

- **Todos admiten el mismo estándar:** la red funciona a su velocidad óptima.
- **Hay dispositivos sin n o ac:** hay que habilitar el **modo heredado**, que algunos routers llaman **modo mixto**. Según el modelo, puede combinar 802.11a, b, g, n y ac.

Ver [Modo de red](03-estandares-wifi.md#modo-de-red).

### ¿Quién podrá conectarse?

Algunos routers permiten configurar una **red de invitados**: un SSID especial de acceso abierto que solo permite usar Internet, sin llegar a la red local.

> **Complemento.** Aunque el curso la describe como abierta, es más seguro ponerle una contraseña propia, distinta de la red principal.

## Lista de seguridad básica

Resume las recomendaciones de este módulo y del anterior:

- [ ] Cambiar la **contraseña predeterminada** del router.
- [ ] Usar un **SSID** que no revele marca ni modelo.
- [ ] Configurar **WPA2 o superior** con una frase de contraseña sólida.
- [ ] No confiar en ocultar el SSID como medida de protección.
- [ ] Usar la **red de invitados** para las visitas, si el router la ofrece.

> **Complemento.** El router tiene dos claves distintas. La **contraseña de administración** protege su configuración. La **frase de contraseña Wi-Fi** permite conectarse a la red. No deberían ser iguales.

## Repaso rápido

- La computadora va a un puerto LAN y el módem al puerto de Internet.
- El servidor DHCP del router suele asignar la dirección IP.
- Antes de configurar, hay que decidir el nombre, los estándares y el acceso.
- La contraseña predeterminada debe cambiarse siempre.

---

[← Anterior: Estándares Wi-Fi](03-estandares-wifi.md) · [Siguiente: Práctica en Packet Tracer →](05-practica-packet-tracer.md) · [Glosario](../referencias/glosario.md)

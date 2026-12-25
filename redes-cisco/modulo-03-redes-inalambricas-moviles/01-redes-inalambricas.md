# 3.1 Redes inalámbricas

[← Índice del módulo](README.md) · [Siguiente: Wi-Fi y datos móviles →](02-wifi-y-datos-moviles.md)

> **Secciones del curso:** 3.1.1 a 3.1.3
> **Objetivo:** describir los tipos de redes que utilizan los teléfonos celulares y los dispositivos móviles.

## Un teléfono, varias radios

Un teléfono inteligente contiene **varias radios**, es decir, transmisores y receptores. Cada tecnología tiene sus propias frecuencias, reglas y protocolos, y todas conviven en el mismo aparato. Pueden funcionar **al mismo tiempo**, cada una con un rol diferente.

| Lo que hace la persona | Tecnología |
|---|---|
| Hablar con teléfonos fijos, celulares o empresas | Red celular (canal de voz) |
| Buscar en Internet lejos de una red Wi-Fi | Red celular (plan de datos) |
| Navegar en casa o en una zona de cobertura | Wi-Fi |
| Usar auriculares, altavoces o un reloj inteligente | Bluetooth |
| Usar mapas o buscar lugares cercanos | Servicios de ubicación, con GPS |
| Pagar en una caja registradora | NFC |

## Las tecnologías

### Red celular

Transporta la **voz** a través del proveedor celular. También da acceso a **Internet** con el plan de datos, usando la misma infraestructura de telefonía. El curso menciona transmisores y receptores **GSM** y **4G/5G**.

> **Complemento.** GSM es un estándar de segunda generación (2G). La "G" indica la generación: 4G y 5G son posteriores y ofrecen mayores velocidades de datos.

Ver también la red celular como [opción de conexión al ISP](../modulo-02-componentes-y-conexiones/04-conectividad-isp.md#red-celular).

### Wi-Fi

Permite conectarse a **redes locales** y, a través de ellas, a Internet. El teléfono debe estar dentro del alcance de un **punto de acceso inalámbrico**. La conexión es similar a la de una computadora portátil.

Las redes Wi-Fi suelen ser privadas, pero a menudo ofrecen **zonas de cobertura** (*hotspots*): áreas con señal Wi-Fi para el público o para usuarios temporales.

### Bluetooth

Tecnología de **corto alcance y baja potencia**, pensada para reemplazar los cables de accesorios como altavoces, auriculares y micrófonos. También conecta relojes inteligentes.

Transmite datos y voz, por lo que sirve para crear redes locales pequeñas. Admite varios dispositivos conectados a la vez. Se desarrolla en [Bluetooth](03-bluetooth.md).

### NFC

La **comunicación de campo cercano** (*Near Field Communication*) intercambia datos entre dispositivos muy próximos, generalmente a **menos de unos centímetros**. Usa campos electromagnéticos. Su ejemplo típico es el pago con el teléfono.

> **Nota de precisión.** El video dice que se transfiere "la información financiera". En los sistemas de pago móvil habituales no se envía el número real de la tarjeta, sino un identificador sustituto (*token*).

### GPS

El **sistema de posicionamiento global** usa satélites que transmiten señales a todo el planeta. El teléfono las recibe y **calcula** su ubicación.

> **Nota de precisión.**
> - **Precisión:** el texto indica 10 metros y el video "unos pocos metros". Depende del dispositivo y del entorno.
> - **Satélites:** el video los describe como "estacionados", pero están en órbita y se mueven respecto de la superficie.
> - **Sentido de la señal:** el teléfono solo **recibe** señales GPS. Para descargar mapas o compartir la ubicación necesita otra red, como Wi-Fi o la celular.

## Comparación

| Tecnología | Alcance | Se conecta con | Uso principal |
|---|---|---|---|
| **NFC** | Unos centímetros | Un terminal de pago u otro dispositivo cercano | Pagos |
| **Bluetooth** | Corto | Accesorios y otros dispositivos | Reemplazar cables |
| **Wi-Fi** | El de la señal del punto de acceso | Punto de acceso | Red local e Internet |
| **Celular** | El de la cobertura del proveedor | Torre celular | Voz e Internet en movimiento |
| **GPS** | Todo el planeta | Satélites (solo recepción) | Ubicación |

## Caso práctico: la tarde de Kishori

| Momento | Tecnología probable (complemento) |
|---|---|
| Su hijo la llama al teléfono móvil | Red celular |
| La llamada pasa a los altavoces del auto | Bluetooth |
| Busca el restaurante en Internet | Datos móviles |
| Sigue las indicaciones para llegar | GPS para la ubicación, datos para el mapa y Bluetooth para el audio |

> **Nota de precisión.** El material escribe el nombre como "Kishori" en los módulos 1 y 2 y como "Kishari" en este. Aquí se mantiene "Kishori".

## Repaso rápido

- Un teléfono usa varias redes inalámbricas a la vez, con radios distintas.
- De menor a mayor alcance típico: NFC, Bluetooth, Wi-Fi y celular.
- GPS solo sirve para ubicarse: no da acceso a Internet.

---

[← Índice del módulo](README.md) · [Siguiente: Wi-Fi y datos móviles →](02-wifi-y-datos-moviles.md) · [Glosario](../referencias/glosario.md)

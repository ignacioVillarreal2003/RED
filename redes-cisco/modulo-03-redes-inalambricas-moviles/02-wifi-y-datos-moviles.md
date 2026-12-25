# 3.2 Conectividad móvil: Wi-Fi y datos móviles

[← Anterior: Redes inalámbricas](01-redes-inalambricas.md) · [Índice del módulo](README.md) · [Siguiente: Bluetooth →](03-bluetooth.md)

> **Secciones del curso:** 3.2.1 a 3.2.4
> **Objetivo:** configurar dispositivos móviles para conectividad inalámbrica.

## Por qué importa la conectividad móvil

Los dispositivos móviles permiten enviar y recibir voz, video y datos sin depender de una ubicación física. Muchas tareas que antes exigían una PC conectada por cable hoy se hacen desde un teléfono o una tableta. Por ejemplo, en un campus universitario los estudiantes pueden inscribirse, asistir a clases y entregar tareas donde no hay conexiones físicas.

## Wi-Fi o datos móviles

El curso recomienda usar **Wi-Fi siempre que sea posible**:

| | Wi-Fi | Datos móviles |
|---|---|---|
| **Consumo del plan de datos** | No | Sí |
| **Uso de batería** | Menor | Mayor |
| **Costo y límites** | No consume el plan móvil | Varían mucho según el operador y el plan |
| **Disponibilidad** | Dentro del alcance de un punto de acceso | Donde haya cobertura celular |

### Cómo elige el dispositivo

```mermaid
flowchart TD
    A[Wi-Fi activado] --> B{"¿Hay una red ya conocida al alcance?"}
    B -->|Sí| C[Se conecta automáticamente]
    B -->|No| D{"¿Hay redes nuevas?"}
    D -->|Sí| E[Muestra la lista o pregunta si debe conectarse]
    D -->|No| F[Usa los datos móviles, si están configurados]
```

Los dispositivos vienen preprogramados para preferir Wi-Fi. Para usarlo deben poder conectarse al punto de acceso **y recibir una dirección IP**.

El cambio de una red a otra suele pasar inadvertido. Por ejemplo, al pasar de una zona 4G a una 3G, se desactiva la radio 4G y se activa la 3G sin perder las conexiones.

> **Complemento.** Al cambiar entre Wi-Fi y datos móviles, algunas conexiones sí pueden interrumpirse un instante, porque cambia la dirección IP del dispositivo.

## Seguridad en Wi-Fi

| Precaución del curso | Por qué (complemento) |
|---|---|
| Nunca enviar usuarios o contraseñas en **texto sin cifrar** | Alguien en la misma red podría leerlos |
| Usar una **VPN** al enviar datos confidenciales | Cifra el tráfico entre el dispositivo y el servidor de la VPN |
| **Habilitar la seguridad** en la red doméstica | Sin ella, cualquiera al alcance puede conectarse |
| Usar **WPA2 o un cifrado superior** | Los métodos anteriores, como WEP, tienen fallas conocidas. WPA3 es el sucesor de WPA2 |

## Conectarse a una red Wi-Fi

Para una red visible, en Android o iOS:

1. Activar el Wi-Fi.
2. Esperar a que aparezca la lista de redes disponibles.
3. Tocar la red elegida.
4. Introducir la contraseña, si la pide.

### Conexión manual

Hace falta cuando el dispositivo no ofrece conectarse. Hay dos causas posibles:

- La red tiene desactivada la **difusión del SSID**.
- El dispositivo no está configurado para conectarse automáticamente.

| Dato | Qué es |
|---|---|
| **SSID** | Nombre asignado a la red inalámbrica |
| **Frase de contraseña** | Lo que se conoce como "contraseña inalámbrica" |

**Android**

1. Seleccionar **Configuración > Agregar red**.
2. Ingresar el SSID.
3. Tocar **Seguridad** y elegir el tipo de seguridad.
4. Tocar **Contraseña** e ingresarla.
5. Tocar **Guardar**.

**iOS**

1. Seleccionar **Configuraciones > Wi-Fi > Otro**.
2. Ingresar el SSID.
3. Tocar **Seguridad** y elegir el tipo de seguridad.
4. Tocar **Otra red**, que vuelve a la pantalla anterior.
5. Tocar **Contraseña** e ingresarla.
6. Tocar **Conectarse**.

> **Nota de precisión.** El material no aclara para qué sirve el paso 4 de iOS. La explicación "vuelve a la pantalla anterior" es una interpretación.

### Error habitual: la clave no coincide

El SSID y la frase de contraseña deben escribirse **exactamente igual** que en el router inalámbrico. Si la clave no coincide, el router rechaza la conexión.

> **Complemento.** Ambos distinguen mayúsculas de minúsculas, y un espacio de más también cuenta. Si la conexión falla, conviene revisar en orden el SSID, el tipo de seguridad y la contraseña.

## Activar o desactivar los datos móviles

| Sistema | Ruta según el curso |
|---|---|
| **Android** | Ajustes > Más (en Conexiones inalámbricas y redes) > Redes móviles > Datos habilitados |
| **iOS** | Configuración > Datos celulares > activar o desactivar |

> **Las rutas pueden cambiar.** El curso advierte que los sistemas se actualizan con frecuencia y que cada fabricante puede personalizarlos. Si un menú no coincide, conviene consultar el manual en línea del fabricante.

## Repaso rápido

- Wi-Fi ahorra datos del plan y batería.
- Con Wi-Fi activado, el dispositivo se conecta solo a las redes conocidas.
- Una red que no difunde su SSID se agrega manualmente.
- El SSID y la contraseña deben coincidir exactamente.
- Para proteger la red: WPA2 o superior. Para datos confidenciales: VPN.

---

[← Anterior: Redes inalámbricas](01-redes-inalambricas.md) · [Siguiente: Bluetooth →](03-bluetooth.md) · [Glosario](../referencias/glosario.md)

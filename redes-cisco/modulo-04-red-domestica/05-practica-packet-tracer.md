# 4.4 Práctica: red doméstica en Packet Tracer

[← Anterior: Configurar un router doméstico](04-configurar-router.md) · [Índice del módulo](README.md)

> **Sección del curso:** 4.4.3
> **Objetivo:** conectar una casa al ISP, configurar el router inalámbrico y probar la conectividad.

## Escenario

Una amiga pide ayuda para conectar su casa a Internet. El ISP es una empresa de cable que ofrece TV e Internet.

```mermaid
flowchart LR
    I((ISP)) --- D[Divisor de cable]
    D ---|Coaxial| T[Televisor]
    D ---|Coaxial| M[Cable módem]
    M ---|Cobre directo| R[Router inalámbrico]
    R ---|Cobre directo| O[PC de la oficina]
    R ---|Cobre directo| B[PC del dormitorio]
    R -.-|Wi-Fi| L[Portátil]
```

El **divisor** reparte la señal de cable entre el televisor y el módem.

## Paso 1: conectar los dispositivos

Los cables están en el menú de conexiones de Packet Tracer.

| Cable | Desde | Hasta |
|---|---|---|
| Coaxial | Divisor, puerto coaxial | Cable módem, puerto 0 |
| Coaxial | Televisor | Divisor, puerto coaxial 2 |
| Cobre directo | Cable módem, puerto restante | Router, puerto de **Internet** |
| Cobre directo | PC de la oficina, FastEthernet 0 | Router, puerto Gigabit Ethernet |
| Cobre directo | PC del dormitorio | Router, otro puerto Gigabit Ethernet |

La última conexión queda como ejercicio en el video. La fila es la solución deducida de la conexión anterior.

**Resultado esperado:** al encender el televisor, se ve una imagen.

## Paso 2: obtener una dirección IP

1. Abrir **PC de la oficina > Escritorio > Configuración de IP**.
2. Cambiar de **Estático** a **DHCP**. El router tiene un servidor DHCP activado de fábrica.
3. Anotar la **puerta de enlace predeterminada**: `192.168.0.1`. Es la dirección del router.

Si la dirección no llega enseguida, usar el **avance rápido**.

## Paso 3: entrar al router

1. En la PC de la oficina, abrir **Web Browser**.
2. Ingresar `192.168.0.1` y hacer clic en **Go**.
3. Iniciar sesión con usuario `admin` y contraseña `admin`, las credenciales predeterminadas de este router en Packet Tracer.

Estas credenciales muestran por qué hay que cambiarlas: hay listas públicas con las contraseñas predeterminadas de los routers.

## Paso 4: ajustar la configuración básica

Después de cada cambio hay que hacer clic en **Save Settings**, al final de la página.

| Ajuste | Dónde | Valor del ejercicio |
|---|---|---|
| Cantidad máxima de usuarios | Pestaña de configuración | 10 |
| Contraseña del router | Administración | `MyPassword1!` |

- **Tras cambiar el DHCP**, puede perderse la conexión. Hay que volver a ingresar la dirección del router y, a veces, renovar la configuración IP.
- **Tras cambiar la contraseña**, hay que iniciar sesión de nuevo con `admin` y la contraseña nueva.

## Paso 5: configurar la red inalámbrica

Todo está en los submenús de **Wireless**.

| Ajuste | Valor del ejercicio |
|---|---|
| Red de 2.4 GHz | Habilitada |
| Nombre de la red (SSID) | `MyHome` |
| Modo de seguridad (**Wireless Security**) | WPA2 Personal |
| Frase de contraseña | `MyPassPhrase1!` |

Hay que guardar **antes** de pasar a la seguridad, y volver a guardar después.

> **Complemento.** Las claves de este ejercicio son públicas. No deben usarse en una red real.

## Paso 6: conectar la portátil

1. Abrir **Laptop > Desktop > PC Wireless**.
2. Ir al menú **Connect** y hacer clic en el botón **Connect**.
3. Ingresar `MyPassPhrase1!` como clave compartida y conectar.
4. Revisar en **Link Information** el mensaje de conexión exitosa con el punto de acceso.
5. Cerrar y abrir **IP Configuration**. La dirección debe comenzar con `192`.

## Paso 7: probar la conectividad

En la portátil, la PC de la oficina y la PC del dormitorio:

1. Abrir el navegador web.
2. Ingresar `skillsforall.srv` y hacer clic en **Go**.

**Resultado esperado:** un mensaje de bienvenida del servidor y un porcentaje de finalización del **100 %**.

> **Complemento.** `skillsforall.srv` es un servidor simulado dentro de la actividad. No es un sitio real de Internet.

## Solución de problemas

| Síntoma | Qué revisar |
|---|---|
| La PC no recibe dirección IP | Que esté en DHCP. Usar el avance rápido |
| No abre la página del router | Que la PC esté en un puerto LAN y que la dirección sea la puerta de enlace |
| Se pierde la conexión tras un cambio | Volver a ingresar la dirección del router o renovar la IP |
| La portátil no se conecta | Que se guardaron los cambios y que el SSID y la clave coinciden |
| El servidor no responde | Esperar a que la red converja o usar el avance rápido |
| La actividad no llega al 100 % | La ventana de resultados indica qué falta |

## Para seguir practicando

El video propone agregar una tableta o un teléfono desde el menú de dispositivos finales, configurarlo y probar su conexión con el servidor.

---

[← Anterior: Configurar un router doméstico](04-configurar-router.md) · [Índice y autoevaluación del módulo](README.md) · [Glosario](../referencias/glosario.md)

# 9.3.4 Razones para segmentar

[← Anterior: Dominios de difusión](05-dominios-de-difusion.md) · [Índice del módulo](README.md)

> **Sección del curso:** 9.3.4
> **Objetivo:** explicar por qué y con qué criterios se divide una red.

## Tres razones

1. **Rendimiento:** disminuye el tráfico general.
2. **Seguridad:** el administrador decide qué subredes pueden comunicarse entre sí.
3. **Contención:** el tráfico anormal, por error, falla o mala intención, afecta a menos dispositivos.

## Tres criterios

**Por ubicación.** Un edificio de cinco plantas, con un switch por planta:

| Piso | Subred | Interfaz de R1 |
|---|---|---|
| Primero | 10.0.1.0/24 | G0/0 |
| Segundo | 10.0.2.0/24 | G0/1 |
| Tercero | 10.0.3.0/24 | G0/2 |
| Cuarto | 10.0.4.0/24 | G0/3 |
| Quinto | 10.0.5.0/24 | G0/4 |

**Por grupo o función:**

| Grupo | Subred | Interfaz de R1 |
|---|---|---|
| Administración | 10.0.1.0/24 | G0/0 |
| Estudiantes | 10.0.2.0/24 | G0/1 |
| Recursos Humanos | 10.0.3.0/24 | G0/3 |
| Contabilidad | 10.0.4.0/24 | G0/2 |

**Por tipo de dispositivo:**

| Tipo | Subred | Interfaz de R1 |
|---|---|---|
| Hosts | 10.0.1.0/24 | G0/0 |
| Impresoras | 10.0.2.0/24 | G0/1 |
| Servidores | 10.0.3.0/24 | G0/2 |

Se puede usar cualquier otra división que tenga sentido para la red.

## Repaso rápido

- Menos tráfico, más control y problemas más acotados.
- Por lugar, por grupo o por tipo de dispositivo.

---

[← Anterior: Dominios de difusión](05-dominios-de-difusion.md) · [Glosario del módulo](../referencias/glosario-modulo-09.md)

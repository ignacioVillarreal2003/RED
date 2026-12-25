import { Component } from '@angular/core';
import { Era, KIT, Part } from '../ui/kit';

@Component({ selector: 'page-estandares-internet', imports: [KIT], templateUrl: './estandares-de-comunicacion.html' })
export class Page {
  mail = 'From: Kishori <kishori@example.com>\nTo: Shridhar <shridhar@example.com>\nSubject: Llego tarde\nDate: Thu, 12 Mar 2026 18:05:00 +0530\nContent-Type: text/plain; charset=utf-8\n\nTermino el turno a las ocho.';
  org: Part[] = [
    { t: 'example.com', n: 'ICANN', d: 'Coordina el sistema de nombres de dominio en todo el mundo. Gracias a eso, un nombre no puede tener dos dueños.', c: 1 },
    { t: 'IP y puertos', n: 'IANA', d: 'Reparte los bloques de direcciones IP entre las regiones y lleva el registro de números, como el puerto 443 de la Web segura. Hoy funciona dentro de ICANN.', c: 2 },
    { t: 'HTTP, TCP, IP', n: 'IETF', d: 'Desarrolla los protocolos de Internet y publica las RFC. Cualquier persona puede participar.', c: 3, w: 1.3 },
    { t: 'Ethernet y Wi-Fi', n: 'IEEE', d: 'Escribe los estándares 802.3, de Ethernet, y 802.11, de las redes inalámbricas.', c: 4, w: 1.3 },
    { t: 'Cable', n: 'TIA', d: 'Define cómo se cablea un edificio: categorías, distancias y el orden de los colores en un conector RJ-45.', c: 1 },
    { t: 'Fibra', n: 'ITU', d: 'La agencia de las Naciones Unidas para las telecomunicaciones. Sus recomendaciones incluyen tecnologías de acceso como DSL y la fibra hasta el hogar.', c: 2, w: 1.2 },
  ];
  rfc: Era[] = [
    { y: '1', t: 'Problema', d: 'Alguien encuentra algo que resolver y propone una solución. No hace falta representar a una empresa.' },
    { y: '2', t: 'Borrador', d: 'La propuesta se publica como Internet-Draft. Es provisoria: caduca a los seis meses si nadie la actualiza.' },
    { y: '3', t: 'Discusión', d: 'Un grupo de trabajo la debate, sobre todo por correo electrónico y a la vista de todos. No se vota: se busca un consenso amplio.' },
    { y: '4', t: 'Pruebas', d: 'Distintos equipos escriben programas que la usan y comprueban que se entienden entre sí. Aquí aparecen las ambigüedades.' },
    { y: '5', t: 'Revisión', d: 'Especialistas de otras áreas buscan problemas, por ejemplo de seguridad, antes de aprobarla.' },
    { y: '6', t: 'RFC', d: 'Recibe un número y se publica. Ese texto ya no se modifica: si hay que cambiar algo importante, se escribe una RFC nueva.' },
  ];
}

import { Component } from '@angular/core';
import { Era, KIT } from '../ui/kit';
import { FieldLab } from '../labs/field-lab';

@Component({ selector: 'page-utp-dentro', imports: [KIT, FieldLab], templateUrl: './cableado-utp-por-dentro.html' })
export class Page {
  cats: Era[] = [
    { y: 'Cat 3', t: '10 Mbps', d: 'Nació para la voz y después llevó datos. Todavía aparece en paredes de edificios viejos. No sirve para una red actual.' },
    { y: 'Cat 5', t: '100 Mbps', d: 'El cable de Fast Ethernet. Se dejó de instalar cuando llegó el gigabit.' },
    { y: 'Cat 5e', t: '1 Gbps', d: 'La «e» es de mejorado: el mismo ancho de banda, 100 MHz, con límites de diafonía más estrictos. Es lo mínimo aceptable hoy.' },
    { y: 'Cat 6', t: '10 Gbps hasta 55 m', d: '250 MHz. Suele llevar una cruz de plástico que separa los pares. Es lo recomendado para instalaciones nuevas.' },
    { y: 'Cat 6A', t: '10 Gbps a 100 m', d: '500 MHz. Más grueso, porque también controla la diafonía entre un cable y otro dentro del mismo haz.' },
    { y: 'Cat 8', t: '40 Gbps a 30 m', d: '2000 MHz, siempre blindado. Pensado para unir equipos dentro de un centro de datos.' },
  ];
}

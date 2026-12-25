import { Component } from '@angular/core';
import { Era, KIT } from '../ui/kit';
import { SwapLab } from '../labs/swap-lab';
import { ModelsLab } from '../labs/models-lab';

@Component({ selector: 'page-modelos', imports: [KIT, SwapLab, ModelsLab], templateUrl: './modelos-tcp-ip-y-osi.html' })
export class Page {
  eras: Era[] = [
    { y: '1974', t: 'La idea', d: 'Vinton Cerf y Robert Kahn publican el diseño de un protocolo para unir redes distintas. De ahí saldrán TCP e IP.' },
    { y: '1983', t: 'TCP/IP', d: 'ARPANET adopta TCP/IP en todos sus equipos.' },
    { y: '1984', t: 'OSI', d: 'La ISO publica el modelo de siete capas, pensado como base para una familia completa de protocolos nuevos.' },
    { y: '1989', t: 'Cuatro capas', d: 'Una RFC describe la arquitectura de Internet en cuatro capas: enlace, internet, transporte y aplicación.' },
    { y: 'Hoy', t: 'Los dos', d: 'Los protocolos que usamos son los de TCP/IP. El vocabulario con el que hablamos de ellos es, en gran parte, el de OSI.' },
  ];
  cmd = 'C:\\> ping 192.168.0.1      # ¿Responde mi router?\nC:\\> ping 203.0.113.10     # ¿Responde un equipo de otra red?\nC:\\> nslookup example.com  # ¿Se traducen los nombres?';
}

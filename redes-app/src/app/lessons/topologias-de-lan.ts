import { Component } from '@angular/core';
import { KIT, Era } from '../ui/kit';
import { LanShapeLab } from '../labs/lan-shape-lab';

@Component({ selector: 'page-topo-lan', imports: [KIT, LanShapeLab], templateUrl: './topologias-de-lan.html' })
export class Page {
  historia: Era[] = [
    { y: "1980", t: "Ethernet en bus", d: "Un cable coaxial grueso recorre el edificio y todos se conectan a él. Agregar un equipo es perforar el cable en un punto marcado." },
    { y: "1985", t: "Token Ring", d: "IBM lleva al mercado un anillo de 4 Mbps donde se habla por turnos. Cuatro años después llega el de 16 Mbps." },
    { y: "1990", t: "10BASE-T y el hub", d: "Ethernet pasa al par trenzado, un cable por equipo hasta un punto central. Por fuera es una estrella; por dentro sigue siendo un medio compartido." },
    { y: "Años 90", t: "El switch", d: "Reemplaza al hub en el mismo lugar y con los mismos cables. La estrella deja de compartir el medio." },
    { y: "Hoy", t: "Estrella extendida", d: "Switches unidos entre sí, y puntos de acceso que cuelgan de ellos. Bus y anillo quedan en la industria y en los libros." },
  ];
}

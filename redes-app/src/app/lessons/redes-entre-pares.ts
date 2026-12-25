import { Component } from '@angular/core';
import { Actor, KIT, Msg, Era } from '../ui/kit';
import { ResilienceLab } from '../labs/resilience-lab';
import { SpreadLab } from '../labs/spread-lab';

@Component({ selector: 'page-pares', imports: [KIT, ResilienceLab, SpreadLab], templateUrl: './redes-entre-pares.html' })
export class Page {
  p2p: Era[] = [
    { y: '1999', t: 'Napster', d: 'Popularizó el intercambio de música. Los archivos iban de un par a otro, pero el índice era central. Cuando la justicia lo obligó a cerrar, dejó de funcionar todo.' },
    { y: '2001', t: 'BitTorrent', d: 'Dividió los archivos en partes e hizo que cada usuario compartiera mientras descargaba.' },
    { y: '2003', t: 'Skype', d: 'Usó conexiones entre pares para las llamadas. Años después las reemplazó por servidores, que funcionan mejor con teléfonos que se duermen para ahorrar batería.' },
    { y: '2009', t: 'Bitcoin', d: 'Miles de equipos guardan el mismo registro y se ponen de acuerdo sin un centro.' },
    { y: '2011', t: 'WebRTC', d: 'Permite que dos navegadores intercambien audio y video directamente. Muchas videollamadas lo usan.' },
  ];
  holeA: Actor[] = [{ label: 'Ana', icon: 'laptop' }, { label: 'Router A', icon: 'router' }, { label: 'Servidor', icon: 'server' }, { label: 'Router B', icon: 'router' }, { label: 'Beto', icon: 'laptop' }];
  holeM: Msg[] = [
    { from: 0, to: 2, label: 'Quiero hablar con Beto', text: 'Ana se conecta al servidor. Como la conexión sale desde adentro, su router la permite.' },
    { from: 4, to: 2, label: 'Aquí estoy', text: 'Beto hace lo mismo. Ahora el servidor conoce la dirección pública y el puerto de los dos.' },
    { from: 2, to: 0, label: 'Dirección de Beto', text: 'Le dice a Ana cómo se ve Beto desde afuera, y también a la inversa.' },
    { from: 0, to: 3, label: 'Hola', text: 'Ana escribe a Beto. El router B lo descarta, porque nadie lo esperaba. Pero el router A ya anotó que espera respuesta.' },
    { from: 4, to: 0, label: 'Hola', text: 'Beto escribe a Ana casi a la vez. El router A cree que es la respuesta que esperaba y la deja pasar.' },
    { from: 0, to: 4, label: 'Audio y video', text: 'Las dos puertas están abiertas. El servidor ya no participa.' },
  ];
  hash = 'SHA-256("Hola")   e633… (64 símbolos)\nSHA-256("hola")   b221… (64 símbolos)';
  actors: Actor[] = [{ label: 'Par A', icon: 'laptop' }, { label: 'Índice', icon: 'index' }, { label: 'Par B', icon: 'pc' }];
  msgs: Msg[] = [
    { from: 2, to: 1, label: 'Tengo «mapa.pdf»', text: 'Al conectarse, cada par le cuenta al índice qué recursos ofrece. El archivo no se envía: solo se anuncia.' },
    { from: 0, to: 1, label: '¿Quién tiene «mapa.pdf»?', text: 'El par A busca un recurso. En este momento actúa como cliente del índice.' },
    { from: 1, to: 0, label: 'Lo tiene el par B', text: 'El índice responde con una ubicación. Es como el catálogo de una biblioteca: dice dónde está el libro, pero no es el libro.' },
    { from: 0, to: 2, label: 'Envíame «mapa.pdf»', text: 'Ahora A habla directamente con B. El índice ya no participa.' },
    { from: 2, to: 0, label: 'El archivo', text: 'B actúa como servidor. Un segundo después podría pedirle algo a A y los roles se invertirían.' },
    { from: 0, to: 1, label: 'Ahora yo también lo tengo', text: 'A avisa al índice. El próximo que lo busque tendrá dos fuentes: cuantos más lo piden, más lo ofrecen.' },
  ];
}

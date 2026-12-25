import { Component } from '@angular/core';
import { KIT, Part, Bar } from '../ui/kit';
import { ByteLab } from '../labs/byte-lab';
import { TextLab } from '../labs/text-lab';
import { InferLab } from '../labs/infer-lab';
import { PixelLab } from '../labs/pixel-lab';
import { RgbLab } from '../labs/rgb-lab';
import { SoundLab } from '../labs/sound-lab';

@Component({ selector: 'page-datos', imports: [KIT, ByteLab, TextLab, InferLab, PixelLab, RgbLab, SoundLab], templateUrl: './datos-y-bits.html' })
export class Page {
  mac: Part[] = [
    { t: '3C:', n: 'Primer byte', d: 'Vale 60 en decimal. Los tres primeros bytes forman un código que identifica al fabricante.' },
    { t: '5A:', n: 'Segundo byte', d: 'Sigue siendo parte del código del fabricante.' },
    { t: 'B4:', n: 'Tercer byte', d: 'Con este termina el código del fabricante. Una misma empresa puede tener varios.' },
    { t: '01:', n: 'Cuarto byte', d: 'Desde aquí, el fabricante numera cada unidad que produce.' },
    { t: '2E:', n: 'Quinto byte', d: 'Los tres últimos bytes permiten más de 16 millones de equipos por código.' },
    { t: '7F', n: 'Sexto byte', d: 'Vale 127. Muchos teléfonos ya no muestran su dirección real: inventan una para cada red Wi-Fi, y así es más difícil seguirles el rastro.' },
  ];
  pesos: Bar[] = [
    { n: 'Una letra', v: 1, t: '1 byte' }, { n: 'Una página de texto', v: 2000, t: '2 KB' }, { n: 'Una foto JPEG', v: 3e6, t: '3 MB' }, { n: 'Una canción', v: 5e6, t: '5 MB' }, { n: 'Una película HD', v: 5e9, t: '5 GB' }, { n: 'Un disco común', v: 1e12, t: '1 TB' },
  ];
}

import { Component } from '@angular/core';
import { KIT, NetLink, NetNode, NetStep, Part, Era } from '../ui/kit';
import { SignalLab } from '../labs/signal-lab';
import { FiberLab } from '../labs/fiber-lab';
import { ModulationLab } from '../labs/modulation-lab';
import { RepeaterLab } from '../labs/repeater-lab';

@Component({ selector: 'page-senales', imports: [KIT, SignalLab, FiberLab, ModulationLab, RepeaterLab], templateUrl: './senales-y-medios.html' })
export class Page {
  paridad: Part[] = [
    { t: '1011001', n: 'Datos', d: 'Siete bits que contienen cuatro unos. La cantidad ya es par.' },
    { t: '0', n: 'Bit de paridad', d: 'Vale 0 porque no hace falta agregar otro uno. Si los datos tuvieran tres o cinco unos, valdría 1.' },
  ];
  mar: Era[] = [
    { y: '1858', t: 'Telégrafo', d: 'El primer cable transatlántico tardaba muchas horas en transmitir un mensaje breve y dejó de funcionar a las pocas semanas. Aun así, demostró que era posible.' },
    { y: '1956', t: 'TAT-1', d: 'El primer cable telefónico, de cobre, permitía unas decenas de llamadas simultáneas.' },
    { y: '1988', t: 'TAT-8', d: 'El primero de fibra óptica en cruzar el Atlántico. Transportaba 280 Mbps, lo que hoy contrata un hogar.' },
    { y: '2018', t: 'MAREA', d: 'Une Virginia y Bilbao. Se diseñó para 160 Tbps: más de medio millón de veces la capacidad del TAT-8.' },
  ];
  nodes: NetNode[] = [
    { id: 't', icon: 'phone', label: 'Teléfono', x: 7, y: 45 }, { id: 'r', icon: 'router', label: 'Router', x: 28, y: 45 },
    { id: 'm', icon: 'modem', label: 'Módem', x: 50, y: 45 }, { id: 'p', icon: 'isp', label: 'Proveedor', x: 72, y: 45 }, { id: 's', icon: 'server', label: 'Servidor', x: 93, y: 45 },
  ];
  links: NetLink[] = [{ a: 't', b: 'r', kind: 'wifi', label: 'radio' }, { a: 'r', b: 'm', label: 'cobre' }, { a: 'm', b: 'p', kind: 'fibra', label: 'fibra' }, { a: 'p', b: 's', label: 'cobre' }];
  steps: NetStep[] = [
    { at: 't', title: 'Bits en memoria', text: 'El teléfono tiene los bits listos y los entrega a su radio Wi-Fi.' },
    { at: 'r', title: 'De radio a electricidad', text: 'La antena del router capta las ondas, recupera los bits y los vuelve a emitir como pulsos eléctricos por un cable de cobre.' },
    { at: 'm', title: 'De electricidad a luz', text: 'El equipo del proveedor lee los pulsos eléctricos y enciende un láser al ritmo de los bits.' },
    { at: 'p', title: 'De luz a electricidad', text: 'Un sensor de luz convierte los destellos otra vez en corriente. En el camino pudo haber varios repetidores.' },
    { at: 's', title: 'Los mismos bits', text: 'Tres conversiones después, el servidor recibe exactamente la misma secuencia que salió del teléfono.' },
  ];
}

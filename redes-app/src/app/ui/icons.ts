import { Component, computed, input } from '@angular/core';

/** Trazos en una caja de 40×40. Router y switch siguen la simbología habitual de los diagramas de red. */
export const ICONS = {
  pc: 'M6 7h28v19H6zM15 33h10M20 26v7',
  laptop: 'M9 9h22v16H9zM5 30h30M9 25l-4 5M31 25l4 5',
  phone: 'M13 5h14v30H13zM18 31h4',
  tablet: 'M9 5h22v30H9zM18 31h4',
  server: 'M10 5h20v30H10zM14 11h12M14 17h12M20 28h.01',
  printer: 'M12 14V6h16v8M8 14h24v13H8zM12 22h16v12H12z',
  tv: 'M5 8h30v20H5zM13 34h14',
  camera: 'M6 12h20v14H6zM26 17l8-4v12l-8-4',
  ipphone: 'M7 16h26v17H7zM11 16V8h18v8M13 22h5M13 27h5M23 21h6v7h-6z',
  router: 'M20 5a15 15 0 1 0 .01 0M20 17V9M17 12l3-3 3 3M20 23v8M17 28l3 3 3-3M9 20h7M13 17l3 3-3 3M31 20h-7M27 17l-3 3 3 3',
  switch: 'M5 10h30v20H5zM10 16h18M25 13l3 3-3 3M30 24H12M15 21l-3 3 3 3',
  ap: 'M8 25h24v8H8zM13 29h.01M20 25v-5M15 16a7 7 0 0 1 10 0M11 11a13 13 0 0 1 18 0',
  modem: 'M6 17h28v13H6zM11 24h.01M16 24h.01M21 24h8M12 17l-3-8M28 17l3-8',
  firewall: 'M6 8h28v24H6zM6 16h28M6 24h28M16 8v8M26 8v8M12 16v8M21 16v8M30 16v8M16 24v8M26 24v8',
  cloud: 'M12 30a7 7 0 0 1-1-14 10 10 0 0 1 19-1 7.500 7.500 0 0 1-1 15z',
  isp: 'M8 34V12h14v22M22 34V19h10v15M5 34h30M12 17h2M17 17h1M12 23h2M17 23h1M12 29h2M17 29h1M26 25h2M26 30h2',
  tower: 'M20 14v21M13 35l7-21 7 21M16 27h8M12 6a11 11 0 0 0 0 13M28 6a11 11 0 0 1 0 13',
  satellite: 'M16 16l8 8M13 19l6-6 8 8-6 6zM5 11l6-6 6 6-6 6zM23 29l6-6 6 6-6 6zM9 25a7 7 0 0 0 6 6',
  watch: 'M12 12h16v16H12zM15 12l1-7h8l1 7M15 28l1 7h8l1-7M20 17v4h3',
  headset: 'M8 24v-4a12 12 0 0 1 24 0v4M6 22h6v10H6zM28 22h6v10h-6z',
  sensor: 'M20 35V20M14 35h12M20 5c-4 5-6 8-6 10a6 6 0 0 0 12 0c0-2-2-5-6-10z',
  valve: 'M4 18h10v8H4zM26 18h10v8H26zM14 16h12v12H14zM20 16V8M13 8h14',
  house: 'M5 19L20 6l15 13M9 16v18h22V16M17 34v-9h6v9',
  splitter: 'M5 20h9M14 12l12-6v28l-12-6zM26 12h9M26 28h9',
  pay: 'M8 8h16v26H8zM12 13h8v5h-8zM12 24h.01M16 24h.01M20 24h.01M29 13a9 9 0 0 1 0 14M33 9a15 15 0 0 1 0 22',
  stack: 'M20 5l15 7-15 7-15-7zM5 20l15 7 15-7M5 28l15 7 15-7',
  cable: 'M12 4h16v14H12zM16 4v5M20 4v5M24 4v5M16 18v5h8v-5M20 23v4c0 6-12 2-12 9',
  envelope: 'M5 10h30v21H5zM5 11l15 12 15-12',
  pin: 'M20 36C12 26 8 20 8 15a12 12 0 0 1 24 0c0 5-4 11-12 21zM20 19a4 4 0 1 0 0-8 4 4 0 0 0 0 8',
  split: 'M15 5h10v8H15zM20 13v14M8 27v-7h24v7M3 27h10v8H3zM15 27h10v8H15zM27 27h10v8H27z',
  hex: 'M20 4l14 8v16l-14 8-14-8V12zM23 13c-5 2-7 6-7 10a4.500 4.500 0 1 0 4.500-4.500c-2 0-3.500 1-4.300 2.500',
  ticket: 'M5 11h30v6a3 3 0 0 0 0 6v6H5v-6a3 3 0 0 0 0-6zM25 11v4M25 18v4M25 25v4M11 17h8M11 23h8',
  door: 'M10 35V5h20v30M5 35h30M25 20h.01M10 5l12 5v25',
  ask: 'M5 6h30v22H19l-8 7v-7H5zM16 14a4 4 0 1 1 5.500 3.700c-1.500 .6-1.500 1.300-1.500 2.300M20 23.500h.01',
  signpost: 'M20 4v32M14 36h12M20 7h11l4 4-4 4H20zM20 18H9l-4 4 4 4h11z',
  parcels: 'M5 9h13v11H5zM5 13h13M22 14h12M30 10l4 4-4 4M22 21h13v11H22zM22 25h13M18 26H6M10 22l-4 4 4 4',
  services: 'M5 6h13v12H5zM22 6h13v12H22zM5 22h13v12H5zM22 22h13v12H22zM5 10h13M22 7l6.500 6L35 7M9 26h5M9 30h5M26 26l3 2-3 2M30 31h3',
  diagnose: 'M17 6a11 11 0 1 0 0 22 11 11 0 0 0 0-22zM25 25l10 10M9 17h4l2.500-5 3.500 10 2.500-5h4',
  index: 'M8 6h18l6 6v22H8zM14 16h12M14 22h12M14 28h7',
} as const;
export type IconName = keyof typeof ICONS;

@Component({
  selector: 'app-icon',
  template: `<svg viewBox="0 0 40 40" [style.width.px]="size()" [style.height.px]="size()" aria-hidden="true"><path [attr.d]="d()" /></svg>`,
  styles: `:host{display:inline-flex} path{fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}`,
})
export class Icon {
  readonly name = input.required<IconName>();
  readonly size = input(28);
  protected readonly d = computed(() => ICONS[this.name()]);
}

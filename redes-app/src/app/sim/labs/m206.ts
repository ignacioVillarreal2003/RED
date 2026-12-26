import { reboot } from '../engine/ios';
import { Lab, type Practice } from './kit';

const LAN = '255.255.255.0', P2P = '255.255.255.252', up = (i: string, a: string, m = LAN) => `int ${i}\nip address ${a} ${m}\nno shutdown`;
const sw = (c: Lab) => c.all('switch')[0];
/** La misma red, después de reiniciar los equipos de Abuja con lo que tengan guardado. */
const after = (c: Lab, ...names: string[]) => { const n = c.net.clone(); n.run(2000); for (const d of names.map(x => n.dev(x))) reboot(n, d); return new Lab(n); };
export const LABS: Practice[] = [
  {
    id: '206-basico', mod: 206, level: 'básico', title: 'Lo que recuerda un switch', min: 20,
    goal: 'Comprobar qué se pierde al reiniciar un switch y qué hace falta para conservarlo.', skills: ['running-config', 'startup-config', 'reload'],
    story: 'Llegó el switch para la oficina de Abuja. Está recién sacado de la caja y se llama Switch. TI es tu portátil, conectada también a su consola.\nVas a ponerle nombre dos veces. La primera, sin guardar.',
    topo: { dev: 'Switch switch 380 220;TI laptop 160 120;IMP printer 160 330;PC1 pc 600 220', wire: 'TI Switch:f0/1;IMP Switch:f0/2;PC1 Switch:f0/3', cfg: { TI: `ip 10.63.11.21/24`, IMP: 'ip 10.63.11.30/24', PC1: 'ip 10.63.11.22/24' } },
    tasks: [
      { text: 'Antes de configurar nada, haz ping desde TI a la impresora, 10.63.11.30.', check: c => c.did('TI', /^ping 10\.63\.11\.30/), hints: ['Un switch reenvía tramas sin configuración. Por eso también hay que protegerlo pronto.'] },
      { text: 'En la terminal del switch, mira qué tiene guardado y qué hay en su memoria flash.', check: c => ['show startup-config', 'show flash'].every(x => c.net.facts.some(f => f.cmd.startsWith(x))) || c.fail('Faltan show startup-config y show flash:, en el switch.'), hints: ['enable, y después show startup-config.', 'show flash: muestra la imagen del sistema.'] },
      { text: 'Ponle el nombre S9 y reinícialo con reload, sin guardar. ¿Cómo se llama al volver?', check: c => { const f = c.net.facts, a = f.findIndex(x => /^hostname S9$/i.test(x.cmd)); if (a < 0) return c.fail('Todavía no le pusiste el nombre S9.'); const b = f.findIndex((x, i) => i > a && x.cmd === 'reload'); return b < 0 ? c.fail('Falta reiniciarlo con reload.') : !f.slice(a, b).some(x => /^(write|copy running)/.test(x.cmd)) || c.fail('Lo guardaste antes de reiniciar. Reinicia la práctica y prueba primero sin guardar.'); }, hints: ['configure terminal, hostname S9, end, reload.', 'Confirma con Enter.'] },
      { text: 'Ponle el nombre otra vez y guarda la configuración.', check: c => sw(c).startup?.g.name === 'S9' || c.fail('La configuración guardada no tiene el nombre S9.'), hints: ['copy running-config startup-config, y Enter para aceptar el nombre del archivo.', 'write memory hace lo mismo.'] },
      { text: 'Reinícialo de nuevo y comprueba que conserva el nombre.', check: c => { const f = c.net.facts, s = f.findIndex(x => /^(write|copy running)/.test(x.cmd)); return (s >= 0 && f.some((x, i) => i > s && x.cmd === 'reload') || c.fail('Falta un reinicio después de guardar.')) && (sw(c).g.name === 'S9' || c.fail('El switch no se llama S9.')); }, hints: ['Lee los mensajes del arranque: ahora encuentra algo en la NVRAM.'] },
    ],
    result: 'El switch se llama S9 después de reiniciarse.',
    sol: [{ on: 'TI', cmd: 'ping 10.63.11.30' }, { on: 'Switch', cmd: 'show startup-config\nshow flash:\nconfigure terminal\nhostname S9\nend\nreload\n' }, { on: 'Switch', cmd: 'configure terminal\nhostname S9\nend\ncopy running-config startup-config\n' }, { on: 'S9', cmd: 'reload\n' }],
    why: 'Cada comando cambia running-config, que está en la RAM. Al reiniciar, la RAM se vacía y el switch lee startup-config, en la NVRAM. La primera vez no había nada ahí.\nLa imagen del sistema nunca estuvo en riesgo: está en la flash, y configurar no la modifica.',
    errors: [['Copiar en el orden inverso', 'copy startup-config running-config lee lo guardado. No guarda nada.'], ['Creer que el cambio no se aplicó porque se perdió', 'Se aplicó en el momento. Lo que faltó fue guardarlo.']],
    read: ['las-cuatro-memorias', 'encender-un-switch', 'del-boton-al-primer-comando'],
  },
  {
    id: '206-intermedio', mod: 206, level: 'intermedio', title: 'Administrar S9 sin viajar', min: 35,
    goal: 'Preparar un switch para que se lo administre por SSH desde otra red.', skills: ['interfaz VLAN', 'ip default-gateway', 'SSH', 'administración dentro de banda'],
    story: 'S9 está en Abuja y tú, en la sede, con la portátil TI (10.50.11.21). Hoy hay alguien en Abuja con la consola conectada: es la última oportunidad de dejarlo listo sin viajar.\nLa red de Abuja es 10.63.11.0/24 y R9 es la .1. A S9 le corresponde la .2, en la VLAN 1. El dominio de la empresa es red.test.',
    topo: { dev: 'TI laptop 80 220;R1 router 250 220;R9 router 450 220;S9 switch 640 220;PC1 pc 800 120;IMP printer 800 330', wire: 'R1:g0/0 TI;R1:g0/1 R9:g0/1;R9:g0/0 S9:g0/1;PC1 S9:f0/1;IMP S9:f0/2', cfg: {
      TI: 'ip 10.50.11.21/24\ngw 10.50.11.1', PC1: 'ip 10.63.11.21/24\ngw 10.63.11.1', IMP: 'ip 10.63.11.30/24\ngw 10.63.11.1', R1: up('g0/0', '10.50.11.1') + '\n' + up('g0/1', '10.69.63.1', P2P) + '\nexit\nip route 10.63.0.0 255.255.0.0 10.69.63.2', R9: up('g0/0', '10.63.11.1') + '\n' + up('g0/1', '10.69.63.2', P2P) + '\nexit\nip route 0.0.0.0 0.0.0.0 10.69.63.1' } },
    tasks: [
      { text: 'Dale a S9 la dirección 10.63.11.2/24 en la interfaz VLAN 1.', check: c => c.is('S9', '10.63.11.2/24') && c.ping('PC1', '10.63.11.2'), hints: ['interface vlan 1, ip address 10.63.11.2 255.255.255.0, no shutdown.', 'Pruébala desde PC1, que está en la misma red.'] },
      { text: 'Consigue que S9 conteste también a TI.', check: c => c.ping('TI', '10.63.11.2'), hints: ['La pregunta de TI llega. ¿A quién le entrega S9 la respuesta para otra red?', 'En configuración global: ip default-gateway 10.63.11.1.'] },
      { text: 'Prepara SSH: dominio, claves de 2048 bits, un usuario con contraseña cifrada y una clave para el modo privilegiado.', check: c => { const g = c.dev('S9').g; return !g.domain ? c.fail('Falta el dominio.') : !g.rsa || g.rsa < 2048 ? c.fail('Faltan las claves RSA de 2048 bits.') : !Object.keys(g.users ?? {}).length ? c.fail('Falta un usuario.') : !!g.secret || c.fail('Falta enable secret.'); }, hints: ['ip domain-name red.test', 'crypto key generate rsa general-keys modulus 2048', 'username soporte secret, y enable secret.'] },
      { text: 'Acepta SSH en las líneas remotas y rechaza Telnet.', check: c => c.tcp('TI', '10.63.11.2', 22) && (!c.tcp('TI', '10.63.11.2', 23) || c.fail('S9 todavía acepta Telnet.')), hints: ['line vty 0 15', 'login local y transport input ssh'] },
      { text: 'Entra por SSH desde TI.', check: c => c.did('TI', /^ssh 10\.63\.11\.2/), hints: ['ssh -l soporte 10.63.11.2'] },
      { text: 'Asegúrate de que todo siga funcionando después de un corte de luz en Abuja.', check: c => { const o = after(c, 'S9'); return c.also(o, o.tcp('TI', '10.63.11.2', 22), 'Si S9 se reinicia ahora'); }, hints: ['Puedes guardar desde la misma sesión SSH.', 'copy running-config startup-config'] },
    ],
    result: 'TI entra a S9 por SSH, Telnet está cerrado y la configuración sobrevive a un reinicio.',
    sol: [{ on: 'S9', run: 'int vlan 1\nip address 10.63.11.2 255.255.255.0\nno shutdown\nexit\nip default-gateway 10.63.11.1\nip domain-name red.test\ncrypto key generate rsa general-keys modulus 2048\nusername soporte secret Red-2024\nenable secret Priv-2024\nline vty 0 15\nlogin local\ntransport input ssh' }, { on: 'TI', cmd: 'ssh -l soporte 10.63.11.2\nRed-2024\nexit' }, { on: 'S9', cmd: 'copy running-config startup-config\n' }],
    why: 'Un switch reenvía tramas sin tener dirección. La interfaz VLAN existe para que él mismo participe en la red, como un equipo más. Y como cualquier equipo, necesita una puerta de enlace para contestar a otra red.\nEl orden importa: la consola, que está fuera de banda, prepara el acceso dentro de banda. Si algo falla más adelante, la consola volverá a ser el único camino.',
    errors: [['Ponerle la dirección a un puerto Fa o Gi', 'En un switch de capa 2 los puertos no llevan IP. Va en la interfaz VLAN.'], ['Usar ip route en lugar de ip default-gateway', 'Este switch no enruta. ip default-gateway es solo para su propio tráfico.'], ['Irse sin guardar', 'Al primer corte de luz habrá que viajar.']],
    read: ['dentro-y-fuera-de-banda', 'encender-un-switch', 'telnet-y-ssh'],
  },
  {
    id: '206-avanzado', mod: 206, level: 'avanzado', title: 'Después del corte de luz', min: 45,
    goal: 'Reconstruir una sucursal que perdió la configuración que nadie había guardado, y dejarla preparada para el próximo corte.', skills: ['startup-config', 'VLAN', 'enlace troncal', 'ruta predeterminada', 'verificación'],
    story: 'Volvió la luz en Abuja y nada funciona. El switch arrancó como nuevo: nunca se había guardado. R9 recuperó una versión vieja, sin el enlace con la sede.\nPor suerte existe una hoja con el plan. Personal: VLAN 10, puertos Fa0/1 y Fa0/2, red 10.63.10.0/24. Cámaras: VLAN 20, puerto Fa0/3, red 10.63.20.0/24. Gi0/1 es un troncal hacia R9. El enlace de R9 con la sede es Gi0/1, con la dirección 10.69.63.2/30, y del otro lado está la 10.69.63.1.\nR1, en la sede, está bien.',
    topo: { dev: 'TI pc 80 220;R1 router 240 220;R9 router 430 220;Switch switch 620 220;ANA pc 790 90;LEO pc 800 220;CAM pc 790 350', wire: 'R1:g0/0 TI;R1:g0/1 R9:g0/1;R9:g0/0 Switch:g0/1;ANA Switch:f0/1;LEO Switch:f0/2;CAM Switch:f0/3', saved: ['R1', 'R9'], cfg: {
      TI: 'ip 10.50.11.21/24\ngw 10.50.11.1', ANA: 'ip 10.63.10.21/24\ngw 10.63.10.1', LEO: 'ip 10.63.10.22/24\ngw 10.63.10.1', CAM: 'ip 10.63.20.40/24\ngw 10.63.20.1',
      R1: up('g0/0', '10.50.11.1') + '\n' + up('g0/1', '10.69.63.1', P2P) + '\nexit\nip route 10.63.0.0 255.255.0.0 10.69.63.2',
      R9: 'int g0/0\nno shutdown\nint g0/0.10\nencapsulation dot1q 10\nip address 10.63.10.1 255.255.255.0\nint g0/0.20\nencapsulation dot1q 20\nip address 10.63.20.1 255.255.255.0' } },
    tasks: [
      { text: 'Mira qué recuperó cada equipo: la configuración guardada de R9 y la del switch.', check: c => c.did('R9', /^show startup-config/) && (c.net.facts.some(f => f.dev !== 'R9' && f.cmd.startsWith('show startup-config')) || c.fail('Falta mirar la del switch.')), hints: ['show startup-config, en modo privilegiado.', 'Compara lo que ves con la hoja del plan. Anota lo que falta.'] },
      { text: 'Reconstruye el switch según el plan. ANA, LEO y CAM deben llegar a su puerta de enlace.', check: c => c.pings('ANA>10.63.10.1', 'LEO>10.63.10.1', 'CAM>10.63.20.1'), hints: ['Primero crea las VLAN 10 y 20. Después asigna los puertos.', 'interface range f0/1-2, switchport mode access, switchport access vlan 10.', 'En g0/1: switchport mode trunk.'] },
      { text: 'Comprueba que Personal y Cámaras estén en VLAN distintas, y que el switch se llame S9.', check: c => { const s = sw(c), v = (p: string) => s.ifs.find(i => i.n === 'FastEthernet0/' + p)?.vlan; return v('1') !== 10 || v('2') !== 10 ? c.fail('Fa0/1 y Fa0/2 deben estar en la VLAN 10.') : v('3') !== 20 ? c.fail('Fa0/3 debe estar en la VLAN 20.') : s.g.name === 'S9' || c.fail('El switch todavía no se llama S9.'); }, hints: ['show vlan brief', 'hostname S9'] },
      { text: 'Devuelve a R9 el enlace con la sede. TI debe llegar a ANA y a CAM.', check: c => c.pings('TI>ANA', 'TI>CAM'), hints: ['En g0/1: ip address 10.69.63.2 255.255.255.252 y no shutdown.', 'R9 también necesita saber volver: ip route 0.0.0.0 0.0.0.0 10.69.63.1.'] },
      { text: 'Haz que la sucursal resista el próximo corte.', check: c => { if (!sw(c).startup) return c.fail(`El switch no tiene nada guardado.`); const o = after(c, 'R9', sw(c).g.name); return c.also(o, o.pings('TI>ANA', 'TI>LEO', 'TI>CAM'), 'Si se corta la luz ahora'); }, hints: ['Son dos equipos. Los dos necesitan guardar.', 'Compruébalo de verdad: apágalos y enciéndelos desde el inspector.'] },
    ],
    result: 'La sucursal funciona y vuelve a funcionar después de reiniciar R9 y S9.',
    sol: [{ on: 'R9', cmd: 'show startup-config' }, { on: 'Switch', cmd: 'show startup-config' }, { on: 'Switch', run: 'hostname S9\nvlan 10\nname PERSONAL\nvlan 20\nname CAMARAS\nint range f0/1-2\nswitchport mode access\nswitchport access vlan 10\nint f0/3\nswitchport mode access\nswitchport access vlan 20\nint g0/1\nswitchport mode trunk' }, { on: 'R9', run: up('g0/1', '10.69.63.2', P2P) + '\nexit\nip route 0.0.0.0 0.0.0.0 10.69.63.1' }, { on: 'R9', cmd: 'copy running-config startup-config\n' }, { on: 'S9', cmd: 'copy running-config startup-config\n' }],
    why: 'Un corte de luz no rompió nada. Mostró cuánto de la red vivía solo en la memoria RAM.\nSe reconstruye desde lo más cercano a los equipos hacia afuera: primero el switch, después la salida. Así cada prueba depende solo de lo que ya funciona. Y sin la hoja del plan no habría sido posible: la documentación también es un respaldo.',
    errors: [['Guardar antes de probar', 'Si guardas un error, también sobrevivirá al reinicio.'], ['Buscar la falla en R1', 'La sede no perdió la energía y su configuración está completa. Empieza por lo que cambió.'], ['Guardar solo en R9', 'El switch volvería a arrancar vacío, y la sucursal con él.']],
    read: ['las-cuatro-memorias', 'como-arranca-un-router', 'casos-la-sucursal-de-abuja'],
  },
];

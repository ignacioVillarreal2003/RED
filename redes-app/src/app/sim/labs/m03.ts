import type { Practice } from './kit';

export const LABS: Practice[] = [
  {
    id: '3-basico', mod: 3, level: 'básico', title: 'Que el teléfono entre al Wi-Fi', min: 10,
    goal: 'Asociar equipos a una red inalámbrica y reconocer las tres causas más comunes de falla.', skills: ['Wi-Fi', 'clave de red', 'alcance'],
    story: 'Una veterinaria tiene un punto de acceso con la red Veterinaria y la clave patitas2024. La recepcionista no logra conectar el teléfono. La notebook del consultorio, tampoco.\nEl servidor de turnos está en 192.168.8.5 y las direcciones ya están puestas.',
    topo: { dev: 'S1 switch 340 340;AP1 ap 340 190;TURNOS server 520 340;TEL phone 200 120;NB laptop 720 120', wire: 'AP1 S1:f0/1;TURNOS S1:f0/2', cfg: { AP1: 'wifi Veterinaria patitas2024 6', TURNOS: 'ip 192.168.8.5/24\nweb Turnos de hoy', TEL: 'ip 192.168.8.31/24\nwifi Veterinaria patitas', NB: 'if Wireless0\nip 192.168.8.32/24\nwifi Veterinaria patitas2024' } },
    tasks: [
      { text: 'Consigue que TEL se conecte a la red Veterinaria.', check: c => !!c.net.dev('TEL').ifs[0].rt?.up || c.fail(c.net.dev('TEL').ifs[0].rt?.why || 'TEL no está conectado.'), hints: ['Las propiedades del teléfono dicen por qué no se conecta.', 'Compara la clave del teléfono con la del punto de acceso, letra por letra.'] },
      { text: 'Consigue que NB se conecte sin cambiar su configuración.', check: c => !!c.iface('NB', 'Wireless0')?.rt?.up || c.fail(c.iface('NB', 'Wireless0')?.rt?.why || 'NB no está conectada.'), hints: ['La red y la clave de NB están bien. Selecciona el punto de acceso y mira el círculo.', 'La notebook está fuera del alcance. Arrástrala hacia adentro del círculo.'] },
      { text: 'Abre la página de turnos (192.168.8.5) desde los dos equipos.', check: c => c.webOk('TEL', 'http://192.168.8.5') && c.webOk('NB', 'http://192.168.8.5'), hints: ['Usa el navegador de cada equipo.'] },
    ],
    result: 'El teléfono y la notebook aparecen unidos al punto de acceso y muestran «Turnos de hoy».',
    sol: [{ on: 'TEL', run: 'wifi Veterinaria patitas2024' }, { on: 'NB', move: [470, 120] }],
    why: 'Para asociarse a una red Wi-Fi hacen falta tres cosas a la vez: el nombre exacto, la clave correcta y señal suficiente. Si falla cualquiera, no hay enlace y ninguna configuración de IP puede ayudar.\nUna vez asociado, el punto de acceso traduce entre el aire y el cable. Para el servidor, el teléfono es un equipo más.',
    errors: [['Cambiar la dirección IP cuando no hay enlace', 'La IP pertenece a una capa superior. Primero tiene que haber conexión con el punto de acceso.'], ['Escribir el nombre con otra mayúscula', 'Veterinaria y veterinaria son dos redes distintas.']],
    read: ['redes-inalambricas', 'wifi-y-datos-moviles'],
  },
  {
    id: '3-intermedio', mod: 3, level: 'intermedio', title: 'Tres puntos de acceso que se pisan', min: 20,
    goal: 'Repartir los canales de 2.4 GHz para que varios puntos de acceso cercanos no se estorben.', skills: ['canales Wi-Fi', 'interferencia', 'medición'],
    story: 'Un coworking puso tres puntos de acceso para cubrir todo el piso. Hay señal en todos lados, pero la conexión se siente lenta. Quien los instaló dejó el canal que venía de fábrica.\nEl servidor está en 192.168.20.5. Puedes cambiar los puntos de acceso, pero no moverlos.',
    topo: { dev: 'S1 switch 400 380;AP1 ap 220 200;AP2 ap 400 140;AP3 ap 580 200;SRV server 600 380;T1 phone 120 100;T2 phone 400 30;T3 phone 690 100', wire: 'AP1 S1:f0/1;AP2 S1:f0/2;AP3 S1:f0/3;SRV S1:g0/1', cfg: { AP1: 'wifi Piso-A cowork-2024 1', AP2: 'wifi Piso-B cowork-2024 1', AP3: 'wifi Piso-C cowork-2024 3', SRV: 'ip 192.168.20.5/24', T1: 'ip 192.168.20.11/24\nwifi Piso-A cowork-2024', T2: 'ip 192.168.20.12/24\nwifi Piso-B cowork-2024', T3: 'ip 192.168.20.13/24\nwifi Piso-C cowork-2024' } },
    tasks: [
      { text: 'Mide la situación: haz ping desde T2 al servidor y anota el tiempo.', check: c => c.did('T2', /^ping 192\.168\.20\.5/), hints: ['Los teléfonos también tienen terminal en este simulador. Haz doble clic en T2.'] },
      { text: 'Asigna canales para que ningún punto de acceso se pise con otro.', check: c => c.all('ap').every(d => { const o = c.net.clash(d, d.ifs.find(i => i.t === 'wlan')!); return !o.length || c.fail(`El canal de ${d.g.name} se pisa con el de ${o.map(x => x.g.name).join(' y ')}.`); }), hints: ['En 2.4 GHz cada canal ocupa parte de los vecinos. Dos canales con números cercanos también se molestan.', 'Hace falta una separación de cinco canales. Entre el 1 y el 13 caben tres.', 'La combinación clásica es 1, 6 y 11.'] },
      { text: 'Comprueba que los tres teléfonos sigan llegando al servidor.', check: c => c.pings('T1>SRV', 'T2>SRV', 'T3>SRV'), hints: ['Si uno se desconectó, revisa que el nombre y la clave del punto de acceso no hayan cambiado.'] },
    ],
    result: 'Los avisos de canal desaparecen y el ping desde T2 baja varios milisegundos.',
    sol: [{ on: 'T2', cmd: 'ping 192.168.20.5' }, { on: 'AP1', run: 'wifi Piso-A cowork-2024 1' }, { on: 'AP2', run: 'wifi Piso-B cowork-2024 6' }, { on: 'AP3', run: 'wifi Piso-C cowork-2024 11' }],
    why: 'El aire es un medio compartido: si dos puntos de acceso usan la misma frecuencia, uno espera o repite mientras el otro habla. Los canales de 2.4 GHz están separados 5 MHz, pero cada transmisión ocupa unos 20 MHz.\nPor eso 1, 6 y 11 conviven, y 1 y 3 no.',
    errors: [['Usar los canales 1, 2 y 3', 'Son números distintos, pero casi la misma frecuencia. Interfieren igual que si fueran el mismo.'], ['Agregar otro punto de acceso para que ande mejor', 'Más equipos en el mismo canal significan más turnos de espera, no más velocidad.']],
    read: ['wifi-y-datos-moviles', 'la-radio-por-dentro', 'turnos-en-el-aire'],
  },
  {
    id: '3-avanzado', mod: 3, level: 'avanzado', title: 'Wi-Fi para visitas sin abrir la puerta', min: 35,
    goal: 'Ofrecer una red inalámbrica para invitados que llegue a Internet, pero no a los equipos internos.', skills: ['Wi-Fi para invitados', 'VLAN', 'listas de acceso'],
    story: 'Un hotel usa una sola red para todo. El huésped conectado en el lobby puede abrir el sistema de reservas. Hay que separarlos.\nEl personal queda en la VLAN 10 y los huéspedes, en la VLAN 20. R1 ya tiene las dos subinterfaces: 192.168.10.1 y 192.168.20.1. S1 todavía tiene todos los puertos en la VLAN 1.\nEl punto de acceso AP-HUESP está en Fa0/2; el del personal, en Fa0/1; el servidor RESERVAS, en Fa0/3; y el router, en Gi0/1.',
    topo: { dev: 'R1 router 420 90;S1 switch 420 230;AP-PERS ap 220 230;AP-HUESP ap 620 230;RESERVAS server 420 380;EMPLE laptop 110 120;HUESPED phone 740 120;WEB server 640 60', wire: 'AP-PERS S1:f0/1;AP-HUESP S1:f0/2;RESERVAS S1:f0/3;R1:g0/0 S1:g0/1;R1:g0/1 WEB', cfg: {
      'AP-PERS': 'wifi Personal solo-personal 1', 'AP-HUESP': 'wifi Huespedes bienvenidos 11', EMPLE: 'if Wireless0\nip 192.168.10.50/24\ngw 192.168.10.1\nwifi Personal solo-personal', HUESPED: 'ip 192.168.20.50/24\ngw 192.168.20.1\nwifi Huespedes bienvenidos', RESERVAS: 'ip 192.168.10.5/24\ngw 192.168.10.1\nweb Reservas', WEB: 'ip 203.0.113.10/24\ngw 203.0.113.1\nweb Turismo',
      R1: 'int g0/0\nno shutdown\nint g0/0.10\nencapsulation dot1q 10\nip address 192.168.10.1 255.255.255.0\nint g0/0.20\nencapsulation dot1q 20\nip address 192.168.20.1 255.255.255.0\nint g0/1\nip address 203.0.113.1 255.255.255.0\nno shutdown' } },
    tasks: [
      { text: 'En S1, crea las VLAN 10 y 20, asigna los tres puertos de acceso y convierte Gi0/1 en troncal.', check: c => c.ping('EMPLE', 'RESERVAS') && c.ping('EMPLE', '192.168.10.1') && c.ping('HUESPED', '192.168.20.1'), hints: ['Los puertos que van a un equipo o a un punto de acceso son de acceso, con una sola VLAN.', 'El enlace al router lleva las dos VLAN, así que debe ser troncal: switchport mode trunk.', 'Fa0/1 y Fa0/3 van en la VLAN 10. Fa0/2, en la 20.'] },
      { text: 'Haz que los dos puedan abrir http://203.0.113.10.', check: c => c.webOk('EMPLE', 'http://203.0.113.10') && c.webOk('HUESPED', 'http://203.0.113.10'), hints: ['Si las VLAN están bien, ya debería funcionar. Si no, haz ping a la puerta de enlace de cada uno.'] },
      { text: 'Impide que la red de huéspedes llegue a la red 192.168.10.0. El resto debe seguir funcionando.', check: c => c.noPing('HUESPED', 'RESERVAS') && c.noWeb('HUESPED', 'http://192.168.10.5') && c.webOk('HUESPED', 'http://203.0.113.10') && c.webOk('EMPLE', 'http://192.168.10.5') && c.webOk('EMPLE', 'http://203.0.113.10'), hints: ['Separar en VLAN no alcanza: el router une las dos redes. Hace falta una lista de acceso.', 'La lista debe negar de 192.168.20.0 a 192.168.10.0 y después permitir todo lo demás.', 'Aplícala donde entran los huéspedes: interfaz g0/0.20, con ip access-group 100 in.'] },
    ],
    result: 'El huésped navega por Internet y no puede abrir el sistema de reservas. El personal usa las dos cosas.',
    sol: [{ on: 'S1', run: 'vlan 10\nname PERSONAL\nvlan 20\nname HUESPEDES\ninterface fa0/1\nswitchport mode access\nswitchport access vlan 10\ninterface fa0/3\nswitchport mode access\nswitchport access vlan 10\ninterface fa0/2\nswitchport mode access\nswitchport access vlan 20\ninterface gi0/1\nswitchport mode trunk' }, { on: 'R1', run: 'access-list 100 deny ip 192.168.20.0 0.0.0.255 192.168.10.0 0.0.0.255\naccess-list 100 permit ip any any\ninterface g0/0.20\nip access-group 100 in' }],
    why: 'Son dos medidas que se complementan. Las VLAN separan los dominios de difusión: un huésped no recibe las tramas del personal. La lista de acceso decide qué puede cruzar por el router.\nSe aplica a la entrada de la subinterfaz de huéspedes para descartar el paquete cuanto antes. El permit final es indispensable, porque toda lista termina con una negación que no se ve.',
    errors: [['Olvidar permit ip any any', 'La lista niega todo lo que no menciona. Los huéspedes se quedan también sin Internet.'], ['Escribir la máscara normal en la lista', 'Las listas de acceso usan máscara comodín: 0.0.0.255 en lugar de 255.255.255.0.'], ['Dejar Gi0/1 como puerto de acceso', 'El router espera tramas con etiqueta de VLAN. Sin troncal, no reconoce ninguna.']],
    read: ['wifi-y-datos-moviles', 'casos-senal-y-conexion', 'vlan-stp-y-duplex'],
  },
];

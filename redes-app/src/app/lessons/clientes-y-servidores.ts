import { Component } from '@angular/core';
import { Actor, KIT, Msg, Part, NetNode, NetLink, NetStep } from '../ui/kit';
import { RolesLab } from '../labs/roles-lab';
import { LoadLab } from '../labs/load-lab';

@Component({ selector: 'page-clientes', imports: [KIT, RolesLab, LoadLab], templateUrl: './clientes-y-servidores.html' })
export class Page {
  dnsA: Actor[] = [{ label: 'Tú', icon: 'laptop' }, { label: 'ISP', icon: 'server' }, { label: 'Raíz', icon: 'server' }, { label: '.example', icon: 'server' }, { label: 'Tienda', icon: 'server' }];
  dnsM: Msg[] = [
    { from: 0, to: 1, label: '¿Dirección?', text: 'Tu equipo pregunta por www.tienda.example a un solo servidor, que hará el resto del trabajo.' },
    { from: 1, to: 2, label: '¿Y .example?', text: 'Si no tiene la respuesta guardada, empieza por la raíz, el primer nivel de todos los nombres.' },
    { from: 2, to: 1, label: 'Pregunta allí', text: 'La raíz no conoce la tienda, pero sabe quién administra los nombres terminados en .example.' },
    { from: 1, to: 3, label: '¿Y tienda?', text: 'Pregunta al segundo nivel, que tampoco sabe la dirección final.' },
    { from: 3, to: 1, label: 'Pregunta allí', text: 'Le indica cuál es el servidor DNS que eligió la dueña de la tienda.' },
    { from: 1, to: 4, label: '¿Y www?', text: 'Por fin pregunta a quien tiene la información original.' },
    { from: 4, to: 1, label: '203.0.113.10', text: 'La respuesta incluye cuánto tiempo se puede recordar, por ejemplo una hora.' },
    { from: 1, to: 0, label: '203.0.113.10', text: 'Tu equipo recibe la dirección. Todo suele llevar unas decenas de milisegundos.' },
  ];
  url: Part[] = [
    { t: 'https://', n: 'Protocolo', d: 'Las reglas que se usarán. La «s» indica que la conversación va cifrada.' },
    { t: 'www.tienda.example', n: 'Nombre del host', d: 'A qué servidor hay que llegar. Esta es la parte que traduce DNS.' },
    { t: ':443', n: 'Puerto', d: 'A qué programa del servidor se dirige. Casi nunca se escribe, porque HTTPS usa el 443 por convención.' },
    { t: '/menu', n: 'Ruta', d: 'Qué recurso se pide. Solo le interesa al servidor web.' },
    { t: '?tipo=postre', n: 'Parámetros', d: 'Datos adicionales, en pares de nombre y valor. Nunca deberían contener contraseñas, porque la dirección queda en el historial.' },
    { t: '#precios', n: 'Fragmento', d: 'El lugar de la página donde ubicarse. No se envía al servidor: lo usa solo el navegador.' },
  ];
  cdn: NetNode[] = [
    { id: 'u', icon: 'laptop', label: 'Tú, en Lima', x: 10, y: 50, info: 'Pides un video. DNS te dirige a la copia más cercana.' },
    { id: 'c', icon: 'server', label: 'Copia en Lima', x: 42, y: 50, info: 'Está a unos 5 ms. Guarda lo que otras personas pidieron hace poco.' },
    { id: 'o', icon: 'server', label: 'Original en Tokio', x: 88, y: 50, info: 'Tiene la versión original. Está a cientos de milisegundos.' },
  ];
  cdnL: NetLink[] = [{ a: 'u', b: 'c' }, { a: 'c', b: 'o', kind: 'fibra' }];
  cdnS: NetStep[] = [
    { at: 'u', title: 'Primera visita', text: 'Alguien de tu ciudad pide un video por primera vez.' },
    { at: 'c', title: 'No está', text: 'El servidor cercano no lo tiene, así que debe ir a buscarlo.' },
    { at: 'o', title: 'Viaje largo', text: 'Lo solicita al original. Es la única vez que se cruza el océano.' },
    { at: 'c', title: 'Queda una copia', text: 'Lo guarda durante un tiempo y lo entrega.' },
    { at: 'u', title: 'Segunda visita', text: 'La siguiente persona lo recibe desde su propia ciudad, sin viaje largo y sin molestar al original.' },
  ];
  actors: Actor[] = [{ label: 'Navegador', icon: 'laptop' }, { label: 'DNS', icon: 'index' }, { label: 'Servidor web', icon: 'server' }];
  msgs: Msg[] = [
    { from: 0, to: 1, label: '¿Dónde está example.com?', text: 'Las personas usan nombres y las redes usan direcciones numéricas. Primero hay que averiguar la dirección, y eso lo responde un servidor DNS.' },
    { from: 1, to: 0, label: '203.0.113.10', text: 'El servidor DNS devuelve la dirección. El navegador la recuerda un tiempo para no preguntar en cada clic.' },
    { from: 0, to: 2, label: 'Establecer conexión segura', text: 'Navegador y servidor acuerdan cómo cifrar la conversación. A partir de aquí nadie más puede leerla.' },
    { from: 0, to: 2, label: 'GET /menu', text: 'El navegador pide un recurso concreto. Esta es la solicitud del cliente.' },
    { from: 2, to: 2, label: 'Busca el recurso', text: 'El servidor localiza el archivo o ejecuta un programa que arma la página en ese momento.' },
    { from: 2, to: 0, label: '200 OK + la página', text: 'La respuesta incluye un código que indica cómo salió todo, y después el contenido.' },
    { from: 0, to: 0, label: 'Muestra la página', text: 'El navegador interpreta el contenido y lo dibuja. Si la página incluye imágenes, repite el proceso con cada una.' },
  ];
  req = `GET /menu HTTP/1.1
Host: example.com
Accept: text/html
Accept-Language: es`;
  res = `HTTP/1.1 200 OK
Content-Type: text/html; charset=utf-8
Content-Length: 87

<!doctype html>
<title>Menú</title>
<h1>Menú del día</h1>
<p>Sopa de verduras</p>`;
  reqJson = `GET /api/pacientes/1042/notas HTTP/1.1
Host: registros.example
Accept: application/json`;
  resJson = `{
  "paciente": 1042,
  "notas": [
    {
      "autor": "kishori",
      "hora": "14:05",
      "texto": "Presión estable. Control en 4 horas."
    }
  ]
}`;
}

import { Component } from '@angular/core';
import { KIT, NetLink, NetNode } from '../ui/kit';

@Component({ selector: 'page-casos-servicios', imports: [KIT], templateUrl: './casos-servicios-que-fallan.html' })
export class Page {
  nodes: NetNode[] = [
    { id: 'u', icon: 'laptop', label: 'Cliente', x: 8, y: 50, info: 'Recibe un 502. Su conexión funciona: el mensaje llegó.' },
    { id: 'p', icon: 'server', label: 'Proxy', x: 38, y: 50, info: 'Recibe a todos los visitantes. Está bien, y es quien redacta el 502.' },
    { id: 'a', icon: 'server', label: 'Aplicación', x: 68, y: 50, info: 'Aquí está la falla: el programa se detuvo por falta de memoria.' },
    { id: 'd', icon: 'server', label: 'Base de datos', x: 93, y: 50, info: 'Funciona. Si fallara, la aplicación contestaría un 500 y no habría 502.' },
  ];
  links: NetLink[] = [{ a: 'u', b: 'p', label: 'HTTPS' }, { a: 'p', b: 'a', label: '8080' }, { a: 'a', b: 'd', label: '5432' }];
  c502 = `$ curl -I https://tienda.example
HTTP/2 502
server: nginx
content-type: text/html

# En el servidor
$ curl -I http://127.0.0.1:8080
curl: (7) Failed to connect to 127.0.0.1 port 8080: Connection refused`;
  cert = `$ curl https://intranet.example
curl: (60) SSL certificate problem: certificate has expired

$ openssl s_client -connect intranet.example:443 < /dev/null | openssl x509 -noout -subject -dates
subject=CN = intranet.example
notBefore=Dec  1 00:00:00 2025 GMT
notAfter=Mar  1 00:00:00 2026 GMT`;
  dns = `$ dig +noall +answer www.tienda.example @192.0.2.53      # autoritativo
www.tienda.example.   3600   IN   A   198.51.100.20

$ dig +noall +answer www.tienda.example                  # recursivo del proveedor
www.tienda.example.   71043  IN   A   203.0.113.80`;
  mail = `Authentication-Results: mx.destino.example;
   spf=fail (192.0.2.77 no está autorizado por clinica.example)
   dkim=none
   dmarc=fail (p=quarantine)
From: turnos@clinica.example
Subject: Recordatorio de su turno`;
}

# -*- coding: utf-8 -*-
"""Convierte el manual web en un libro de rol en PDF.

    python tools/genera_pdf.py            -> look-outside-manual.pdf
    python tools/genera_pdf.py --html X   -> guarda además el HTML intermedio en X

Necesita Python 3 con beautifulsoup4 y Google Chrome (o Edge). Lee index.html tal y
como queda en el navegador, así que al cambiar el manual basta con volver a ejecutarlo.
"""
import base64, hashlib, html, http.server, json, os, re, shutil, subprocess, sys, tempfile, threading, time, unicodedata, zlib
from bs4 import BeautifulSoup, NavigableString

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SALIDA = os.path.join(RAIZ, 'look-outside-manual.pdf')
CHROMES = [r'C:\Program Files\Google\Chrome\Application\chrome.exe', r'C:\Program Files (x86)\Google\Chrome\Application\chrome.exe',
           r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe', '/usr/bin/google-chrome', '/usr/bin/chromium',
           '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome']
E = html.escape
VIRTUAL = {}  # rutas servidas desde memoria


# ───────────────────────── servidor y navegador ─────────────────────────
class Servidor(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **k): super().__init__(*a, directory=RAIZ, **k)
    def log_message(self, *a): pass
    def do_POST(self):
        VIRTUAL[self.path] = ('application/json', self.rfile.read(int(self.headers['Content-Length'])))
        self.send_response(204); self.end_headers()
    def do_GET(self):
        r = self.path.split('?')[0]
        if r in VIRTUAL:
            tipo, datos = VIRTUAL[r]
            self.send_response(200); self.send_header('Content-Type', tipo); self.send_header('Content-Length', str(len(datos))); self.end_headers()
            self.wfile.write(datos); return
        super().do_GET()


def chrome(*args):
    exe = next((c for c in CHROMES if os.path.exists(c)), None) or shutil.which('google-chrome') or shutil.which('chromium')
    if not exe: sys.exit('No encuentro Google Chrome ni Edge.')
    perfil = tempfile.mkdtemp(prefix='lo-pdf-')
    try:
        r = subprocess.run([exe, '--headless=new', '--disable-gpu', '--no-first-run', '--user-data-dir=' + perfil, *args],
                           stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, timeout=180)
        return r.stdout
    finally:
        shutil.rmtree(perfil, ignore_errors=True)


# Se ejecuta dentro de la página: abre lo que solo sale al pulsar y lo guarda todo en un JSON.
RECOGE = r"""
(async()=>{try{const w=t=>new Promise(r=>setTimeout(r,t));await w(2500);
document.querySelectorAll('.ventana img').forEach(i=>{if(/gif/.test(i.src.slice(0,20))||/[.]gif$/.test(i.src)){const c=document.createElement('canvas');c.width=i.naturalWidth;c.height=i.naturalHeight;c.getContext('2d').drawImage(i,0,0);i.src=c.toDataURL()}}); // los GIF animados eternizan la impresión
const S={};document.querySelectorAll('section[id]').forEach(s=>{s.querySelectorAll('img[data-i]').forEach(i=>{if(!i.getAttribute('src')&&typeof IIMG!=='undefined')i.src=IIMG[i.dataset.i]});S[s.id]=s.outerHTML});
const P={};for(const b of document.querySelectorAll('#ed-mapa .ed-pl')){b.click();await w(30);const p=document.querySelector('#ed-mapa .ed-panel');P[b.dataset.p]=p?p.innerHTML:''}
const lee=async n=>(await fetch([...document.scripts].find(s=>s.src.includes(n)).src)).text();const t8=await lee('parte8.js'),t2=await lee('parte2.js');
const saca=(n,t8)=>{const m=new RegExp('const '+n+' ?= ?([\\[{])').exec(t8);if(!m)return null;let i=m.index+m[0].length-1,k=0,q=null,j=i;for(;j<t8.length;j++){const c=t8[j];if(q){if(c==='\\')j++;else if(c===q)q=null;continue}if(c==="'"||c==='"'||c==='`'){q=c;continue}if('[{('.includes(c))k++;if(']})'.includes(c)&&--k===0)break}return (0,eval)('('+t8.slice(i,j+1)+')')};
const G={};['VN','NOM','APE','OFI','HIST','PERS','MIED','OBJ','RANG'].forEach(n=>{try{G[n]=saca(n,t8)}catch(e){G[n]=null}});
const TABLES=saca('TABLES',t2),ITEMS=saca('ITEMS',t2),DINERO_TABLE=saca('DINERO_TABLE',t2),CAT_LABELS=saca('CAT_LABELS',t2),src=t2.slice(t2.indexOf('function getAmount')),cant={};Object.keys(TABLES).forEach(r=>{cant[r]=[];const f=new Function('r','return ({'+/const map = \{([\s\S]*?)\};/.exec(src)[1]+'})');for(let d=1;d<=20;d++)cant[r].push(f(d)[r]||2)});
const D={S,P,G,cant,exp:LO_EXP,zimg:window.LO_ZIMG||{},nimg:window.LO_NIMG||{},grupos:LO_GRUPOS,etiq:LO_ETIQ,tablas:TABLES,items:ITEMS,dinero:DINERO_TABLE,iimg:typeof IIMG!=='undefined'?IIMG:saca('IIMG',t2),cats:CAT_LABELS,
 lb:JSON.parse(document.getElementById('lb-pags').textContent),ico:Object.fromEntries([...document.querySelectorAll('#navpanel a[href^="#"] img')].map(i=>[i.closest('a').getAttribute('href').slice(1),i.src])),
 ventana:document.querySelector('.ventana').innerHTML,fdata:LO_FDATA,
 npc:Object.fromEntries([...document.querySelectorAll('.npc-card[id]')].map(c=>[c.id,(c.querySelector('.npc-por img')||{}).src||'']))};
await fetch('/__datos',{method:'POST',body:JSON.stringify(D)});document.documentElement.innerHTML='ok'}catch(e){await fetch('/__error',{method:'POST',body:e.stack||''+e})}})();
"""


def recoge(base):
    pag = open(os.path.join(RAIZ, 'index.html'), encoding='utf8').read()
    i = pag.rindex('</body>')
    VIRTUAL['/__datos.html'] = ('text/html; charset=utf-8', (pag[:i] + '<script>' + RECOGE + '</script>' + pag[i:]).encode())
    chrome('--virtual-time-budget=25000', '--dump-dom', base + '/__datos.html')
    if '/__datos' not in VIRTUAL: sys.exit('La página no ha devuelto datos: ' + VIRTUAL.get('/__error', ('', b'sin respuesta'))[1].decode('utf8'))
    return json.loads(VIRTUAL.pop('/__datos')[1].decode('utf8'))


# ───────────────────────── utilidades ─────────────────────────
def imagen(src, base):
    """Las imágenes incrustadas se sirven con nombre propio: así el PDF guarda una sola copia de cada una."""
    if src.startswith('data:'):
        cab, dat = src.split(',', 1)
        b = base64.b64decode(dat) if 'base64' in cab else dat.encode()
        n = '/__img/' + hashlib.md5(b).hexdigest()
        VIRTUAL[n] = (cab[5:].split(';')[0], b)
        return n
    return src.replace(base, '')


def txt(e): return re.sub(r'\s+', ' ', e.get_text(' ', strip=True)).strip() if e else ''
def ident(s): return re.sub(r'[^a-z0-9]+', '-', ''.join(c for c in unicodedata.normalize('NFD', s.lower()) if unicodedata.category(c) != 'Mn')).strip('-')
def sopa(h): return BeautifulSoup(h, 'html.parser')


FUERA = '''script,style,button,input,select,textarea,form,.lo-sig,.to-index,.ec-tog,.ec-bar,.class-tabs,.cr-filters,.fo-filter,.npc-tools,.fn-tools,.fn-calc,
.herr,.bes,#shop-modal,.shop-win,.npc-ver,.ec-grupo,.app-body,.enc-form,.enc-calc,.fv,.enc-out,.vec-out,.vec-list,.ce-app,.tk-app,#sim,.sec-art,.for-dj,.hz-px,.cr-empty,.rr-pie,.lb,.ex,.ed-mapa,.lo-abrir-ficha,.sr-only,.energy-bar'''


PAPEL = [  # (empieza por, qué se imprime en su lugar; None = se quita)
    ('Pulsa una planta para ver', None), ('¿Qué puedo fabricar con', None), ('Elige un ingrediente', None),
    ('En la partida online, el DJ lanza cualquiera', None),
    ('Los NPCs están agrupados', 'Los vecinos están agrupados por el papel que cumplen. Cada ficha lleva su retrato, su cuerpo entero y, si las tiene, sus otras formas. Las misiones tienen capítulo propio.'),
    ('Las misiones salen de las historias', 'Las misiones salen de las historias del edificio. Cada una dice quién la da, qué hay que hacer y qué cambia según lo que decida el grupo.'),
    ('Rellena lo que necesites', 'Copia esta plantilla y rellena lo que necesites. Para el resto, toma como guía un enemigo parecido del bestiario.'),
    ('Para cuando los jugadores llaman', 'Para cuando los jugadores llaman a una puerta que no tenías preparada: nombre, aspecto, lo que quiere, lo que ofrece, lo que oculta y cómo cambia si alguien mira fuera.')]


class Libro:
    def __init__(self, D, base):
        self.D, self.base, self.caps, self.indice, self.usados = D, base, [], [], set()

    def id(self, s):
        i = ident(s) or 'x'; n = i; k = 2
        while n in self.usados: n = f'{i}-{k}'; k += 1
        self.usados.add(n); return n

    def img(self, s): return imagen(s, self.base) if s else ''

    def limpia(self, s):
        for x in s.select(FUERA):
            if not x.decomposed: x.decompose()
        for x in s.find_all(['p', 'small']):
            if x.decomposed: continue
            t = txt(x)
            for ini, nuevo in PAPEL:
                if t.startswith(ini):
                    if nuevo is None: x.decompose()
                    else: x.string = nuevo
                    break
        for x in s.select('.stat-row'):  # casillas vacías de la web: la hoja de personaje va en los apéndices
            if '—' in txt(x) and x.find_previous_sibling('h3'): x.find_previous_sibling('h3').decompose(); x.decompose()
        for x in s.select('[hidden]'): del x['hidden']
        for x in s.select('details'): x.name = 'div'
        for x in s.select('summary'): x.name = 'div'; x['class'] = x.get('class', []) + ['sum']
        for x in s.find_all('img'):
            if not x.get('src'): x.decompose(); continue
            x['src'] = self.img(x['src'])
            for a in ('title', 'role', 'tabindex', 'data-full', 'loading'): x.attrs.pop(a, None)
        for x in s.select('.ico-img,.h-ico'):
            if not x.decomposed: x.decompose()
        for x in s.find_all('a'):
            h = x.get('href', '')
            if h.startswith('http') and 'miraheze' in h and x.parent and x.parent.name == 'div' and 'Wiki' in x.get_text(): x['class'] = ['wiki']
        for x in s.find_all(style=True):  # los colores en línea están pensados para fondo oscuro
            x['style'] = ';'.join(p for p in x['style'].split(';') if p.split(':')[0].strip() in ('--cc', 'grid-template-columns'))
        return s

    def seccion(self, sid):
        s = self.limpia(sopa(self.D['S'][sid])).find('section')
        for h in s.select('.sec-head'): h.decompose()
        # cada id se queda: son los destinos de los enlaces internos
        for x in s.find_all(id=True):
            if x['id'] in self.usados: del x['id']
            else: self.usados.add(x['id'])
        return s

    def cap(self, sid, titulo, cuerpo, lema='', clase=''):
        self.caps.append(dict(id=sid, t=titulo, c=cuerpo, lema=lema, k=clase, ico=self.img(self.D['ico'].get(sid, ''))))

    def suelto(self, sid):
        """Capítulo de reglas: el contenido de la sección, con la línea resumen como entradilla."""
        s = self.seccion(sid); lema = ''
        n = s.select_one('.notice')
        if n and re.match(r'(En una línea|Todo el juego|Combate en 5)', txt(n)): lema = n.decode_contents(); n.decompose()
        return s, lema


# ───────────────────────── capítulos ─────────────────────────
MANUAL = [('resumen', 'Cómo se juega'), ('ficha', 'Crear un personaje'), ('tiradas', 'Tiradas y atributos'), ('combate', 'Combate'), ('estados', 'Estados alterados'), ('estres', 'Estrés'),
          ('energia', 'Energía'), ('fallout', 'Colapsos'), ('clases', 'Clases'), ('progresion', 'Progresión'), ('inventario', 'Inventario'), ('armas', 'Armas'), ('armaduras', 'Armaduras'),
          ('objetos', 'Objetos'), ('crafteo', 'Crafteo y cocina'), ('tiempo', 'El paso del tiempo')]


def cap_reglas(L):
    for sid, t in MANUAL:
        s, lema = L.suelto(sid)
        if sid == 'clases':
            for p in s.select('.class-panel'):
                nom = txt(p.select_one('.card-title')); p['class'] = ['clase']; p['id'] = L.id('clase-' + nom)
                fig = p.select_one('.clase-ref'); c = p.select_one('.card'); sub = txt(p.select_one('.card-sub'))
                for x in p.select('.card-title,.card-sub'): x.decompose()
                cab = sopa(f'<div class="clase-cab">{fig if fig else ""}<div><small>{E(sub)}</small><h3>{E(nom)}</h3></div></div>')
                if fig: fig.decompose()
                c.insert(0, cab); L.indice.append((nom + ' (clase)', p['id']))
            for a in s.select('.ability'):
                if '5 Energía' in txt(a.select_one('.ability-cost')): a['class'] = a['class'] + ['defin']
        if sid in ('armas', 'armaduras', 'objetos', 'crafteo'):
            for h in s.select('th.ithumb'): h.string = ''
        L.cap(sid, t, str(s), lema, 'ancho' if sid in ('armas', 'armaduras', 'objetos', 'crafteo') else '')


def cap_historia(L):
    for sid, t in (('historia', 'La historia'), ('finales', 'Los finales')):
        s, lema = L.suelto(sid); L.cap(sid, t, str(s), lema)


def cap_zonas(L):
    X = L.D['exp']; h = []
    s, lema = L.suelto('zonas'); lema = 'Un edificio, siete plantas y más puertas de las que debería. Aquí está lo que hay detrás de cada una.'
    for x in s.find_all('h3'): x.decompose()
    zi = L.D['zimg']
    def z(n): return L.img(zi.get(n) or f'img/z/{n}.png') if n else ''
    def notas(N): return ''.join(f'<div class="nota-sala"><b>{E(n["n"])}.</b> {n["t"]}{" <i class=botin>Botín: " + n["l"] + "</i>" if n.get("l") else ""}</div>' for n in N or [])
    for p in X['pisos']:
        pid = L.id('planta-' + p['id'])
        h.append(f'<div class="piso"><h2 id="{pid}"><span class="placa">{E(p["b"])}</span>{E(p["n"])}</h2><p class="lema2">{p["intro"]}</p>')
        L.indice.append((p['n'], pid))
        if p.get('mapa'): h.append(f'<figure class="mapa"><img src="{z(p["mapa"])}"><figcaption>Plano de la {E(p["n"].lower())}</figcaption></figure>')
        if p.get('info'): h.append(notas(p['info'].get('habs')) + (f'<div class="dj"><b>Para el DJ</b>{p["info"]["dj"]}</div>' if p['info'].get('dj') else ''))
        resumen = sopa(L.D['P'].get(p['id'], ''))  # quién y qué hay en cada zona
        quien = {}
        for d in resumen.select('.ed-z'):
            nom = txt(d.select_one('b')); filas = []
            for k in d.select('.ed-k'):
                l = k.find_next_sibling(); v = [txt(a) for a in l.find_all(['a', 'button', 'span'], recursive=False)] if l else []
                if v: filas.append(f'<div><b>{E(txt(k))}:</b> {E(", ".join(v))}</div>')
            quien[nom] = ''.join(filas)
        for zid in p['zonas']:
            Z = X['zonas'][zid]; i = L.id('zona-' + zid); L.indice.append((Z['nom'], i))
            h.append(f'<div class="zona"><h3 id="{i}">{E(Z["nom"])}</h3><div class="datos">' + (f'<b>Se abre:</b> {E(Z["abre"])} · ' if Z.get('abre') else '') + f'<b>Horror:</b> {E(Z.get("hz") or "—")}</div><p>{Z.get("lead") or ""}</p>')
            if quien.get(Z['nom']): h.append('<div class="quien">' + quien[Z['nom']] + '</div>')
            for sid2 in Z['salas']:
                R = X['salas'].get(str(sid2))
                if not R: continue
                sal = sorted({q['n'] for q in R.get('p', []) if q.get('n')})
                h.append(f'<div class="sala">{"<img src=" + chr(34) + z(R["img"]) + chr(34) + ">" if R.get("img") else ""}<div><h4>{E(R["n"])}</h4>{notas(R.get("notas"))}' + (f'<small>Salidas: {E(", ".join(sal))}.</small>' if sal else '') + '</div></div>')
            for x in Z.get('extra') or []:
                h.append('<div class="nota-sala">' + (notas([x]) if isinstance(x, dict) and 't' in x else E(str(x))) + '</div>')
            if Z.get('dj'): h.append(f'<div class="dj"><b>Para el DJ</b>{Z["dj"]}</div>')
            h.append('</div>')
        h.append('</div>')
    L.cap('zonas', 'El edificio, planta a planta', str(s) + ''.join(h), lema)


PISOS = [('Planta 3', r'^(pasillo|apt3)'), ('Planta 2', r'^(p2|apt2)'), ('Planta 1', r'^(p1|apt1)'), ('Planta baja', r'^gf-'), ('Sótano', r'^basement-'), ('Otros lugares', r'^other-(?!roof)'), ('Planta 4', r'^p?4|floor4'), ('Tejado', r'roof|tejado')]


def cap_enemigos(L):
    crudo = sopa(L.D['S']['enemigos']); nombres = {}
    for b in crudo.select('#zone-tabs [onclick]'):
        m = re.search(r"showZone\('([^']+)'", b['onclick'])
        if m: nombres[m.group(1)] = txt(b)
    s, lema = L.suelto('enemigos'); h = []
    paneles = [p.extract() for p in s.select('.class-panel')]
    L.n_enemigos = 0
    for p in paneles:
        zid = (p.get('id') or '').replace('zone-', '')
        if zid == 'custom' or not p.select('.enemy-card,.card'): continue
        nom = nombres.get(zid, zid); i = L.id('bestiario-' + zid)
        for c in p.select('.enemy-card'):
            L.n_enemigos += 1
            n = c.select_one('.enemy-name'); lim = txt(n)
            c['id'] = L.id('enemigo-' + lim); L.indice.append((re.sub(r'\s+(Jefe|Minijefe)( .*)?$', '', lim), c['id']))
            if re.search(r'\bjefe\b', lim, re.I): c['class'] = c['class'] + ['jefe']
            c.attrs = {k: v for k, v in c.attrs.items() if k in ('id', 'class')}
        for x in p.select('.hz-sep'): x['class'] = ['horror']
        h.append(f'<div class="zona-b"><h2 id="{i}">{E(nom)}</h2>{p.decode_contents()}</div>')
    L.cap('enemigos', 'Bestiario', str(s) + ''.join(h), lema, 'bestiario')


def cap_npcs(L):
    s, lema = L.suelto('npcs'); L.n_npc = 0
    for x in s.select('.door-fig'): x.decompose()
    crudo = sopa(L.D['S']['npcs'])
    formas = {c['id']: [(txt(b), b.get('data-n')) for b in c.select('.npc-fm')] for c in crudo.select('.npc-card[id]')}
    for c in s.select('.npc-card'):
        L.n_npc += 1
        L.indice.append((txt(c.select_one('h4')), c['id']))
        fig = c.select_one('.npc-full')
        if fig:
            F = [f for f in formas.get(c['id'], []) if f[1]]
            if len(F) > 1:
                fig.clear(); fig.append(sopa(''.join(f'<span><img src="{L.img(L.D["nimg"].get(n) or "img/n/" + n + ".png")}"><small>{E(t)}</small></span>' for t, n in F)))
        t = c.select_one('.shop-data')
        if t: t.insert(0, sopa('<h5>Su tienda</h5>'))
    L.cap('npcs', 'Vecinos y visitas', str(s), lema, 'npcs')


def cap_misiones(L):
    s, lema = L.suelto('misiones'); L.n_mis = len(s.select('.ms-card'))
    for c in s.select('.ms-card'): L.indice.append((txt(c.select_one('h4')) + ' (misión)', c['id']))
    L.cap('misiones', 'Misiones', str(s), lema)
    s, lema = L.suelto('eventos'); L.cap('eventos', 'Eventos', str(s), lema)


def cap_sesion(L):
    P = []; retratos = {i.get('alt'): i.get('src') for i in sopa(L.D['S']['enemigos']).select('.eimg img')}
    for p in L.D['lb'][1:]:
        s = sopa(p)
        for i in s.find_all('img'):
            if i.get('data-eneimg'): i['src'] = retratos.get(i['data-eneimg'], '')
            elif i.get('data-npcimg'): i['src'] = L.D['npc'].get(i['data-npcimg'], '')
            elif i.get('data-zimg'): i['src'] = L.D['zimg'].get(i['data-zimg']) or f'img/z/{i["data-zimg"]}.png'
            elif i.get('data-n'): i['src'] = L.D['nimg'].get(i['data-n']) or f'img/n/{i["data-n"]}.png'
        for b in s.select('button'): b.unwrap()
        s = L.limpia(s)
        for h in s.select('h4'): h.name = 'h3'
        P.append('<div class="ses">' + str(s) + '</div>')
    L.cap('libro', 'La primera noche', ''.join(P), 'Una aventura de iniciación para 2–5 jugadores. Dos horas, día 1, planta 3.')


SALAS = dict(cocina='Cocina', dormitorio='Dormitorio', salon='Salón', trastero='Trastero', oficina='Oficina', pasillo='Pasillo', infantil='Habitación infantil', lavanderia='Lavandería', lobby='Lobby', tienda="Tienda Mutt's",
             parking='Parking', trastero_conserje='Trastero del conserje', alcantarillas='Alcantarillas', taller='Taller de Sam', sotano='Sótano', azotea='Azotea', maquinas='Máquinas expendedoras')
SALAS['baño'] = 'Baño'


def cap_mesa(L):
    D = L.D; h = []
    # Botín: los pesos del generador, repartidos en un d100
    h.append('<p>Cuando el grupo registre una sala, tira <b>1d20</b> para saber cuántas cosas encuentra y luego <b>1d100</b> en su tabla por cada una. Solo salen armas comunes y poco comunes: las únicas son recompensas.</p>')
    for r, T in D['tablas'].items():
        n = SALAS.get(r, r); i = L.id('botin-' + r); L.indice.append((n + ' (botín)', i))
        c = D['cant'][r]; tr = []; a = 0
        for k in range(1, 21):
            if k == 20 or c[k] != c[k - 1]: tr.append(f'{a + 1}–{k}: <b>{c[k - 1]}</b>' if k > a + 1 else f'{k}: <b>{c[k - 1]}</b>'); a = k
        tot = sum(w for w, _ in T); ac = 0; ini = 1; fil = []
        cortes = []
        for w, _ in T: ac += w; cortes.append(ac / tot * 100)
        ent = [max(1, round(w / tot * 100)) for w, _ in T]  # al menos un número del d100 cada objeto
        while sum(ent) > 100: ent[ent.index(max(ent))] -= 1
        while sum(ent) < 100: ent[ent.index(max(ent))] += 1
        for (w, it), q in zip(T, ent):
            if isinstance(it, dict): nom, des, im = 'Dinero', 'Una moneda o billete: ' + ', '.join(it.get('opciones', [])), None
            else: o = D['items'].get(it, {}); nom, des, im = it, o.get('desc', ''), o.get('img')
            foto = f'<img src="{L.img(D["iimg"][im])}">' if im is not None and im < len(D['iimg']) else ''
            fil.append(f'<tr><td class="d">{ini:02d}{"" if q == 1 else "–" + ("00" if ini + q - 1 == 100 else f"{ini + q - 1:02d}")}</td><td class="ithumb">{foto}</td><td><b>{E(nom)}</b> <small>{E(des)}</small></td></tr>'.replace('>100<', '>00<')); ini += q
        h.append(f'<div class="botin-t"><h3 id="{i}">{E(n)}</h3><p class="cuantos">1d20 hallazgos → {" · ".join(tr)}</p><table><tbody>{"".join(fil)}</tbody></table></div>')
    L.cap('loot', 'Tablas de botín', ''.join(h), 'Dieciocho salas, dieciocho tablas: registra, tira y reza para que haya vendas.', 'loot')

    def tabla(t, V):
        return f'<div class="azar"><h4>{E(t)} <small>1d{len(V)}</small></h4><ol>{"".join("<li>" + E(str(v)) + "</li>" for v in V)}</ol></div>'
    G = D['G']; s, lema = L.suelto('vecinos')
    N = {'nom': 'Nombre', 'ape': 'Apellido', 'asp': 'Aspecto', 'ofi': 'A qué se dedicaba', 'quiere': 'Qué quiere', 'ofrece': 'Qué ofrece', 'oculta': 'Qué oculta', 'cambia': 'Cómo cambia si alguien mira fuera', 'mira': 'Cómo cambia si alguien mira fuera'}
    for x in s.find_all('h3'): x.decompose()
    c = str(s) + '<h2>Un vecino improvisado</h2><div class="azares">' + ''.join(tabla(N.get(k, k.capitalize()), v) for k, v in (G['VN'] or {}).items() if isinstance(v, list)) + '</div>'
    P = [('Nombre', 'NOM'), ('Apellido', 'APE'), ('Ocupación', 'OFI'), ('Historia', 'HIST'), ('Personalidad', 'PERS'), ('Miedo', 'MIED'), ('Objetivo', 'OBJ')]
    c += '<h2>Un personaje rápido</h2><p>Para sustituir a un caído o empezar sin preparar nada: elige clase, reparte los 5 puntos y tira el resto.</p><div class="azares">' + ''.join(tabla(t, G[k]) for t, k in P if G.get(k)) + '</div>'
    L.cap('vecinos', 'Tablas al azar', c, 'Alguien llama a una puerta que no tenías preparada. Tira en cada tabla y listo.')

    c = []
    for sid, t in (('encuentros', 'Montar un encuentro'), ('creador', 'Crear tus enemigos'), ('simulador', 'Simulador de combate'), ('tokens', 'Tokens para el tablero')):
        s, lema = L.suelto(sid); lema = re.sub(r', guárdalo en el bestiario.*?archivo', '', lema); c.append(f'<h2>{t}</h2>' + (f'<p class="lema2">{lema}</p>' if lema else '') + str(s))
        if sid == 'encuentros' and G.get('RANG'):
            c.append('<table><thead><tr><th>Dificultad</th><th>Fuerza del encuentro frente al grupo</th></tr></thead><tbody>' + ''.join(f'<tr><td><b>{E(v[2])}</b></td><td>del {round(v[0] * 100)} % al {round(v[1] * 100)} %</td></tr>' for v in G['RANG'].values()) + '</tbody></table>')
        if sid == 'creador':
            c.append('<div class="plantilla">' + ''.join(f'<div><b>{x}</b></div>' for x in ['Nombre y rango (normal, minijefe, jefe)', 'Zona donde aparece', 'PG', 'Daño y tipo de daño', 'Armadura (0–3)', 'Ataques por turno · ¿llega al Fondo?', 'Débil a / Resiste', 'Habilidad y cuándo la usa (cada 2, 3 o 4 turnos, una vez, pasiva)', 'Descripción', 'Qué suelta', 'Nota del DJ']) + '</div>')
    L.cap('encuentros', 'Herramientas del DJ', ''.join(c), 'Lo que la versión web hace con un botón, explicado para hacerlo a mano. Los generadores siguen disponibles en la web.')


def cap_apendices(L):
    s, lema = L.suelto('glosario'); L.cap('glosario', 'Glosario', str(s), lema)
    s, lema = L.suelto('reglas'); L.cap('reglas', 'Reglas rápidas', str(s), lema)
    li = lambda n: '<i class="raya"></i>' * n
    campo = lambda t, k='': f'<div class="campo {k}"><small>{t}</small></div>'
    hoja = f'''<div class="hoja"><h2 id="{L.id('hoja-personaje')}">Expediente de inquilino</h2>
<div class="h-fila f3">{campo('Nombre')}{campo('Jugador')}{campo('Edad')}{campo('Ocupación')}{campo('Apartamento')}{campo('Clase')}</div>
<div class="h-fila f3 atr">{''.join(f'<div class="ojo"><b>{a}</b><span></span></div>' for a in ('Fuerza', 'Destreza', 'Control'))}</div>
<div class="h-fila f4">{campo('PG / máx. (12 + 2×Fuerza)', 'g')}{campo('Estrés / Control', 'g')}{campo('Armadura (máx. 3)', 'g')}<div class="campo g"><small>Energía</small><div class="ener">{'<i></i>' * 5}</div></div></div>
<div class="h-fila f2"><div class="caja"><h4>Habilidades (2 + días 4, 7, 10 y 13)</h4>{li(7)}</div><div class="caja"><h4>Armas y daño</h4>{li(7)}</div></div>
<div class="h-fila f2"><div class="caja"><h4>Inventario (8 espacios)</h4><div class="huecos">{''.join(f'<span>{i}</span>' for i in range(1, 11))}</div></div><div class="caja"><h4>Equipo puesto</h4>{campo('Cuerpo')}{campo('Cabeza')}{campo('Pies')}{campo('Accesorio')}</div></div>
<div class="h-fila f2"><div class="caja"><h4>Colapsos (A: 3 · B: 6)</h4>{li(5)}</div><div class="caja"><h4>Quién eras · miedos · vínculos</h4>{li(5)}</div></div>
<p class="mira">☐ No he mirado &nbsp;&nbsp; ☐ He mirado</p></div>'''
    grupo = f'''<div class="hoja"><h2 id="{L.id('hoja-grupo')}">Hoja de grupo</h2><table class="vacia"><thead><tr><th>Personaje</th><th>Clase</th><th>PG</th><th>Estrés</th><th>Energía</th><th>Notas</th></tr></thead><tbody>{'<tr>' + '<td></td>' * 6 + '</tr>'}{('<tr>' + '<td></td>' * 6 + '</tr>') * 5}</tbody></table>
<div class="h-fila f2"><div class="caja"><h4>Jefes derrotados (puntos con 1, 3, 6, 10 y 15)</h4><div class="huecos j">{''.join(f'<span class="{"pt" if i in (1, 3, 6, 10, 15) else ""}">{i}</span>' for i in range(1, 16))}</div></div><div class="caja"><h4>Ofrendas y misiones</h4>{li(5)}</div></div>
<div class="h-fila f2"><div class="caja"><h4>Vecinos</h4>{li(7)}</div><div class="caja"><h4>Despensa y taller</h4>{li(7)}</div></div></div>'''
    cal = f'''<div class="hoja"><h2 id="{L.id('calendario')}">Los 15 días</h2><div class="dias">{''.join(f'<div><b>{d}</b><small>{"Nueva habilidad" if d in (4, 7, 10, 13) else "Presagios" if d >= 12 else ""}</small><em>{"".join("<i></i>" for _ in range(10))}</em></div>' for d in range(1, 16))}</div><p>Cada casilla es un 10 % del día: sala pequeña 1, mediana 2, grande 4; descanso corto 1, largo 3.</p></div>'''
    L.cap('hojas', 'Hojas de juego', cal + hoja + grupo, 'Fotocopia estas páginas o imprímelas sueltas.', 'hojas')


PARTES = [('I', 'Manual del jugador', 'Todo lo que hace falta para sentarse a la mesa: el personaje, las tiradas, el combate y lo que llevas en la mochila.', [x[0] for x in MANUAL]),
          ('II', 'El edificio', 'Solo para el DJ. Lo que ha pasado, lo que hay detrás de cada puerta y quién vive todavía ahí.', ['historia', 'finales', 'zonas', 'enemigos', 'npcs', 'misiones', 'eventos']),
          ('III', 'La mesa del DJ', 'Una aventura para empezar esta noche y tablas para todo lo que no tenías preparado.', ['libro', 'loot', 'vecinos', 'encuentros']),
          ('IV', 'Apéndices', 'Consulta rápida, glosario y hojas para imprimir.', ['reglas', 'glosario', 'hojas'])]


# ───────────────────────── maquetación ─────────────────────────
def css():
    return open(os.path.join(RAIZ, 'tools', 'libro.css'), encoding='utf8').read() + ''.join(
        f'@page c{i}{{@top-center{{content:"{t}"}}}}.c{i}{{page:c{i}}}' for i, t in enumerate(css.titulos))


def monta(L, pag):
    D = L.D; caps = {c['id']: c for c in L.caps}; orden = [i for p in PARTES for i in p[3]]
    css.titulos = [caps[i]['t'] for i in orden]
    P = lambda i: str(pag.get(i, '')) if pag else '000'
    v = L.limpia(sopa(D['ventana'])); 
    logo = v.select_one('.hero-logo')['src']; ojo = v.select_one('.win-eye')['src']; ciudad = v.select_one('.city-banner img')['src']
    # nada de degradados CSS: algunos lectores de PDF los pintan mal
    cielo = f'<div class="cielo"><img src="{ciudad}">' + ''.join(f'<i style="top:{130 + k * 9}mm;opacity:{min(1, (k + 1) / 13):.2f}"></i>' for k in range(19)) + '</div>'
    tela = '<svg class="cortina {}" viewBox="0 0 26 297" preserveAspectRatio="none" shape-rendering="crispEdges">' + ''.join(f'<rect x="{x}" y="0" width="{w}" height="297" fill="{c}"/>' for x, w, c in [(0, 26, '#6d131c')] + [t for q in range(3) for t in ((q * 9, 3, '#4d0c13'), (q * 9 + 3, 3.5, '#8e1b24'), (q * 9 + 6.5, 1, '#a92832'))]) + '</svg>'
    telas = tela.format('a') + tela.format('b')
    h = [f'<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><title>Look Outside · Manual de rol</title><style>{css()}</style></head><body>']
    h.append(f'<div class="portada">{cielo}{telas}<img class="p-ojo" src="{ojo}"><img class="p-logo" src="{logo}"><div class="p-pie"><b>Manual de rol</b><span>Horror en un edificio de apartamentos. Quince días. No mires fuera.</span></div></div>')
    h.append('''<div class="creditos"><div><h2>Look Outside · Manual de rol</h2><p>Sistema de juego completo para campañas de horror cósmico en un edificio de apartamentos. Basado en Liminal Horror, con mecánicas ampliadas.</p>
<p><b>Material de fans no oficial, inspirado en Look Outside.</b> No está afiliado a sus creadores ni cuenta con su respaldo. <i>Look Outside</i> es un videojuego de Francis Coulombe publicado por Devolver Digital; su nombre, sus personajes y su arte pertenecen a sus autores.</p>
<p>Esta edición se genera a partir de la versión web del manual, donde están el simulador de combate, los generadores, la ficha rellenable y la partida online.</p>
<p>Este libro contiene horror corporal, violencia y muerte. Hablad antes de empezar de lo que cada uno no quiere ver en la mesa.</p></div></div>''')
    t = ['<div class="indice"><h1>Índice</h1>']
    for n, tit, _, ids in PARTES:
        t.append(f'<div class="i-parte"><a href="#parte-{n}"><span>Parte {n} · {tit}</span><i></i><b>{P("parte-" + n)}</b></a>')
        for i in ids:
            t.append(f'<a class="i-cap" href="#cap-{i}"><span>{E(caps[i]["t"])}</span><i></i><b>{P("cap-" + i)}</b></a>')
            sub = sopa(caps[i]['c']).select('h2[id]') if i in ('zonas', 'enemigos', 'hojas') else sopa(caps[i]['c']).select('.clase') if i == 'clases' else []
            for s in sub:
                s2 = s if s.name == 'h2' else s.select_one('h3'); pl = s2.select_one('.placa')
                if pl: pl.decompose()
                t.append(f'<a class="i-sub" href="#{s["id"]}"><span>{E(txt(s2))}</span><i></i><b>{P(s["id"])}</b></a>')
        t.append('</div>')
    h.append(''.join(t) + '</div>')
    k = 0
    for n, tit, des, ids in PARTES:
        h.append(f'<div class="parte" id="parte-{n}">{cielo}<div class="puerta"><span>{n}</span></div><h1>{tit}</h1><p>{des}</p></div>')
        for i in ids:
            c = caps[i]; ico = f'<img src="{c["ico"]}">' if c['ico'] else ''
            h.append(f'<div class="cap c{k} {c["k"]}"><div class="cap-cab" id="cap-{i}">{ico}<div><small>Apartamento {k + 1:02d}</small><h1>{E(c["t"])}</h1></div></div>' + (f'<div class="lema">{c["lema"]}</div>' if c['lema'] else '') + f'<div class="cuerpo">{c["c"]}</div></div>')
            k += 1
    al = {}
    for t0, i in sorted(set(L.indice), key=lambda x: ident(x[0])):
        if ident(t0): al.setdefault(ident(t0)[0].upper() if ident(t0)[0].isalpha() else '#', []).append((t0, i))
    h.append('<div class="alfa"><h1 id="alfabetico">Índice alfabético</h1><div>' + ''.join(f'<h3>{l}</h3>' + ''.join(f'<a href="#{i}"><span>{E(t0)}</span><i></i><b>{P(i)}</b></a>' for t0, i in v) for l, v in al.items()) + '</div></div>')
    h.append(f'<div class="contra">{telas}<div><img src="{ojo}"><h2>Te despiertas con unas ganas absurdas de mirar por la ventana.</h2><p>Tus vecinos ya lo han hecho. Algunos todavía llaman a la puerta con educación.</p><p>Aguanta quince días: busca comida, cuida de quien queda cuerdo y no abras la cortina del salón.</p><p class="c-pie">13 clases · {L.n_enemigos} fichas de enemigos · {L.n_npc} vecinos y visitas · {L.n_mis} misiones · una aventura para empezar</p><small>Material de fans no oficial. No afiliado a los creadores de Look Outside.</small></div></div></body></html>')
    out = ''.join(h)
    ids = set(re.findall(r'\bid="([^"]+)"', out))  # enlaces: al capítulo si apuntan a una sección; fuera si no llevan a nada
    def en(m):
        d = m.group(1)
        if d in ids: return m.group(0)
        return f'href="#cap-{d}"' if 'cap-' + d in ids else 'data-x=""'
    return re.sub(r'href="#([^"]*)"', en, out)


def paginas(pdf):
    """Página de cada destino con nombre, leída del propio PDF."""
    b = open(pdf, 'rb').read(); obj = {}
    for m in re.finditer(rb'(?:^|\n)(\d+) 0 obj\n?(.*?)endobj', b, re.S): obj[int(m.group(1))] = m.group(2)
    for v in list(obj.values()):  # objetos comprimidos
        if b'/ObjStm' in v and b'stream' in v:
            s = zlib.decompress(re.search(rb'stream\r?\n(.*?)\r?\nendstream', v, re.S).group(1)); n = int(re.search(rb'/N (\d+)', v).group(1)); f = int(re.search(rb'/First (\d+)', v).group(1))
            c = list(map(int, s[:f].split()))
            for i in range(n): obj[c[2 * i]] = s[f + c[2 * i + 1]: f + c[2 * i + 3] if i + 1 < n else None]
    raiz = next(k for k, v in obj.items() if re.search(rb'/Type\s*/Catalog', v)); orden = []
    def baja(n):
        v = obj[n]; k = re.search(rb'/Kids\s*\[(.*?)\]', v, re.S)
        if k and re.search(rb'/Type\s*/Pages\b', v):
            for x in re.findall(rb'(\d+) 0 R', k.group(1)): baja(int(x))
        else: orden.append(n)
    baja(int(re.search(rb'/Pages (\d+) 0 R', obj[raiz]).group(1)))
    num = {o: i + 1 for i, o in enumerate(orden)}; res = {}
    d = obj[int(re.search(rb'/Dests (\d+) 0 R', obj[raiz]).group(1))]
    for n, o in re.findall(rb'/([^\s/\[]+)\s*\[(\d+) 0 R', d):
        res[re.sub(rb'#([0-9A-Fa-f]{2})', lambda m: bytes([int(m.group(1), 16)]), n).decode('utf8', 'ignore')] = num.get(int(o))
    return res, len(orden)


def main():
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), Servidor); threading.Thread(target=srv.serve_forever, daemon=True).start()
    base = f'http://127.0.0.1:{srv.server_port}'
    print('Leyendo el manual…', flush=True); D = recoge(base)
    L = Libro(D, base)
    for f in (cap_reglas, cap_historia, cap_zonas, cap_enemigos, cap_npcs, cap_misiones, cap_sesion, cap_mesa, cap_apendices): f(L)
    tmp = os.path.join(tempfile.gettempdir(), f'lo-manual-{os.getpid()}.pdf'); pag = None
    for vuelta in (1, 2, 3):
        t0 = time.time()
        doc = monta(L, pag); VIRTUAL['/__libro.html'] = ('text/html; charset=utf-8', doc.encode())
        if '--html' in sys.argv: open(sys.argv[sys.argv.index('--html') + 1], 'w', encoding='utf8').write(doc)
        chrome('--no-pdf-header-footer', '--generate-pdf-document-outline', '--print-to-pdf=' + tmp, base + '/__libro.html')
        nueva, total = paginas(tmp); print(f'Vuelta {vuelta}: {total} páginas, {len(nueva)} destinos, {os.path.getsize(tmp) / 1e6:.1f} MB, {time.time() - t0:.0f} s', flush=True)
        if nueva == pag: break
        pag = nueva
    shutil.move(tmp, SALIDA)
    print(f'{SALIDA}: {total} páginas · {L.n_enemigos} enemigos · {L.n_npc} vecinos · {L.n_mis} misiones')
    srv.shutdown()


if __name__ == '__main__': main()

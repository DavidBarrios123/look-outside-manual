/* Combate de la partida online: reglas (las aplica el navegador del DJ) e interfaz.
   Se carga antes que el guion principal de partida.html y usa sus funciones al ejecutarse. */
'use strict';
const cbN = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[¿?¡!.,]/g, '').trim();
const cbTiene = (f, n) => !!f && Object.keys(f.abil || {}).some(k => f.abil[k] && cbN(k).startsWith(cbN(n)));
const CB_DOT = ['sang', 'ard', 'env'];
const cbPlaga = n => /rat|tick|insect|mite|bug|roach|worm|spider|arthrop|garrap|cucar|araña|bicho|chinch|polilla|mosca|gusano|crab|cangrejo|wasp|centip/i.test(n || '');
const cbVegetal = n => /flor|bloom|freak|moss|fung|spore|root|ra[ií]z|hierba|semilla|cactus|seta|mushroom|marvin|fruto|plant/i.test(n || '');
/* lo que hace cada arma además de su dado */
const CB_ARMA = {
  'Bates de metal dobles': { g: 2 }, 'Machetes dobles': { g: 2, st: 'Sangrando', pct: 50 }, 'Tijeras teñidas': { g: 2, min2: 1 }, 'Garras de rata': { g: 2 }, 'Garras de duende': { g: 2 }, 'Patas anteniformes': { g: 2 }, 'Estoques dobles': { g: 2, uno: 1 },
  'SMG especial': { g: 3 }, 'SMG': { g: 2 }, 'Máquina de escribir Babylon': { g: 3, u: ['Ráfaga de palabras', { todos: 1 }] }, 'Ametralladora Gatling': { g: 4, reparte: 1 }, 'Rifle de gran calibre': { g: 2 }, 'Gusano de 9 colas': { g: 3, distintos: 1 }, 'Tridente hadal': { distintos: 1, g: 3, divide: 1 },
  'Escopeta': { area: 1 }, 'Lanzallamas': { area: 1, veg: 1 }, 'Rociador de ácido': { st: 'Corroído' }, 'Chill Touch': { st: 'Ralentizado', hielo: 1 },
  'Cuchillo carnicero de Hellen': { st: 'Sangrando', veg: 1 }, 'Motosierra': { st: 'Sangrando' }, 'Cuchilla de alcantarilla': { st: 'Envenenado' }, 'Slagblade': { st: 'Sangrando' }, 'Hellsword': { st: 'Ardiendo', veg: 1, dt2: 'Fuego' }, 'Púa de carámbano': { st: 'Ralentizado' }, 'Lanza de limo': { st: 'Ralentizado', mx: 'Envenenado' },
  'Gran espada azul': { st: 'Ralentizado', u: ['Arco de hielo', { todos: 1 }] }, 'Cuchillo mosquito': { st: 'Sangrando', pct: 40, drena: 1 },
  'Bastón paralizante': { pri: 'Aturdido', dt2: 'Eléctrico' }, 'Electropincho': { dt2: 'Eléctrico' }, 'Furnace Edge': { dt2: 'Fuego' }, 'Daga venenosa': { pri: 'Envenenado' }, 'Látigo de serpiente': { pri: 'Envenenado' },
  'Sierra para huesos': { casi: 'Sangrando' }, 'Cimitarra de dientes': { casi: 'Sangrando', psi: 1 }, 'Cuchillo de dientes': { casi: 'Sangrando' }, 'Látigo dentado': { casi: 'Sangrando' }, 'Revólver de mandíbula': { casi: 'Sangrando' }, 'Rifle de dientes': { casi: 'Sangrando' }, 'Cuchillo de chef': { cinco: 'Sangrando' },
  'Maza': { mx: 'Aturdido' }, 'Club de mandíbulas': { mx: 'Sangrando', psi: 1 }, 'Martillo musgoso': { mx: 'Envenenado' }, '¿Espada grande?': { mx: 'Envenenado', falla1: 1 }, 'Rastrillo': { mx: 'Sangrando' }, 'Horca': { mx: 'Sangrando' }, 'Cuchillo de pan': { mx: 'Sangrando' }, 'Látigo de cola de rata': { mx: 'Aturdido' }, 'Esquirla de hielo': { mx: 'Aturdido' }, 'Porra de policía': { mxMitad: 'Aturdido' },
  'Rodillo': { ign: 1 }, 'Daga etérea': { ign: 1, priV: 1 }, 'Fusil de guerra': { ign: 1, vFondo: 1 }, 'Gran aguja': { ign: 9, x2: 1 }, 'Daga de columna': { ign: 9 }, 'Estoque': { x2: 1 }, 'Machete': { veg: 1 }, 'Tijeras de jardinería': { veg: 1 },
  'Cortador de pizza': { mxDado: 1 }, 'Katana': { mxOtra: 1 }, 'Cuchilla de carnicero': { mxV: 1 }, 'Tenedor de trinchar': { impar: 1 }, 'Viejo rifle': { dFrente: 1 }, 'Martillo': { resiente: 1 }, 'Sartén': { ar: 1 }, 'Joyeuse': { cont: 1 }, 'Fuzzy': { calma: 1 },
  'Martillo del escritor': { u: ['Golpe de crónica', { ign: 9 }] }, 'Magnum plateado': { u: ['Bala de plata', { ign: 9 }] }, 'Spellsword': { u: ['Palabra de poder', { x: 2 }] }, 'Hoja sombría': { u: ['Paso de sombra', { lejos: 1 }] }, 'Hoja del Vacío': { u: ['Void Slice', { pct: 10 }] }, 'Hoja de sujeción ocular': { u: ['Sujeción', { sujeta: 1 }] }, 'Lanza de la Palabra': { u: ['Palabra lanzada', { dos: 1 }] }, 'Bate de Ángel': { gracia: 2 },
  'Pulverizador': { usos: 5 }
};
const _cbA = {};
/* extras de un arma por su nombre: el más largo que encaje */
function cbExtra(n) { if (_cbA[n]) return _cbA[n]; const q = cbN(n); let m = ''; for (const k in CB_ARMA) if (q.startsWith(cbN(k)) && k.length > m.length && !(k === 'Martillo' && q !== 'martillo') && !(k === 'Escopeta' && q !== 'escopeta') && !(k === 'Katana' && q !== 'katana')) m = k; return _cbA[n] = m ? CB_ARMA[m] : {} }
const cbObj = n => { const q = cbN(String(n || '').split(' / ')[0]).replace(/\(.*\)/, '').trim(); return q ? D.objetos.find(o => { const p = cbN(o.n.split(' / ')[0]).replace(/\(.*\)/, '').trim(); return p === q || (p.length > 4 && q.startsWith(p)) || (q.length > 4 && p.startsWith(q)) }) || null : null };
/* lo fabricado en el 33 lleva sus propios efectos */
const cbDe = s => s.coc ? { n: s.n, k: s.coc.d ? 'heal' : s.coc.en ? 'energy' : 'cure', dice: s.coc.d || null, amt: s.coc.en, amt_e: s.coc.en, cures: s.coc.cura || [], uses: '1', d: s.e || '' } : cbObj(s.n);
const cbComida = o => o && o.k === 'heal' && !/venda|botiqu|kit|spray|espray|medic|analg|ant[ií]d|sutur|t[oó]nico|elixir|estimul|pastilla|jeringa/i.test(o.n);

/* ---------- habilidades de clase ----------
   p: lo que hay que elegir antes de usarla (w arma, e enemigo, e2 otro enemigo, a aliado, x lista de opciones, s objeto de la mochila)
   g: no gasta la acción · fuera: se usa fuera de combate · sola: se activa sola */
const lista = (...L) => L.map(x => Array.isArray(x) ? x : [x, x]);
const CB_HAB = {
  'Absorber el golpe': { sola: 'Se activa sola cuando dañan a un aliado de tu posición (gasta 1 Energía en ese momento).' },
  'Reflejos de madrugada': { sola: 'Se activa sola si os emboscan: actúas antes que los enemigos.' },
  'Golpe violento': { p: ['w', 'e'], dt: 'Contundente', f: c => { const r = c.arma(); if (r && !c.e.muerto && !c.cae('Fuerza')) c.st('Aturdido') } },
  'Primer muro': { g: 1, f: c => { c.u.muro = 1; c.m('se prepara para recibir el primer ataque contra un aliado.') } },
  'Provocar': { p: ['e'], f: c => { if (!c.cae('Control')) { c.e.taunt = c.pid; c.m('provoca a ' + c.e.n + ': le atacará a él.') } } },
  'Levantar al caído': { p: ['a'], ped: 'caido', f: c => c.levanta(rnd(4)) },
  'Placaje': { p: ['e'], f: c => { if (!c.cae('Fuerza')) c.calma('cae al suelo y pierde su próximo ataque.') } },
  'Montaña humana': { f: c => { c.u.mont = 1; c.m('se convierte en una montaña: recibe todos los ataques a la mitad y no baja de 1 PG.') } },
  'Trampa improvisada': { f: c => { c.u.trampa = 1; c.m('prepara una trampa: el primer enemigo que le ataque tira Destreza o recibe 1d10 y queda Aturdido.') } },
  'Modificar arma': { p: ['x'], x: lista('Fuego', 'Ácido', 'Eléctrico'), f: c => { c.u.mod = { dt: c.x, q: 3 }; c.m('modifica su arma: 3 ataques cuerpo a cuerpo de ' + c.x + '.') } },
  'Centro de mando': { p: ['w', 'a', 'e'], ped: 'misma', f: c => { c.arma(); if (!c.e.muerto) { const w = armasDe(c.fa).find(x => cbN(x.n) === cbN(c.w.n)); if (w) c.C.golpeArma(c.ap, w, c.e, { via: ' (Centro de mando)' }) } } },
  'Cable pelado': { p: ['e'], f: c => { const r = c.dano('1d6', 'Eléctrico'); if (r > 3 && !c.e.muerto) c.st('Paralizado') } },
  'Barricada': { f: c => { E.combate.barr = E.combate.ronda; c.m('levanta una barricada: esta ronda los ataques cuerpo a cuerpo no llegan al Fondo.') } },
  'Obra maestra': { p: ['x'], x: lista('Contundente', 'Cortante', 'Punzante', 'Fuego', 'Eléctrico', 'Ácido', 'Frío', 'Explosivo'), f: c => { let i = c.f.inv.findIndex(s => !s.n); if (i < 0) { c.f.inv.push(slotd()); i = c.f.inv.length - 1 } c.f.inv[i] = { ...slotd(), n: 'Obra maestra', k: 'arma', d: '2d8', tipo: c.x, alc: 'CaC extendido', nt: 'Dura hasta el final del día.' }; c.m('fabrica una Obra maestra: 2d8 ' + c.x + '. Está en su inventario hasta el final del día.') } },
  'Punto débil': { p: ['e'], f: c => { c.u.pw = c.e.k; c.m('observa a ' + c.e.n + ': su próximo ataque contra él ignora la armadura.') } },
  'Diagnóstico rápido': { p: ['e'], f: c => c.revela(c.e) },
  'Instrucciones tácticas': { p: ['a'], ped: 'otro', f: c => { c.ua.adv = 1; c.m('guía a ' + c.na + ': ventaja en su próxima acción.') } },
  'Calma en el caos': { p: ['a'], g: 1, f: c => { c.u.calm = c.u.calm || {}; if (c.u.calm[c.ap]) return c.no('Ya has calmado a ese aliado en este combate.'); c.u.calm[c.ap] = 1; c.menosEstres(1) } },
  'Señalar': { p: ['e'], g: 1, f: c => { c.e.marca = 1; c.m('señala el punto débil de ' + c.e.n + ': el próximo ataque ignora su armadura.') } },
  'Anticipar': { p: ['a'], f: c => { c.ua.antic = 1; c.m('avisa a ' + c.na + ': el próximo ataque que reciba hará el mínimo.') } },
  'Memoria fotográfica': { fuera: 1 },
  'Lo he visto todo': { f: c => { E.combate.todoV = 1; c.C.vivosEne().forEach(e => c.revela(e)); c.m('lo ve todo: el grupo ataca con ventaja el resto del combate.') } },
  'Ven aquí': { p: ['e'], cri: 1, g: 1, f: c => c.C.golpeCri(c.cri[0], c.e) },
  'Comida para todos': { cri: 1, muertas: 1, f: c => { const s = c.f.inv.findIndex(x => x.n && cbComida(cbObj(x.n))); if (s < 0) return c.no('Necesitas una ración de comida en el inventario.'); const n = c.f.inv[s].n; c.C.gasta(c.f, s); E.combate.com.filter(q => q.pid === c.pid && q.cri != null).forEach(q => { q.pg = q.pgMax; q.caido = false }); c.m('reparte ' + n + ': sus criaturas recuperan todos sus PG.') } },
  '¿Quién es un buen chico?': { cri: 1, f: c => { c.cri[0].buen = 1; c.m('anima a ' + c.cri[0].n + ': ventaja y +2 de daño en su próxima acción.') } },
  'Ataque coordinado': { p: ['e'], cri: 1, f: c => { c.cri.forEach(q => { if (!c.e.muerto) c.C.golpeCri(q, c.e) }); c.e.nosp = 1 } },
  'Escudo viviente': { cri: 1, f: c => { c.u.escudo = 1; c.m('se cubre con ' + c.cri[0].n + ': absorberá el próximo ataque si aguanta el golpe.') } },
  'Señuelo': { cri: 1, f: c => { c.u.senu = E.combate.ronda; c.m('usa a ' + c.cri[0].n + ' de señuelo esta ronda.') } },
  'Lamer heridas': { p: ['a'], cri: 1, f: c => c.cura(rnd(4)) },
  'Al cuello': { p: ['e'], cri: 1, f: c => { const q = c.cri[0], r = c.C.golpeCri(q, c.e); if (r.max && !c.e.muerto) c.st('Sangrando') } },
  'La manada': { f: c => { const n = c.C.activos().length; for (let i = 0; i < n; i++) E.combate.com.push({ k: 'c' + uid(4), pid: c.pid, cri: -1, n: 'Criatura del edificio ' + (i + 1), ic: '', full: '', pg: 4, pgMax: 4, ar: 0, dmg: '1d4', dt: 'Contundente', rng: false, esp: '', pos: 'Frente', hecho: false, caido: false, st: {} }); c.m('llama a la manada: llegan ' + n + ' criaturas.') } },
  'Tengo justo lo que hace falta': { fuera: 1 }, 'Siempre hay más': { fuera: 1 }, 'El gran botín': { fuera: 1 }, 'Todo el edificio lo sabe': { fuera: 1 }, 'Hurgar en los restos': { fuera: 1 }, 'Escucha detrás de la puerta': { fuera: 1 }, 'Mesa para todos': { fuera: 1 }, 'Fumigar': { fuera: 1 }, 'Percepción alterada': { fuera: 1 },
  'Regalo envenenado': { p: ['s', 'e'], ob: 'attack', f: c => { const s = c.f.inv[c.a.slot]; if (c.salva(2)) { c.C.usaObjeto(c.pid, c.a.slot, { obj: c.e.k, solo: 1 }) } else c.m('ofrece ' + s.n + ' a ' + c.e.n + ', pero no lo acepta.') } },
  'Distribución de emergencia': { p: ['s', 'a'], ob: 'cura', f: c => { c.C.usaObjeto(c.pid, c.a.slot, { obj: c.ap }); c.u.reparto = (c.u.reparto || 0) + 1; if (c.u.reparto < 3) { c.gratis = 1; c.sin = 1; c.m('puede repartir ' + (3 - c.u.reparto) + ' objeto(s) más sin gastar Energía.') } else c.u.reparto = 0 } },
  'Lanzar la mochila': { p: ['e'], f: c => c.dano('1d6', 'Contundente', Math.min(4, c.f.inv.filter(s => s.n && s.n.trim()).length)) },
  'La gran mudanza': { p: ['x'], x: () => D.objetos.filter(o => o.k !== 'repair' && o.k !== 'mod').map(o => [o.n, o.n.split(' / ')[0]]), f: c => { let i = c.f.inv.findIndex(s => !s.n); if (i < 0) { c.f.inv.push(slotd()); i = c.f.inv.length - 1 } c.f.inv[i] = { ...slotd(), n: c.x, k: 'objeto' }; c.m('saca de la mochila ' + c.x + '.') } },
  'Microsueño': { f: c => { c.f.energy = Math.min(energiaMax, (+c.f.energy || 0) + 2); c.m('echa un microsueño: +2 Energía.'); c.C.estres(c.pid, 2) } },
  'Colapso controlado': { f: c => { c.f.energy = Math.min(energiaMax, (+c.f.energy || 0) + 2); c.f.stress = Math.max(0, (+c.f.stress || 0) - 1); c.u.dis = 1; c.m('se deja caer: +2 Energía, −1 Estrés y desventaja en las tiradas físicas.') } },
  'Ojeras de acero': { f: c => { c.u.sinEst = E.combate.ronda; c.m('aprieta los dientes: esta ronda ignora el Estrés.') } },
  'Tres días despierto': { f: c => { c.u.tres = 1;['panico', 'atur', 'sueno'].forEach(k => c.f.st[k] = false); c.m('lleva tres días despierto: dos acciones por turno hasta el final del combate.') } },
  'Por aquí no se pasa': { p: ['e'], f: c => c.calma('se queda al otro lado de la puerta atrancada: no puede atacar esta ronda.') },
  'Fregona en mano': { p: ['w', 'e'], dt: 'Contundente', f: c => { const r = c.arma(); if (r && r.max && !c.e.muerto) c.st('Aturdido') } },
  'Sartenazo': { p: ['w', 'e'], dt: 'Contundente', f: c => { const r = c.arma(); if (r && r.nat >= 5 && !c.e.muerto) c.st('Aturdido') } },
  'Cortar la luz': { f: c => c.todos('Cegado', null, 'corta la luz.') },
  'Atajo por el conducto': { p: ['a'], g: 1, f: c => { c.fa.pos = (c.fa.pos || 'Frente') === 'Frente' ? 'Fondo' : 'Frente'; c.m('abre el conducto: ' + c.na + ' pasa al ' + c.fa.pos + '.') } },
  'Suelo mojado': { f: c => { c.C.vivosEne().forEach(e => e.dis = 1); c.m('moja el suelo: los enemigos atacan con desventaja en su próximo turno.') } },
  'Escándalo': { f: c => { c.C.vivosEne().forEach(e => e.dis = 1); c.m('monta un escándalo: los enemigos atacan con desventaja en su próximo turno.') } },
  'Ventosa': { p: ['e'], f: c => { if (!c.cae('Fuerza')) c.st('Inmovilizado') } },
  'Cierre del edificio': { f: c => { E.combate.salida = 1; c.todos('Aturdido', null, 'sella la zona: el grupo puede huir sin tirada.') } },
  'Caldo caliente': { p: ['a'], f: c => c.menosEstres(2) },
  'Susurro tranquilo': { p: ['a'], f: c => { c.menosEstres(2); c.C.estres(c.pid, 1) } },
  'Salpicadura de aceite': { p: ['e'], f: c => { c.dano('1d6', 'Fuego'); if (!c.e.muerto) c.st('Ardiendo') } },
  'Picar fino': { p: ['w', 'e'], dt: 'Cortante', f: c => { if (c.arma() && !c.e.muerto) { const d = parseDado(c.w.d) || { n: 1, k: 0 }; c.C.golpeArma(c.pid, { ...c.w, d: String(Math.max(1, d.n + d.k)), slot: -1 }, c.e, { via: ' (segundo corte)' }) } } },
  'Tapa de cazuela': { f: c => { c.u.tapa = 1; c.m('levanta la tapa: el próximo ataque contra su posición hace la mitad.') } },
  'Banquete final': { f: c => { E.combate.jug.forEach(j => { const f = c.C.f(j.pid); if (!f) return; f.pg = pgMax(f); f.stress = 0; ESTADOS.forEach(([k]) => f.st[k] = typeof f.st[k] === 'number' ? 0 : false); if (j.u) j.u.muerto = 0; c.C.efecto('p:' + j.pid, 'PG', 'cura') }); c.m('sirve el banquete final: todo el grupo recupera sus PG, pierde el Estrés y se quita los estados.') } },
  'Interferencia': { p: ['e'], f: c => c.dano('1d6', '', 0, 1) },
  'Sintonía rota': { p: ['e'], f: c => { c.st('Pánico'); c.C.estres(c.pid, 1) } },
  'Estática': { f: c => c.C.vivosEne().forEach(e => { const n = e.st.panico ? rnd(4) : 1; c.m('llena de estática a ' + e.n + ': ' + n + ' de daño.'); c.C.danoEne(e, n, c.pid) }) },
  'Silencio': { p: ['a'], f: c => { c.ua.silen = 1; c.fa.st.panico = c.fa.st.encanto = false; c.m('deja a ' + c.na + ' en silencio: inmune a Pánico y Encanto en este combate.') } },
  'Contrafase': { p: ['e'], f: c => { c.e.nosp = 1; c.m('emite una contrafase: ' + c.e.n + ' no podrá usar su habilidad especial en su próximo turno.') } },
  'Abrir la frecuencia': { f: c => { c.C.vivosEne().forEach(e => { const n = rnd(6) + rnd(6); c.m('alcanza a ' + e.n + ': ' + n + ' de daño.'); c.C.danoEne(e, n, c.pid); if (!e.muerto) c.C.ponEstadoEne(e, 'Pánico') }); c.f.stress = Math.max(+c.f.stress || 0, limEst(c.f) - 1) } },
  'Esto me sirve': { p: ['w', 'e'], f: c => { c.arma(); c.m('le quita a ' + c.e.n + ' algo que llevaba encima. El DJ dice qué es.') } },
  'Mano rápida': { p: ['e'], f: c => c.m(c.salva(1) ? 'le roba un objeto a ' + c.e.n + '. El DJ dice qué es.' : 'no consigue robar nada.') },
  'Lo primero que pilla': { p: ['e'], f: c => c.dano('1d4', 'Contundente') },
  'Chatarra útil': { p: ['s', 'e'], ob: 'todo', f: c => { const n = c.f.inv[c.a.slot].n; c.f.inv[c.a.slot] = slotd(); c.m('lanza ' + n + ', que se pierde.'); c.dano('1d6', 'Contundente') } },
  'Escabullirse': { f: c => { c.f.pos = 'Fondo'; c.u.oculto = E.combate.ronda; c.m('se escabulle al Fondo: nadie puede atacarle esta ronda.') } },
  'Trampa de pegamento': { f: c => { c.u.pega = 1; c.m('esparce pegamento: el primer enemigo que le ataque cuerpo a cuerpo queda Aturdido.') } },
  'Nube tóxica': { f: c => c.todos('Envenenado', 'Fuerza', 'suelta una nube tóxica.') },
  'Esporas amigas': { f: c => c.todos('Envenenado', 'Fuerza', 'suelta las esporas.') },
  'Cebo': { f: c => { E.combate.cebo = E.combate.ronda; c.m('pone un cebo: esta ronda los enemigos solo pueden atacar al Frente.') } },
  'Insecticida': { p: ['e'], f: c => c.dano(cbPlaga(c.e.n) ? '1d8' : '1d4', 'Ácido') },
  'Barrido': { p: ['w', 'e', 'e2'], cac: 1, f: c => { c.arma(); if (c.e2 && !c.e2.muerto && c.e2 !== c.e) c.C.golpeArma(c.pid, c.w, c.e2, {}) } },
  'Desinfección total': { f: c => c.C.vivosEne().forEach(e => { if (cbPlaga(e.n) && e.pgMax <= 15) { c.m('acaba con ' + e.n + '.'); c.C.danoEne(e, e.pg, c.pid) } else { for (let i = 0; i < 3; i++) c.C.ponEstadoEne(e, 'Envenenado', i < 2); c.C.ponEstadoEne(e, 'Corroído') } }) },
  'Hablar no cuesta nada': { p: ['e'], f: c => { if (c.salva(2)) c.calma('se para a escuchar: no ataca esta ronda.'); else c.m('habla con ' + c.e.n + ', pero no le convence.') } },
  'Llamada en la oscuridad': { p: ['e'], f: c => { if ((D.eneN[c.e.eid] || {}).jefe) return c.no('No funciona con un jefe.'); if (c.salva(2)) c.calma('se calma y no ataca este turno.'); else c.m('llama a ' + c.e.n + ', pero no responde.') } },
  'Ánimo, que tú puedes': { p: ['a'], g: 1, f: c => { c.ua.adv = 1; c.m('anima a ' + c.na + ': ventaja en su próxima tirada.') } },
  'Lengua afilada': { p: ['e'], f: c => c.st('Pánico') },
  'Distraer': { p: ['a'], ped: 'otro', f: c => { c.ua.extra = 1; c.m('distrae a los enemigos: ' + c.na + ' puede cambiar de posición o usar un objeto sin gastar su acción.') } },
  'Sembrar cizaña': { p: ['e'], f: c => { if (!c.cae('Control')) { c.e.ciza = 1; c.m(c.e.n + ' atacará a otro enemigo en su próximo turno.') } } },
  'Proyección de horror': { p: ['e'], f: c => { if (!c.cae('Control')) c.st('Aturdido') } },
  'Absorber estrés ajeno': { p: ['a'], ped: 'otro', f: c => { const s = Math.min(3, +c.fa.stress || 0), hoy = +E.campana.dia || 1; if (!s) return c.no('Ese aliado no tiene Estrés.'); if (c.f.absDia === hoy) return c.no('Ya la has usado hoy.'); c.f.absDia = hoy; c.fa.stress -= s; c.m('toma ' + s + ' de Estrés de ' + c.na + '.'); c.C.estres(c.pid, s) } },
  'Grito que no es suyo': { f: c => c.todos('Pánico', null, 'grita con una voz que no es suya.') },
  'Forma prestada': { f: c => { if (c.u.forma) return c.no('Ya la estás usando.'); c.u.forma = 1; c.m('toma una forma prestada: +2 al daño cuerpo a cuerpo y −1 Armadura hasta el final del combate.') } },
  'Mostrar la verdadera forma': { f: c => { c.u.verdad = 1; ESTADOS.forEach(([k]) => c.f.st[k] = typeof c.f.st[k] === 'number' ? 0 : false); c.m('muestra su verdadera forma: +4 a todo su daño, Armadura 3 e inmune a los estados hasta el final del combate.') } },
  'Alineación de los astros': { p: ['e'], f: c => { c.e.marca = 1; c.e.alin = 1; c.m('alinea los astros sobre ' + c.e.n + ': el próximo ataque ignora su armadura y hace +2.') } },
  'Instantánea': { p: ['e'], f: c => { c.e.foto = 1; c.revela(c.e); c.m('fotografía a ' + c.e.n + ': el próximo ataque contra él tiene ventaja.') } },
  'Estribillo pegadizo': { p: ['e'], f: c => { c.C.activos().forEach(j => { const f = c.C.f(j.pid); f.stress = Math.max(0, (+f.stress || 0) - 1) }); c.m('tararea la canción: todos los aliados pierden 1 de Estrés.'); if (!c.cae('Control')) c.st('Aturdido') } },
  'La sonrisa de la bestia': { g: 1, f: c => { c.u.bestia = rnd(4); c.m('deja salir a la bestia: +' + c.u.bestia + ' de daño en su próximo ataque.'); c.C.estres(c.pid, 1) } },
  'Reencuentro': { p: ['a'], ped: 'caido', una: 1, f: c => { c.levanta(rnd(4)); c.fa.stress = Math.max(0, (+c.fa.stress || 0) - 2) } },
  'Telaraña antigua': { p: ['e'], f: c => { if (!c.cae('Destreza')) c.st('Aturdido') } }
};
const _cbH = {}; for (const k in CB_HAB) _cbH[cbN(k)] = CB_HAB[k];
const cbHab = n => _cbH[cbN(n)] || {};
/* habilidades que un personaje puede usar: las elegidas de su clase y las de acompañantes */
const cbHabs = f => { const cl = claseDe(f); return (cl ? cl.hab.filter(x => x.t !== 'P' && (x.t === 'U' || !Object.keys(f.abil || {}).some(k => f.abil[k]) || f.abil[x.n])) : []).concat(habsComp(f).filter(c => c.hab.t === 'E' && f.abil[c.hab.n]).map(c => c.hab)) };
/* por qué no se puede usar ahora ('' si se puede) */
function cbNoHab(f, pid, h) {
  const x = cbHab(h.n), C = E.combate, j = C && C.jug.find(q => q.pid === pid), u = (j && j.u) || {};
  if (x.fuera) return 'Se usa fuera de combate: díselo al DJ.'; if (x.sola) return x.sola;
  if (h.t === 'U') { if (!ultDia(f)) return 'Se desbloquea el día 9 si ya has sufrido algún Colapso, o el día 12 si no.'; if (f.ultUsed) return 'Solo se usa una vez en toda la campaña.'; if ((+f.energy || 0) < 5) return 'Necesita las 5 de Energía.' }
  else if ((+f.energy || 0) < 1 && !(cbN(h.n).startsWith('distribucion') && u.reparto)) return 'No te queda Energía.';
  if (x.una && u['v_' + cbN(h.n)]) return 'Solo una vez por combate.';
  if (x.cri && !(C.com || []).some(q => q.pid === pid && q.cri != null && (!q.caido || x.muertas))) return 'No te queda ninguna criatura en pie.';
  if (x.ob && !f.inv.some(s => s.n && cbVale(x.ob, s))) return 'No llevas ningún objeto que sirva.';
  if (x.p && x.p.includes('w') && !armasDe(f).some(w => cbLlega(f, w, x))) return x.dt ? 'Necesitas un arma de daño ' + x.dt + ' que llegue desde tu posición.' : 'Ninguna arma llega desde tu posición.';
  return '';
}
const cbVale = (t, s) => { if (t === 'todo') return true; const o = cbDe(s); return !!o && (t === 'attack' ? o.k === 'attack' : ['heal', 'energy', 'cure', 'revive'].includes(o.k)) };
const cbLlega = (f, w, x = {}) => !w.rota && !((f.pos || 'Frente') === 'Fondo' && alcance(w) === 'cac') && (!x.dt || w.tipo === x.dt) && !(x.cac && alcance(w) === 'dist');

const Combate = {
  /* =================== REGLAS (lado DJ) =================== */
  f: pid => E.jugadores[pid] && E.jugadores[pid].ficha,
  u(pid) { const C = E.combate, j = C && C.jug.find(q => q.pid === pid); if (!j) return {}; return j.u = j.u || {} },
  nom(pid) { const j = E.jugadores[pid]; return j ? (j.ficha && j.ficha.name) || j.nombre : '?' },
  m(txt) { const C = E.combate; C.msj.push({ id: uid(4), txt }); if (C.msj.length > 60) C.msj.shift() },
  efecto(k, v, tipo) { const C = E.combate; C.fx.push({ id: uid(5), k, v, tipo }); if (C.fx.length > 16) C.fx.shift() },
  vivosEne() { return E.combate.ene.filter(e => !e.muerto) },
  enPie(j) { const f = this.f(j.pid); return !!f && !j.huido && !f.st.caido && !(j.u && j.u.muerto) },
  activos() { return E.combate.jug.filter(j => this.enPie(j)) },
  comsPend() { return (E.combate.com || []).filter(q => !q.hecho && !q.caido && this.enPie(E.combate.jug.find(j => j.pid === q.pid) || {})) },
  comVivos() { return (E.combate.com || []).filter(q => !q.caido) },
  especiales(e) { return (e.acc || []).filter(x => !x.basico && !x.pasiva && !(x.una && e.usd && e.usd[x.n])) },
  fichaEne(eid, x) {
    const en = D.eneN[eid] || {};
    return { k: 'e' + uid(4), tid: null, eid, n: en.n || '?', full: en.full || '', ic: en.ic || '', jefe: !!en.jefe && en.pg >= 60, pg: en.pg, pgMax: en.pg, ar: en.ar || 0, dmg: en.dmg || '1d4', dt: en.dt || 'Contundente', w: en.w || [], r: en.r || [], rng: !!en.rng, hits: en.hits || 1, fx: en.fx || [], acc: en.acc || [], inm: en.inm || [], sp: en.sp || '', pas: en.pas || {}, nx: en.nx, thr: en.thr || 0, st: {}, muerto: false, hecho: false, ...x };
  },
  deToken(t) { return this.fichaEne(t.eid, { tid: t.id, n: t.n, pg: t.pg ?? (D.eneN[t.eid] || {}).pg, pgMax: t.pgMax ?? (D.eneN[t.eid] || {}).pg, st: { ...(t.est || {}) } }) },
  /* un enemigo que va en grupo trae a los suyos, que no tienen ficha propia en el mapa */
  grupoDe(t) { return (t.grupo || []).filter(q => D.eneN[q]).map(q => this.fichaEne(q, { deG: t.id })) },
  inicia(a) {
    const enes = (a.tids || []).map(id => E.tokens[id]).filter(t => t && t.tipo === 'ene' && !t.muerto);
    const pids = (a.pids || []).filter(p => this.f(p));
    if (!enes.length || !pids.length) return;
    let L = []; enes.forEach(t => { L.push(this.deToken(t)); if (a.grupos !== false) L = L.concat(this.grupoDe(t)) });
    const rep = {}; L.forEach(e => rep[e.n] = (rep[e.n] || 0) + 1); const va = {}; L.forEach(e => { const b = e.n; if (rep[b] > 1) { va[b] = (va[b] || 0) + 1; e.n = b + ' ' + va[b] } });
    const C = E.combate = { id: uid(6), fondo: a.fondo || D.fondos[0].img, ronda: 1, auto: false, fase: 'jug', msj: [], fx: [], ene: L, jug: pids.map(pid => ({ pid, hecho: false, huido: false, u: {} })), com: [] };
    pids.forEach(pid => {
      const f = this.f(pid), cp = compDe(f);
      if (cp) { const pg = f.compPG == null ? cp.pg : clamp(+f.compPG, 0, cp.pg); C.com.push({ k: 'c' + C.com.length, pid, cid: cp.id, n: cp.n, ic: cp.ic, full: cp.full, pg, pgMax: cp.pg, ar: cp.ar || 0, dmg: cp.dmg, dt: cp.dt, rng: !!cp.rng, esp: cp.esp, pos: cp.rng ? 'Fondo' : 'Frente', hecho: false, caido: pg <= 0, st: {} }) }
      if (f.cls === 'Cuidador') { const una = f.compMode === 'una', x = cbTiene(f, 'Hermanos de alcantarilla') ? 2 : 0;
        (una ? [0] : [0, 1]).forEach(i => { const c = (f.comps || [])[i] || {}, mx = (una ? 8 : 4) + x, pg = clamp(c.pg === '' || c.pg == null || (una && +c.pg === 4 && !c.tocada) ? mx : +c.pg, 0, mx); C.com.push({ k: 'c' + C.com.length, pid, cri: i, n: c.n || (una ? 'Criatura grande' : 'Criatura ' + (i + 1)), ic: imgSrc(c.foto) || '', full: '', pg, pgMax: mx, ar: 0, dmg: una ? '1d4' : '1d2', dt: 'Contundente', rng: false, esp: '', pos: 'Frente', hecho: false, caido: pg <= 0, st: {} }) }) }
      if (/Empiezas cada combate en Furia/i.test(this.txtEq(f))) this.ponEstadoPJ(pid, 'Furia');
    });
    let emb = !!a.emboscada; const con = n => pids.find(p => cbTiene(this.f(p), n));
    if (emb) { const ol = pids.find(p => cbTiene(this.f(p), 'Olfato animal') && C.com.some(q => q.pid === p && q.cri != null && !q.caido)), ob = pids.find(p => this.f(p).cls === 'Observador' && !this.f(p).st.caido);
      if (ol || ob) { emb = false; this.m((ol ? 'Las criaturas de ' + this.nom(ol) + ' los huelen' : this.nom(ob) + ' los ve venir') + ': no hay emboscada.') } }
    if (emb) {
      this.m('¡Emboscada! Los enemigos actúan primero.');
      const antes = pids.filter(p => { const f = this.f(p); if (cbTiene(f, 'Intuición de peligro') || cbTiene(f, 'No cierro los ojos')) return true; if (cbTiene(f, 'Reflejos de madrugada') && (+f.energy || 0) > 0) { f.energy--; return true } return false });
      if (antes.length) { this.m('Actúan antes que ellos: ' + antes.map(p => this.nom(p)).join(', ') + '.'); C.jug.forEach(j => j.hecho = !antes.includes(j.pid)); C.com.forEach(q => q.hecho = !antes.includes(q.pid)) } else C.fase = 'ene';
    } else this.m('¡Empieza el combate! Actúan los jugadores, en el orden que prefieran.');
    if (con('Leer la amenaza')) C.ene.forEach(e => this.revela(e, this.nom(con('Leer la amenaza')) + ' lee la amenaza. '));
    else { const ex = pids.find(p => this.f(p).cls === 'Exterminador'); if (ex) C.ene.filter(e => cbPlaga(e.n)).forEach(e => this.revela(e, this.nom(ex) + ' conoce estas plagas. ')) }
    DJ.log({ tipo: 'evento', txt: 'Combate: ' + pids.map(p => this.nom(p)).join(', ') + ' contra ' + C.ene.map(e => e.n).join(', ') + '.' });
    DJ.musicaAntes = E.musica.pista; if (a.musica) { E.musica = { pista: 2, t: ahora() } }
    DJ.cambio(true);
  },
  termina(a) {
    const C = E.combate; if (!C) return;
    C.jug.forEach(j => { const f = this.f(j.pid), u = j.u || {}; if (!f) return;
      if (C.fase === 'fin' && C.fin !== 'derrota' && cbTiene(f, 'Carne que se cierra') && nColB(f) >= 2 && !f.st.caido) f.pg = Math.min(pgMax(f), pgDe(f) + 1);
      if (u.tres) this.estres(j.pid, 2); if (u.verdad && nColB(f) + (+f.colLib || 0) < 6) { f.colLib = (+f.colLib || 0) + 1; DJ.log({ tipo: 'evento', clase: 'colapso', txt: this.nom(j.pid) + ' ha mostrado su verdadera forma: gana un Colapso (elígelo en la ficha).' }) }
      if (u.auto) { f.st.caido = true; f.pg = 0 }
      ['atur', 'sueno', 'encanto', 'furia', 'cegado', 'ralent', 'panico'].forEach(k => f.st[k] = false) });
    C.ene.forEach(e => { const t = E.tokens[e.tid]; if (!t) return; t.pg = Math.max(0, e.pg); t.pgMax = e.pgMax; if (e.eid !== t.eid) { t.eid = e.eid; t.n = e.n } t.est = {}; if (!e.muerto) CB_DOT.forEach(k => { if (e.st[k]) t.est[k] = e.st[k] });
      if (t.grupo) { const q = C.ene.filter(x => x.deG === t.id && !x.muerto).map(x => x.eid); if (C.ene.some(x => x.deG === t.id)) { if (e.muerto && q.length) { t.eid = q[0]; const n = D.eneN[q[0]]; t.n = n.n; t.pg = t.pgMax = n.pg; t.est = {}; t.grupo = q.slice(1); return } t.grupo = q } if (!t.grupo.length) delete t.grupo }
      if (e.muerto) { if (a && a.borrar) delete E.tokens[e.tid]; else t.muerto = true } });
    (C.com || []).forEach(q => { const f = this.f(q.pid); if (!f) return; if (q.cid && f.comp === q.cid) f.compPG = q.pg; if (q.cri >= 0 && f.comps && f.comps[q.cri]) { f.comps[q.cri].pg = q.pg; f.comps[q.cri].tocada = 1 } });
    DJ.log({ tipo: 'evento', txt: 'Fin del combate' + (a && a.motivo ? ': ' + a.motivo : C.fin ? ': ' + C.fin : '') + '.' });
    if (a && a.musica !== false && DJ.musicaAntes !== undefined && E.musica.pista === 2) E.musica = { pista: DJ.musicaAntes, t: ahora() };
    E.combate = null; DJ.cambio(true);
  },

  /* ---------- tiradas, armadura y estados ---------- */
  txtEq(f) { return ['cuerpo', 'cabeza', 'pies', 'acc'].map(k => { const e = f.equip[k]; return e && e.n ? e.e || '' : '' }).join(' ') },
  salv(pid, i, dc, vent) {
    const f = this.f(pid), u = this.u(pid), a = atributos(f)[i] + (i === 1 && cbTiene(f, 'Puro hueso') && armadura(f) === 0 ? 1 : 0); let d = dc;
    const mal = f.st.panico || (i === 0 && f.st.env > 0) || (i < 2 && u.dis), bien = vent || u.adv; if (u.adv) u.adv = 0;
    if (mal && !bien) d = dc + 4; else if (bien && !mal) d = dc - 4;
    let r = rnd(20); if (r + a < d && cbTiene(f, 'Ya lo vi antes') && !u.rep) { u.rep = 1; r = rnd(20); this.m(this.nom(pid) + ' ya lo vio antes: repite la tirada.') }
    return { r, tot: r + a, ok: r === 20 || (r !== 1 && r + a >= d), dc: d };
  },
  armPJ(pid) { const f = this.f(pid), u = this.u(pid); if (u.verdad) return 3; let a = armadura(f) + (cbExtra(u.mano).ar || 0) - (u.forma ? 1 : 0); if ((f.pos || 'Frente') === 'Fondo' && this.activos().some(j => j.pid !== pid && (this.f(j.pid).pos || 'Frente') === 'Frente' && cbTiene(this.f(j.pid), 'Cuerpo como escudo'))) a++; return clamp(a, 0, 4) },
  armEne(e) { const p = e.pas || {}; return Math.max(0, (e.ar || 0) + (p.arAl && this.vivosEne().length > 1 ? p.arAl : 0) - (+e.st.corr || 0)) },
  estres(pid, n, horror) {
    const f = this.f(pid), u = this.u(pid); if (!f || n <= 0) return; const nm = this.nom(pid);
    if (u.sinEst === E.combate.ronda) { this.m(nm + ' ignora el Estrés (Ojeras de acero).'); return }
    const hoy = +E.campana.dia || 1; if (f.cls === 'Sintonizado' && f.sinDia !== hoy) { f.sinDia = hoy; n++ }
    if (cbTiene(f, 'Velada gótica') && pgDe(f) < pgMax(f) / 2) n--; if (n <= 0) return;
    if (cbTiene(f, 'Resistencia al Estrés') && f.resDia !== hoy) { f.resDia = hoy; this.m(nm + ' ignora ' + n + ' de Estrés (Resistencia al Estrés).'); return }
    if (horror && cbTiene(f, 'Resistencia al pánico') && this.salv(pid, 2, 12).ok) n = Math.floor(n / 2); if (n <= 0) { this.m(nm + ' mantiene la calma.'); return }
    f.stress = (+f.stress || 0) + n; this.m(nm + ' gana ' + n + ' de Estrés.'); this.efecto('p:' + pid, '+' + n + ' E', 'est'); DJ.revisaColapso(pid);
  },
  ponEstadoPJ(pid, nombre, src) {
    const f = this.f(pid), u = this.u(pid), k = ESTADO_DE[nombre], nm = this.nom(pid); if (!f) return false; if (!k) { this.m(nm + ' sufre ' + nombre + '.'); return true }
    const no = t => { this.m(nm + ' no sufre ' + nombre + ' (' + t + ').'); return false };
    const eq = this.txtEq(f), im = (eq.match(/(?:Inmunidad|Inmune) a [^.]+/gi) || []).join(' '), fis = ESTADOS.find(q => q[0] === k), gas = /gas|nube|espora|vapor/i.test(src || '');
    if (u.verdad) return no('su verdadera forma'); if (u.tres && ['panico', 'atur', 'sueno'].includes(k)) return no('Tres días despierto');
    if (im && new RegExp(nombre + '|' + (fis ? fis[1] : nombre), 'i').test(im) && (!/por gases/.test(im) || gas)) return no('su equipo le protege');
    if (nombre === 'Congelado' && /no puede quedar Congelado/i.test(eq)) return no('su abrigo le protege');
    if (k === 'corr' && cbTiene(f, 'Guantes de nitrilo')) return no('Guantes de nitrilo'); if (k === 'env' && gas && cbTiene(f, 'Mascarilla de trabajo')) return no('Mascarilla de trabajo');
    if (k === 'sueno' && f.cls === 'Insomne') return no('Insomne'); if (u.silen && (k === 'panico' || k === 'encanto')) return no('Silencio');
    if ((k === 'furia' || k === 'panico') && f.inv.some(s => /^Fuzzy/.test(s.n))) return no('lleva a Fuzzy');
    if (cbTiene(f, 'Ya no me duele') && !u.noDuele && k !== 'furia') { u.noDuele = 1; return no('Ya no me duele') }
    if (CB_DOT.includes(k)) f.st[k] = clamp((+f.st[k] || 0) + 1, 0, 3); else f.st[k] = true;
    u.hasta = u.hasta || {}; if (k === 'furia') u.hasta.furia = E.combate.ronda + 2; if (k === 'cegado' || k === 'ralent') u.hasta[k] = E.combate.ronda + (E.combate.fase === 'ene' ? 1 : 0);
    this.m(nm + ' queda ' + nombre + (CB_DOT.includes(k) && f.st[k] > 1 ? ' (nivel ' + f.st[k] + ')' : '') + '.'); return true;
  },
  ponEstadoEne(e, nombre, callado) {
    const k = ESTADO_DE[nombre]; if (!k || e.muerto) return false; const im = [...(e.inm || []), ...(e.r || [])];
    if (im.some(x => ESTADO_DE[x] === k)) { if (!callado) this.m(e.n + ' es inmune a ' + nombre + '.'); return false }
    if (((e.pas || {}).ven || []).some(x => ESTADO_DE[x] === k) && rnd(100) <= 50) { this.m(e.n + ' se resiste a ' + nombre + '.'); return false }
    if (CB_DOT.includes(k)) e.st[k] = Math.min(3, (+e.st[k] || 0) + 1); else if (k === 'corr') e.st.corr = (+e.st.corr || 0) + 1; else e.st[k] = 1;
    e.hasta = e.hasta || {}; if (k === 'furia') e.hasta.furia = E.combate.ronda + 1; if (k === 'cegado' || k === 'ralent') e.hasta[k] = E.combate.ronda;
    if (!callado) this.m(e.n + ' queda ' + nombre + (CB_DOT.includes(k) && e.st[k] > 1 ? ' (nivel ' + e.st[k] + ')' : '') + '.'); return true;
  },
  revela(e, pre) { this.m((pre || '') + e.n + ': ' + e.pg + '/' + e.pgMax + ' PG, armadura ' + this.armEne(e) + '. Débil a ' + (e.w.join(', ') || 'nada') + (e.r.length ? '. Resiste ' + e.r.join(', ') : '') + (this.especiales(e).length ? '. Especial: ' + this.especiales(e).map(x => x.n).join(', ') : '') + '.') },
  /* quita PG a un enemigo y mira si cae, cambia de fase o se divide */
  danoEne(e, n, pid) {
    if (e.muerto || n <= 0) return; const p = e.pas || {}; e.pg = Math.max(0, e.pg - n); this.efecto('e:' + e.k, '-' + n, 'pg'); if (e.st.sueno) delete e.st.sueno; if (pid && e.encPid === pid) delete e.st.encanto;
    if (e.nx != null && D.eneN[e.nx] && (e.pg <= 0 || (e.thr && e.pg / e.pgMax * 100 <= e.thr))) { const ant = e.n; Object.assign(e, this.fichaEne(e.nx, { k: e.k, tid: e.tid, deG: e.deG, hecho: e.hecho })); this.m('¡' + ant + ' cambia! Ahora es ' + e.n + ' (' + e.pgMax + ' PG).'); this.efecto('e:' + e.k, '¡Nueva fase!', 'est'); return }
    if (e.pg > 0) return; e.muerto = true; e.st = {}; this.m(e.n + ' cae.');
    if (p.parte && !e.trozo) { const q = p.parte, L = []; for (let i = 0; i < q.k; i++) { const b = this.fichaEne(q.eid, { trozo: 1, hecho: true }); if (q.pg) b.pg = b.pgMax = q.pg; if (q.d) b.dmg = q.d; if (q.n) b.n = q.n + ' ' + (i + 1); L.push(b) } E.combate.ene.push(...L); this.m('De ' + e.n + ' salen: ' + L.map(x => x.n).join(', ') + '.') }
    const f = pid && this.f(pid), g = f && cbExtra(this.u(pid).mano).gracia; if (g) { f.pg = Math.min(pgMax(f), pgDe(f) + g); this.m(this.nom(pid) + ' recupera ' + g + ' PG (Gracia).') }
  },
  porTipo(e, v, dt) { if (dt === 'Ácido' && (e.pas || {}).regenSin && !e.sinReg) { e.sinReg = 1; this.m('El ácido impide que ' + e.n + ' se regenere.') } if (dt && e.w.includes(dt)) return [v * 2, ', ×2 por debilidad a ' + dt]; if (dt && e.r.includes(dt)) return [Math.max(1, Math.floor(v / 2)), ', ÷2 por resistencia a ' + dt]; return [v, ''] },
  reduce(e, v, dt) { const p = e.pas || {}; return p.redu && !(p.reduNo || []).includes(dt) ? Math.max(1, v - p.redu) : v },
  /* un golpe con un arma: devuelve { nat, max } o null si no llega a pegar */
  golpeArma(pid, w, e, o = {}) {
    const f = this.f(pid), u = this.u(pid), C = E.combate, X = cbExtra(w.n), base = D.armaN[w.n] || D.armas.find(x => x.full === w.n) || {}, n = this.nom(pid), cac = alcance(w) !== 'dist';
    const dt = u.mod && u.mod.q > 0 && cac ? u.mod.dt : w.tipo; u.mano = w.n; u.usadas = u.usadas || {}; const pri = !u.usadas[w.n]; u.usadas[w.n] = 1;
    const adv = !!(u.adv || C.todoV || e.foto || (f.st.furia && cac) || (X.vFondo && f.pos === 'Fondo') || (X.priV && pri) || (u.vArma === w.n)), dis = !!(f.st.panico || (u.dis && cac) || (X.dFrente && this.activos().some(j => j.pid !== pid && (this.f(j.pid).pos || 'Frente') === 'Frente')));
    if (u.vArma === w.n) u.vArma = ''; const tira = () => tiraDado(w.d) || { total: 1, max: 1 }; let t = tira(), det = '';
    if (adv !== dis) { const t2 = tira(); det = adv ? ' con ventaja (' + t.total + ' y ' + t2.total + ')' : ' con desventaja (' + t.total + ' y ' + t2.total + ')'; if (adv ? t2.total > t.total : t2.total < t.total) t = t2 }
    if (cbTiene(f, 'Ya lo vi antes') && !u.rep && t.max > 1 && t.total <= Math.ceil(t.max / 4)) { u.rep = 1; const t2 = tira(); det += ', repite el ' + t.total; t = t2 }
    const nat = t.total, max = nat >= t.max && t.max > 1; let v = nat, txt = n + ' ataca a ' + e.n + ' con ' + w.n + (o.via || '') + det + ': saca ' + v;
    if (X.falla1 && nat === 1) { this.m(txt + ' y falla.'); return { nat, max: false } }
    if (X.mxDado && max) { const t2 = tira(); v += t2.total; txt += ' y suma otro dado (' + t2.total + ')' }
    const dtR = X.dt2 && !e.w.includes(dt) && e.w.includes(X.dt2) ? X.dt2 : dt, [v2, tt] = this.porTipo(e, v, dtR); v = v2; txt += tt;
    if (X.veg && cbVegetal(e.n)) { v *= 2; txt += ', ×2 contra vegetales' } if (X.x2 && (e.st.atur || e.st.sueno)) { v *= 2; txt += ', ×2 porque no puede moverse' }
    const B = []; if (f.st.furia && cac) B.push([2, 'Furia']); if (u.verdad) B.push([4, 'verdadera forma']); if (u.forma && cac) B.push([2, 'forma prestada']); if (cbTiene(f, 'Plagas, no monstruos') && cbPlaga(e.n)) B.push([1, 'plaga']); if (e.alin) B.push([2, 'astros']); if (u.bestia) B.push([u.bestia, 'bestia']);
    if (u.resiente === w.n) { B.push([-1, 'mango resentido']); u.resiente = '' } if (cbTiene(f, 'Partida a dobles') && e.gR === C.ronda && e.gP !== pid) B.push([1, 'a dobles']);
    u.bestia = 0; e.gR = C.ronda; e.gP = pid; B.forEach(([q, k]) => { v += q; txt += ' ' + (q < 0 ? '−' + -q : '+' + q) + ' (' + k + ')' }); if (o.x) { v *= o.x; txt += ', ×' + o.x }
    let ar = this.armEne(e); const ig = (X.ign || 0) + (+base.pierce || 0) + (o.ign || 0); if (e.marca || u.pw === e.k) { ar = 0; txt += ', ignora la armadura' } else if (ig && ar) { ar = Math.max(0, ar - ig); txt += ', ignora armadura' } if (ar) txt += ', −' + ar + ' de armadura';
    delete e.marca; delete e.foto; delete e.alin; u.pw = ''; v = Math.max(1, v - ar); if (f.st.cegado) { v = Math.max(1, Math.floor(v / 2)); txt += ', a la mitad por Cegado' } v = this.reduce(e, v, dt); if (o.div) v = Math.max(1, Math.round(v / o.div));
    this.m(txt + '. ' + v + ' de daño.'); this.danoEne(e, v, pid);
    if (!e.muerto) { const S = new Set(); if (base.onmax && max) S.add(base.onmax); if (X.mx && max) S.add(X.mx); if (X.casi && nat >= t.max - 1) S.add(X.casi); if (X.cinco && nat >= 5) S.add(X.cinco); if (X.mxMitad && max && e.pg < e.pgMax / 2) S.add(X.mxMitad); if (X.pri && pri) S.add(X.pri); if (X.st && rnd(100) <= (X.pct || 100)) S.add(X.hielo && e.st.ralent ? 'Congelado' : X.st);
      (base.fx || []).forEach(q => { if (rnd(100) <= q.pct) S.add(q.st) }); if (u.mod && u.mod.q > 0 && !u.mod.un && cac && u.mod.dt !== 'Eléctrico' && rnd(100) <= 50) S.add(u.mod.dt === 'Fuego' ? 'Ardiendo' : 'Corroído'); if (max && /tu ataque saca su máximo, el objetivo queda Envenenado/.test(this.txtEq(f))) S.add('Envenenado');
      if (w.mx && max) S.add(w.mx); S.forEach(q => { if (this.ponEstadoEne(e, q) && X.drena && q === 'Sangrando') { f.pg = Math.min(pgMax(f), pgDe(f) + 1); this.efecto('p:' + pid, '+1', 'cura') } }) }
    if (u.mod && cac && u.mod.q > 0) u.mod.q--; if (X.mxV && max) u.vArma = w.n; if (X.resiente && nat === 1) u.resiente = w.n;
    if (tt.includes('×2') && cbTiene(f, 'Dos por uno') && !u.dosU) { u.dosU = 1; u.sigAdv = 1; this.m(n + ' atacará con ventaja la próxima vez (Dos por uno).') }
    // armas frágiles: dos 1 seguidos y se rompen (tres con «Nada se rompe del todo»)
    const s = w.slot >= 0 ? f.inv[w.slot] : null; if (s && s.n === w.n && (s.frag || base.frag || X.uno) && !(cbTiene(f, 'Manos de cocina') && /cuchill|sart/i.test(w.n))) { s.ones = nat === 1 ? (+s.ones || 0) + 1 : 0; const lim = X.uno ? 1 : cbTiene(f, 'Nada se rompe del todo') ? 3 : 2; if (s.ones >= lim) { s.rota = true; s.ones = 0; w.rota = true; this.m('¡' + w.n + ' se rompe! Hay que repararla con cinta americana.') } }
    return { nat, max };
  },
  /* una acción de ataque completa: golpes múltiples, áreas y habilidad única del arma */
  atacaCon(pid, w, e, unica) {
    const f = this.f(pid), u = this.u(pid), X = cbExtra(w.n), o = {}; if (X.usos != null) { const s = f.inv[w.slot], mx = X.usos + (cbTiene(f, 'Bote extra') ? 2 : 0); if (s) { if (s.us == null) s.us = mx; if (s.us <= 0) { this.m(w.n + ' está vacío.'); return null } s.us--; this.m(w.n + ': quedan ' + s.us + ' usos.') } }
    if (unica && X.u) { u.unica = u.unica || {}; u.unica[w.n] = 1; this.m('★ ' + X.u[0]); Object.assign(o, X.u[1]) }
    if (o.sujeta) { this.ponEstadoEne(e, 'Inmovilizado'); return { nat: 0 } } if (o.pct) { const v = Math.max(1, Math.ceil(e.pg * o.pct / 100)); this.m(this.nom(pid) + ' corta el vacío: ' + v + ' de daño extra.'); this.danoEne(e, v, pid); if (e.muerto) return { nat: 0 } }
    const otros = () => this.vivosEne().filter(x => x !== e); let r = null;
    if (X.area || o.todos) { this.vivosEne().forEach(x => { r = this.golpeArma(pid, w, x, o) || r }); return r }
    if (o.dos) { r = this.golpeArma(pid, w, e, o); const q = otros()[0]; if (q) this.golpeArma(pid, w, q, o); return r }
    if (X.distintos) { const L = [e, ...otros()].slice(0, X.g); L.forEach(x => { r = this.golpeArma(pid, w, x, { ...o, div: X.divide ? L.length : 0 }) || r }); return r }
    const g = X.g || 1; for (let i = 0; i < g; i++) { let q = e; if (q.muerto) { if (!X.reparte) break; q = this.vivosEne()[0]; if (!q) break } if (w.rota) break; if (i && X.min2) { const d = parseDado(w.d); r = this.golpeArma(pid, { ...w, d: String(d.n + d.k) }, q, o); continue } r = this.golpeArma(pid, w, q, o) }
    if (r && !e.muerto && !w.rota && ((X.mxOtra && r.max) || (X.impar && r.nat % 2))) this.golpeArma(pid, w, e, { via: ' otra vez' });
    return r;
  },
  golpeCri(q, e) {
    const t0 = tiraDado(q.dmg) || { total: 1, max: 1 }, dueno = this.f(q.pid); let t = t0; if (q.buen) { const t2 = tiraDado(q.dmg); if (t2.total > t.total) t = t2 } let v = t.total, txt = q.n + ' ataca a ' + e.n + ': saca ' + v;
    const [v2, tt] = this.porTipo(e, v, q.dt); v = v2; txt += tt; if (q.buen) { v += 2; txt += ' +2 (buen chico)'; q.buen = 0 } if (q.cid === 'npc-leigh' && q.pg < q.pgMax / 2) { v += 2; txt += ' +2 (bestia sonriente)'; this.activos().forEach(j => this.estres(j.pid, 1)) }
    if (cbTiene(dueno, 'Partida a dobles') && e.gR === E.combate.ronda && e.gP !== q.k) { v++; txt += ' +1 (a dobles)' } e.gR = E.combate.ronda; e.gP = q.k; let ar = this.armEne(e); if (e.marca) { ar = 0; delete e.marca } if (e.alin) { v += 2; delete e.alin } if (ar) txt += ', −' + ar + ' de armadura'; v = this.reduce(e, Math.max(1, v - ar), q.dt);
    this.m(txt + '. ' + v + ' de daño.'); this.danoEne(e, v, q.pid); const max = t.total >= t.max && t.max > 1; if (max && !e.muerto) { if (q.cid === 'npc-hellen') this.ponEstadoEne(e, 'Sangrando'); if (q.cid === 'npc-nino-rata') this.ponEstadoEne(e, 'Envenenado') } return { nat: t.total, max };
  },

  /* ---------- daño a los jugadores ---------- */
  danoPJ(pid, n, psiq, e) {
    const f = this.f(pid), u = this.u(pid), nm = this.nom(pid); if (!f) return;
    if (psiq) { this.estres(pid, n >= 6 ? 2 : 1, true); return } if (n <= 0 || u.muerto) return;
    if (u.auto) { this.efecto('p:' + pid, '-' + n, 'pg'); return }
    if (f.st.caido) { if (cbTiene(f, 'El visitante me conoce') && !((E.campana.visit || {})[pid])) { (E.campana.visit = E.campana.visit || {})[pid] = 1; if (this.salv(pid, 2, 12).ok) { f.st.caido = false; f.pg = 1; this.m('El Visitante conoce a ' + nm + ' y lo devuelve a 1 PG. El DJ decide el precio.'); return } } u.muerto = 1; this.m(nm + ' estaba Caído y recibe otro golpe: muere.'); DJ.log({ tipo: 'evento', txt: nm + ' muere en combate.' }); return }
    f.pg = Math.max(0, pgDe(f) - n); this.efecto('p:' + pid, '-' + n, 'pg'); f.st.sueno = false; if (e && u.encE === e.k) f.st.encanto = false; if (f.pg > 0) return;
    if (u.mont) { f.pg = 1; this.m(nm + ' aguanta en pie con 1 PG (Montaña humana).'); return }
    const s = this.salv(pid, 0, 12);
    if (s.ok) { f.pg = 1; this.m(nm + ' llega a 0 PG, pero aguanta (Fuerza ' + s.tot + ' contra ' + s.dc + '): se queda a 1 PG.'); if (e && !e.muerto && cbTiene(f, 'Umbral de dolor') && !u.umb) { u.umb = 1; const w = armasDe(f).filter(x => cbLlega(f, x)).pop(); if (w) this.golpeArma(pid, w, e, { via: ' (Umbral de dolor)' }) } return }
    if (cbTiene(f, 'Cuerpo en piloto automático') && (+f.energy || 0) > 0) { u.auto = +f.energy; this.m(nm + ' sigue en pie por inercia durante ' + u.auto + ' turno(s) (Cuerpo en piloto automático).'); return }
    f.pg = 0; f.st.caido = true; this.m(nm + ' cae (Fuerza ' + s.tot + ' contra ' + s.dc + '). Queda Caído y sufre una herida crítica a elección del DJ.');
  },
  golpeaCom(e, ac, ck) {
    const C = E.combate, q = (C.com || []).find(x => 'c:' + x.k === ck); if (!q || q.caido) return; const psiq = /ps[ií]q/i.test(ac.t || ''), cac = !e.rng && !ac.rng;
    if (q.cid === 'npc-dan' && !this.eneSalva(e, 'Control')) { e.calma = 1; this.m(e.n + ' se queda mirando la sonrisa de Dan y perderá su próxima acción.') }
    if (!ac.d) return; const t = tiraDado(ac.d) || { total: rnd(6) }; let v = t.total; if (e.st.cegado) v = Math.max(1, Math.floor(v / 2)); if (q.cid === 'npc-las-cucarachas' && ac.t === 'Contundente') v = Math.max(1, Math.floor(v / 2));
    const dmg = psiq ? v : Math.max(1, v - (q.ar || 0)); q.pg = Math.max(0, q.pg - dmg); this.efecto('q:' + q.k, '-' + dmg, 'pg');
    this.m(e.n + (ac.n && ac.n !== 'Ataque' ? ' (' + ac.n + ')' : '') + ' golpea a ' + q.n + ': ' + dmg + ' de daño.' + (q.pg <= 0 ? ' ' + q.n + ' cae y deja de luchar.' : '')); if (q.pg <= 0) q.caido = true;
    if (q.cid === 'npc-spine' && cac) { this.m('Las espinas de Spine devuelven 1 de daño.'); this.danoEne(e, 1, q.pid) }
  },
  eneSalva(e, que) { let r = rnd(20); if (e.st.panico) r = Math.min(r, rnd(20)); const ok = r >= 12; this.m(e.n + ' tira ' + que + ': ' + r + ' contra 12, ' + (ok ? 'resiste' : 'falla') + '.'); return ok },
  objetivos(e, alcance_, elegido) {
    const C = E.combate, pie = this.activos(), vis = pie.filter(j => (j.u || {}).oculto !== C.ronda), base = vis.length ? vis : pie, cs = this.comVivos(), cid = q => 'c:' + q.k;
    const mont = pie.find(j => (j.u || {}).mont); if (mont) return [mont.pid];
    if (e.taunt) { const t = e.taunt; delete e.taunt; if (pie.some(j => j.pid === t)) return [t] }
    if (e.tcom) { const q = cs.find(x => x.k === e.tcom); delete e.tcom; if (q) return [cid(q)] }
    const fr = base.filter(j => (this.f(j.pid).pos || 'Frente') === 'Frente').map(j => j.pid).concat(cs.filter(q => q.pos === 'Frente').map(cid)), todos = base.map(j => j.pid).concat(cs.map(cid));
    if (alcance_ === 'todos') return todos; if (alcance_ === 'frente') return fr.length ? fr : todos;
    if (elegido && (C.jug.some(j => j.pid === elegido && !j.huido) || cs.some(q => cid(q) === elegido))) return [elegido];
    const lejos = e.rng && C.cebo !== C.ronda; let L = lejos ? todos : fr; if (!L.length) { if (!lejos && C.barr === C.ronda) { this.m(e.n + ' no puede pasar la barricada.'); return [] } L = todos }
    if (!L.length) { const cai = C.jug.filter(j => this.f(j.pid) && !j.huido && !(j.u || {}).muerto).map(j => j.pid); L = cai }
    // las criaturas del Cuidador con «Ya somos muchos» y quien lleve el Pickelhaube atraen los golpes
    const pr = L.filter(x => { if (String(x).startsWith('c:')) { const q = cs.find(y => cid(y) === x); if (!q || q.cri == null) return false; const f = this.f(q.pid), n = cs.filter(y => y.pid === q.pid && y.cri != null).length; return cbTiene(f, 'Ya somos muchos') && n >= (f.compMode === 'una' ? 1 : 2) } return /te eligen primero como objetivo/.test(this.txtEq(this.f(x))) && (this.f(x).pos || 'Frente') === 'Frente' });
    if (pr.length) L = pr; if (e.seg && L.length > 1) L = L.filter(x => x !== e.ultT); if (!L.length) return []; e.ultT = L[rnd(L.length) - 1]; return [e.ultT];
  },
  /* un ataque o habilidad de un enemigo sobre alguien */
  golpea(e, ac, pid) {
    if (String(pid).startsWith('c:')) return this.golpeaCom(e, ac, pid);
    const C = E.combate, psiq = /ps[ií]q/i.test(ac.t || ''), cac = !e.rng && !ac.rng, P = e.pas || {}, ata = e.n + (ac.n && !/^Ataque( básico)?$/.test(ac.n) ? ' (' + ac.n + ')' : '');
    if (ac.d) { const mu = C.jug.find(j => j.pid !== pid && (j.u || {}).muro && this.enPie(j)); if (mu) { mu.u.muro = 0; this.m(this.nom(mu.pid) + ' se pone delante y recibe el golpe (Primer muro).'); pid = mu.pid } }
    const f = this.f(pid), u = this.u(pid), nm = this.nom(pid); if (!f) return;
    if (ac.d && cac && u.trampa) { u.trampa = 0; if (!this.eneSalva(e, 'Destreza')) { const t = rnd(10); this.m('La trampa de ' + nm + ' hace ' + t + ' de daño a ' + e.n + '.'); this.danoEne(e, t, pid); this.ponEstadoEne(e, 'Aturdido') } if (e.muerto) return }
    if (ac.d && cac && u.pega) { u.pega = 0; this.m(e.n + ' pisa el pegamento de ' + nm + '.'); this.ponEstadoEne(e, 'Aturdido') }
    if (ac.d && u.senu === C.ronda) { const q = this.comVivos().find(x => x.pid === pid && x.cri != null); if (q && !this.eneSalva(e, 'Control')) return this.golpeaCom(e, ac, 'c:' + q.k) }
    let salvo = false, tira = null; const vMente = q => cbTiene(f, 'Mente abierta') && /P[aá]nico|Encanto|Confusi/.test(q || '');
    if (ac.save) { const i = Math.max(0, ATR.indexOf(ac.save.a)), s = this.salv(pid, i, ac.save.dc || 12, vMente(ac.st)); salvo = s.ok; this.m(nm + ' tira ' + ATR[i] + ' contra ' + ata + ': ' + s.tot + ' contra ' + s.dc + (s.ok ? ', supera.' : ', falla.')) }
    let dio = 0;
    if (ac.d) {
      const cruda = () => ac.d === 'mitad' ? { total: Math.ceil(pgDe(f) / 2), max: 999 } : tiraDado(ac.d) || { total: 1, max: 1 }; tira = cruda(); if (e.disA || e.st.panico) { const t2 = cruda(); if (t2.total < tira.total) tira = t2 } else if (e.st.furia) { const t2 = cruda(); if (t2.total > tira.total) tira = t2 }
      let v = tira.total; const nota = []; if (u.antic) { u.antic = 0; const d = parseDado(ac.d); v = d ? d.n + d.k : 1; nota.push('mínimo por Anticipar') } if (e.st.furia) v += 2; if (e.st.cegado) { v = Math.max(1, Math.floor(v / 2)); nota.push('mitad por Cegado') } if (salvo && ac.save.mitad) { v = Math.max(1, Math.floor(v / 2)); nota.push('mitad por la salvación') } const mit = q => { v = Math.max(1, Math.floor(v / 2)); nota.push('mitad por ' + q) }, eq = this.txtEq(f), t = ac.t || '';
      if (psiq && (cbExtra(u.mano).psi)) { this.m(nm + ' es inmune al daño psíquico.'); return }
      if (u.escudo && !psiq) { const q = this.comVivos().find(x => x.pid === pid && x.cri != null && x.pg > v); u.escudo = 0; if (q) { q.pg -= v; this.efecto('q:' + q.k, '-' + v, 'pg'); this.m(q.n + ' se cruza y recibe el golpe: ' + v + ' de daño.'); return } }
      if (cbTiene(f, 'Cuerpo adaptado') && t && new RegExp(t, 'i').test(f.habNotes || '')) mit('Cuerpo adaptado'); if (new RegExp('Resistencia a ' + t + '\\b', 'i').test(eq) && t) mit('su equipo');
      if (cbTiene(f, 'Piel que recuerda')) { u.piel = u.piel || {}; if (!u.piel[t]) { u.piel[t] = 1; mit('Piel que recuerda') } }
      let menos = 0; for (const q of eq.match(/Resta (\d) (?:adicional )?al (?:daño )?[^.]+/gi) || []) if (t && q.toLowerCase().includes(t.toLowerCase())) menos += +q.match(/\d/)[0];
      if (cbTiene(f, 'Adaptación al daño')) { u.adap = u.adap || {}; u.adap[t] = (u.adap[t] || 0) + 1; if (u.adap[t] > 2) menos++ } if (cbTiene(f, 'Piel curtida') && t === 'Contundente') menos++; if (cbTiene(f, 'Manos encallecidas') && (t === 'Ácido' || t === 'Fuego')) menos++; if (cbExtra(u.mano).cont && t === 'Contundente') menos++;
      const ar = psiq || t === 'Asfixia' ? 0 : Math.max(0, this.armPJ(pid) - (P.ign || 0)); v = Math.max(1, v - ar - menos); if (ar) nota.push('−' + ar + ' de armadura'); if (menos) nota.push('−' + menos + ' por protección');
      if (!psiq) { const tp = C.jug.find(j => (j.u || {}).tapa && this.enPie(j) && (this.f(j.pid).pos || 'Frente') === (f.pos || 'Frente')); if (tp) { tp.u.tapa = 0; mit('la tapa de ' + this.nom(tp.pid)) } if (C.frega && cac) { C.frega = 0; mit('el suelo de Papineau') } if (u.mont) mit('Montaña humana') }
      this.m(ata + ' ataca a ' + nm + ': saca ' + tira.total + (nota.length ? ' (' + nota.join(', ') + ')' : '') + '. ' + v + ' de daño' + (psiq ? ' psíquico.' : '.')); dio = v;
      const ab = !psiq && v > 1 && !u.mont && C.jug.find(j => j.pid !== pid && this.enPie(j) && cbTiene(this.f(j.pid), 'Absorber el golpe') && (+this.f(j.pid).energy || 0) > 0 && (this.f(j.pid).pos || 'Frente') === (f.pos || 'Frente'));
      if (ab) { const g = this.f(ab.pid), h = Math.ceil(v / 2); g.energy--; this.m(this.nom(ab.pid) + ' absorbe parte del golpe (−1 Energía): ' + h + ' para ' + nm + ' y ' + (v - h) + ' para sí.'); this.danoPJ(pid, h, false, e); this.danoPJ(ab.pid, v - h, false, e) } else this.danoPJ(pid, v, psiq, e);
      if (P.dren) { const c = Math.max(1, Math.floor(v * P.dren)); e.pg = Math.min(e.pgMax, e.pg + c); this.m(e.n + ' recupera ' + c + ' PG.') } if (P.ener) { if ((+f.energy || 0) > 0) { f.energy--; this.m(nm + ' pierde 1 de Energía.') } else this.estres(pid, 1) }
      if (cac && !f.st.caido && !u.contra && /contraatacas con Manos vacías/.test(eq) && !e.muerto) { u.contra = 1; this.golpeArma(pid, armasDe(f)[0], e, { via: ' (contraataque)' }) }
    }
    const S = []; if (ac.st) S.push({ st: ac.st, pct: ac.pct, ya: ac.save ? (salvo ? 2 : 1) : 0, max: ac.max }); (ac.fx || []).forEach(q => S.push(q)); if (P.max && ac.basico) S.push({ st: P.max, max: 1 });
    for (const q of S) { if (q.max ? !(tira && tira.total >= tira.max) : rnd(100) > (q.pct || 100)) continue; if (q.ya === 2) { this.m(nm + ' evita ' + q.st + '.'); continue } if (q.save) { const i = Math.max(0, ATR.indexOf(q.save.a)), s = this.salv(pid, i, q.save.dc || 12, vMente(q.st)); if (s.ok) { this.m(nm + ' resiste ' + q.st + ' (' + ATR[i] + ' ' + s.tot + ').'); continue } } if (this.ponEstadoPJ(pid, q.st, ac.n) && ESTADO_DE[q.st] === 'encanto') u.encE = e.k }
    if (ac.est) { let ev = salvo && !(ac.save && ac.save.mitad); if (ac.estSave) ev = this.salv(pid, Math.max(0, ATR.indexOf(ac.estSave.a)), ac.estSave.dc).ok; if (ev) this.m(nm + ' aguanta el Estrés.'); else this.estres(pid, (tiraDado(ac.est) || { total: 1 }).total, true) }
    if (ac.empuja && !salvo) { f.pos = ac.empuja; this.m(nm + ' sale empujado al ' + ac.empuja + '.') }
    return dio;
  },
  /* daño de una habilidad u objeto (no de un arma) */
  danoDirecto(pid, e, dado, dt, mas, sinAr, que) {
    const t = tiraDado(dado) || { total: 0 }; let [v, tt] = this.porTipo(e, t.total + (mas || 0), dt); const ar = sinAr ? 0 : this.armEne(e); v = this.reduce(e, Math.max(1, v - ar), dt);
    this.m(this.nom(pid) + (que ? ' (' + que + ')' : '') + ' alcanza a ' + e.n + ': saca ' + t.total + (mas ? ' +' + mas : '') + tt + (ar ? ', −' + ar + ' de armadura' : '') + '. ' + v + ' de daño' + (dt ? ' ' + dt : '') + '.'); this.danoEne(e, v, pid); return t.total;
  },

  /* ---------- objetos ---------- */
  gasta(f, i) { if (f.inv[i].pila && f.inv[i].usos > 1) return --f.inv[i].usos; const s = f.inv[i], o = cbObj(s.n), n = /tanque/i.test(s.n) ? 4 : o ? Math.max(1, +o.uses || 1) : 1; if (n > 1) { s.us = (s.us == null ? n : +s.us) - 1; if (s.us > 0) return s.us } f.inv[i] = slotd(); return 0 },
  usaObjeto(pid, i, a) {
    const f = this.f(pid), s = f.inv[i], C = E.combate; if (!s || !s.n) return false; const ob = cbDe(s), n = this.nom(pid), sn = s.n; let gasta = true;
    if (ob && ob.k === 'attack') {
      const e = C.ene.find(x => x.k === a.obj && !x.muerto); if (!e) return false; let L = [e]; if (!a.solo) { if (ob.area) L = this.vivosEne(); else if (ob.n3) L = [e, ...this.vivosEne().filter(x => x !== e)].slice(0, ob.n3) } this.m(n + ' lanza ' + sn + '.');
      const t = ob.dice ? tiraDado(ob.dice) : null; L.forEach(q => { if (t) { let [v, tt] = this.porTipo(q, t.total, ob.dt); if (ob.save && this.eneSalva(q, ob.save)) v = Math.max(1, Math.floor(v / 2)); v = this.reduce(q, Math.max(1, v - this.armEne(q)), ob.dt); this.m(q.n + ' recibe ' + v + ' de daño' + tt + '.'); this.danoEne(q, v, pid) } (ob.fx || []).forEach(x => { if (rnd(100) <= x.pct) this.ponEstadoEne(q, x.st) }) });
      if (cbTiene(f, 'No lo voy a necesitar') && rnd(6) >= 5) { gasta = false; this.m(sn + ' vuelve a aparecer en la mochila.') }
    } else if (ob && ob.k === 'mod') { this.u(pid).mod = { dt: ob.dt, q: 3, un: 1 }; this.m(n + ' prepara su arma con ' + sn + ': sus 3 próximos ataques cuerpo a cuerpo hacen daño ' + ob.dt + '.')
    } else if (ob && ob.k === 'repair') { const w = armasDe(f).find(x => x.rota); if (!w) { DJ.aJug(pid, { t: 'aviso', txt: 'No llevas ningún arma rota.' }); return false } f.inv[w.slot].rota = false; f.inv[w.slot].ones = 0; this.m(n + ' repara ' + w.n + '.') }
    else {
      const ap = a.obj && this.f(a.obj) ? a.obj : pid, fo = this.f(ap), L = []; if (ob && ob.k === 'revive' && !fo.st.caido) { DJ.aJug(pid, { t: 'aviso', txt: this.nom(ap) + ' no está Caído.' }); return false }
      if (ob && ob.k === 'revive') { fo.st.caido = false; this.u(ap).muerto = 0; fo.pg = Math.max(1, Math.ceil(pgMax(fo) * .2)); L.push('se levanta con ' + fo.pg + ' PG'); this.efecto('p:' + ap, '+' + fo.pg, 'cura') }
      else if (ob) { if (ob.dice && !(this.u(ap).muerto)) { const t = tiraDado(ob.dice); let v = t.total; if (cbComida(ob)) { if (cbTiene(f, 'Hierbas del jardín')) { v++; fo.st.env = 0 } if (ap !== pid && cbTiene(f, 'Buen provecho')) v += 2 } const an = pgDe(fo); fo.pg = clamp(an + v, 0, pgMax(fo)); if (fo.pg > 0) { fo.st.caido = false; this.u(ap).auto = 0 } L.push('recupera ' + (fo.pg - an) + ' PG'); this.efecto('p:' + ap, '+' + (fo.pg - an), 'cura') }
        const en = ob.k === 'energy' ? ob.amt || 1 : ob.amt_e || 0; if (en) { fo.energy = Math.min(energiaMax, (+fo.energy || 0) + en); L.push('+' + en + ' de Energía') }
        const cu = [...(ob.cures || [])]; if (/Bálsamo/.test(ob.n)) cu.push('Corroído'); cu.forEach(c => { const k = ESTADO_DE[c]; if (k && fo.st[k]) { fo.st[k] = typeof fo.st[k] === 'number' ? 0 : false; L.push('se quita ' + c) } }); if (/Estrés/i.test(ob.d || '')) { const m = String(ob.d).match(/(?:reduce|quita|pierde|−|-)\s*(\d+)(?: de)? Estrés/i); if (m) { fo.stress = Math.max(0, (+fo.stress || 0) - +m[1]); L.push('−' + m[1] + ' de Estrés') } } }
      else L.push('el DJ decide qué hace'); this.m(n + ' usa ' + sn + (ap !== pid ? ' con ' + this.nom(ap) : '') + ': ' + (L.join(', ') || 'no tiene efecto ahora') + '.'); if (!ob && a.gastar === false) gasta = false; if (gasta && ob && cbTiene(f, 'Uso eficiente') && rnd(6) >= 4) { gasta = false; this.m(sn + ' no se consume (Uso eficiente).') }
    }
    if (gasta) { const q = this.gasta(f, i); if (q) this.m('A ' + sn + ' le quedan ' + q + ' usos.') } return true;
  },

  /* ---------- acciones de un jugador ---------- */
  accion(a, c) {
    const C = E.combate; if (!C) return; const op = a.op, djOp = c.dj;
    if (djOp) {
      if (op === 'faseEne') { if (C.fase === 'jug') this.aEnemigos(); return DJ.cambio(true) }
      if (op === 'finRonda') return this.finRonda();
      if (op === 'auto') { C.auto = !C.auto; this.m(C.auto ? 'Los enemigos actúan solos.' : 'El DJ lleva a los enemigos a mano.'); return DJ.cambio(true) }
      if (op === 'pgEne') { const e = C.ene.find(x => x.k === a.k); if (e) { if (a.d < 0) this.danoEne(e, -a.d); else { e.pg = Math.min(999, e.pg + (+a.d || 0)); if (e.pg > 0) e.muerto = false; this.efecto('e:' + e.k, '+' + a.d, 'cura') } } return this.tras() }
      if (op === 'estEne') { const e = C.ene.find(x => x.k === a.k); if (e) { if (e.st[a.st]) delete e.st[a.st]; else e.st[a.st] = 1 } return DJ.cambio(true) }
      if (op === 'pgPJ') { const f = this.f(a.pid); if (f) { if (a.campo === 'stress') { f.stress = Math.max(0, (+f.stress || 0) + (+a.d || 0)); DJ.revisaColapso(a.pid) } else { f.pg = clamp(pgDe(f) + (+a.d || 0), 0, pgMax(f)); if (f.pg > 0 && a.d > 0) { f.st.caido = false; this.u(a.pid).muerto = 0 } } this.efecto('p:' + a.pid, (a.d > 0 ? '+' : '') + a.d, a.campo === 'stress' ? 'est' : 'pg') } return DJ.cambio(true) }
      if (op === 'estPJ') { const f = this.f(a.pid); if (f) { f.st[a.st] = f.st[a.st] ? (typeof f.st[a.st] === 'number' ? 0 : false) : (CB_DOT.includes(a.st) ? 1 : true) } return this.tras() }
      if (op === 'otraVez') { const j = C.jug.find(x => x.pid === a.pid); if (j) { j.hecho = false; j.huido = false } return DJ.cambio(true) }
      if (op === 'anadeEne') { const t = E.tokens[a.tid]; if (t && !C.ene.some(e => e.tid === t.id)) { C.ene.push(this.deToken(t), ...this.grupoDe(t)); if (C.fase === 'fin') { C.fase = 'jug'; C.fin = '' } this.m(t.n + ' se une al combate.') } return DJ.cambio(true) }
      if (op === 'anadePJ') { if (this.f(a.pid) && !C.jug.some(j => j.pid === a.pid)) { C.jug.push({ pid: a.pid, hecho: false, huido: false, u: {} }); this.m(this.nom(a.pid) + ' se une al combate.') } return DJ.cambio(true) }
      if (op === 'eneAtaca' || op === 'eneEspecial' || op === 'enePasa') return this.turnoEne(a);
    }
    if (op.startsWith('com')) { const q = (C.com || []).find(x => x.k === a.k); if (q && (djOp || (q.cri != null && q.pid === c.quien && op !== 'comPG'))) return this.turnoCom(a); return }
    const pid = djOp && a.pid ? a.pid : c.quien, jc = C.jug.find(x => x.pid === pid), f = this.f(pid); if (!jc || !f) return; const av = t => { DJ.aJug(pid, { t: 'aviso', txt: t }); if (djOp) aviso(t) };
    if (C.fase === 'fin') return; if (C.fase !== 'jug') return av('Ahora es el turno de los enemigos.'); const u = this.u(pid), n = this.nom(pid);
    if (jc.huido) return; if (jc.hecho && !((op === 'objeto' || op === 'posicion') && u.extra)) return av('Ya has actuado esta ronda.');
    if (f.st.caido || u.muerto) return av('Estás Caído y no puedes actuar.');
    if (f.st.atur || f.st.sueno) { const s = f.st.sueno && !f.st.atur; f.st.atur = false; this.m(n + (s ? ' sigue dormido' : ' está aturdido') + ' y pierde la acción.'); return this.finPJ(jc) }
    let gratis = false; const ene = k => C.ene.find(x => x.k === k && !x.muerto);
    const enc = e => { if (!f.st.encanto || (u.encE && u.encE !== e.k)) return true; const s = this.salv(pid, 2, 12); if (s.ok) { f.st.encanto = false; this.m(n + ' rompe el encanto (Control ' + s.tot + ').'); return true } this.m(n + ' no es capaz de atacar a ' + e.n + ': está bajo su Encanto.'); return false };
    if (op === 'atacar') {
      const w = armasDe(f)[a.arma] || armasDe(f)[0], e = ene(a.obj); if (!e) return av('Ese enemigo ya ha caído.'); if (w.rota) return av(w.n + ' está rota. Repárala con cinta americana.');
      const X = cbExtra(w.n), un = a.unica && X.u && !(u.unica && u.unica[w.n]); if (!cbLlega(f, w) && !(un && X.u[1].lejos)) return av('Desde el Fondo solo puedes atacar con armas a distancia o de alcance extendido.');
      if (/No puedes usar armas a distancia/.test(this.txtEq(f)) && alcance(w) === 'dist') return av('Con la camisa de fuerza no puedes usar armas a distancia.');
      if (enc(e) && !this.atacaCon(pid, w, e, un)) return DJ.cambio(true);
    } else if (op === 'habilidad') {
      const h = cbHabs(f).find(x => x.n === a.n); if (!h) return; const no = cbNoHab(f, pid, h); if (no) return av(no); const x = cbHab(h.n), w = a.arma != null ? armasDe(f)[a.arma] : null, e = a.obj ? ene(a.obj) : null, ap = a.ali;
      if (x.p) { if (x.p.includes('e') && !e) return av('Elige un enemigo que siga en pie.'); if (x.p.includes('w') && (!w || !cbLlega(f, w, x))) return av('Con esa arma no puedes.'); if (x.p.includes('a') && !this.f(ap)) return av('Elige a un aliado.'); if (x.p.includes('a') && !this.valeAliado(x.ped, pid, ap, w)) return av('Ese aliado no sirve para esta habilidad.') }
      const antes = { en: f.energy, rep: u.reparto }; if (h.t === 'U') f.energy = 0; else if (!(antes.rep)) f.energy = (+f.energy || 0) - 1; const T = this, k = { C: T, a, pid, f, u, w, e, e2: a.obj2 ? ene(a.obj2) : null, ap, fa: this.f(ap), ua: ap ? this.u(ap) : {}, na: ap ? (ap === pid ? 'sí mismo' : this.nom(ap)) : '', x: a.x, cri: this.comVivos().filter(q => q.pid === pid && q.cri != null),
        m: t => T.m(n + ' ' + t), no: t => { k.mal = 1; av(t) }, arma: () => T.golpeArma(pid, w, e, {}), dano: (d, dt, mas, sin) => T.danoDirecto(pid, e, d, dt, mas, sin, h.n), st: s => T.ponEstadoEne(e, s), cae: q => T.eneSalva(e, q), salva: i => { const s = T.salv(pid, i, 12); T.m(n + ' tira ' + ATR[i] + ': ' + s.tot + ' contra ' + s.dc + '.'); return s.ok },
        calma: t => { e.calma = 1; T.m(e.n + ' ' + t) }, revela: q => T.revela(q), menosEstres: v => { k.fa.stress = Math.max(0, (+k.fa.stress || 0) - v); T.m(T.nom(ap) + ' pierde ' + v + ' de Estrés.'); T.efecto('p:' + ap, '−' + v + ' E', 'cura') }, cura: v => { k.fa.pg = Math.min(pgMax(k.fa), pgDe(k.fa) + v); if (!k.ua.muerto) k.fa.st.caido = false; T.m(T.nom(ap) + ' recupera ' + v + ' PG.'); T.efecto('p:' + ap, '+' + v, 'cura') }, levanta: v => { k.fa.st.caido = false; k.fa.pg = Math.min(pgMax(k.fa), v); T.m(T.nom(ap) + ' se levanta con ' + k.fa.pg + ' PG.'); T.efecto('p:' + ap, '+' + v, 'cura') },
        todos: (s, sv, t) => { T.m(n + ' ' + t); T.vivosEne().forEach(q => { if (!sv || !T.eneSalva(q, sv)) T.ponEstadoEne(q, s) }) } };
      const at = C.msj.length; T.m((h.t === 'U' ? '★ ' : '') + n + ' usa ' + h.n + '.'); if (x.f) x.f(k); else T.m(h.d + ' (Lo resuelve el DJ.)');
      if (k.mal) { f.energy = antes.en; C.msj.splice(at); return DJ.cambio(true) } if (x.una) u['v_' + cbN(h.n)] = 1; if (h.t === 'U') { f.ultUsed = true; u.pierde = 2; this.m(n + ' queda agotado: pierde sus 2 próximos turnos.') } gratis = !!(x.g || k.gratis);
    } else if (op === 'objeto') {
      if (this.usaObjeto(pid, a.slot, a) === false) return DJ.cambio(true); if (u.extra) { u.extra = 0; gratis = true } else if (cbTiene(f, '¿Dónde estaba?') && a.slot >= 2) gratis = true; else if (cbTiene(f, 'Inventario ordenado') && !u.invO) { u.invO = 1; gratis = true } if (gratis) this.m('Usar el objeto no le gasta la acción.');
    } else if (op === 'reparar') {
      const w = armasDe(f).find(x => x.rota && x.slot === +a.slot); if (!w) return; const cu = E.campana.dia || 1; let ok = ''; if (cbTiene(f, 'Reparación de emergencia') && !f.repGratis) { f.repGratis = 1; ok = ' sin gastar material' } else if (cbTiene(f, 'Esto lo arreglo yo') && f.repDia !== cu) { f.repDia = cu; ok = ' sin gastar cinta' } else { const i = f.inv.findIndex(s => /cinta americana/i.test(s.n)); if (i < 0) return av('Necesitas una cinta americana.'); f.inv[i] = slotd(); ok = ' con cinta americana' } f.inv[w.slot].rota = false; f.inv[w.slot].ones = 0; this.m(n + ' repara ' + w.n + ok + '.');
    } else if (op === 'posicion') { f.pos = (f.pos || 'Frente') === 'Frente' ? 'Fondo' : 'Frente'; this.m(n + ' pasa al ' + f.pos + '.'); if (u.extra) { u.extra = 0; gratis = true } else if (/Cambiar de posición no te gasta la acción/.test(this.txtEq(f)) && !u.capa) { u.capa = 1; gratis = true } }
    else if (op === 'tercer') { if (!cbTiene(f, 'Tercer turno') || u.tercer) return; u.tercer = 1; u.extra = 1; gratis = true; this.m(n + ' aprovecha un tercer turno: puede moverse o usar un objeto y seguir actuando.') }
    else if (op === 'quitar') {
      const k = a.k; if (!f.st[k]) return; const i = k === 'ard' ? 1 : (CB_DOT.includes(k)) ? 0 : 2, s = this.salv(pid, i, 12), q = ESTADOS.find(q => q[0] === k)[1]; if (s.ok) f.st[k] = typeof f.st[k] === 'number' ? 0 : false; this.m(n + (s.ok ? ' se quita ' : ' intenta quitarse ') + q + (s.ok ? '' : ', pero falla') + ' (' + ATR[i] + ' ' + s.tot + ' contra ' + s.dc + ').');
    } else if (op === 'despertar') { const g = this.f(a.obj); if (!g || !g.st.sueno) return; g.st.sueno = false; this.m(n + ' despierta a ' + this.nom(a.obj) + '.') }
    else if (op === 'huir') {
      if (f.st.furia) return av('En Furia no puedes huir.'); if (C.salida) { jc.fl = true; this.m(n + ' sale sin problemas.') } else {
        const rin = cbTiene(f, 'Conozco cada rincón') || (f.pos || 'Frente') === 'Fondo', s = this.salv(pid, 1, rin ? 8 : 16); this.m(n + ' intenta huir: Destreza ' + s.tot + ' contra ' + s.dc + (s.ok ? '. Ya está en la salida.' : '. Falla.')); if (s.ok) jc.fl = true; else { if (s.r === 1) { const L = f.inv.map((q, i) => q.n ? i : -1).filter(i => i >= 0); if (L.length) { const i = L[rnd(L.length) - 1]; this.m('¡Un 1 natural! ' + n + ' tropieza y pierde ' + f.inv[i].n + '.'); f.inv[i] = slotd() } } const L = this.vivosEne().filter(e => !e.st.atur && !e.st.sueno); if (L.length) { const e = L[rnd(L.length) - 1]; this.m(e.n + ' aprovecha para atacar.'); this.golpea(e, this.basico(e), pid) } } }
    } else if (op === 'pasar') this.m(n + ' espera.'); else return;
    if (gratis) return this.tras(); if (jc.hecho) return this.tras(); this.finPJ(jc);
  },
  valeAliado(ped, pid, ap, w) { const f = this.f(ap), g = this.f(pid); if (ped === 'caido') return !!f.st.caido; if (f.st.caido && ped) return false; if (ped === 'otro') return ap !== pid; if (ped === 'misma') return ap !== pid && (f.pos || 'Frente') === (g.pos || 'Frente') && (!w || armasDe(f).some(x => !x.rota && cbN(x.n) === cbN(w.n))); return true },
  /* cierra el turno de un jugador */
  finPJ(jc) {
    const f = this.f(jc.pid), u = this.u(jc.pid); f.st.panico = false; u.adv = u.sigAdv ? 1 : 0; u.sigAdv = 0; if (u.auto) { u.auto--; if (!u.auto) { f.pg = 0; f.st.caido = true; this.m(this.nom(jc.pid) + ' se desploma: queda Caído.') } }
    if (u.tres && !u.seg && !f.st.caido) { u.seg = 1; this.m(this.nom(jc.pid) + ' tiene otra acción (Tres días despierto).') } else jc.hecho = true; this.tras();
  },
  aEnemigos() { const C = E.combate; C.fase = 'ene'; this.m('Turno de los enemigos.') },
  tras() {
    const C = E.combate; if (C.fase === 'fin') return DJ.cambio(true);
    if (!this.vivosEne().length) { C.fin = 'victoria'; this.m('No queda ningún enemigo en pie. ¡Victoria!'); C.fase = 'fin'; return DJ.cambio(true) }
    const pie = this.activos(); if (!pie.length) { C.fin = 'derrota'; this.m('No queda nadie del grupo en pie.'); C.fase = 'fin'; return DJ.cambio(true) }
    if (pie.every(j => j.fl)) { C.fin = 'el grupo huye'; pie.forEach(j => j.huido = true); this.m('El grupo escapa del combate.'); C.fase = 'fin'; return DJ.cambio(true) }
    if (C.fase === 'jug' && pie.every(j => j.hecho) && !this.comsPend().length) this.aEnemigos(); DJ.cambio(true);
  },

  /* ---------- turno de los enemigos ---------- */
  /* con 3 jugadores o más, un jefe actúa otra vez al final de la ronda */
  repite(e) { return !!e.jefe && !e.muerto && !e.seg && E.combate.jug.filter(j => !j.huido && !(j.u || {}).muerto).length >= 3 },
  basico(e) { const b = (e.acc || []).find(x => x.basico), ac = { ...(b || {}), basico: true, n: (b && b.n) || 'Ataque', d: (b && b.d) || e.dmg, t: (b && b.d && b.t) || e.dt }; const ya = ac.st; ac.fx = [...(ac.fx || []), ...(e.fx || []).filter(q => q && q.st && ESTADO_DE[q.st] !== ESTADO_DE[ya] && !(ac.fx || []).some(z => z.st === q.st))]; return ac },
  turnoEne(a) {
    const C = E.combate, e = C.ene.find(x => x.k === a.k); if (!e || e.muerto || e.hecho || C.fase === 'fin') return; if (C.fase !== 'ene') C.fase = 'ene';
    const fin = () => { e.disA = 0; e.nosp = 0; delete e.st.panico; if (this.repite(e)) { e.seg = 1; this.m(e.n + ' es un jefe: atacará otra vez al final de la ronda.') } else e.hecho = true; this.trasEne() }, P = e.pas || {};
    if (P.regen && !e.seg && !e.sinReg && e.pg < e.pgMax && !(P.regenSin && e.st[P.regenSin])) { const c = Math.min(P.regen, e.pgMax - e.pg); e.pg += c; this.efecto('e:' + e.k, '+' + c, 'cura'); this.m(e.n + ' se regenera: +' + c + ' PG.') }
    e.disA = e.dis || 0; e.dis = 0; if (e.st.atur || e.st.sueno) { const s = e.st.sueno && !e.st.atur; delete e.st.atur; this.m(e.n + (s ? ' está dormido' : ' está aturdido') + ' y pierde el turno.'); return fin() }
    if (e.calma) { e.calma = 0; this.m(e.n + ' no ataca este turno.'); return fin() } if (a.op === 'enePasa') { this.m(e.n + ' no hace nada.'); return fin() }
    if (e.ciza) { e.ciza = 0; const L = this.vivosEne().filter(x => x !== e); if (L.length) { const v = L[rnd(L.length) - 1], d = Math.max(1, (tiraDado(e.dmg) || { total: 1 }).total - this.armEne(v)); this.m(e.n + ' ataca a ' + v.n + ': ' + d + ' de daño.'); this.danoEne(v, d); return fin() } }
    if (e.st.encanto && !this.eneSalva(e, 'Control')) { this.m(e.n + ' sigue bajo el Encanto y no ataca.'); return fin() } delete e.st.encanto;
    const L = this.especiales(e), ac = a.op === 'eneEspecial' ? L[+a.i || 0] : null;
    if (a.op === 'eneEspecial' && e.nosp) { this.m(e.n + ' intenta usar su habilidad especial, pero se la han anulado.') }
    else if (a.op === 'eneEspecial' && !ac) { this.m(e.n + ' usa su habilidad especial. ' + (e.sp ? e.sp.slice(0, 300) : '')); return fin() }
    else if (ac) {
      this.m(e.n + ' usa ' + ac.n + '.'); (e.usd = e.usd || {})[ac.n] = 1;
      if (ac.cura) { const t = tiraDado(ac.cura) || { total: 0 }; e.pg = Math.min(e.pgMax, e.pg + t.total); this.efecto('e:' + e.k, '+' + t.total, 'cura'); this.m(e.n + ' recupera ' + t.total + ' PG.') }
      if (ac.curaAl) { const h = this.vivosEne().filter(x => x !== e && x.pg < x.pgMax).sort((x, y) => x.pg / x.pgMax - y.pg / y.pgMax)[0]; if (h) { const t = tiraDado(ac.curaAl).total; h.pg = Math.min(h.pgMax, h.pg + t); this.efecto('e:' + h.k, '+' + t, 'cura'); this.m(e.n + ' cura ' + t + ' PG a ' + h.n + '.') } else this.m('Nadie necesita su ayuda.') }
      if (ac.orden) { const al = this.vivosEne().filter(x => x !== e), h = al[rnd(al.length) - 1]; if (h) { const o = this.objetivos(h, 'uno'); this.m(h.n + ' ataca a su orden.'); if (o[0]) this.golpea(h, this.basico(h), o[0]) } }
      if (ac.d || ac.st || ac.est || ac.fx) { const ob = this.objetivos(e, ac.obj, a.obj); if (!ob.length) this.m('No hay a quién afectar.'); for (let h = 0; h < (ac.hits || 1); h++) { const T = h && ac.azar ? this.objetivos(e, ac.obj) : ob; T.forEach(p => { if (!e.muerto && !(h && this.fuera(p))) this.golpea(e, ac, p) }) } }
      return fin();
    }
    const b = this.basico(e); for (let h = 0; h < (e.hits || 1); h++) { const ob = h && !this.fuera(this._ult) ? [this._ult] : this.objetivos(e, 'uno', a.obj); if (!ob.length) { if (!h) this.m(e.n + ' no tiene a nadie a quien atacar.'); break } this._ult = ob[0]; if (h && this.fuera(ob[0])) break; this.golpea(e, b, ob[0]); if (e.muerto) break } fin();
  },
  fuera(p) { if (!p) return true; if (String(p).startsWith('c:')) { const q = E.combate.com.find(x => 'c:' + x.k === p); return !q || q.caido } const j = E.combate.jug.find(x => x.pid === p); return !j || !this.enPie(j) },
  turnoCom(a) {
    const C = E.combate, q = (C.com || []).find(x => x.k === a.k); if (!q) return;
    if (a.op === 'comPG') { q.pg = clamp(q.pg + (+a.d || 0), 0, q.pgMax); q.caido = q.pg <= 0; this.efecto('q:' + q.k, (a.d > 0 ? '+' : '') + a.d, a.d > 0 ? 'cura' : 'pg'); return DJ.cambio(true) }
    if (q.caido || q.hecho || C.fase !== 'jug') return; if (a.op === 'comPos') { q.pos = q.pos === 'Frente' ? 'Fondo' : 'Frente'; this.m(q.n + ' pasa al ' + q.pos + '.'); q.hecho = true; return this.tras() }
    const e = C.ene.find(x => x.k === a.obj && !x.muerto) || this.vivosEne()[0]; if (!e) return;
    if (a.op === 'comAtaca') {
      if (q.pos === 'Fondo' && !q.rng) { aviso(q.n + ' no llega desde el Fondo.'); return }
      if (q.cid === 'npc-las-cucarachas') { [e, this.vivosEne().find(x => x !== e)].filter(Boolean).forEach(x => this.golpeCri({ ...q, dmg: '1d2' }, x)) }
      else if (q.cid === 'npc-monty-y-xaria') { this.golpeCri(q, e); if (!e.muerto) { this.golpeCri(q, e); if (!e.muerto && !this.eneSalva(e, 'Control')) this.ponEstadoEne(e, 'Pánico') } } else this.golpeCri(q, e);
      if (q.cid === 'npc-ernest') { const g = this.vivosEne()[0]; if (g) { const d = rnd(2); this.m('El gato de Ernest araña a ' + g.n + ': ' + d + ' de daño.'); this.danoEne(g, d, q.pid) } }
    } else if (a.op === 'comEsp') {
      const una = ['npc-aster', 'npc-audrey', 'npc-joel', 'npc-lyle', 'npc-sophie'].includes(q.cid); if (una && q.usada) { aviso(q.n + ' ya la ha usado en este combate.'); return } this.m(q.n + ' usa su habilidad: ' + q.esp.split(':')[0] + '.'); const pie = this.activos(), peor = pie.slice().sort((x, y) => pgDe(this.f(x.pid)) / pgMax(this.f(x.pid)) - pgDe(this.f(y.pid)) / pgMax(this.f(y.pid)))[0];
      const F = { 'npc-aster': () => { this.revela(e); e.alin = 1 }, 'npc-audrey': () => { if (!peor) return; const f = this.f(peor.pid); if (pgDe(f) >= pgMax(f)) { f.stress = Math.max(0, (+f.stress || 0) - 1); this.m(this.nom(peor.pid) + ' pierde 1 de Estrés.') } else { const t = rnd(4); f.pg = Math.min(pgMax(f), pgDe(f) + t); this.m(this.nom(peor.pid) + ' recupera ' + t + ' PG.'); this.efecto('p:' + peor.pid, '+' + t, 'cura') } },
        'npc-ernest': () => { pie.forEach(j => { const f = this.f(j.pid); f.stress = Math.max(0, (+f.stress || 0) - 1) }); this.m('Todos los aliados pierden 1 de Estrés.') }, 'npc-joel': () => { e.tcom = q.k; this.m(e.n + ' va a por Joel.') }, 'npc-lyle': () => this.ponEstadoEne(e, 'Cegado'), 'npc-morton': () => this.golpeCri({ ...q, dmg: '1d4' }, e), 'npc-papineau': () => { C.frega = 1; this.m('El próximo ataque cuerpo a cuerpo contra el grupo hará la mitad.') },
        'npc-phillippe': () => { if (!this.eneSalva(e, 'Fuerza')) this.ponEstadoEne(e, 'Envenenado') }, 'npc-la-arana': () => this.ponEstadoEne(e, 'Ralentizado'), 'npc-sophie': () => { const j = C.jug.find(x => { const f = this.f(x.pid); return f && f.st.caido && !(x.u || {}).muerto }); if (j) { const f = this.f(j.pid); f.st.caido = false; f.pg = 1; this.m(this.nom(j.pid) + ' se levanta con 1 PG.') } else this.m('No hay nadie Caído.') } }[q.cid];
      if (F) { F(); q.usada = 1 } else this.m(q.esp + ' (Lo resuelve el DJ o se aplica sola.)');
    } else if (a.op === 'comPasa') this.m(q.n + ' espera.'); else return; q.hecho = true; this.tras();
  },
  trasEne() { const C = E.combate; if (!this.vivosEne().length || !this.activos().length) return this.tras(); if (C.ene.every(e => e.muerto || e.hecho)) this.m(C.auto ? 'Todos los enemigos han actuado.' : 'Todos los enemigos han actuado. El DJ cierra la ronda.'); DJ.cambio(true) },
  /* enemigos que faltan por actuar; los ralentizados, al final */
  turnoDe() { const L = E.combate.ene.filter(x => !x.muerto && !x.hecho); return L.find(x => !x.seg && !x.st.ralent) || L.find(x => !x.seg) || L[0] || null },
  programaAuto() {
    const C = E.combate; if (!C || !C.auto || C.fase !== 'ene' || this._autoT) return;
    this._autoT = setTimeout(() => {
      this._autoT = null; const C = E.combate; if (!C || !C.auto || C.fase !== 'ene') return; const e = this.turnoDe(); if (!e) return this.finRonda(); const L = this.especiales(e);
      if (e.seg) return this.turnoEne({ op: 'eneAtaca', k: e.k });
      let i = L.findIndex(x => x.cada && C.ronda % x.cada === 0); if (i < 0) i = L.findIndex(x => x.act && rnd(100) <= x.act); this.turnoEne(i >= 0 ? { op: 'eneEspecial', k: e.k, i } : { op: 'eneAtaca', k: e.k });
    }, 1300);
  },
  finRonda() {
    const C = E.combate; if (C.fase === 'fin') return; const R = C.ronda;
    C.jug.forEach(j => { const f = this.f(j.pid), u = this.u(j.pid); if (!f || j.huido) return; const d = (+f.st.sang || 0) + (+f.st.ard || 0) + (+f.st.env || 0); if (d > 0 && !f.st.caido) { this.m(this.nom(j.pid) + ' pierde ' + d + ' PG por sus estados.'); this.danoPJ(j.pid, d) } for (const k in u.hasta || {}) if (u.hasta[k] <= R) { f.st[k] = false; delete u.hasta[k] } });
    C.ene.forEach(e => { if (e.muerto) return; const d = (+e.st.sang || 0) + (+e.st.ard || 0) + (+e.st.env || 0); if (d > 0) { this.m(e.n + ' pierde ' + d + ' PG por sus estados.'); this.danoEne(e, d) } for (const k in e.hasta || {}) if (e.hasta[k] <= R) { delete e.st[k]; delete e.hasta[k] } });
    C.ronda++; C.fase = 'jug'; C.ene.forEach(e => { e.hecho = false; e.seg = 0; e.ultT = '' }); (C.com || []).forEach(q => q.hecho = false);
    C.jug.forEach(j => { const u = this.u(j.pid); j.hecho = false; j.fl = false; u.seg = 0; u.extra = 0; u.pega = 0; u.reparto = 0; if (u.pierde > 0) { u.pierde--; j.hecho = true; if (this.enPie(j)) this.m(this.nom(j.pid) + ' sigue agotado y pierde el turno.') } });
    if (this.vivosEne().length && this.activos().length) this.m('Ronda ' + C.ronda + '. Turno de los jugadores.'); this.tras();
  },

  /* =================== INTERFAZ =================== */
  vistos: new Set(), modo: null, sub: null, eneSel: null, por: null, flujo: null,
  quien() { return esDJ() ? this.por : YO.pid },
  manda(m) { const p = this.por; Cli.pide({ tipo: 'cmb', ...m, ...(p && esDJ() ? { pid: p } : {}) }) },
  /* elegir paso a paso lo que pide una acción: arma, enemigo, aliado, objeto u opción */
  empieza(base, pasos, meta) { this.flujo = { base, pasos: pasos.slice(), meta: meta || {} }; this.sub = null; this.modo = null; this.avanza() },
  opciones(p) {
    const F = this.flujo, pid = this.quien(), f = this.f(pid), x = F.meta;
    if (p === 'e' || p === 'e2') return this.vivosEne().filter(e => p === 'e' || e.k !== F.base.obj).map(e => [e.k, e.n]);
    if (p === 'a') { const w = F.base.arma != null ? armasDe(f)[F.base.arma] : null; return E.combate.jug.filter(j => !j.huido && this.f(j.pid) && !((j.u || {}).muerto && x.ped !== 'caido') && this.valeAliado(x.ped, pid, j.pid, w)).map(j => [j.pid, j.pid === pid ? this.nom(j.pid) + (esDJ() ? '' : ' (tú)') : this.nom(j.pid)]) }
    if (p === 'w') return armasDe(f).map((w, i) => [i, w.n + ' · ' + w.d + ' ' + w.tipo, w]).filter(q => cbLlega(f, q[2], x));
    if (p === 's') return f.inv.map((s, i) => [i, s.n, s]).filter(q => q[1] && q[1].trim() && cbVale(x.ob, q[2]));
    if (p === 'x') return typeof x.x === 'function' ? x.x() : x.x; return [];
  },
  avanza() {
    const F = this.flujo; if (!F) return; while (F.pasos.length) { const p = F.pasos[0], L = this.opciones(p); if (!L.length) { if (p === 'e2') { F.pasos.shift(); continue } this.flujo = null; aviso(p === 'a' ? 'No hay ningún aliado que sirva.' : 'No hay nada que elegir.'); return this.pinta() } if (L.length === 1 && p !== 'x') { this.pon(p, L[0][0]); continue } return this.pinta() }
    const b = F.base; this.flujo = null; this.manda(b); this.pinta();
  },
  pon(p, v) { const F = this.flujo, b = F.base; b[{ e: 'obj', e2: 'obj2', a: F.meta.objeto ? 'obj' : 'ali', w: 'arma', s: 'slot', x: 'x' }[p]] = v; F.pasos.shift() },
  elige(v) { if (!this.flujo) return; const p = this.flujo.pasos[0]; this.pon(p, p === 'w' || p === 's' ? +v : v); this.avanza() },
  estTxt(st) { return Object.keys(st).filter(k => st[k]).map(k => (ESTADOS.find(q => q[0] === k) || [k, k])[1] + (typeof st[k] === 'number' && st[k] > 1 ? ' ' + st[k] : '')) },
  pinta() {
    const C = E && E.combate, el = $('#combate');
    const yoEn = C && !C.solo && (esDJ() || (C.jug || []).some(j => j.pid === YO.pid) || (miJug() && miJug().rol === 'esp'));
    UI.bannerCombate(C && (C.solo || (esDJ() && UI.cbMin)));
    if (!C || C.solo || !yoEn || (esDJ() && UI.cbMin)) { el.classList.add('oculto'); if (!C) { this.modo = this.sub = this.flujo = this.por = null } return }
    el.classList.remove('oculto'); if (this._cid !== C.id) { this._cid = C.id; this.modo = this.sub = this.flujo = this.por = null }
    if (this.flujo && (C.fase !== 'jug' || (this.flujo.pasos[0] || '')[0] === 'e' && !this.vivosEne().length)) this.flujo = null;
    const paso = this.flujo && this.flujo.pasos[0], obE = paso === 'e' || paso === 'e2' ? new Set(this.opciones(paso).map(q => q[0])) : null, obA = paso === 'a' ? new Set(this.opciones('a').map(q => q[0])) : null, apunta = this.modo === 'djObj';
    const barra = (v, mx, col) => `<span class="b"><i style="width:${clamp(v / (mx || 1), 0, 1) * 100}%;background:${col}"></i></span>`;
    const chip = (k, n, cl, t) => `<li class="${cl}" data-ir="${k}" title="${esc(t)}">${esc(n)}</li>`, est = (h, x) => (x ? 'fuera' : h ? 'hecho' : 'falta');
    const orden = `<ol class="cb-orden" aria-label="Orden de la ronda"><li class="tt ${C.fase === 'jug' ? 'ya' : ''}">Grupo</li>${C.jug.map(j => { const x = !this.enPie(j); return chip('p:' + j.pid, this.nom(j.pid), est(j.hecho || j.fl, x), x ? (j.huido ? 'Ha huido' : 'Fuera de combate') : j.fl ? 'En la salida' : j.hecho ? 'Ya ha actuado' : 'Falta por actuar') + (C.com || []).filter(q => q.pid === j.pid).map(q => chip('q:' + q.k, q.n, 'com ' + est(q.hecho, q.caido), q.caido ? 'Caído' : q.hecho ? 'Ya ha actuado' : 'Falta por actuar')).join('') }).join('')}<li class="tt ${C.fase === 'ene' ? 'ya' : ''}">Enemigos</li>${C.ene.map(e => chip('e:' + e.k, e.n, 'ene ' + est(e.hecho, e.muerto), e.muerto ? 'Ha caído' : e.hecho ? 'Ya ha actuado' : 'Falta por actuar')).join('')}</ol>`;
    const foco = document.activeElement && el.contains(document.activeElement) ? document.activeElement.dataset.op : null;
    el.innerHTML = `${orden}<div class="cb-esc" style="background-image:url('${esc(C.fondo)}')"><div class="cb-ronda">Ronda ${C.ronda} · ${C.fase === 'jug' ? 'Jugadores' : C.fase === 'ene' ? 'Enemigos' : 'Fin'}</div>
      <div class="cb-msj" aria-live="polite">${C.msj.slice(-40).map(m => `<div>${esc(m.txt)}</div>`).join('')}</div>
      <div class="cb-enes ${C.ene.length > 5 ? 'muchos' : ''}">${C.ene.map(e => `<div class="cb-ene ${e.muerto ? 'muerto' : ''} ${this.eneSel === e.k && esDJ() ? 'sel' : ''} ${obE && obE.has(e.k) ? 'apuntable' : ''}" data-k="${e.k}" role="button" tabindex="0" aria-label="${esc(e.n)}">
        <img src="${esc(e.full || e.ic)}" class="${e.full ? '' : 'icono'}" alt=""><div class="nb">${esc(e.n)}</div>${this.estTxt(e.st).length ? `<div class="ests">${this.estTxt(e.st).map(q => `<span>${esc(q)}</span>`).join('')}</div>` : ''}
        <div class="hp"><i style="width:${clamp(e.pg / (e.pgMax || 1), 0, 1) * 100}%"></i></div>${esDJ() ? `<div class="num">${e.pg}/${e.pgMax} PG · Arm ${this.armEne(e)}</div>` : ''}</div>`).join('')}</div>
      <div class="cb-sup">${esDJ() ? `<button class="btn peq ${C.auto ? 'on' : ''}" data-cb="auto" aria-pressed="${!!C.auto}" title="Si está activado, el turno de los enemigos se juega solo">Enemigos automáticos: ${C.auto ? 'Sí' : 'No'}</button><button class="btn peq" data-cb="mas">Añadir…</button><button class="btn peq" data-cb="min">Minimizar</button><button class="btn peq" data-cb="fin">Terminar combate</button>` : ''}</div></div>
     <div class="cb-bajo"><div class="cb-menu" id="cb-menu"></div><div class="cb-party">${C.jug.map(j => this.cajaPJ(j, C, obA && obA.has(j.pid) || apunta) + (C.com || []).filter(q => q.pid === j.pid).map(q => this.cajaCom(q, C, apunta)).join('')).join('')}</div></div>`;
    const mj = $('.cb-msj', el); mj.scrollTop = mj.scrollHeight; this.menu(C);
    if (foco) { const b = $$('#cb-menu button[data-op]', el).find(x => x.dataset.op === foco && !x.disabled) || $('#cb-menu button:not(:disabled)', el); if (b) b.focus() }
    C.fx.forEach(fx => { if (this.vistos.has(fx.id)) return; this.vistos.add(fx.id);
      const tgt = fx.k.startsWith('e:') ? $(`.cb-ene[data-k="${fx.k.slice(2)}"]`, el) : fx.k.startsWith('q:') ? $(`.cb-com[data-q="${fx.k.slice(2)}"]`, el) : $(`.cb-pj[data-pid="${fx.k.slice(2)}"]`, el); if (!tgt) return;
      const n = document.createElement('div'); n.className = 'cb-dano'; n.textContent = fx.v; n.style.color = fx.tipo === 'cura' ? '#7bc96f' : fx.tipo === 'est' ? '#e45fbf' : '#fff'; tgt.appendChild(n); if (fx.tipo === 'pg' && String(fx.v)[0] === '-') tgt.classList.add('golpe'); setTimeout(() => n.remove(), 1100) });
    const tecla = d => d.onkeydown = ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); const r = d.getBoundingClientRect(); d.onclick({ clientX: r.left + 20, clientY: r.top + 20 }) } };
    $$('.cb-ene', el).forEach(d => { d.onclick = ev => this.clicEne(d.dataset.k, ev); tecla(d) });
    $$('.cb-pj[data-pid]', el).forEach(d => { d.onclick = ev => this.clicPJ(d.dataset.pid, ev); tecla(d) });
    $$('.cb-com', el).forEach(d => { d.onclick = ev => this.clicCom(d.dataset.q, ev); tecla(d) });
    $$('[data-cb]', el).forEach(b => b.onclick = ev => { const k = b.dataset.cb; if (k === 'min') { UI.cbMin = true; this.pinta() } else if (k === 'auto') Cli.pide({ tipo: 'cmb', op: 'auto' }); else if (k === 'mas') this.menuMas(ev); else UI.finCombate() });
  },
  menuMas(ev) {
    const C = E.combate, it = [], donde = new Set(C.jug.map(j => (tokenJug(j.pid) || {}).esc)); Object.values(E.jugadores).filter(j => j.ficha && !C.jug.some(q => q.pid === j.pid)).forEach(j => it.push(['Jugador: ' + this.nom(j.pid), () => Cli.pide({ tipo: 'cmb', op: 'anadePJ', pid: j.pid })]));
    Object.values(E.tokens).filter(t => t.tipo === 'ene' && !t.muerto && donde.has(t.esc) && !C.ene.some(e => e.tid === t.id)).slice(0, 20).forEach(t => it.push(['Enemigo: ' + t.n, () => Cli.pide({ tipo: 'cmb', op: 'anadeEne', tid: t.id })])); UI.menu(ev.clientX, ev.clientY, [['tit', it.length ? 'Se une al combate' : 'No hay nadie más en esta zona'], ...it]);
  },
  cajaCom(q, C, ap) {
    const mio = q.cri != null && q.pid === YO.pid;
    return `<div class="cb-pj cb-com ${q.hecho ? 'hecho' : ''} ${q.caido ? 'caido' : ''} ${ap && !q.caido ? 'apuntable' : ''} ${mio && C.fase === 'jug' && !q.hecho && !q.caido ? 'act' : ''}" data-q="${q.k}" role="button" tabindex="0" aria-label="${esc(q.n)}, ${q.cri != null ? 'criatura' : 'acompañante'}">
      <span class="pos">${q.caido ? 'CAÍDO' : q.pos.toUpperCase()}</span><div class="cara" ${q.ic || q.full ? `style="background-image:url('${esc(q.ic || q.full)}')"` : ''}>${q.ic || q.full ? '' : esc(q.n[0])}</div>
      <div class="nm">${esc(q.n)}</div><div class="br"><span>PG</span><span class="b"><i style="width:${clamp(q.pg / (q.pgMax || 1), 0, 1) * 100}%;background:#e33"></i></span><span>${q.pg}/${q.pgMax}</span></div>
      <div class="est">${q.cri != null ? 'Criatura' : 'Acompañante'} de ${esc(this.nom(q.pid))}${q.hecho && !q.caido ? ' · ya actuó' : ''}${!q.hecho && !q.caido && C.fase === 'jug' ? (mio ? ' · pulsa para darle una orden' : esDJ() ? (q.cri != null ? ' · la lleva el jugador' : ' · lo llevas tú') : '') : ''}</div></div>`;
  },
  clicCom(k, ev) {
    const C = E.combate, q = (C.com || []).find(x => x.k === k); if (!q) return;
    if (esDJ() && this.modo === 'djObj') { Cli.pide({ tipo: 'cmb', ...this.djOp, k: this.eneSel, obj: 'c:' + k }); this.modo = null; return }
    const mio = q.cri != null && q.pid === YO.pid; if (!esDJ() && !mio) return aviso(q.n + ': ' + q.pg + '/' + q.pgMax + ' PG.' + (q.cri == null ? ' Su turno lo lleva el DJ.' : ''));
    const it = [['tit', q.n + ' · ' + q.pg + '/' + q.pgMax + ' PG · ' + q.dmg + ' ' + q.dt]], P = m => () => Cli.pide({ tipo: 'cmb', k, ...m });
    if (C.fase === 'jug' && !q.hecho && !q.caido) { if (q.pos === 'Frente' || q.rng) this.vivosEne().forEach(e => it.push(['Atacar a ' + e.n, P({ op: 'comAtaca', obj: e.k })])); if (q.esp) { it.push(['sep'], ['tit', q.esp]); const pide = /enemigo|Aster|debilidad/i.test(q.esp) && !/lo ataque|la ataque|saca el máximo|por debajo/i.test(q.esp); if (!/lo ataque|la ataque|saca el máximo|por debajo|^A dúo|^Enjambre/i.test(q.esp)) (pide ? this.vivosEne() : [null]).forEach(e => it.push(['Usar «' + q.esp.split(':')[0] + '»' + (e ? ' con ' + e.n : ''), P({ op: 'comEsp', obj: e ? e.k : '' })])) } it.push(['sep'], ['Ir al ' + (q.pos === 'Frente' ? 'Fondo' : 'Frente'), P({ op: 'comPos' })], ['Esperar', P({ op: 'comPasa' })]) }
    if (esDJ()) it.push(['sep'], ...[-1, -3, 1, 3].map(d => [(d > 0 ? '+' : '−') + Math.abs(d) + ' PG', P({ op: 'comPG', d })])); UI.menu(ev.clientX, ev.clientY, it);
  },
  cajaPJ(j, C, ap) {
    const f = this.f(j.pid); if (!f) return ''; const r = resumenFicha(f), jj = E.jugadores[j.pid], u = j.u || {}, cara = imgSrc(f.portrait), st = this.estTxt(f.st).filter(q => q !== 'Caído'), ar = this.armPJ(j.pid);
    return `<div class="cb-pj ${j.pid === (this.quien() || '') ? 'act' : ''} ${j.hecho ? 'hecho' : ''} ${f.st.caido || u.muerto ? 'caido' : ''} ${ap ? 'apuntable' : ''}" data-pid="${j.pid}" role="button" tabindex="0" aria-label="${esc(r.n)}" style="${j.huido ? 'opacity:.35' : ''}">
      <span class="pos">${u.muerto ? 'MUERTO' : f.st.caido ? 'CAÍDO' : j.huido ? 'HUYÓ' : j.fl ? 'EN LA SALIDA' : (f.pos || 'Frente').toUpperCase()}</span>
      <div class="cara" style="${cara ? `background-image:url('${esc(cara)}')` : `background:${jj ? jj.color : '#444'}`}">${cara ? '' : esc((r.n || '?')[0])}</div>
      <div class="nm">${esc(r.n)}</div>
      <div class="br"><span>PG</span><span class="b"><i style="width:${clamp(r.pg / r.pgMax, 0, 1) * 100}%;background:#e33"></i></span><span>${r.pg}/${r.pgMax}</span></div>
      <div class="br"><span>EST</span><span class="b"><i style="width:${clamp(r.est / Math.max(1, r.ctrl), 0, 1) * 100}%;background:#e45fbf"></i></span><span>${r.est}/${r.ctrl}</span></div>
      <div class="est">En ${r.en} · Arm ${ar}${j.hecho && !j.huido ? ' · ya actuó' : ''}${st.length ? '<br>' + esc(st.join(' · ')) : ''}</div></div>`;
  },
  menu(C) {
    const m = $('#cb-menu'); let h = ''; const T = t => `<span class="tt">${esc(t)}</span>`, N = t => `<div class="nt">${esc(t)}</div>`, B = (id, txt, dis, sub) => `<button data-op="${esc(id)}" ${dis ? 'disabled' : ''}>${esc(txt)}${sub ? `<small>${esc(sub)}</small>` : ''}</button>`, V = B('cancel', '← Volver');
    const pid = this.quien(), yo = pid && C.jug.find(j => j.pid === pid), f = yo && this.f(pid), u = (yo && yo.u) || {};
    if (C.fase === 'fin') h = T('Combate terminado') + N(C.fin === 'victoria' ? 'Habéis ganado.' : C.fin === 'derrota' ? 'El grupo ha caído.' : 'El grupo ha escapado.') + (esDJ() ? B('dj:fin', 'Cerrar combate') : N('El DJ cierra el combate.'));
    else if (esDJ() && !yo) {
      this.por = null;
      if (C.fase === 'jug') { const L = this.activos().filter(j => !j.hecho); h = T('Turno de los jugadores') + N(L.length || this.comsPend().length ? 'Faltan: ' + L.map(j => this.nom(j.pid)).concat(this.comsPend().map(q => q.n)).join(', ') : 'Todos han actuado.') + L.map(j => B('dj:por:' + j.pid, 'Actuar por ' + this.nom(j.pid))).join('') + this.comsPend().map(q => B('dj:com:' + q.k, q.n + '…')).join('') + B('dj:faseEne', 'Pasar al turno de los enemigos') }
      else if (C.auto) h = T('Turno automático de los enemigos…') + N('Cada enemigo actúa solo y la ronda se cierra sola.') + B('dj:auto', 'Llevarlos a mano');
      else if (this.modo === 'djObj') h = T('¿A quién?') + this.activos().map(j => B('dj:a:' + j.pid, this.nom(j.pid))).join('') + this.comVivos().map(q => B('dj:a:c:' + q.k, q.n)).join('') + V;
      else { const e = C.ene.find(x => x.k === this.eneSel && !x.muerto && !x.hecho && !x.seg) || this.turnoDe(); this.eneSel = e ? e.k : null;
        h = e ? T(e.n + ' · ' + e.dmg + ' ' + (e.dt || '') + (e.hits > 1 ? ' ×' + e.hits : '') + (e.rng ? ' · a distancia' : '')) + B('dj:ataca', 'Atacar', false, 'objetivo al azar') + B('dj:atacaA', 'Atacar a…') + this.especiales(e).map((x, i) => B('dj:esp:' + i, x.n, !!e.nosp, this.txtAcc(x) + (e.nosp ? ' · anulada este turno' : ''))).join('') + (!this.especiales(e).length && e.sp ? B('dj:especial', 'Habilidad especial', false, 'solo texto') : '') + B('dj:pasa', 'No hace nada') + B('dj:finRonda', 'Cerrar la ronda')
          : T('Todos los enemigos han actuado') + B('dj:finRonda', 'Cerrar la ronda y aplicar estados') }
    } else if (yo && f) {
      const volver = esDJ() ? B('dj:soltar', '← Volver al DJ') : '';
      if (this.flujo) { const p = this.flujo.pasos[0]; h = T({ e: '¿A qué enemigo?', e2: '¿Y a qué otro enemigo?', a: '¿A quién?', w: '¿Con qué arma?', s: '¿Qué objeto?', x: 'Elige una opción' }[p]) + this.opciones(p).map(q => { const e = p[0] === 'e' && C.ene.find(x => x.k === q[0]); return B('v:' + q[0], q[1], false, e ? Math.ceil(e.pg / e.pgMax * 100) + ' % de vida' : p === 's' ? ((cbObj(q[1]) || {}).d || '').slice(0, 80) : '') }).join('') + V }
      else if (yo.huido) h = T('Has huido del combate') + volver; else if (u.muerto) h = T('Ha muerto') + volver; else if (C.fase !== 'jug') h = T('Turno de los enemigos…') + volver;
      else if (f.st.caido) h = T('Estás Caído') + N('No puedes actuar hasta que alguien te levante.') + volver;
      else if (yo.hecho && !u.extra) h = T('Ya has actuado esta ronda') + N('Falta: ' + (this.activos().filter(j => !j.hecho).map(j => this.nom(j.pid)).concat(this.comsPend().map(q => q.n)).join(', ') || 'nadie')) + volver;
      else if (this.sub === 'armas') h = T('Atacar con…') + armasDe(f).map((w, i) => { const X = cbExtra(w.n), no = w.rota ? 'rota' : !cbLlega(f, w) ? 'no llega desde el Fondo' : '', un = X.u && !w.rota && !(u.unica && u.unica[w.n]); return B('arma:' + i, w.n, !!no, no || w.d + ' ' + w.tipo + ((X.g || 1) > 1 ? ' ×' + X.g : '') + (X.area ? ' a todos' : '')) + (un ? B('unica:' + i, '★ ' + X.u[0], no && !X.u[1].lejos, 'una vez por combate') : '') }).join('') + V;
      else if (this.sub === 'hab') { const L = cbHabs(f); h = T('Habilidades · Energía ' + (f.energy ?? 5)) + (L.map(x => { const no = cbNoHab(f, pid, x); return B('hab:' + x.n, (x.t === 'U' ? '★ ' : '') + x.n, !!no, no || x.d) }).join('') || N('No tienes habilidades activas.')) + V }
      else if (this.sub === 'obj') h = T('Usar objeto') + (f.inv.map((s, i) => { if (!s.n || !s.n.trim() || s.k === 'arma' || s.k === 'armadura') return ''; const o = cbDe(s); return B('obj:' + i, s.n + (s.us ? ' (' + s.us + ')' : ''), false, ((o && o.d) || s.nt || s.e || 'El DJ decide qué hace').slice(0, 90)) }).join('') || N('No llevas ningún objeto que usar.')) + V;
      else if (this.sub === 'quitar') h = T('Quitarse un estado (dificultad 12)') + ESTADOS.filter(q => f.st[q[0]] && !['caido', 'corr', 'furia'].includes(q[0])).map(q => B('quitar:' + q[0], q[1], false, 'tira ' + ATR[q[0] === 'ard' ? 1 : CB_DOT.includes(q[0]) ? 0 : 2])).join('') + V;
      else { const po = 'Ir al ' + ((f.pos || 'Frente') === 'Frente' ? 'Fondo' : 'Frente'), rotas = armasDe(f).filter(w => w.rota), dor = C.jug.filter(j => j.pid !== pid && this.f(j.pid) && this.f(j.pid).st.sueno);
        if (yo.hecho) h = T('Acción extra') + B('posicion', po) + B('sub:obj', 'Objeto') + volver;
        else h = T(this.nom(pid) + ' · ronda ' + C.ronda) + (f.st.atur || f.st.sueno ? N('Estás ' + (f.st.atur ? 'Aturdido' : 'dormido') + ': pierdes la acción.') + B('pasar', 'Perder el turno') : B('sub:armas', 'Atacar') + B('sub:hab', 'Habilidad') + B('sub:obj', 'Objeto') + B('posicion', po) + (ESTADOS.some(q => f.st[q[0]] && !['caido', 'corr', 'furia'].includes(q[0])) ? B('sub:quitar', 'Quitarse un estado') : '') + rotas.map(w => B('reparar:' + w.slot, 'Reparar ' + w.n)).join('') + dor.map(j => B('despertar:' + j.pid, 'Despertar a ' + this.nom(j.pid))).join('') + (cbTiene(f, 'Tercer turno') && !u.tercer ? B('tercer', 'Tercer turno', false, 'mover o usar un objeto y seguir') : '') + B('huir', 'Huir', !!f.st.furia, C.salida ? 'sin tirada' : 'Destreza ' + ((f.pos || 'Frente') === 'Fondo' || cbTiene(f, 'Conozco cada rincón') ? 8 : 16)) + B('pasar', 'Esperar')) + volver }
    } else h = T('Mirando el combate');
    m.innerHTML = h; $$('button[data-op]', m).forEach(b => b.onclick = ev => this.op(b.dataset.op, ev));
  },
  txtAcc(x) { return [x.d ? (x.d === 'mitad' ? 'mitad de los PG' : x.d) + ' ' + (x.t || '') + (x.hits > 1 ? ' ×' + x.hits : '') : '', x.obj === 'todos' ? 'a todos' : x.obj === 'frente' ? 'al Frente' : '', x.st || (x.fx || []).map(q => q.st).join(' y '), x.est ? '+' + x.est + ' Estrés' : '', x.cura ? 'cura ' + x.cura : '', x.curaAl ? 'cura a otro ' + x.curaAl : '', x.cada ? 'cada ' + x.cada + ' rondas' : ''].filter(Boolean).join(' · ') },
  op(o, ev) {
    const [k, v] = o.split(/:(.*)/s), f = this.f(this.quien());
    if (k === 'cancel') { this.modo = this.sub = this.flujo = null; return this.pinta() }
    if (k === 'sub') { this.sub = v; return this.pinta() } if (k === 'v') return this.elige(v);
    if (k === 'arma' || k === 'unica') return this.empieza({ op: 'atacar', arma: +v, ...(k === 'unica' ? { unica: 1 } : {}) }, ['e']);
    if (k === 'hab') { const x = cbHab(v); return this.empieza({ op: 'habilidad', n: v }, x.p || [], x) }
    if (k === 'obj') { const s = f.inv[+v], o2 = cbDe(s); if (o2 && o2.k === 'repair') { const w = armasDe(f).find(x => x.rota); if (!w) return aviso('No llevas ningún arma rota.'); this.sub = null; return this.manda({ op: 'reparar', slot: w.slot }) } if (o2 && o2.k === 'mod') return this.empieza({ op: 'objeto', slot: +v }, [], { objeto: 1 }); const at = o2 && o2.k === 'attack', gastar = o2 ? true : confirm('¿Se gasta «' + s.n + '» al usarlo?'); return this.empieza({ op: 'objeto', slot: +v, gastar }, at ? ['e'] : ['a'], { objeto: 1, ped: o2 && o2.k === 'revive' ? 'caido' : '' }) }
    if (k === 'quitar') { this.sub = null; return this.manda({ op: 'quitar', k: v }) } if (k === 'reparar') return this.manda({ op: 'reparar', slot: +v }); if (k === 'despertar') return this.manda({ op: 'despertar', obj: v });
    if (k === 'dj') {
      const e = this.eneSel, P = m => Cli.pide({ tipo: 'cmb', ...m });
      if (v === 'fin') return UI.finCombate(); if (v === 'faseEne' || v === 'finRonda' || v === 'auto') return P({ op: v }); if (v === 'soltar') { this.por = this.sub = this.flujo = null; return this.pinta() }
      if (v.startsWith('por:')) { this.por = v.slice(4); this.sub = null; return this.pinta() } if (v.startsWith('com:')) return this.clicCom(v.slice(4), ev);
      if (v.startsWith('a:')) { this.modo = null; return P({ ...this.djOp, k: e, obj: v.slice(2) }) }
      if (v === 'ataca') return P({ op: 'eneAtaca', k: e }); if (v === 'atacaA') { this.modo = 'djObj'; this.djOp = { op: 'eneAtaca' }; return this.pinta() } if (v === 'especial') return P({ op: 'eneEspecial', k: e }); if (v === 'pasa') return P({ op: 'enePasa', k: e });
      if (v.startsWith('esp:')) { const i = +v.slice(4), x = this.especiales(E.combate.ene.find(q => q.k === e))[i]; if (x && x.obj === 'uno' && !x.azar && (x.d || x.st || x.est || x.fx)) { this.modo = 'djObj'; this.djOp = { op: 'eneEspecial', i }; return this.pinta() } return P({ op: 'eneEspecial', k: e, i }) }
    }
    this.sub = null; this.manda({ op: k });
  },
  clicEne(k, ev) {
    const F = this.flujo, p = F && F.pasos[0]; if (p === 'e' || p === 'e2') { if (this.opciones(p).some(q => q[0] === k)) this.elige(k); return }
    const e = E.combate.ene.find(x => x.k === k); if (!e) return; if (!esDJ()) return aviso(e.n + (e.muerto ? ' (caído)' : this.estTxt(e.st).length ? ': ' + this.estTxt(e.st).join(', ') : ''));
    this.eneSel = k; this.pinta(); const P = m => () => Cli.pide({ tipo: 'cmb', k, ...m });
    UI.menu(ev.clientX, ev.clientY, [['tit', e.n + ' · ' + e.pg + '/' + e.pgMax + ' PG'], ...[-1, -5, 1, 5].map(d => [(d > 0 ? '+' : '−') + Math.abs(d) + ' PG', P({ op: 'pgEne', d })]), ['sep'], ['tit', 'Estados'], ...ESTADOS.filter(q => q[0] !== 'caido').map(([s, n]) => [(e.st[s] ? '● ' : '○ ') + n, P({ op: 'estEne', st: s })]), ['sep'], ['Ver ficha del bestiario', () => UI.fichaEnemigo(e.eid)]]);
  },
  clicPJ(pid, ev) {
    const F = this.flujo; if (F && F.pasos[0] === 'a') { if (this.opciones('a').some(q => q[0] === pid)) this.elige(pid); return }
    if (esDJ() && this.modo === 'djObj') { this.modo = null; return Cli.pide({ tipo: 'cmb', ...this.djOp, k: this.eneSel, obj: pid }) } if (!esDJ()) return UI.verFicha(pid);
    const f = this.f(pid), j = E.combate.jug.find(x => x.pid === pid), P = m => () => Cli.pide({ tipo: 'cmb', pid, ...m });
    UI.menu(ev.clientX, ev.clientY, [['tit', this.nom(pid)], ...(E.combate.fase === 'jug' && !j.hecho ? [['Actuar por este jugador', () => { this.por = pid; this.sub = null; this.pinta() }]] : []), ...(j.hecho || j.huido ? [['Devolverle la acción', P({ op: 'otraVez' })]] : []), ['Ver ficha', () => UI.verFicha(pid)], ['sep'], ...[-1, -3, 1, 3].map(d => [(d > 0 ? '+' : '−') + Math.abs(d) + ' PG', P({ op: 'pgPJ', d })]), ['+1 Estrés', P({ op: 'pgPJ', campo: 'stress', d: 1 })], ['−1 Estrés', P({ op: 'pgPJ', campo: 'stress', d: -1 })], ['sep'], ['tit', 'Estados'], ...ESTADOS.map(([s, n]) => [(f.st[s] ? '● ' : '○ ') + n, P({ op: 'estPJ', st: s })])]);
  }
};

/* Red de mi escuela · motor de cálculo. © 2026 Mtro. Carlos Gabriel Ortega Gutiérrez.
   Recibe el material y los lugares y calcula la red (por cable, inalámbrica o mixta). Con los mismos datos da siempre lo mismo: aquí no interviene la IA. */
const TIPOS={modem:'Módem de la compañía',router:'Router o módem viejo',ap:'Punto de acceso WiFi',malla:'Nodo de malla WiFi',repetidor:'Repetidor WiFi',switch:'Switch',antena:'Antena punto a punto',fibra:'Convertidor de fibra óptica',plc:'Adaptador de red por corriente',servidor:'Servidor',pc:'Computadora de escritorio',terminal:'Terminal ligera',laptop:'Laptop',tablet:'Tablet o celular',impresora:'Impresora',camara:'Cámara de red',usbwifi:'Adaptador WiFi USB',cable:'Cable de red (metros)',conector:'Conector RJ45',herramienta:'Herramienta',regulador:'Regulador o multicontacto',otro:'Otro'};
const FUENTES={compania:'Compañía (fibra o teléfono)',satelital:'Satelital (Starlink u otro)',antena:'Antena de un proveedor local',celular:'Router con chip (4G o 5G)',ninguna:'No hay internet'};
const ENLACES={auto:'El más viable',cable:'Cable de red',antena:'Antenas punto a punto',fibra:'Fibra óptica',malla:'Inalámbrico (malla o repetidor)',plc:'Por la corriente eléctrica'};
const POR_AP=25;
const num=(v,d=0)=>{const n=parseInt(v,10);return Number.isFinite(n)&&n>=0?n:d};
function esPrivada(ip){const m=/^(\d+)\.(\d+)\.(\d+)\.(\d+)$/.exec(String(ip||'').trim());if(!m)return false;const o=m.slice(1).map(Number);if(o.some(x=>x>255)||o[3]<1||o[3]>254)return false;return o[0]===10||(o[0]===192&&o[1]===168)||(o[0]===172&&o[1]>15&&o[1]<32)}
function calcular(S){
  const av=[],sup=[],compras=[];
  const buy=(q,n,por)=>{if(n>0){const c=compras.find(x=>x.q===q);c?c.n+=n:compras.push({q,n,por})}};
  const un=t=>(S.dev||[]).filter(d=>d.tipo===t&&d.ok!==false).flatMap(d=>Array.from({length:Math.min(num(d.cant,1),200)},(_,i)=>({...d,i})));
  const suma=t=>(S.dev||[]).filter(d=>d.tipo===t&&d.ok!==false).reduce((a,d)=>a+num(d.cant),0);
  const nom=(d,f)=>(d.modelo||'').trim()||f;
  const net=S.net||{},fuente=FUENTES[net.fuente]?net.fuente:'compania',inet=fuente!=='ninguna';
  /* 1. Quién reparte las direcciones: el módem de la compañía, o un router propio detrás de él */
  const mod=un('modem'),rou=un('router');let gw,prov=null;
  const propio=inet&&(net.propio==='si'||(net.propio!=='no'&&(fuente==='antena'||((fuente==='satelital'||fuente==='celular')&&rou.length>0))));
  if(inet){prov=mod.shift();if(!prov){prov={tipo:'modem',modelo:fuente==='compania'?'Módem de la compañía':FUENTES[fuente].replace(/ \(.*/,''),puertos:4,wifi:fuente!=='antena',falta:true};if(fuente==='compania')av.push('Falta la foto del módem de la compañía. Lo puse con 4 puertos y WiFi; agrégalo para que el plan sea exacto.')}}
  if(!inet||propio){gw=rou.shift()||(!inet&&mod.shift());if(!gw){gw={tipo:'router',modelo:'Router por comprar',puertos:4,wifi:true,compra:true};buy('Router WiFi de 4 puertos',1,inet?'Reparte la red de la escuela detrás del equipo del proveedor':'Reparte las direcciones en la escuela sin internet')}}
  else{gw=prov;prov=null}
  gw={...gw,puertos:num(gw.puertos,4)||4};
  const def=propio?'192.168.50.1':inet?'192.168.1.254':'192.168.1.1';
  let ip=String(net.gw||'').trim();if(!ip)ip=def;if(!esPrivada(ip)){av.push(`La dirección «${ip}» no es válida para una red local. Usé ${def} mientras la corriges.`);ip=def}
  const base=ip.split('.').slice(0,3).join('.'),g=+ip.split('.')[3],usadas=new Set([g]);let mayor=0;
  const dar=a=>{while(usadas.has(a))a++;if(a>254)return'sin lugar';usadas.add(a);mayor=Math.max(mayor,a);return base+'.'+a};
  /* 2. Lugares y cómo se enlaza cada uno */
  const L=(S.lug&&S.lug.length?S.lug:[{id:'m',nom:'Dirección',edif:1,eq:1,wifi:true}]).map(p=>({...p,nom:(p.nom||'').trim()||'Lugar sin nombre',edif:num(p.edif,1)||1,eq:num(p.eq),eqw:num(p.eqw),mov:num(p.mov),cam:num(p.cam),dist:num(p.dist),hijos:[],sw:[],aps:[],con:[]}));
  for(const p of L)p.w=!!(p.wifi||p.eqw||p.mov);
  const M=L[0],srv=un('servidor'),imp=un('impresora'),impRed=imp.filter(d=>(d.con||'red')==='red');M.main=true;
  const hay=p=>p.main||p.eq+p.cam>0||p.w,hub={[M.edif]:M};
  const tm0=un('malla').length,tr0=un('repetidor').length;
  for(const p of L.slice(1)){if(!hay(p)){av.push(`«${p.nom}» no tiene equipos ni WiFi, así que no lo conecté.`);continue}
    const otro=!hub[p.edif];p.padre=otro?M:hub[p.edif];if(otro)hub[p.edif]=p;
    p.link=ENLACES[p.enl]&&p.enl!=='auto'?p.enl:otro||p.dist>100?'antena':net.modo==='inalambrica'?'malla':'cable';
    p.padre.hijos.push(p);
    if(p.link==='cable'&&p.dist>100)av.push(`De ${p.padre.nom} a ${p.nom} hay ${p.dist} m. El cable rinde hasta 100 m: usa antenas o fibra.`);
    if(p.link==='cable'&&otro)av.push(`El cable de cobre entre ${p.padre.nom} y ${p.nom} cruza de un edificio a otro. Un rayo puede quemar los equipos: prefiere antenas o fibra.`);
    if(p.link==='malla'&&(p.dist>30||otro))av.push(`${p.nom} está lejos para malla WiFi${p.dist?` (${p.dist} m)`:''}. Prueba la señal antes de fijar el equipo, o usa cable o antenas.`);
    if(p.link==='plc'&&otro)av.push(`La red por corriente solo sirve si ${p.padre.nom} y ${p.nom} están en el mismo tablero eléctrico.`)}
  const A=L.filter(hay),inal=A.filter(p=>p.link==='malla');
  /* 3. WiFi: cuántos equipos de señal necesita cada lugar */
  const poolM=un('malla').map(d=>({...d,puertos:num(d.puertos,2)||2})),poolR=un('repetidor').map(d=>({...d,puertos:num(d.puertos,1)||1})),swExtra=[],pool=[];
  for(const d of [...un('ap'),...rou,...mod]){const q={...d,puertos:num(d.puertos,d.tipo==='ap'?1:4)||(d.tipo==='ap'?1:4)};(d.wifi===false&&d.tipo!=='ap'?swExtra:pool).push(q)}
  pool.sort((a,b)=>b.puertos-a.puertos);
  const malla=inal.length>0&&(tm0>0||tr0===0),repite=inal.length>0&&!malla;
  const nodo=()=>{const d=poolM.shift();if(d)return{...d};buy('Nodo de malla WiFi (del mismo modelo)',1,'Para llegar sin cable a todos los lugares');return{tipo:'malla',modelo:'Nodo de malla por comprar',puertos:2,compra:true}};
  const rep=()=>{const d=poolR.shift();if(d)return{...d};buy('Repetidor WiFi',1,'Para llegar sin cable a todos los lugares');return{tipo:'repetidor',modelo:'Repetidor por comprar',puertos:1,compra:true}};
  gw.senal=gw.wifi!==false&&!malla;
  const canales=[1,6,11];let ch=0;if(gw.senal)gw.canal=canales[ch++%3];
  if(malla)M.aps.push({...nodo(),principal:true});
  const carga=p=>p.eqw+p.mov;
  for(const p of [...A].sort((a,b)=>(b.eq+b.cam)-(a.eq+a.cam))){
    if(p.link==='malla'){const n=Math.max(1,Math.ceil(carga(p)/POR_AP));for(let i=0;i<n;i++)p.aps.push(malla?nodo():rep());continue}
    if(!p.w)continue;let n=Math.max(1,Math.ceil(carga(p)/POR_AP))-(p.main&&(gw.senal||malla)?1:0);
    for(;n>0;n--){let d=pool.shift();if(d)d={...d};else if(poolM.length)d=nodo();else{d={tipo:'ap',modelo:'Punto de acceso por comprar',puertos:1,compra:true};buy('Punto de acceso WiFi, o router con modo AP',1,'Para dar señal donde no alcanza el material')}p.aps.push(d)}}
  for(const p of A)for(const a of p.aps){if(a.tipo==='malla'||a.tipo==='repetidor')a.ip='Automática';else{a.ip=dar(2);a.canal=canales[ch++%3]}}
  /* 4. Conexiones y switches */
  const sws=[...un('switch').map(d=>({...d,puertos:num(d.puertos,8)||8})),...swExtra.map(d=>({...d,esRouter:true}))];
  const cap=a=>a.reduce((s,x)=>s+x.puertos,0)-2*(a.length-1);
  const toma=(need,giga)=>{const c=sws.filter(s=>s.puertos>=need).sort((a,b)=>(giga?num(b.vel)-num(a.vel):0)||a.puertos-b.puertos)[0];
    if(c){sws.splice(sws.indexOf(c),1);return[c]}
    const o=[...sws].sort((a,b)=>b.puertos-a.puertos);for(let k=2;k<=Math.min(3,o.length);k++){const t=o.slice(0,k);if(cap(t)>=need){t.forEach(x=>sws.splice(sws.indexOf(x),1));return t}}
    const op=[8,16,24,48],z=op.find(x=>x>=need+2)||op.find(x=>x>=need);
    if(z){buy(`Switch Gigabit de ${z} puertos`,1,'No alcanzan los puertos que hay');return[{tipo:'switch',modelo:'Switch por comprar',puertos:z,vel:1000,compra:true}]}
    const n=Math.ceil((need-2)/46);buy('Switch Gigabit de 48 puertos',n,'No alcanzan los puertos que hay');return Array.from({length:n},()=>({tipo:'switch',modelo:'Switch por comprar',puertos:48,vel:1000,compra:true}))};
  const NE={cable:'',antena:'Antena ',fibra:'Fibra ',plc:'Corriente '};
  srv.forEach((d,i)=>{d.ip=dar(10);d.et=srv.length>1?`Servidor ${i+1}`:'Servidor'});
  imp.forEach((d,i)=>{d.et=imp.length>1?`Impresora ${i+1}`:'Impresora';if((d.con||'red')!=='usb')d.ip=dar(20)});
  const ant=[];for(const p of A)if(p.link==='antena')ant.push({lugar:p.padre.nom,hacia:p.nom,ip:dar(30)},{lugar:p.nom,hacia:p.padre.nom,ip:dar(30)});
  for(const p of A){p.camIp=[];for(let i=0;i<p.cam;i++)p.camIp.push(dar(40))}
  const pend=[];
  for(const p of A){
    const cab=p.hijos.filter(h=>h.link!=='malla'),sinCable=p.link==='malla';
    const apC=p.aps.filter(a=>!sinCable);                          // equipos de WiFi que ocupan un puerto
    p.fin=[];
    for(const h of cab)p.fin.push({et:h.link==='cable'?`Va a ${h.nom}`:`${NE[h.link]}hacia ${h.nom}`,a:'Cable principal'});
    if(p.main){srv.forEach(d=>p.fin.push({et:d.et,a:nom(d,'Servidor'),ip:d.ip}));impRed.forEach(d=>p.fin.push({et:d.et,a:nom(d,'Impresora'),ip:d.ip}))}
    p.camIp.forEach((x,i)=>p.fin.push({et:`Cámara ${p.nom} ${i+1}`,a:'Cámara',ip:x}));
    for(let i=1;i<=p.eq;i++)p.fin.push({et:`${p.nom} PC ${i}`,a:'Computadora',ip:'Automática'});
    const n=p.fin.length,wf=apC.map((a,i)=>({et:`WiFi ${p.nom}${apC.length>1?' '+(i+1):''}`,a:nom(a,TIPOS[a.tipo]),ip:a.ip}));
    const sube=p.main||sinCable?null:{et:p.link==='cable'?`Viene de ${p.padre.nom}`:`${NE[p.link]}hacia ${p.padre.nom}`,a:'Cable principal'};
    if(p.main){if(n+wf.length<=gw.puertos){p.modo='modem';p.lista=[...wf,...p.fin]}else{p.modo='switch';p.lista=[{et:gw.tipo==='modem'?'Módem':'Router principal',a:'Cable principal',ip},...wf,...p.fin]}}
    else if(sinCable){if(!n){p.modo='wifi';p.lista=[]}else if(n<=p.aps[0].puertos){p.modo='ap';p.lista=p.fin}else{p.modo='switch';p.lista=[{et:`Nodo WiFi de ${p.nom}`,a:'Cable principal'},...p.fin]}}
    else if(apC.length===1&&n+1<=apC[0].puertos){p.modo='ap';p.lista=[sube,...p.fin]}
    else if(!n&&apC.length===1){p.modo='ap';p.lista=[sube]}
    else if(!apC.length&&n===1&&!cab.length){p.modo='directo';p.lista=[]}
    else{p.modo='switch';p.lista=[sube,...wf,...p.fin]}
    if(p.modo==='switch'){p.need=p.lista.length;pend.push(p)}}
  for(const p of pend.sort((a,b)=>b.need-a.need))p.sw=toma(p.need,(p.main&&srv.length>0)||(un('terminal').length>0&&p.eq>9));
  for(const p of A){if(p.modo==='directo'||p.modo==='wifi')continue;
    const eqs=p.modo==='switch'?p.sw:[p.modo==='modem'?gw:p.aps[0]];
    const S0=eqs.map((d,i)=>({n:p.modo==='switch'?(eqs.length>1?`Switch ${i+1}`:'Switch'):nom(d,TIPOS[d.tipo]),d,pt:[]}));
    for(let i=1;i<S0.length;i++){S0[0].pt.push({et:`Une con Switch ${i+1}`,a:'Entre switches'});S0[i].pt.push({et:'Une con Switch 1',a:'Entre switches'})}
    let j=0;for(const c of p.lista){while(S0[j]&&S0[j].pt.length>=S0[j].d.puertos)j++;if(S0[j])S0[j].pt.push(c)}
    p.con=S0.filter(s=>s.pt.length)}
  /* 5. Direcciones automáticas: siempre después de la última fija */
  const t=k=>A.reduce((s,p)=>s+p[k],0),eqT=t('eq'),eqW=t('eqw'),mov=t('mov'),cams=t('cam'),tot=eqT+eqW+mov;
  let di=Math.max(tot>85?50:100,mayor+1),df=tot>85?250:199;if(g>=di&&g<=df){if(g-di<df-g)di=g+1;else df=g-1}
  const caben=df-di+1;if(tot>caben)av.push(`Son ${tot} equipos y en una sola red caben ${caben}. Limita los celulares con otra clave, o divide la red con ayuda de un técnico.`);
  /* 6. Cable y compras */
  const cables=[],prom=num(net.prom,8)||8;
  for(const p of A)if(!p.main){const e=`${p.padre.nom} a ${p.nom}`;
    if(p.link==='cable')cables.push({et:e,m:p.dist||20,n:1});
    if(p.link==='antena'||p.link==='fibra')cables.push({et:e,m:p.link==='antena'?20:6,n:2});
    if(p.link==='plc')cables.push({et:e,m:4,n:2});
    if(p.link==='fibra'){buy('Metros de fibra óptica con conectores',Math.ceil((p.dist||50)*1.1),'Enlace entre edificios; pide el tramo ya armado');buy('Protector para fibra o ducto',1,'Para el tramo exterior')}}
  const nd=A.reduce((s,p)=>s+(p.modo==='directo'?0:p.eq),0);if(nd)cables.push({et:'Computadoras',m:nd*prom,n:nd});
  if(cams)cables.push({et:'Cámaras',m:cams*20,n:cams});
  const cortos=srv.length+impRed.length+A.reduce((s,p)=>s+(p.link==='malla'?0:p.aps.length-(p.modo==='ap'?1:0))+Math.max(0,p.sw.length-1),0)+(M.modo==='switch'?1:0)+(prov?1:0);
  if(cortos>0)cables.push({et:'Cables cortos',m:cortos*3,n:cortos});
  const metros=Math.ceil(cables.reduce((s,c)=>s+c.m,0)*1.1/5)*5,conect=Math.ceil(cables.reduce((s,c)=>s+c.n,0)*2*1.1);
  const soloCortos=cables.length>0&&cables.every(c=>c.et==='Cables cortos');
  if(soloCortos)buy('Cables de red cortos ya armados',Math.max(0,cortos-(suma('cable')?cortos:0)),'De 1 a 3 m, para unir los equipos que quedan juntos');else{buy('Metros de cable Cat 5e de cobre',Math.max(0,metros-suma('cable')),`Se ocupan ${metros} m y hay ${suma('cable')}`);
  buy('Conectores RJ45',Math.max(0,conect-suma('conector')),`Se ocupan ${conect} y hay ${suma('conector')}`);}
  const her=(S.dev||[]).filter(d=>d.tipo==='herramienta'&&d.ok!==false).map(d=>d.modelo||'').join(' ').toLowerCase();
  if(conect&&!soloCortos){if(!/pinza|ponchadora|crimp/.test(her))buy('Pinza ponchadora RJ45',1,'Para armar los cables');if(!/probador|tester/.test(her))buy('Probador de cable',1,'Para revisar los cables')}
  if(!un('regulador').length)buy('Regulador con contactos',1,'Para el módem y los equipos de red');
  buy('Antenas punto a punto',Math.max(0,ant.length-suma('antena')),'Van en pares, dos por cada enlace');
  buy('Convertidores de fibra a red',Math.max(0,2*A.filter(p=>p.link==='fibra').length-suma('fibra')),'Van en pares, uno en cada punta');
  buy('Adaptadores de red por corriente',Math.max(0,2*A.filter(p=>p.link==='plc').length-suma('plc')),'Van en pares, uno en cada punta');
  const falW=Math.max(0,eqW-suma('laptop')-suma('usbwifi'));if(falW)buy('Adaptadores WiFi USB',falW,'Solo para las computadoras que no traigan WiFi');
  /* 7. Avisos y supuestos */
  const inv=suma('pc')+suma('terminal')+suma('laptop');
  if(inv&&inv!==eqT+eqW)av.push(`Hay ${inv} computadoras en el material y ${eqT+eqW} repartidas en los lugares. Ajusta los números para que coincidan.`);
  if(suma('camara')&&suma('camara')!==cams)av.push(`Hay ${suma('camara')} cámaras en el material y ${cams} repartidas en los lugares.`);
  if(cams&&!un('switch').some(s=>s.poe))sup.push('Las cámaras que se alimentan por el cable (PoE) necesitan un switch PoE o un inyector para cada una.');
  const lento=A.filter(p=>p.sw.some(s=>num(s.vel)===100));
  if(srv.length&&un('terminal').length&&lento.length)av.push(`El switch de ${lento.map(p=>p.nom).join(' y ')} es 10/100. Para terminales con servidor conviene uno Gigabit.`);
  if(un('terminal').length&&!srv.length)av.push('Hay terminales ligeras pero no un servidor. Agrega la computadora que las va a atender.');
  if(eqW&&un('terminal').length)av.push('Las terminales ligeras necesitan cable; por WiFi se traban.');
  if(net.mbps&&inet&&num(net.mbps)<tot)av.push(`Con ${num(net.mbps)} Mbps para ${tot} equipos el internet se va a sentir lento. Escalona el uso o apóyate en un servidor local.`);
  if(repite)sup.push('Un repetidor da más o menos la mitad de la velocidad. Si se puede, llévale cable.');
  if(imp.some(d=>d.con==='usb'))sup.push('La impresora USB se conecta a la computadora de la dirección, que debe quedar encendida.');
  for(const d of S.dev||[])if(d.ok!==false&&d.duda)av.push(`Confirma ${d.duda} de «${nom(d,TIPOS[d.tipo])}».`);
  if(!net.gw&&inet&&!propio)sup.push(`Supuse que la dirección del módem es ${ip}. Revísala con ipconfig.`);
  if(A.some(p=>p.link==='cable'&&!p.dist))sup.push('Donde no pusiste distancia, calculé 20 m de cable.');
  if(nd)sup.push(`Calculé ${prom} m de cable por computadora.`);
  if(A.some(p=>p.w))sup.push(`Calculé un equipo de WiFi por cada ${POR_AP} aparatos conectados.`);
  const sobra=[...sws.map(d=>`${nom(d,'Switch')} (${d.puertos} puertos)`),...[...pool,...poolM,...poolR].map(d=>nom(d,TIPOS[d.tipo]))];
  const conCable=eqT+cams+srv.length+impRed.length+A.filter(p=>p.link==='cable'||p.link==='fibra'||p.link==='plc').length>0,conWifi=A.some(p=>p.w||p.link==='malla'||p.link==='antena');
  const clase=conCable&&conWifi?'Red mixta':conWifi?'Red inalámbrica':'Red por cable';
  return{clase,titulo:`${clase}, ${A.length===1?'un lugar':A.length+' lugares'}`,inet,fuente,propio,prov,gw,ip,base,mask:'255.255.255.0',di:base+'.'+di,df:base+'.'+df,dns:net.filtro!==false?['1.1.1.3','1.0.0.3']:[ip],filtro:net.filtro!==false&&inet,sep:!!net.sep,malla,repite,A,M,srv,imp,ant,cables,metros,conect,compras,av,sup,sobra,eqT,eqW,mov,cams,tot};
}
if(typeof module!=='undefined')module.exports={calcular,TIPOS,FUENTES,ENLACES,esPrivada};

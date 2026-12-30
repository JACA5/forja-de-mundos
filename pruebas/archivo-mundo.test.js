const {JSDOM}=require('jsdom');
const fs=require('fs');
const html=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8');
const dom=new JSDOM(html,{runScripts:'dangerously',pretendToBeVisual:true,url:'https://forja.local/',
 beforeParse(w){w.fetch=()=>Promise.reject(new Error('sin red'));
  w.HTMLDialogElement.prototype.showModal=function(){this.open=true};w.HTMLDialogElement.prototype.close=function(){this.open=false};
  w.URL.createObjectURL=()=> 'blob:x';w.confirm=()=>true;w.alert=()=>{};
  w.HTMLMediaElement.prototype.play=()=>Promise.resolve();w.HTMLMediaElement.prototype.pause=()=>{};}});
const w=dom.window;let fallos=0;const ok=(c,m)=>{console.log((c?'OK   ':'FALLA')+' '+m);if(!c)fallos++};
const errores=[];w.addEventListener('error',e=>errores.push(e.message));
setTimeout(async()=>{
 try{
 const descargas=[];w.eval("descargar=(n,c,m)=>window.__d.push({n,c,m})");w.__d=descargas;
 ok(typeof w.eval('validarMundo')==='function','validarMundo existe');
 // 1 descargar
 w.eval("document.getElementById('nombreMundo').value='Mundo Árbol Ñ';sync()");
 w.eval('descargarMundo()');
 ok(descargas.length===1,'se descarga un archivo');
 const d=descargas[0];ok(d.n==='mundo-arbol-n.forja.json','nombre de archivo: '+d.n);
 const doc=JSON.parse(d.c);ok(doc.formato==='forja-de-mundos'&&doc.version===1,'trae formato y versión');
 ok(doc.escenas.length===1&&doc.escenas[0].nodos.length===5,'trae escenas y nodos');
 const original=w.eval('JSON.stringify(P)');
 // 2 abrir el mismo archivo tras cambiar el mundo
 w.eval("nuevoProyecto()");ok(w.eval('P.escenas[0].nodos.length')===0,'mundo nuevo vacío');
 const abrir=(txt,nombre)=>new Promise(res=>{const inp={files:[new w.File([txt],nombre||'m.json')],value:'x'};
  w.abrirArchivoMundo(inp);setTimeout(()=>res(inp),300)});
 let inp=await abrir(d.c);
 ok(inp.value==='','el selector de archivo se limpia');
 ok(w.eval('JSON.stringify(P)')===original,'ida y vuelta deja el mundo igual');
 ok(w.document.getElementById('nombreMundo').value==='Mundo Árbol Ñ','el nombre del encabezado se actualiza');
 ok(w.document.querySelectorAll('#listaNodos > *').length===5,'la lista de nodos se redibuja');
 // 3 deshacer
 w.eval("document.dispatchEvent(new KeyboardEvent('keydown',{key:'z',ctrlKey:true}))");
 // 4 archivo hostil
 const hostil={formato:'forja-de-mundos',version:1,nombre:'<img src=x onerror=alert(1)>',paleta:{acento:'red;background:url(https://x)',fondo:'#123456'},
  avatarImg:'https://evil.example/a.png',avatarImg2:'data:image/png;base64,AAAA"><script>alert(1)</script>',
  escenas:[{fondoImg:'javascript:alert(1)',estilo:{acento:'#fff',texto:'expression(1)'},viajeroIni:{x:500,y:-3},
   nodos:[{nombre:'muy largo nombre de nodo',x:'250',y:null,tam:9,esc:'0',pantallas:[{titulo:5,vinetas:['a',{}, 7],ancla:null}]},
    ...Array.from({length:6},(_,i)=>({nombre:'n'+i,x:10*i,y:20}))]}]};
 await abrir(JSON.stringify(hostil));
 const P=JSON.parse(w.eval('JSON.stringify(P)'));
 ok(P.avatarImg===null&&P.avatarImg2===null,'quita personaje con dirección externa o dañada');
 ok(P.escenas[0].fondoImg===null,'quita fondo con javascript:');
 ok(P.paleta.acento!==hostil.paleta.acento&&P.paleta.fondo==='#123456','paleta: solo colores válidos');
 ok(P.escenas[0].estilo.acento==='#fff'&&!('texto'in P.escenas[0].estilo),'estilo: solo colores válidos');
 ok(P.escenas[0].viajeroIni.x===96&&P.escenas[0].viajeroIni.y===11,'posición del personaje acotada');
 const n=P.escenas[0].nodos[0];ok(n.nombre==='MUY LARGO NOMB'&&n.x===100&&n.y===50&&n.tam===1.6&&n.esc===0.5,'nodo acotado: '+JSON.stringify([n.nombre,n.x,n.y,n.tam,n.esc]));
 ok(JSON.stringify(n.pantallas[0])==='{"titulo":"5","vinetas":["a","","7"],"ancla":""}','pantalla limpia');
 ok(P.escenas[0].nodos.length===7,'conserva los 7 nodos');
 ok(!w.document.querySelector('#tablero img[src="x"]')&&!w.document.querySelector('img[onerror]'),'el nombre no se interpreta como HTML');
 const avisoTxt=w.document.getElementById('iaEstado').textContent;ok(/Avisos:/.test(avisoTxt)&&/7 nodos/.test(avisoTxt),'avisa lo que se quitó: '+avisoTxt.slice(0,160));
 // 5 archivos inválidos
 const antes=w.eval('JSON.stringify(P)');
 for(const [txt,esp] of [['no json','no es un JSON válido'],['[]','no contiene un mundo'],['{"formato":"otro","escenas":[{}]}','no es un archivo de Forja'],['{"version":2,"escenas":[{}]}','versión más nueva'],['{"escenas":[]}','no tiene escenas']]){
  await abrir(txt);const t=w.document.getElementById('iaEstado').textContent;
  ok(t.includes(esp)&&w.eval('JSON.stringify(P)')===antes,'rechaza «'+txt+'» sin tocar el mundo: '+t.slice(0,90))}
 // 6 formato antiguo sin envoltura (solo nodos)
 await abrir(JSON.stringify({nombre:'Viejo',nodos:[{nombre:'a',x:1,y:2,pantallas:[]}]}));
 ok(w.eval('P.nombre')==='Viejo'&&w.eval('P.escenas.length')===1&&w.eval('P.escenas[0].nodos[0].pantallas.length')===1,'abre mundos del formato anterior');
 // 7 medio válido se conserva
 await abrir(JSON.stringify({escenas:[{fondoImg:'data:image/png;base64,iVBORw0KGgo=',nodos:[]}]}));
 ok(w.eval('P.escenas[0].fondoImg')==='data:image/png;base64,iVBORw0KGgo=','conserva un fondo incrustado válido');
 // 8 exportar HTML sigue funcionando
 w.eval('exportarHTML()');ok(descargas.at(-1).n.endsWith('.html'),'exportar HTML sigue funcionando');
 }catch(e){console.log('ERROR',e.stack);fallos++}
 ok(errores.length===0,'sin errores de página: '+errores.join(' | '));
 console.log(fallos?`${fallos} fallos`:'todo en verde');process.exit(fallos?1:0)},500);

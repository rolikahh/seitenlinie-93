// Spielt mehrere Karrieren ohne Oberfläche durch und gibt Kennzahlen aus: node test/simulation.js [Karrieren] [Saisons]
const fs=require('fs'),path=require('path'),vm=require('vm');
const lade=f=>fs.readFileSync(path.join(__dirname,'../js/',f),'utf8');
const E=vm.runInThisContext(lade('daten.js')+lade('engine.js').replace(/if \(typeof module[^\n]*/,'')+';E');
const N=+process.argv[2]||12,S=+process.argv[3]||4;let tore=0,sp=0,heim=0,unent=0,gelb=0,rot=0,verl=0,ch=0;
for(let i=0;i<N;i++){const st=E.neu({name:'Test',verein:18+i%18});let z=[];const t0=E.teamwert(E.mein(st));
 for(let s=0;s<S&&!st.ende;s++){st.sponsor=st.sponsoren[0];
  while(!st.saisonEnde&&!st.ende){const eig=E.naechstes(st);st.elf=E.autoElf(E.mein(st).k,st.formation).map(p=>p.id);E.bereinigeElf(st);const f=E.pruefeElf(st);if(eig&&f)throw Error(f);
   const x=E.spieltag(st);E.abschluss(st,x);x.liste.forEach(m=>{if(m.pokal)return;sp++;tore+=m.h.tore+m.g.tore;heim+=m.h.tore>m.g.tore;unent+=m.h.tore===m.g.tore;ch+=m.h.chancen+m.g.chancen;m.log.forEach(e=>{gelb+=e.art==='gelb';rot+=e.art==='rot';verl+=e.art==='verletzt'})});
   if(st.stadion.rasen<50){st.stadion.rasen=100;E.buche(st,'Rasenpflege',-20000)}
   E.mein(st).k.forEach(p=>{if(p.v<=1&&p.a<32&&st.tag>25){p.v=4;p.g=E.forderung(st,p,3)}; for(const q of['k','t','f','fr'])if(!isFinite(p[q]))throw Error('NaN '+q)});}
  const fr=E.avg(E.mein(st).k.map(p=>p.fr)),b=st.buch,pl=E.platz(st),l=E.mein(st).l;
  z.push(`L${l} P${pl} Kto ${(st.konto/1e6).toFixed(1)} Tw ${E.teamwert(E.mein(st)).toFixed(0)} Fr ${fr.toFixed(0)} V${st.vorstand|0} F${st.fans|0} Eintr ${((b.Eintrittsgelder||0)/1e6).toFixed(1)} Geh ${(b['Gehälter']/1e6).toFixed(1)}`);
  if(st.saisonEnde&&!st.ende)E.saisonEnde(st)}
 console.log(E.mein(st).n,t0.toFixed(0),'\n  '+z.join('\n  '),st.ende||'','Größe',(JSON.stringify(st).length/1024|0)+'KB');}
console.log({toreProSpiel:tore/sp,heimsiege:heim/sp,unentschieden:unent/sp,chancen:ch/sp,gelb:gelb/sp,rot:rot/sp,verletzte:verl/sp});

// Build-time script:
// 1. Copies Modules 2 & 3 JSON to dist/packs/ so Tier 1 packManager downloads cleanly.
// 2. Compiles Modules 1-3 into ONE self-contained offline HTML file:
//    dist/paket-offline-melek-ai.html (< 500 KB) for Bluetooth, Quick Share, & WA Document.
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const MODULES_DIR = path.join(ROOT, 'src', 'content', 'modules');
const DIST_DIR = path.join(ROOT, 'dist');
const PACKS_OUT = path.join(DIST_DIR, 'packs');

fs.mkdirSync(PACKS_OUT, { recursive: true });

const mod1 = JSON.parse(fs.readFileSync(path.join(MODULES_DIR, 'modul-1-anti-tipu.json'), 'utf8'));
const mod2 = JSON.parse(fs.readFileSync(path.join(MODULES_DIR, 'modul-2-cara-kerja-ai.json'), 'utf8'));
const mod3 = JSON.parse(fs.readFileSync(path.join(MODULES_DIR, 'modul-3-usaha-belajar.json'), 'utf8'));

// Tier 1 JSON packs
fs.writeFileSync(path.join(PACKS_OUT, 'modul-2-cara-kerja-ai.json'), JSON.stringify(mod2));
fs.writeFileSync(path.join(PACKS_OUT, 'modul-3-usaha-belajar.json'), JSON.stringify(mod3));

const modulesJson = JSON.stringify([mod1, mod2, mod3]).replace(/</g, '\\u003c');

const html = `<!doctype html>
<html lang="id">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 36 36'%3E%3Crect width='36' height='36' rx='6' fill='%23191815'/%3E%3Cpath d='M6.5 18C9.8 12.2 13.7 10 18 10C22.3 10 26.2 12.2 29.5 18C26.2 23.8 22.3 26 18 26C13.7 26 9.8 23.8 6.5 18Z' fill='none' stroke='%23FAF7F0' stroke-width='2.2'/%3E%3Ccircle cx='18' cy='18' r='4.2' fill='%23E5F1EC'/%3E%3Ccircle cx='18' cy='18' r='2' fill='%23A8341D'/%3E%3C/svg%3E">
<title>Paket Offline Warga Melek AI (Modul 1-3) — literaid.pages.dev</title>
<style>
:root{--navy:#191815;--teal:#0F5A46;--bg:#FAF7F0;--card:#FFFFFF;--ink:#191815;--muted:#635D53;--bd:#DDD6C7;--ok:#0E603D;--okbg:#E9F6EE;--bad:#A8341D;--badbg:#FDEEEB;--wa:#126B56;--wab:#E3F5D5}
*{box-sizing:border-box}
body{margin:0;font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;background:var(--bg);color:var(--ink);line-height:1.5;font-size:16px}
html[data-fac="1"]{font-size:19px;background:#fff;color:#000}
.bar{background:var(--navy);color:#FAF7F0;text-align:center;font-size:12px;font-weight:600;padding:8px 10px}
.wrap{max-width:460px;margin:0 auto;padding:12px 12px 32px}
.top{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px}
.tabs{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-bottom:10px}
.tab,.btn,.opt,.chip{min-height:48px;border-radius:6px;border:1.5px solid var(--bd);background:#fff;color:var(--ink);font:inherit;font-weight:700;padding:10px 12px;cursor:pointer}
.tab.on,.btn.p,.chip.on{background:var(--teal);border-color:var(--teal);color:#fff}
.btn.wa{background:var(--wa);border-color:var(--wa);color:#fff}
.btn.o{border-color:var(--navy);color:var(--navy)}
.btn.fac.on{background:var(--navy);border-color:var(--navy);color:#FAF7F0}
.card{background:var(--card);border:1.5px solid var(--bd);border-radius:10px;padding:16px;display:flex;flex-direction:column;gap:12px}
h1,h2{margin:0;color:var(--navy);line-height:1.25}
h1{font-size:1.15rem}h2{font-size:1.2rem}
p{margin:0}
.wa-b{background:var(--wab);border:1.5px solid #94C593;border-radius:10px 10px 10px 2px;padding:12px}
.stack{display:flex;flex-direction:column;gap:8px}
.row{display:flex;flex-wrap:wrap;gap:6px}
.opt{text-align:left;border-width:2px;width:100%}
.opt.ok,.fb.ok{background:var(--okbg);border-color:var(--ok);color:#084229}
.opt.bad,.fb.bad{background:var(--badbg);border-color:var(--bad);color:#742012}
.rf{display:inline-flex;align-items:center;min-height:48px;border:2px dashed var(--navy);border-radius:6px;background:#fff;color:var(--navy);padding:6px 10px;margin:3px;font:inherit;font-weight:700;cursor:pointer}
.rf.on{border-style:solid;border-color:var(--bad);background:var(--badbg);color:var(--bad)}
.fb{border:1.5px solid var(--bd);border-radius:6px;padding:10px 12px;font-size:.94rem}
.note{border-left:4px solid #D49A3A;background:#FDF4E0;padding:10px 12px;font-size:.9rem}
.inp{width:100%;min-height:48px;border:1.5px solid var(--navy);border-radius:6px;padding:10px 12px;font:inherit}
.mini{background:var(--bg);border:1.5px solid var(--bd);border-radius:6px;padding:10px 12px;font-size:.94rem}
.mini.ok{background:var(--okbg);border-color:var(--ok)}
.foot{display:flex;justify-content:space-between;margin-top:10px}
.mut{font-size:.84rem;color:var(--muted)}
canvas{max-width:100%;height:auto;border:1px solid var(--bd);border-radius:6px}
@media print{.nopr{display:none!important}body{background:#fff}.wrap{max-width:100%}.card{border:1.5px solid #000}}
</style>
</head>
<body>
<div class="bar nopr">Paket Offline 0 KB Kuota · Tanpa Daftar · Tanpa Minta KTP/OTP · literaid.pages.dev</div>
<div class="wrap">
  <div class="top nopr">
    <h1>Warga Melek AI</h1>
    <button type="button" id="facBtn" class="btn fac">Mode Bareng</button>
  </div>
  <div class="tabs nopr" id="modTabs"></div>
  <div id="app"></div>
  <div class="foot nopr">
    <button type="button" id="prevBtn" class="btn o">Kembali</button>
    <span id="prog" class="mut"></span>
    <button type="button" id="printBtn" class="btn o">Cetak A4</button>
  </div>
</div>
<script>
(()=>{
const MODS=${modulesJson};
let m=0,s=0,fac=false,ans={},rf={},wpR=0,wpP=null,biasT=false,biasF=false,cmp='v',ps=[0,0,0],fq='',fa='',nick='',rev=false;
const $=id=>document.getElementById(id);
const esc=t=>String(t??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function scoreOf(mod){
  return mod.cards.reduce((a,c)=>{
    if(c.type==='choice_quiz'&&c.countsTowardScore&&ans[c.id]?.ok)a++;
    if(c.type==='redflag_tap'&&c.countsTowardScore&&rf[c.id])a++;
    return a;
  },0);
}
function maxOf(mod){return mod.cards.filter(c=>c.countsTowardScore).length}
function drawBadge(){
  const cv=$('bc');if(!cv)return;
  const ctx=cv.getContext('2d');
  ctx.fillStyle='#FAF7F0';ctx.fillRect(0,0,720,900);
  ctx.fillStyle='#1B1916';ctx.fillRect(24,24,672,220);
  ctx.fillStyle='#0F5A46';ctx.fillRect(24,244,672,14);
  ctx.textAlign='left';ctx.fillStyle='#FAF7F0';ctx.font='bold 42px system-ui,sans-serif';
  ctx.fillText('SERTIFIKAT',64,120);ctx.fillText('WARGA MELEK AI',64,174);
  ctx.textAlign='center';ctx.fillStyle='#191815';ctx.font='bold 46px system-ui,sans-serif';
  ctx.fillText((nick.trim()||'Warga Siaga AI').slice(0,28),360,430);
  ctx.fillStyle='#0F5A46';ctx.font='bold 32px system-ui,sans-serif';
  ctx.fillText('Tuntas 3 Modul Offline',360,510);
  ctx.fillStyle='#191815';ctx.font='bold 28px system-ui,sans-serif';
  ctx.fillText('literaid.pages.dev',360,810);
}
function next(){const mod=MODS[m];if(s<mod.cards.length){s++;wpR=0;wpP=null;rev=false;render();window.scrollTo(0,0)}}
function render(){
  const mod=MODS[m],tot=mod.cards.length+1;
  document.documentElement.dataset.fac=fac?'1':'0';
  $('facBtn').classList.toggle('on',fac);
  $('facBtn').textContent=fac?'Mode Bareng: ON':'Mode Bareng';
  $('modTabs').innerHTML=MODS.map((x,i)=>'<button type="button" class="tab '+(i===m?'on':'')+'" data-m="'+i+'">Modul '+(i+1)+'</button>').join('');
  $('prog').textContent=(s+1)+'/'+tot;
  $('prevBtn').style.visibility=s>0?'visible':'hidden';
  let h='<div class="card">';
  if(s>=mod.cards.length){
    const sc=scoreOf(mod),mx=maxOf(mod);
    const shareTxt=encodeURIComponent(mod.resultCard.shareTextTemplate.replace('{score}',sc).replace('{max}',mx||3));
    if(mod.resultCard.mode==='badge_export'){
      h+='<h2>'+esc(mod.resultCard.headline)+'</h2><p>'+esc(mod.resultCard.subcopy)+'</p>';
      h+='<input class="inp" id="nickInp" maxlength="28" placeholder="Nama panggilan (opsional)" value="'+esc(nick)+'">';
      h+='<canvas id="bc" width="720" height="900"></canvas>';
      h+='<button class="btn p" id="dlBadge" type="button">Simpan Gambar (&lt;80 KB)</button>';
      h+='<a class="btn wa" style="text-align:center;text-decoration:none" href="https://wa.me/?text='+shareTxt+'" target="_blank" rel="noopener">Bagikan ke WA</a>';
    }else{
      h+='<h2>'+(mx>0?'Skor Kamu: '+sc+'/'+mx+' - ':'')+esc(mod.resultCard.headline)+'</h2>';
      h+='<p>'+esc(mod.resultCard.subcopy)+'</p>';
      h+='<a class="btn wa" style="text-align:center;text-decoration:none" href="https://wa.me/?text='+shareTxt+'" target="_blank" rel="noopener">Kirim ke Grup Keluarga (WA)</a>';
      if(m<MODS.length-1)h+='<button type="button" class="btn p" data-m="'+(m+1)+'">Lanjut Modul '+(m+2)+'</button>';
    }
    h+='<button type="button" class="btn o" id="restart">Ulangi Modul</button>';
  }else{
    const c=mod.cards[s];
    if(c.type==='story'){
      h+='<h2>'+esc(c.headline)+'</h2><p>'+esc(c.body)+'</p>';
      if(c.checklist)h+='<div class="stack">'+c.checklist.map(i=>'<div class="mini ok"><strong>'+esc(i.title)+':</strong> '+esc(i.desc)+'</div>').join('')+'</div>';
      if(c.needOptions)h+='<div class="stack">'+c.needOptions.map(i=>'<div class="mini"><strong>'+esc(i.label)+'</strong><br>'+esc(i.desc)+'</div>').join('')+'</div>';
      if(c.comparison){
        h+='<div class="tabs"><button type="button" class="tab '+(cmp==='v'?'on':'')+'" data-cmp="v">'+esc(c.comparison.vagueTitle)+'</button><button type="button" class="tab '+(cmp==='c'?'on':'')+'" data-cmp="c">'+esc(c.comparison.clearTitle)+'</button></div>';
        h+=cmp==='v'
          ?'<div class="mini"><strong>Perintah:</strong> '+esc(c.comparison.vaguePrompt)+'</div><div class="mini"><strong>Hasil:</strong> '+esc(c.comparison.vagueOutput)+'</div><p class="fb bad">'+esc(c.comparison.vagueCritique)+'</p>'
          :'<div class="mini"><strong>'+esc(c.comparison.clearFormula)+'</strong></div><div class="mini"><strong>Perintah:</strong> '+esc(c.comparison.clearPrompt)+'</div><div class="mini ok"><strong>Hasil:</strong> '+esc(c.comparison.clearOutput)+'</div>';
      }
      if(c.nextModuleHref&&m<MODS.length-1)h+='<button type="button" class="btn p" data-m="'+(m+1)+'">'+esc(c.nextModuleLabel||c.ctaLabel)+'</button>';
      else h+='<button type="button" class="btn p" id="nxt">'+esc(c.ctaLabel)+'</button>';
    }else if(c.type==='choice_quiz'){
      if(c.headline)h+='<h2>'+esc(c.headline)+'</h2>';
      if(c.scenarioBubble)h+='<div class="wa-b"><div class="mut"><strong>'+esc(c.scenarioSender||'WA')+'</strong> '+esc(c.scenarioTime||'')+'</div><p>"'+esc(c.scenarioBubble)+'"</p></div>';
      h+='<p><strong>'+esc(c.prompt)+'</strong></p>';
      const a=ans[c.id],hide=fac&&!rev;
      h+='<div class="stack">'+c.options.map(o=>{
        const cls=a&&!hide?(a.id===o.id?(o.isCorrect?'ok':'bad'):(o.isCorrect?'ok':'')):'';
        return '<button type="button" class="opt '+cls+'" data-cid="'+c.id+'" data-oid="'+o.id+'" data-ok="'+(o.isCorrect?1:0)+'">'+esc(o.label)+'</button>';
      }).join('')+'</div>';
      if(fac&&!rev)h+='<button type="button" class="btn o" id="revBtn">Tampilkan Jawaban</button>';
      if(a&&!hide){const o=c.options.find(x=>x.id===a.id);h+='<div class="fb '+(o.isCorrect?'ok':'bad')+'">'+esc(o.feedback)+'</div>';}
      if(a||(fac&&rev))h+='<button type="button" class="btn p" id="nxt">Lanjut</button>';
    }else if(c.type==='redflag_tap'){
      const prevOk=c.linkedQuizCardId?ans[c.linkedQuizCardId]?.ok:undefined;
      if(prevOk!==undefined)h+='<div class="fb '+(prevOk?'ok':'bad')+'">'+esc(prevOk?c.feedbackIfRight:c.feedbackIfWrong)+'</div>';
      h+='<h2>'+esc(c.instruction)+'</h2><div class="wa-b">'+c.messageSegments.map((sg,i)=>sg.isRedFlag?'<button type="button" class="rf '+(rf[c.id+':'+i]?'on':'')+'" data-rf="'+c.id+':'+i+'">'+esc(sg.text)+'</button>':esc(sg.text)).join('')+'</div>';
      const found=c.messageSegments.filter((sg,i)=>sg.isRedFlag&&rf[c.id+':'+i]);
      if(found.length)h+='<div class="stack">'+found.map(f=>'<div class="fb bad"><strong>"'+esc(f.text)+'" - '+esc(f.flagLabel)+':</strong> '+esc(f.reason)+'</div>').join('')+'</div>';
      if(found.length>=c.requiredTaps){rf[c.id]=true;h+='<button type="button" class="btn p" id="nxt">Lanjut</button>';}
    }else if(c.type==='word_predictor'){
      const r=c.rounds[wpR];
      h+='<h2>'+esc(c.headline)+'</h2><p class="mut"><strong>'+esc(r.label)+'</strong></p><div class="mini"><strong>'+esc(r.promptPrefix)+'</strong></div><div class="stack">';
      r.chips.forEach((ch,i)=>{
        const cls=wpP!==null?(ch.isBest?'ok':(wpP===i?'bad':'')):'';
        h+='<button type="button" class="opt '+cls+'" data-wp="'+i+'">'+esc(ch.label)+(wpP!==null&&ch.probabilityPct!=null?' ('+ch.probabilityPct+'%)':'')+'</button>';
      });
      h+='</div>';
      if(wpP!==null){
        h+='<div class="fb '+(r.isHallucinationTrap?'bad':'ok')+'">'+esc(r.explanation)+'</div>';
        h+=wpR<c.rounds.length-1?'<button type="button" class="btn p" id="wpNxt">Coba Ronde 2</button>':'<button type="button" class="btn p" id="nxt">Lanjut</button>';
      }
    }else if(c.type==='bias_demo'){
      h+='<h2>'+esc(c.headline)+'</h2><p>'+esc(c.prompt)+'</p>';
      h+='<div class="mini">Data latih: '+esc(c.trainingItems.join(', '))+(biasF?', '+esc(c.fixedTrainingItem):'')+'</div>';
      if(biasF)h+='<div class="fb ok">Hasil baru: '+esc(c.fixedPrediction)+' - '+esc(c.takeaway)+'</div><button type="button" class="btn p" id="nxt">Lanjut</button>';
      else if(biasT)h+='<div class="fb bad">Tebakan robot untuk '+esc(c.testItem)+': "'+esc(c.wrongPrediction)+'"</div><button type="button" class="btn p" id="bFix">'+esc(c.fixButtonLabel)+'</button>';
      else h+='<button type="button" class="btn p" id="bTest">Uji Robot dengan Salak</button>';
    }else if(c.type==='prompt_sandbox'){
      const k=ps.join('-'),e=c.precomputedOutputs[k]||{promptText:'',resultText:''};
      h+='<h2>'+esc(c.headline)+'</h2><p>'+esc(c.instruction)+'</p><div class="mini"><strong>'+esc(c.formulaHint)+'</strong></div>';
      [['product',0],['audience',1],['tone',2]].forEach(([rk,ri])=>{
        h+='<div><div class="mut"><strong>'+esc(c.rows[rk+'Label'])+'</strong></div><div class="row">'+c.rows[rk].map((lb,i)=>'<button type="button" class="chip '+(ps[ri]===i?'on':'')+'" data-ps="'+ri+':'+i+'">'+esc(lb)+'</button>').join('')+'</div></div>';
      });
      h+='<div class="mini"><strong>Perintah (0 KB kuota):</strong> '+esc(e.promptText)+'</div><div class="mini ok"><strong>Contoh hasil:</strong> '+esc(e.resultText)+'</div>';
      h+='<button type="button" class="btn o" id="cpBtn">Salin Contoh Perintah</button><button type="button" class="btn p" id="nxt">Lanjut</button>';
    }else if(c.type==='family_password_local'){
      h+='<h2>'+esc(c.headline)+'</h2><p>'+esc(c.body)+'</p>';
      h+='<div class="row">'+c.suggestions.map(sg=>'<button type="button" class="chip" data-fq="'+esc(sg)+'">'+esc(sg)+'</button>').join('')+'</div>';
      h+='<input class="inp" id="fqI" placeholder="'+esc(c.customPlaceholder)+'" value="'+esc(fq)+'">';
      h+='<input class="inp" id="faI" placeholder="'+esc(c.answerPlaceholder)+'" value="'+esc(fa)+'">';
      h+='<div class="mini"><strong>Kartu Pengingat Lokal:</strong><br>'+esc(fq||'Pilih pertanyaan di atas.')+(fa?'<br><strong>Kata sandi:</strong> '+esc(fa):'')+'<br>'+esc(c.reminderText)+'</div>';
      h+='<p class="mut" style="color:var(--ok);font-weight:700">'+esc(c.privacyNote)+'</p><button type="button" class="btn p" id="nxt">Lihat Skor</button>';
    }
    if(fac&&c.facilitatorNote)h+='<div class="note"><strong>Catatan Fasilitator:</strong> '+esc(c.facilitatorNote)+'</div>';
  }
  h+='</div>';
  $('app').innerHTML=h;
  drawBadge();
  const bind=(sel,fn)=>document.querySelectorAll(sel).forEach(el=>el.addEventListener('click',()=>fn(el)));
  bind('[data-m]',el=>{m=+el.dataset.m;s=0;wpR=0;wpP=null;rev=false;render();window.scrollTo(0,0)});
  bind('[data-cmp]',el=>{cmp=el.dataset.cmp;render()});
  bind('[data-cid]',el=>{ans[el.dataset.cid]={id:el.dataset.oid,ok:el.dataset.ok==='1'};render()});
  bind('[data-rf]',el=>{rf[el.dataset.rf]=true;render()});
  bind('[data-wp]',el=>{wpP=+el.dataset.wp;render()});
  bind('[data-ps]',el=>{const[r,i]=el.dataset.ps.split(':');ps[+r]=+i;render()});
  bind('[data-fq]',el=>{fq=el.dataset.fq;render()});
  if($('nxt'))$('nxt').onclick=next;
  if($('revBtn'))$('revBtn').onclick=()=>{rev=true;render()};
  if($('wpNxt'))$('wpNxt').onclick=()=>{wpR++;wpP=null;render()};
  if($('bTest'))$('bTest').onclick=()=>{biasT=true;render()};
  if($('bFix'))$('bFix').onclick=()=>{biasF=true;render()};
  if($('restart'))$('restart').onclick=()=>{s=0;wpR=0;wpP=null;rev=false;render()};
  if($('fqI'))$('fqI').oninput=e=>{fq=e.target.value};
  if($('faI'))$('faI').oninput=e=>{fa=e.target.value};
  if($('nickInp'))$('nickInp').oninput=e=>{nick=e.target.value;drawBadge()};
  if($('dlBadge'))$('dlBadge').onclick=()=>{const cv=$('bc');const a=document.createElement('a');a.href=cv.toDataURL('image/jpeg',0.8);a.download='sertifikat-warga-melek-ai.jpg';a.click()};
  if($('cpBtn'))$('cpBtn').onclick=()=>{const k=ps.join('-'),txt=MODS[m].cards[s].precomputedOutputs[k].promptText;navigator.clipboard?.writeText(txt).catch(()=>{});$('cpBtn').textContent='Perintah Disalin'};
}
$('facBtn').onclick=()=>{fac=!fac;render()};
$('prevBtn').onclick=()=>{if(s>0){s--;render()}};
$('printBtn').onclick=()=>window.print();
render();
})();
</script>
</body>
</html>`;

const outPath = path.join(DIST_DIR, 'paket-offline-melek-ai.html');
fs.writeFileSync(outPath, html, 'utf8');
const bytes = Buffer.byteLength(html, 'utf8');
const kb = (bytes / 1024).toFixed(1);

if (bytes >= 500 * 1024) {
  console.error(`ERROR: dist/paket-offline-melek-ai.html is ${kb} KB (exceeds 500 KB budget!)`);
  process.exit(1);
}

console.log(`Built dist/paket-offline-melek-ai.html (${kb} KB / 500 KB budget)`);
console.log('Copied Tier 1 packs to dist/packs/');

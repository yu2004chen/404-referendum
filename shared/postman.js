/* 小郵差問答介面：輸入問題 → 顯示答案與引用來源。
   後端做好後，在載入本檔前設定 window.RAG_API='https://…/query'，就會改用後端（格式見 backend/schema/domain.py）。
   沒有設定時，用 knowledge.js 在瀏覽器裡找答案。 */
(function(){
const chat=document.querySelector('#chat'),ans=document.querySelector('#ans'),faq=chat&&chat.querySelector('.faq');
if(!faq||!ans)return;

/* ---------- 問答服務：回傳 {answer, sources:[{source,content,url,page}]} ---------- */
const norm=s=>s.normalize('NFKC').toLowerCase().replace(/臺/g,'台').replace(/\s+/g,'');
const src=([source,content,url])=>({source,content,url});
const ADVICE=/(該|要|應該|建議|推薦).{0,4}投(同意|不同意|哪|給|贊成|反對)|(選|支持|投)哪(一)?(邊|個|方)|投(同意|不同意).{0,3}(比較好|好嗎)/;
function local(q){
  const t=norm(q),score=k=>k.reduce((n,w)=>n+(t.includes(norm(w))?norm(w).length:0),0);
  if(ADVICE.test(t))return{answer:'這題要由你自己決定，我不會建議投哪一邊。你可以問我某個角度，例如「核廢料」或「電價」，我把兩邊的說法都拿給你看。',sources:[]};
  const best=(list,key)=>list.map(x=>[score(key(x)),x]).sort((a,b)=>b[0]-a[0])[0];
  const [f,fact]=best(POSTMAN_KB,x=>x.k),[v,view]=best(POSTMAN_VIEWS,x=>x[1]);
  if(Math.max(f,v)<2)return{answer:'我的資料裡找不到這題的答案，不想亂猜。換個說法試試看，或到中選會網站查詢。',sources:[]};
  if(f>=v)return{answer:fact.a,sources:fact.s.map(src)};
  const two=[['支持方',view[2],view[3]],['反對方',view[4],view[5]]];if(Math.random()<.5)two.reverse();
  return{answer:`關於「${view[0]}」，發表會上兩邊的說法是：\n\n`+two.map(([n,x])=>`${n}：${x}`).join('\n\n')+'\n\n數字是發言人自己說的，本站沒有另外查證。',
    sources:two.map(([n,,s])=>({source:'第22案意見發表會',content:`${n}｜${s}`,url:'https://web.cec.gov.tw/central/article/65456'}))};
}
async function askPostman(query){
  if(!window.RAG_API)return local(query);
  const stop=new AbortController(),timer=setTimeout(()=>stop.abort(),20000);
  try{
    const r=await fetch(window.RAG_API,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({query}),signal:stop.signal});
    if(!r.ok)throw new Error('HTTP '+r.status);
    const d=await r.json();
    if(typeof d.answer!=='string'||!Array.isArray(d.sources))throw new Error('回傳格式不符');
    return d;
  }finally{clearTimeout(timer)}
}
window.askPostman=askPostman;

/* ---------- 介面 ---------- */
const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e};
chat.classList.add('rag');
ans.textContent='想知道什麼？點一個問題，或直接打字問我。';
const body=el('div','rag-body'),out=el('div','rag-out');
out.setAttribute('aria-live','polite');out.hidden=true;
faq.before(body);body.append(faq,ans,out);
const form=el('form','rag-form');
form.innerHTML='<label class="rag-sr" for="ragQ">輸入你的問題</label><input id="ragQ" type="text" maxlength="200" autocomplete="off" enterkeyhint="send" placeholder="例如：門檻是多少？"><button type="submit" aria-label="送出問題"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20V5M5 12l7-7 7 7"/></svg></button>';
chat.append(form);
const input=form.querySelector('input'),send=form.querySelector('button');
const ready=()=>{send.disabled=busy||!input.value.trim()};
let busy=false,turn=0;ready();
input.addEventListener('input',ready);
/* 注音選字時按 Enter 是選字，不是送出 */
input.addEventListener('keydown',e=>{if(e.key==='Enter'&&(e.isComposing||e.keyCode===229))e.preventDefault()});

function sources(list){
  const box=el('div','rag-src');
  box.append(el('h3','',`引用來源（${list.length}）`));
  const ol=el('ol');
  list.forEach(s=>{
    const o=typeof s==='string'?{source:s}:s||{},name=String(o.source||'未命名來源');
    const link=[o.url,name].find(u=>/^https?:\/\//i.test(u||''));
    const li=el('li'),head=el(link?'a':'b','',name);
    if(link){head.href=link;head.target='_blank';head.rel='noopener noreferrer'}
    li.append(head);
    if(o.page)li.append(el('span','rag-page',`第 ${o.page} 頁`));
    if(o.content)li.append(el('p','',o.content));
    ol.append(li);
  });
  box.append(ol);return box;
}
async function ask(q){
  const me=++turn;busy=true;ready();
  faq.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',false));
  ans.hidden=true;out.hidden=false;
  const wait=el('div','rag-wait');wait.innerHTML=window.pxSprite?pxSprite('postman'):'';
  if(wait.firstChild)wait.firstChild.classList.add('walk');
  wait.append(el('span','','我去翻資料，等我一下'));
  out.replaceChildren(el('p','rag-q',q),wait);body.scrollTop=0;
  let done;
  try{
    const [d]=await Promise.all([askPostman(q),new Promise(r=>setTimeout(r,450))]);
    done=[el('p','rag-a',d.answer)];
    if(d.sources.length)done.push(sources(d.sources));
  }catch(e){
    console.warn('小郵差問答失敗：',e);
    const again=el('button','rag-retry','再問一次');again.type='button';again.addEventListener('click',()=>ask(q));
    done=[el('p','rag-a','現在連不上問答服務，這題還沒有答案。請確認網路後再試一次。'),again];
  }
  if(me!==turn)return;
  busy=false;ready();out.replaceChildren(out.firstChild,...done);
}
form.addEventListener('submit',e=>{e.preventDefault();const q=input.value.trim();if(!q||busy)return;input.value='';ask(q)});
/* 點常見問題：沿用各頁原本的回答 */
faq.addEventListener('click',e=>{if(!e.target.closest('button'))return;turn++;busy=false;ready();out.hidden=true;out.replaceChildren();ans.hidden=false});
})();

/* 404像素小人：<span data-px="agree"></span> 會被換成 SVG。新增角色只要加一筆 CAST。 */
(function(){
  const HEAD=['....hhhh....','..hhhhhhhh..','.hhhhhhhhhh.','.hhhhhhhhhh.','.hhsssssshh.','.hssssssssh.','.hsessssesh.','.ssessssess.','..sssmmsss..','...ssssss...'];
  const BODY=['..cccccccc..','.cccccccccc.','.cccccccccc.','.sccccccccs.','..pppppppp..','..pppppppp..'];
  const F1=['..ppp..ppp..','..ppp..ppp..','..kkk..kkk..'];
  const F2=['..ppp..ppp..','..ppp..kkk..','..kkk.......'];
  const base={s:'#F2C9A1',e:'#22332D',m:'#B8604A',k:'#22332D'};
  const ME={c:'#6FA08B',p:'#2F4F6B',h:'#2B2523'};
  /* 單手舉牌：右手臂改畫在 pose；聳肩：兩手都改畫在 pose */
  const ARM1=['..cccccccc..','.cccccccccc.','.ccccccccc..','.sccccccc...','..pppppppp..','..pppppppp..'];
  const ARM2=['.cccccccccc.','.cccccccccc.','..cccccccc..','..cccccccc..','..pppppppp..','..pppppppp..'];
  const RING=['.ccc.','c...c','c...c','c...c','.ccc.'],CROSS=['c...c','.c.c.','..c..','.c.c.','c...c'],ASK=['.ccc.','c...c','....c','..cc.','..c..','.....','..c..'];
  const CAST={
    /* 同一個人，三種姿勢 */
    agree:{...ME,pose:'O'},
    disagree:{...ME,pose:'X'},
    abstain:{...ME,pose:'?'},
    me:{...ME},
    a:{c:'#C2573A',p:'#1D4438',h:'#6B3D22',long:1},
    b:{c:'#DDAA35',p:'#5A5348',h:'#22332D'},
    c:{c:'#3F7392',p:'#24405A',h:'#8A5A34'},
    d:{c:'#FFFEFA',p:'#8F6710',h:'#2B2523',long:1},
    postman:{c:'#1D4438',p:'#1D4438',h:'#2B2523',cap:1,bag:1}
  };
  function cells(rows,y0,pal){let o='';rows.forEach((r,y)=>{for(let x=0;x<r.length;){const k=r[x];let n=1;while(r[x+n]===k)n++;if(k!=='.')o+=`<rect x="${x}" y="${y+y0}" width="${n}" height="1" fill="${pal[k]}"/>`;x+=n}});return o}
  const R=(x,y,w,h,f)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"/>`;
  function sprite(name){
    const d=CAST[name]||CAST.agree,p={...base,...d};let x='';
    if(d.pose==='O'||d.pose==='X'){
      const ring=d.pose==='O';
      x+=R(15,7,1,6,'#8A6A45')+R(10,11,3,2,p.c)+R(12,10,2,2,p.c)+R(14,9,3,2,p.s)
        +R(11,-2,9,9,p.e)+R(12,-1,7,7,'#FFFEFA')+cells(ring?RING:CROSS,0,{c:ring?'#3F7392':'#C2573A'}).replace(/x="(\d+)"/g,(_,n)=>`x="${+n+13}"`);
    }
    if(d.pose==='?'){
      x+=R(-1,11,2,2,p.c)+R(-3,12,3,2,p.c)+R(-4,11,2,2,p.s)+R(-6,10,4,1,p.s)
        +R(11,11,2,2,p.c)+R(12,12,3,2,p.c)+R(14,11,2,2,p.s)+R(14,10,4,1,p.s)
        +cells(ASK,-1,{c:'#8F6710'}).replace(/x="(\d+)"/g,(_,n)=>`x="${+n+13}"`);
    }
    if(d.cap)x+=R(2,-1,8,4,'#1D4438')+R(1,2,10,1,'#DDAA35')+R(1,3,11,1,'#14312A')+R(5,0,2,1,'#DDAA35');
    if(d.bag)x+=R(3,10,1,1,'#DDAA35')+R(4,11,1,1,'#DDAA35')+R(5,12,1,1,'#DDAA35')+R(6,13,5,4,'#DDAA35')+R(8,14,1,1,'#FFFEFA');
    const lid=R(3,6,1,1,p.s)+R(8,6,1,1,p.s);
    return `<svg class="px" viewBox="${d.pose?'-8 -3 28 22':'0 -1 12 20'}" aria-hidden="true">${cells(HEAD,0,p)}${cells(d.pose==='?'?ARM2:d.pose?ARM1:BODY,10,p)}<g class="f1">${cells(F1,16,p)}</g><g class="f2">${cells(F2,16,p)}</g>${x}<g class="lid">${lid}</g></svg>`;
  }
  window.pxSprite=sprite;
  document.querySelectorAll('[data-px]').forEach(el=>{el.innerHTML=sprite(el.dataset.px)});
})();

/* ===== 全站頂端導覽列：<header class="sbar" data-page="0"></header> ===== */
(function(){
  const PAGES=[
    ['E.00','主頁','p0',[['top','主視覺'],['doors','推開三扇門']]],
    ['E.01','拆解與理解','p1',[['path','公投的成立路程'],['sim','投票模擬器'],['topic','主文白話解釋'],['points','第22案七個重點'],['history','猜猜歷屆公投']]],
    ['E.02','小試身手','p2',[['quiz','第一關：公投常識'],['stance','第二關：選你的未來'],['result','結果卡']]],
    ['E.03','看見與分享','p3',[['vote','模擬投票'],['wall','讓票飛一會'],['ext','延伸資料']]]
  ];
  const bar=document.querySelector('header.sbar');if(!bar)return;
  const cur=+bar.dataset.page,url=k=>window.PAGE_URL?window.PAGE_URL(k):`../${k}/code.html`,href=(i,id)=>(i===cur?'':url(PAGES[i][2]))+(id?'#'+id:(i===cur?'#top':''));
  bar.innerHTML=`<div class="wrap"><a class="slogo" href="${href(0)}" aria-label="404 回到主頁"><span class="t1">${window.pxSprite('postman')}</span><b>404</b><span class="t2">${window.pxSprite('postman')}</span></a><nav aria-label="全站頁面導覽"><ul>${PAGES.map((p,i)=>`<li><a class="sn" href="${href(i)}"${i===cur?' aria-current="page"':''}>${p[0]}${p[1]}</a><div class="sdd"><span>這一頁的活動</span>${p[3].map(([id,t])=>`<a href="${href(i,id)}">${t}</a>`).join('')}</div></li>`).join('')}</ul></nav></div>`;
  /* 往下的像素大箭頭：每一部分結尾自動指向下一部分（首頁自己排版，只填圖） */
  const V=y=>`<g transform="translate(0 ${y})">${[0,1,2,3,4,5,6].map(i=>`<rect x="${i}" y="${3-Math.abs(3-i)}" width="1.02" height="2.02"/>`).join('')}</g>`;
  const ARROW=`<svg viewBox="0 0 7 11" shape-rendering="crispEdges" aria-hidden="true">${V(0)}${V(3)}${V(6)}</svg>`;
  document.querySelectorAll('.down').forEach(a=>a.insertAdjacentHTML('afterbegin',ARROW));
  if(cur)PAGES[cur][3].forEach(([id],i,list)=>{
    const to=list[i+1],sec=document.getElementById(id);if(!to||!sec)return;
    const html=`<a class="down" href="#${to[0]}">${ARROW}${to[1]}</a>`,box=sec.querySelector(':scope>.wrap');
    if(box)box.insertAdjacentHTML('beforeend',html);else sec.insertAdjacentHTML('afterend',`<div class="downbar">${html}</div>`);
  });
  /* 下一頁按鈕：<a data-next></a>，名稱跟著上面的 PAGES 走 */
  const nx=(cur+1)%PAGES.length;
  document.querySelectorAll('[data-next]').forEach(a=>{a.classList.add('btn','nextgo');a.href=url(PAGES[nx][2]);
    a.innerHTML=`下一頁 ${PAGES[nx][0]} ${PAGES[nx][1]}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12h18M13 4l8 8-8 8"/></svg>`});
})();

/* ===== 首頁主視覺：郵差用手比望遠鏡 ===== */
window.pxScout=function(){
  const R=(x,y,w,h,f,c)=>`<rect${c?` class="${c}"`:''} x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"/>`;
  const grid=(rows,x0,y0,pal)=>{let o='';rows.forEach((r,y)=>{for(let x=0;x<r.length;x++){const k=r[x];if(pal[k])o+=R(x0+x,y0+y,1,1,pal[k])}});return o};
  /* 放大鏡圓框 */
  let ring='',glass='';const cx=27,cy=25,r=21;
  for(let y=cy-r-1;y<=cy+r+1;y++)for(let x=cx-r-1;x<=cx+r+1;x++){const d=Math.hypot(x+.5-cx,y+.5-cy);
    if(d<=r+.5&&d>r-2.5)ring+=R(x,y,1,1,d>r-.6?'#1D1D22':(x+y)%7===0?'#9AA0A6':'#5B6168');
    else if(d<=r-2.5)glass+=R(x,y,1,1,(x-y)%9===0&&x<cx&&y<cy?'#DCE8FA':'#F4F7FC')}
  const handle=[0,1,2,3,4,5,6,7,8,9,10,11].map(i=>R(41+i,40+i,4,3,'#1D1D22')+R(42+i,41+i,2,1,i%3?'#8E949B':'#C9CDD2')).join('');
  /* 郵差：雙手圈在眼睛前 */
  const s='#F2C9A1',sd='#D9A57A',c='#1D4438',h='#2B2523',k='#22332D',p='#1D4438';
  const HEAD=['....hhhh....','..hhhhhhhh..','.hhhhhhhhhh.','.hhhhhhhhhh.','.hhsssssshh.','.hssssssssh.','.hsessssesh.','.ssessssess.','..sssmmsss..','...ssssss...'];
  const BODY=['..cccccccc..','.cccccccccc.','.cccccccccc.','..cccccccc..','..pppppppp..','..pppppppp..','..ppp..ppp..','..ppp..ppp..','..kkk..kkk..'];
  let man=grid(HEAD,0,0,{h,s,e:k,m:'#B8604A'})+grid(BODY,0,10,{c,p,k});
  man+=R(2,-1,8,4,'#1D4438')+R(1,2,10,1,'#DDAA35')+R(1,3,11,1,'#14312A')+R(5,0,2,1,'#DDAA35');
  /* 手臂往上、手指圈成兩個圓（望遠鏡） */
  const o='#8A5634';
  man+=R(-1,8,2,4,c)+R(11,8,2,4,c)+R(-1,6,2,2,s)+R(11,6,2,2,s);
  man+=[1,7].map(x=>R(x,4,4,1,o)+R(x,8,4,1,o)+R(x,5,1,3,o)+R(x+3,5,1,3,o)+R(x+1,5,2,3,'#FFFEFA')).join('');
  man+=R(1,5,1,3,s)+R(10,5,1,3,s)+R(5,6,2,1,o);
  man+=R(2,6,1,1,k)+R(9,6,1,1,k);
  man+=R(2,6,1,1,'#FFFEFA','lid')+R(9,6,1,1,'#FFFEFA','lid');
  man+=R(3,11,1,1,'#DDAA35')+R(4,12,1,1,'#DDAA35')+R(6,13,5,3,'#DDAA35')+R(8,14,1,1,'#FFFEFA');
  /* 小道具 */
  const warn=grid(['....k....','...kyk...','...kyk...','..kyky k..'.replace(' ',''),'..kykyk..','.kyykyyk.','.kyyyyyk.','kyyykyyyk','kkkkkkkkk'],0,0,{k:'#1D1D22',y:'#F5E04A'});
  const card=grid(['kkkkkkkkk','kwwrrrwwk','kwrwwwrwk','kwwwwwrwk','kwwwrrwwk','kwwwrwwwk','kwwwwwwwk','kwwwrwwwk','kkkkkkkkk'],0,0,{k:'#3A1F18',w:'#FBF5E8',r:'#6B2418'});
  const back=grid(['kkkkkkkkk','kwwwwwwwk','kwwwwwwwk','kwwwwwwwk','kwwwwwwwk','kwwwwwwwk','kwwwwwwwk','kwwwwwwwk','kkkkkkkkk'],0,0,{k:'#3A1F18',w:'#FBF5E8'});
  const folder=grid(['yyyy......','yooooyyyyy','yooooooooy','yooooooooy','yooooooooy','yyyyyyyyyy'],0,0,{y:'#B8862B',o:'#F2C85B'})+grid(['.bbb.','b...b','b...b','.bbb.'],3,1,{b:'#3F73C6'})+R(7,5,2,1,'#3F73C6')+R(8,6,2,1,'#3F73C6');
  const arrow=i=>`<g class="sc-ar" style="animation-delay:${i*.25}s">${grid(['k....','kk...','k.k..','k..k.','k.k..','kk...','k....'],0,0,{k:'#1D1D22'})}</g>`;
  return `<svg class="px scout" viewBox="-3 -2 67 58" role="img" aria-label="投票章小郵差用手比成望遠鏡，在放大鏡裡仔細看">
  <g class="sc-lens">${glass}<g class="sc-glint">${R(12,10,2,6,'#FFFFFF')+R(14,8,2,3,'#FFFFFF')}</g>${ring}${handle}</g>
  <g class="sc-card" transform="translate(48 0) scale(1.3)"><g transform="translate(-3 3)">${back}</g><g transform="translate(-1.5 1.5)">${back}</g><g class="sc-q">${card}</g></g>
  <g class="sc-man" transform="translate(17 14) scale(1.75)">${man}</g>
  <g class="sc-warn" transform="translate(0 30) scale(1.5)">${warn}</g>
  <g class="sc-fold" transform="translate(40 36) scale(1.3)">${folder}</g>
  <g transform="translate(9 47)">${arrow(0)}<g transform="translate(5 0)">${arrow(1)}</g><g transform="translate(10 0)">${arrow(2)}</g></g>
  </svg>`;
};
document.querySelectorAll('[data-scout]').forEach(el=>{el.innerHTML=window.pxScout()});

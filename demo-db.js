/* Demo data layer: stands in for the database client the original site used.
   Everything is made up, and whatever a visitor adds stays in their own browser. */
(function(){
const KEY='flea-demo-v1';
const G=[['🎒','데일리 백팩 20L',59000,20000,'#dfe8f3','몇 번 안 멘 백팩이에요'],['☕','핸드드립 세트',42000,12000,'#f1e4d6','드리퍼, 서버, 필터까지 한 번에'],['📚','에세이 3권 묶음',45000,6000,'#e4eedd','깨끗하게 읽었어요'],['🎧','무선 헤드폰',89000,35000,'#e6e2f2','케이스 포함'],['🧸','곰 인형',18000,3000,'#f6e3e0','새것 같아요'],['🪴','작은 화분',null,0,'#ddeee4','잘 키워 주실 분께 드려요'],['🧣','겨울 머플러',32000,8000,'#f3dfe3','선물 받고 한 번 착용'],['⌨️','미니 키보드',54000,18000,'#e3e6ea','저소음이에요'],['🕯️','캔들 2개',24000,5000,'#f5ecd6','새 상품'],['🎲','보드게임',38000,10000,'#dfeaf0','구성품 모두 있어요']];
const S=['김플코','박마켓','이나눔'],WHO=['최찜','정하트','한구경','오플코','유연말','서파티'],NL=[6,4,3,2,2,1,1,0,0,0];
const uuid=n=>'00000000-0000-4000-8000-'+String(n).padStart(12,'0'),at=n=>new Date(Date.UTC(2026,11,9,1,n)).toISOString();
const newId=()=>'xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx'.replace(/x/g,()=>Math.floor(Math.random()*16).toString(16));
function seed(){
  const items=G.map((g,i)=>({id:uuid(i+1),owner:uuid(900+i%3),seller:S[i%3],name:g[1],note:g[5],orig:g[2],price:g[3],price_text:'',image_path:'demo/'+i,extra_paths:i<2?['demo/'+i+'b','demo/'+i+'c']:[],created_at:at(i)}));
  const likes=[];NL.forEach((n,i)=>{for(let j=0;j<n;j++)likes.push({item_id:uuid(i+1),owner:uuid(500+j),liker:WHO[j],created_at:at(20+j)})});
  const notes=[[1,500,WHO[0],'노트북도 들어가나요?'],[1,900,S[0],'네, 14인치까지 들어가요!'],[2,501,WHO[1],'필터는 몇 장 남았나요?'],[3,502,WHO[2],'책 제목이 궁금해요']].map((n,k)=>({id:k+1,item_id:uuid(n[0]),owner:uuid(n[1]),author:n[2],body:n[3],created_at:at(30+k)}));
  return{me:newId(),t:{items,likes,notes,config:[{id:1,phase:'open'}],booth_posts:[]},files:{}}}
let D=null;try{D=JSON.parse(localStorage.getItem(KEY))}catch(e){}
if(!D||!D.t)D=seed();
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(D))}catch(e){}}; // storage full: keep going in memory
save();
const pic=p=>{const m=p.match(/^demo\/(\d+)([bc]?)$/);if(!m)return'';
  const g=G[+m[1]],v=m[2],r=v==='b'?-14:v==='c'?12:0,s=v==='b'?300:v==='c'?520:400;
  return'data:image/svg+xml;charset=utf-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="800" height="800"><rect width="800" height="800" fill="'+g[4]+'"/><text x="400" y="400" dy=".35em" font-size="'+s+'" text-anchor="middle" transform="rotate('+r+' 400 400)">'+g[0]+'</text></svg>').replace(/[()']/g,c=>'%'+c.charCodeAt(0).toString(16))};
function from(t){
  let op='select',val=null,one=false,max=0,ord=null;const w=[];
  const hit=r=>w.every(([k,v])=>r[k]===v);
  const run=()=>{const T=D.t[t]||(D.t[t]=[]);
    if(op==='insert'){(Array.isArray(val)?val:[val]).forEach(v=>{
      const r=Object.assign({id:t==='items'||t==='booth_posts'?newId():Date.now()+Math.random(),owner:D.me,created_at:new Date().toISOString()},v);
      if(t==='likes'&&T.some(x=>x.item_id===r.item_id&&x.owner===r.owner))return;T.push(r)});
      save();return{data:null,error:null}}
    if(op==='update'){T.filter(hit).forEach(r=>Object.assign(r,val));save();return{data:null,error:null}}
    if(op==='delete'){const gone=T.filter(hit).map(r=>r.id);D.t[t]=T.filter(r=>!hit(r));
      if(t==='items')['likes','notes'].forEach(k=>{D.t[k]=D.t[k].filter(r=>!gone.includes(r.item_id))});
      save();return{data:null,error:null}}
    let R=T.filter(hit).map(r=>({...r}));
    if(ord)R.sort((a,b)=>(a[ord[0]]<b[ord[0]]?-1:a[ord[0]]>b[ord[0]]?1:0)*(ord[1]?1:-1));
    if(max)R=R.slice(0,max);
    return{data:one?R[0]||null:R,error:null}};
  const q={select:()=>q,insert:v=>(op='insert',val=v,q),update:v=>(op='update',val=v,q),delete:()=>(op='delete',q),
    eq:(k,v)=>(w.push([k,v]),q),order:(k,o)=>(ord=[k,!o||o.ascending!==false],q),limit:n=>(max=n,q),maybeSingle:()=>(one=true,q),
    then:(a,b)=>Promise.resolve().then(run).then(a,b)};
  return q}
const files={
  upload:(p,blob)=>new Promise(ok=>{const f=new FileReader();f.onload=()=>{D.files[p]=f.result;save();ok({data:{path:p},error:null})};f.onerror=()=>ok({data:null,error:{message:'read'}});f.readAsDataURL(blob)}),
  remove:async ps=>{ps.forEach(p=>delete D.files[p]);save();return{error:null}},
  getPublicUrl:p=>({data:{publicUrl:D.files[p]||pic(String(p))}})};
const session=()=>({user:{id:D.me}});
window.demoDb={createClient:()=>({from,storage:{from:()=>files},rpc:async()=>({data:false,error:null}),
  auth:{getSession:async()=>({data:{session:session()}}),signInAnonymously:async()=>({data:{session:session()},error:null})},
  channel:()=>{const c={on:()=>c,subscribe:()=>c};return c}})};
})();

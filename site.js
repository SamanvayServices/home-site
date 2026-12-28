{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const menu=$('#menu'),nav=$('nav');
menu.addEventListener('click',()=>menu.setAttribute('aria-expanded',nav.classList.toggle('open')));
const shut=()=>{nav.classList.remove('open');menu.setAttribute('aria-expanded',false);$$('nav details').forEach(d=>d.open=false)};
document.addEventListener('click',e=>{if(e.target.closest('nav a')||!e.target.closest('header'))shut()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')shut()});
$$('nav details').forEach(d=>d.addEventListener('toggle',()=>{if(d.open)$$('nav details').forEach(o=>{if(o!==d)o.open=false})}));

$$('.car').forEach(car=>{
  const t=$('.track',car),n=t.children.length,out=$('.ctl span',car);
  const step=()=>n>1?t.children[1].offsetLeft-t.children[0].offsetLeft:1;
  const end=()=>t.scrollLeft+t.clientWidth>=t.scrollWidth-4;
  const at=()=>Math.round(t.scrollLeft/step());
  const go=d=>{let i=at()+d;if(d>0&&end())i=0;if(i<0)i=n-1;t.scrollTo({left:i*step()})};
  const show=()=>{if(out&&t.clientWidth)out.textContent=(at()+1)+' of '+n};
  $$('.ctl button',car).forEach((b,i)=>b.addEventListener('click',()=>go(i?1:-1)));
  t.addEventListener('keydown',e=>{const d={ArrowLeft:-1,ArrowRight:1}[e.key];if(d&&e.target===t){e.preventDefault();go(d)}});
  t.addEventListener('scroll',show,{passive:true});
  const fit=()=>{if(t.clientWidth)$('.ctl',car).hidden=t.scrollWidth<=t.clientWidth+4};
  const size=new ResizeObserver(fit);size.observe(t);
});

/* enquiry links carry their topic to the form on the next page */
const sel=$$('select.topic');
const setTopic=v=>{if(v)sel.forEach(t=>{if([...t.options].some(o=>o.value===v))t.value=v})};
document.addEventListener('click',e=>{const a=e.target.closest('[data-t]');if(!a)return;try{sessionStorage.setItem('topic',a.dataset.t)}catch{}setTopic(a.dataset.t)});
try{setTopic(sessionStorage.getItem('topic'));if(sel.length)sessionStorage.removeItem('topic')}catch{}

/* Forms post to send.php. Where that cannot run, the visitor gets a ready message to send. */
$$('form.ask').forEach(form=>{
  const box=form.parentNode,f=n=>form.elements[n],v=n=>f(n)?f(n).value.trim():'';
  const err=$('.err',form),btn=$('button',form),done=$('.done',box),fail=$('.fail',box),copy=$('.copy',box);
  form.addEventListener('submit',async e=>{
    e.preventDefault();
    const miss=!v('name')?['name','Enter your name.']:v('phone').replace(/\D/g,'').length<10?['phone','Enter a phone number with at least 10 digits.']:v('email')&&!/^\S+@\S+\.\S+$/.test(v('email'))?['email','Check the email address, or leave it blank.']:!f('consent').checked?['consent','Tick the box so that we may contact you.']:null;
    err.textContent=miss?miss[1]:'';
    if(miss){f(miss[0]).focus();return}
    const label=btn.textContent;btn.disabled=true;btn.textContent='Sending';
    let ok=false;
    try{const r=await fetch('send.php',{method:'POST',body:new FormData(form)});ok=r.ok&&(await r.json()).ok===true}catch{}
    btn.disabled=false;btn.textContent=label;
    if(ok){form.reset();form.hidden=true;fail.hidden=true;done.hidden=false;done.focus();return}
    const kind=form.dataset.kind;
    const txt=[kind,'','Name: '+v('name'),'Phone: '+v('phone'),v('email')&&'Email: '+v('email'),'Regarding: '+v('topic'),v('time')&&'Best time: '+v('time'),v('message')&&'\n'+v('message')].filter((x,i)=>x||i===1).join('\n');
    $('.out',box).textContent=txt;
    $('.mail',box).href='mailto:customer.samanvay@gmail.com?subject='+encodeURIComponent(kind+': '+v('topic'))+'&body='+encodeURIComponent(txt);
    fail.hidden=false;fail.focus();
  });
  copy.addEventListener('click',async()=>{try{await navigator.clipboard.writeText($('.out',box).textContent);copy.textContent='Copied'}catch{copy.textContent='Select the text to copy'}setTimeout(()=>copy.textContent='Copy message',2500)});
});

const amt=$('#amt');
if(amt){
  const f=n=>'₹'+Math.round(n).toLocaleString('en-IN'),ids=['amt','rate','yrs'];
  const calc=()=>{
    const lim=(i)=>{const e=$('#'+i);return Math.min(+e.max,Math.max(+e.min,+e.value||+e.min))};
    const P=lim('amt'),r=lim('rate')/1200,n=lim('yrs')*12;
    const g=(1+r)**n,emi=P*r*g/(g-1),tot=emi*n;
    $('#emi').textContent=f(emi);$('#oP').textContent=f(P);$('#oI').textContent=f(tot-P);$('#oT').textContent=f(tot);$('#pb').style.width=(P/tot*100)+'%';
  };
  ids.forEach(i=>{const a=$('#'+i),b=$('#'+i+'R');a.addEventListener('input',()=>{b.value=a.value;calc()});b.addEventListener('input',()=>{a.value=b.value;calc()});a.addEventListener('change',()=>{a.value=Math.min(+a.max,Math.max(+a.min,+a.value||+a.min));b.value=a.value;calc()})});
  calc();
}
}

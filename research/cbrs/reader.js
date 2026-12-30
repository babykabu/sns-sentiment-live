'use strict';
const get = id => document.getElementById(id);
const meter = document.querySelector('#progress i');
function progress(){
  const end = Math.max(1,document.documentElement.scrollHeight-window.innerHeight);
  meter.style.transform = 'scaleX('+ Math.max(0,Math.min(1,window.scrollY/end)) +')';
}
window.addEventListener('scroll',progress,{passive:true});
window.addEventListener('resize',progress);
window.addEventListener('load',progress);
progress();
document.querySelector('a[href="#contents"]').addEventListener('click',()=>{get('contents').open=true});
const years = get('years');
function calculate(){
  const n=Number(years.value), annual=1500/n;
  get('yearsText').textContent=n;
  years.setAttribute('aria-valuetext',n+'年');
  get('amount').textContent=annual;
  get('cost').style.width=(annual/750*100)+'%';
  get('diff').textContent=n===2?'最初の2年間で全額を費用に計上します。':'2年償却と比べると、最初の2年間は毎年'+(750-annual)+'億円ずつ費用が少なくなります。';
}
calculate(); years.addEventListener('input', calculate);
get('life').hidden=false;
if(location.hash==='#life')get('life').scrollIntoView();
const modal=document.querySelector('dialog');
if(typeof modal.showModal==='function'){
 const target=modal.querySelector('img');
 modal.querySelector('button').addEventListener('click',()=>modal.close());
 modal.addEventListener('click',e=>{if(e.target===modal)modal.close()});
 document.querySelectorAll('figure.diagram img').forEach(img=>{
  const open=document.createElement('button');
  open.type='button';open.className='zoom';open.setAttribute('aria-label','図を拡大　'+img.alt);
  img.replaceWith(open);open.append(img);
  open.addEventListener('click',()=>{
   target.src=img.src;target.alt=img.alt;modal.showModal();
   target.parentElement.scrollLeft=0;
  });
 });
}

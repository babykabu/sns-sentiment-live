(function runLab(){
'use strict';
const $=id=>document.getElementById(id), panel=$('stage'), list=$('outline'), num=n=>n.toLocaleString('ja-JP'), pad=n=>String(n).padStart(2,'0');
const topics=[
 ['AIの待ち時間','AIを速くするなら、どっち？','セレブラスは、データを計算回路のすぐ近くに置きます。計算だけを速くした場合と、下のボタンで比べてみましょう。','仕組みの例','part34'],
 ['44GBの壁','1枚のチップに、全部入る？','セレブラスの巨大チップが手元に置けるデータは44GB。AIが覚えた数字（重み）の個数を変えて、何枚分の容量が必要か試してみましょう。','容量の計算例','part199'],
 ['売上の変化','機器の売上が減っても、増収？','セレブラスには、機械を売る商売と、自社の機械を使ってもらう商売があります。1年前と切り替えると、何が伸びたでしょう？','実績 · 米国会計基準','part283'],
 ['契約の遅れ','遅れた分は、あとで稼げる？','OpenAI向けの契約の一部を、仮に365日間とします。施設の工事が遅れたら、サービスを提供できる期間はどう変わるでしょう。','契約条件を使った例','part319'],
 ['赤字と現金','赤字は小さく見えるのに、なぜ？','経営陣の見る採算と、実際のお金の出入り。数字を切り替えて、何を数えているのか見比べてください。','決算の実績','part374'],
 ['設備の寿命','同じ機械で、なぜ利益が変わる？','1,500億円の設備を買ったとします。使う予定の年数を変えるだけで、1年目の費用はどう変わるでしょう。','定額償却の例','part539'],
 ['105ドルの判断','105ドルまで下がった。どうする？','2026年12月28日時点で、私が待ちたい価格帯は100〜110ドル。株価は105ドルのまま、下がった理由を切り替えてください。','仮のニュース','strategy'],
 ['理解度チェック','最後に、3問だけ。','迷ったら、何度でも選び直せます。理由まで納得できたら次へ進みましょう。','振り返り','part751']
];
const state={step:0,selected:[0,0,0,0,0,4,0],seen:new Set(),quiz:0,answers:[],attempts:[],finished:false};
const quiz=[
 ['契約の一部で供給が90日遅れた。契約はどうなる？',['全契約が自動的に終了する','条件次第で、双方が該当部分を打ち切れる','期限が90日延びる'],1,'90日経過時に所定の供給不足が続いていれば、双方に該当部分の解約権が生じます。自動的に全契約が終わるわけではありません。',3],
 ['待機中にも約80％の電力を使った。何が分かる？',['機械は2年以内に壊れる','電気代は必ずGPUの4倍になる','その測定条件で、CS-3全体の待機電力が高かった'],2,'約80％はCS-3全体の設計電力に対する比率。GPU側とは測定範囲が違い、耐用年数や電気代の倍率は決められません。',5],
 ['同じ105ドル。供給の遅れがさらに拡大したら？',['契約への影響と回収見通しを確認する','希望価格に入ったので自動的に買う','週足の買いサインだけで判断する'],0,'私なら、残りの契約期間と実際に稼げる金額が変わっていないかを先に見ます。価格だけでは、買いたい理由が残っているか分かりません。',6]
];
const el=(cls,txt)=>`<div class="${cls}">${txt}</div>`;
const note=s=>`<small>${s}</small>`;
const call=(n,unit='')=>`<div class="big">${n}<sub> ${unit}</sub></div>`;
const pair=(a,b)=>el('pair',`<div>${a}</div><div style="text-align:right">${b}</div>`);
const meter=(a,b=0,txt='',right='',c='gold')=>`<div class="meter" aria-hidden="true"><i style="width:${a}%">${txt}</i><i class="${c}" style="width:${b}%">${right}</i></div>`;
const group=(items,values=items.map((_,i)=>i),columns=items.length)=>`<div class="grid" style="--n:${columns}">${items.map((x,j)=>`<button data-set="${values[j]}" aria-pressed="${values[j]===state.selected[state.step]}">${x}</button>`).join('')}</div>`;
const slide=(title,min,max,unit)=>`<label class="rangeLabel" for="dial">${title}<span id="readout" class="readout"></span></label><input type="range" id="dial" class="range" min="${min}" max="${max}" value="${state.selected[state.step]}" step="1" aria-valuetext="${state.selected[state.step]}${unit}">`;
function basic(scene,control,tip,ref){
 return `<div class="scene" id="visual">${scene}</div>${control}<div class="tip" id="feedback" aria-live="polite">${tip}</div><p class="ref">${ref}</p>`;
}
function circuit(mode){
 const near=mode===2,mx=near?245:55,cx=385,start=mx+44,end=cx-47;
 const dots=Array.from({length:6},(_,j)=>`<rect x="${cx-28+j*10}" y="23" width="5" height="13" rx="1" fill="#74cebc"/><rect x="${cx-28+j*10}" y="101" width="5" height="13" rx="1" fill="#74cebc"/>`).join('');
 const pack=Array.from({length:4},(_,j)=>`<rect x="${mx-38}" y="${74-j*13}" width="76" height="22" rx="5" fill="${j===3?'#ffcf70':'#be6c30'}" stroke="#352f2a" stroke-width="2"/><path d="M${mx-31} ${89-j*13}h62" stroke="#ffe09b" stroke-width="2" opacity=".72"/>`).join('');
 const pipes=[51,68,85].map((y,i)=>`<path d="M${start} ${y}H${end}" stroke="#6a94a2" stroke-width="2" stroke-dasharray="4 4"/><path d="M${end-5} ${y-4}l6 4-6 4" fill="none" stroke="#aac2d0" stroke-width="2"/><circle cx="${start+(end-start)*(.25+i*.2)}" cy="${y}" r="4.6" fill="#ffcd60" data-dot="${i}"/>`).join('');
 const cores=Array.from({length:9},(_,i)=>`<rect x="${cx-25+i%3*18}" y="${43+Math.floor(i/3)*18}" width="14" height="14" rx="2.5" fill="${i===4?'#e0fff8':'#86f5d7'}"/>`).join('');
 return `<svg class="diagram-svg" viewBox="0 0 444 143" role="img" aria-label="メモリから計算回路にデータが移動する模式図"><g font-family="system-ui,sans-serif" font-size="16" text-anchor="middle" font-weight="700" fill="#e5f4f9">${near?'<rect x="190" y="9" width="249" height="130" rx="14" fill="#174d58" stroke="#6ed6c0" stroke-dasharray="5 4"/><text x="89" y="63" fill="#85f3d6">同じチップの</text><text x="89" y="86" fill="#85f3d6">中に置く →</text>':'<text x="219" y="34" fill="#ffda88">データの移動</text>'}${pipes}${pack}${dots}<rect x="344" y="31" width="82" height="74" rx="10" fill="#195a61" stroke="#80e7d8" stroke-width="2"/>${cores}<text x="${mx}" y="130">メモリ</text><text x="385" y="131">計算回路</text></g></svg>`;
}
function wait(){
 const mode=state.selected[0],delay=mode===2?20:80,calc=mode===1?10:20;
 let tip=['<b>100のうち80は待ち時間。</b> 計算回路の仕事は残り20だけです。まず「計算を2倍速」を押してください。','<b>2倍速でも、全体は10％しか短くならない。</b> 計算は20から10に減っても、待ち時間は80のままです。次は「メモリを近くに」を試してみてください。','<b>この例では、待ち時間を減らすと全体が60％短縮。</b> セレブラスは計算回路のすぐそばに高速メモリを置きます。ところが置ける量には限りがあります。'][mode];
 const res=pair(note('仕事が終わるまでの時間')+call(delay+calc,'/ 100'),`<div class="honey">${mode?100-delay-calc+'％短縮':'変更前'}</div>`)+circuit(mode)+meter(delay,calc,'','','') .replace('class=""','class="mintbg"').replace('<i style','<i class="gold" style')+el('legend',`<span class="honey">データ待ち ${delay}</span><span class="mint">計算 ${calc}</span>`);
 return basic(res,group(['変更前','計算を2倍速','メモリを近くに']),tip,'変更前の時間を100とし、転送と計算を順番に行う例です。実機の速度差ではありません。');
}
function capacity(){
 const i=state.selected[1],size=[14,140,2000][i],n=Math.ceil(size/44);
 const cells=Array.from({length:48},(_,k)=>`<div><i style="width:${Math.min(1,Math.max(0,size/44-k))*100}%"></i></div>`).join('');
 return basic(pair(note('重みの容量')+call(num(size),'GB'),note('44GB換算で最低')+call(n,'枚分'))+`<div class="chipset" aria-hidden="true">${cells}</div>`+note('1マスがチップ1枚分の44GB。緑はデータが入る部分です。'),group(['70億個','700億個','1兆個']),[
 '<b>70億個 × 2バイトで14GB。</b> 重みだけなら収まります。次は数字の個数を10倍にしてみましょう。',
 '<b>140GBを3枚には入れられません。</b> 3枚で132GB。あと8GB分が必要です。実際にJais 2の推論では複数台に分けています。',
 '<b>1兆個なら約2,000GB。</b> チップ内で毎秒21PBをやり取りできても、入る量は1枚44GB。速さと容量は別の話です。'
 ][i],'重み1個＝2バイト、1GB＝10億バイトの単純計算。作業領域や通信、分割方法を除いた容量上の下限で、実機の必要台数とは異なります。');
}
function sales(){
 const y=state.selected[2],a=y?6890:9680,b=y?14190:3890,t=a+b,p=Math.round(100*b/t);
 return basic(pair(note(`${2025+y}年7〜9月の全社売上`)+call(num(t),'万ドル'),note('クラウド等の割合')+call(p,'％'))+`<hr>`+el('legend',`<span class="mint">機器販売</span>${num(a)} 万ドル`)+meter(a/150)+el('legend',`<span class="honey">クラウド・その他</span>${num(b)} 万ドル`)+meter(0,b/150)+note('棒の右端はどちらも1億5,000万ドル'),group(['2025年 7〜9月','2026年 7〜9月']),y?'<b>機器は2,790万ドル減。クラウド等は1億300万ドル増。</b> 差し引きで全体は7,510万ドル伸びました。自前の設備を動かすほど、電気代や故障の負担も自社に残ります。':'<b>1年前は機器販売が約7割。</b> このときは、機械を売ってお客さんに渡すことで大半を稼いでいました。翌年と比べてみましょう。','米国会計基準（GAAP）。機器とクラウド・その他サービスを同じ物差しで比較。金額は表示単位で丸めています。');
}
function delay(){
 return basic(pair(note('提供できる期間')+call('<span id="left"></span>','日'),note('短くなる期間')+call('<span id="lost" class="honey"></span>','日'))+`<hr>${el('legend','<span class="mint">提供期間</span><span style="color:#ffa895">遅れた日数</span>')}<div class="meter"><i id="remaining"></i><i class="pink" id="missed"></i></div><div id="clause" class="news line"></div>`+note('例では供給不足が解消されず、免責も適用されないと仮定。'),slide('契約で定めた日からの遅れ',0,120,'日')+group(['0日','1日','30日','90日'],[0,1,30,90]),'','365日間は説明用の仮定です。実際の契約では遅れた対象部分に適用。全社の契約残高261億ドル全体から日割りでは引けません。');
}
function income(){
 const i=state.selected[4];
 return basic([pair(note('2026年7〜9月 · 営業損失')+call('2億2,410','万ドル'),note('粗利率')+call(20,'％'))+'<hr>'+note('売上高 2億1,080万ドル')+el('news','人件費や株式報酬を含む、会計上の赤字。'),pair(note('2026年7〜9月 · Core営業損失')+call('3,310','万ドル'),note('Core粗利率')+call(41,'％'))+'<hr>'+note('Core売上高 2億3,090万ドル')+el('news','会社が特定の費用や収益を調整した後の赤字。'),note('2026年1〜9月 · 営業活動と設備取得による流出')+call('14億3,500','万ドル')+meter(38890/1435,104610/1435)+el('legend','<span class="mint">営業活動 3億8,890万ドル</span><span class="honey">設備取得 10億4,610万ドル</span>')][i],group(['会計上の赤字','会社の調整後','現金の流出']),['<b>売上を超える営業赤字。</b> ここには株式で渡す報酬など、今すぐ現金が出ていかない費用も入ります。','<b>同じ3カ月でも差は約1億9,100万ドル。</b> 株式報酬や顧客向け新株予約権などの扱いが変わります。調整後でも赤字で、株式の希薄化にも注意が必要です。','<b>ここだけ9カ月の累計です。</b> 設備を買うと現金は先に出ます。資金調達などは含めていないので、現金残高の減少額とは違います。'][i],'2026年7〜9月期の決算資料。Coreは会社独自の調整指標。現金の項目は1〜9月累計で、四半期の営業損失とは直接比較できません。');
}
function life(){
 return basic(pair(note('毎年の費用')+call('<span id="expense" class="honey"></span>','億円'),note('購入時に払う金額')+call('1,500','億円'))+'<div class="bars">'+[1,2,3,4,5].map(x=>`<div id="year${x}"></div>`).join('')+'</div>'+el('ticks',[1,2,3,4,5].map(n=>`<span>${n}年目</span>`).join(''))+note('棒の合計は変わらず、1,500億円。'),slide('使う予定の年数',2,5,'年')+group(['2年','3年','4年','5年'],[2,3,4,5]),'','残存価値ゼロ、定額法で年初から使用する例。実際の耐久性は別途検証が必要です。待機電力の測定だけで寿命は分かりません。')+('<details class="evidence"><summary>待機中も約80％。これで寿命が分かる？</summary><p>測定されたのはCS-3全体の待機電力です。設計電力の約80％という数字は、故障率でも寿命でもありません。GPU側は測った範囲も違います。寿命を知るには、実際に使った年数や交換履歴が必要です。</p><a href="#part461">論文と会社の説明を読む ↗</a></details>');
}
function decision(){
 const i=state.selected[6];
 return basic(pair(note('仮の株価')+call('105','ドル'),note('私の検討範囲')+el('news','100〜110ドル'))+'<hr>'+el('news',i?'供給がさらに遅れ、契約の一部を打ち切られる懸念が強まった。':'AI関連株がそろって下落。セレブラスの供給の遅れは縮まり、クラウドの採算も改善。'),group(['市場全体が下落','会社に悪材料']),i?'<b>私はいったん見送ります。</b> 株価と一緒に、設備で稼げる日数まで減るかもしれません。値引きや解約がどの部分に及ぶのかを確認します。':'<b>私は反発を待ちます。</b> 安値を更新しなくなり、終値で110ドルを取り戻すようなら、中期保有を検討します。同じ105ドルでも、右のケースならどうでしょう？','いずれも仮定です。2026年12月24日終値131.31ドルを踏まえた筆者の考え方で、売買の推奨ではありません。');
}
function quizPage(){
 if(state.finished){
  const count=state.attempts.filter((v,i)=>v===quiz[i][2]).length;
  return `<div class="scene"><small>最初の回答で正解した数</small>${call(count,'/ 3 問')}<hr><div class="news">これで3問とも正解です。</div></div>`+[
   ['速くできる？','データの待ち時間は縮められても、44GBの容量には限りがある。'],
   ['稼げる？','機械を自分で持つと、動かせない日も買い替え費用も自分が負担する。'],
   ['買いたい？','同じ105ドルでも、設備投資を回収できる見込みが変わったかを確かめる。']
  ].map(([h,p])=>el('step',`<b>${h}</b><p>${p}</p>`)).join('')+`<a class="notejump" href="https://note.com/baby_kabu_page/n/nc538e36153e6">♡　noteに戻ってスキを押す</a><p class="ref">noteで記事が公開されたら、移動先で♡をタップしてください。</p>`;
 }
 const j=state.quiz,[q,opts,ok,why,part]=quiz[j],ans=state.answers[j];
 return `<div class="scene">${note(`問題 ${j+1} / 3`)}<div class="news line">${q}</div></div><div class="answers">${opts.map((o,i)=>`<button data-answer="${i}" aria-pressed="${ans===i}" class="${i===ok?'yes':'no'}">${'ABC'[i]}　${o}</button>`).join('')}</div><div id="why" aria-live="polite">${ans===undefined?'':el('tip',`<b>${ans===ok?'正解！':'惜しい！ もう一度選んでみましょう。'}</b> ${why}`)}</div>${j===1?'<a class="toText" href="#part461">待機電力の測定条件を読む ↗</a>':'<button class="toText" data-go="'+part+'">関連する実験に戻る ↗</button>'}`;
}
function update(n){
 let s=state.step;
 state.selected[s]=n;
 if($('dial')){
 $('dial').value=n;
 $('readout').textContent=n+(s===3?'日':'年');
 $('dial').setAttribute('aria-valuetext',$('readout').textContent);
 panel.querySelectorAll('[data-set]').forEach(btn=>btn.setAttribute('aria-pressed',Number(btn.dataset.set)===n));
 }
 if(s===3){
 $('left').textContent=365-n;$('lost').textContent=n;
 $('remaining').style.width=(365-n)*100/365+'%';$('missed').style.width=n*100/365+'%';
 $('clause').textContent=n>=90?'該当部分の解約が可能に':n>=30?'契約期間の短縮に加え、値引きも':n?'契約の終わりは延びない':'予定どおりスタート';
 $('feedback').innerHTML=n>=90?'<b>双方に解約を選ぶ権利が生じます。</b> 該当部分が自動的に終わるわけではありません。上の日数は契約を継続した場合です。':n>=30?'<b>所定の日から30日が経過。</b> 免責されない供給不足が続くと、その後の請求から差し引く値引きも発生します。':n?`<b>${n}日遅れると、稼げる期間も${n}日短くなります。</b> 遅れた日数を契約の最後に足せません。次は30日まで動かしてみましょう。`:'<b>まず1日だけ遅らせてみましょう。</b> 契約の終わりを後ろにずらせるかどうかで、稼げる日数が変わります。';
 }
 if(s===5){
 const v=1500/n;
 $('expense').textContent=v;
 for(let i=1;i<=5;i++){let bar=$('year'+i);bar.style.height=(i<=n?v/750*100:0)+'%';bar.textContent=i<=n?v:''}
 $('feedback').innerHTML=n===2?'<b>年750億円を2年間。</b> ここから4年に変えて、毎年の費用と購入時に支払う金額を比べてください。':`<b>2年償却と比べ、最初の2年間は年${750-v}億円ずつ費用が減ります。</b> 他の条件が同じならその分だけ営業利益が増えますが、購入時の支払額は同じです。`;
 }
}
let animations=[];
function moveDots(){
 animations.forEach(a=>a.cancel());animations=[];
 if(state.step!==0||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 panel.querySelectorAll('[data-dot]').forEach((d,i)=>{
 if(!d.animate)return;
 const near=state.selected[0]===2,start=near?289:99,end=338;
 const x=+d.getAttribute('cx'),duration=near?440:1650;
 animations.push(d.animate([{transform:`translateX(${start-x}px)`},{transform:`translateX(${end-x}px)`}],{duration,delay:110*i,iterations:near?8:2,easing:'linear'}));
 });
}
function paint(reset=true){
 let s=state.step,[name,title,lead,tag,anchor]=topics[s];state.seen.add(s);
 $('counter').textContent=state.seen.size+' / 8';
 list.innerHTML=topics.map((t,i)=>`<button data-go="${i}" ${i===s?'aria-current="step"':''}><span>${pad(i+1)}</span>${t[0]}<i>${state.seen.has(i)&&i!==s?'✓':''}</i></button>`).join('');
 const last=s===7,done=last&&state.finished;
 const next=last?(done?'もう一度挑戦':state.answers[state.quiz]===quiz[state.quiz][2]?(state.quiz===2?'結果を見る →':'次の問題 →'):''):`次へ　${topics[s+1][0]} →`;
 const inside=[wait,capacity,sales,delay,income,life,decision,quizPage][s]();
 panel.innerHTML=`<div class="kicker"><span>${pad(s+1)} / 08　${name}</span><small>${tag}</small></div><div class="rail"><div style="width:${(s+1)*12.5}%"></div></div><h1 id="question" tabindex="-1">${done?'セレブラスを見る、3つの問い':title}</h1><p class="lead">${done?'次の決算でも、技術からお金の流れまでをたどってみてください。':lead}</p>${inside}<div class="navrow">${s>0?`<button class="prev" data-go="${s-1}">← 前へ</button>`:'<span></span>'}<a class="toText" href="#${anchor}">${done?'まとめを読む':'本文で深掘り'}</a>${next?`<button class="next" data-next>${next}</button>`:'<span></span>'}</div>`;
 if([3,5].includes(s))update(state.selected[s]);
 moveDots();
 if(reset){window.scrollTo(0,0);$('question').focus({preventScroll:true})}
}
function menu(open){$('sidenav').classList.toggle('open',open);$('toggle').setAttribute('aria-expanded',open);$('toggle').textContent=open?'閉じる ×':'目次 ☰'}
function route(){
 const m=location.hash.match(/^#lesson([1-8])$/);
 const lab=!!m||!location.hash;
 document.body.classList.toggle('learning',lab);menu(false);
 if(lab){state.step=m?Number(m[1])-1:0;paint()}
 else{
  animations.forEach(a=>a.cancel());animations=[];
  const el=$(location.hash.slice(1));if(el)requestAnimationFrame(()=>el.scrollIntoView({block:'start'}));
 }
}
function go(i){menu(false);state.step=i;history.pushState(null,'','#lesson'+(i+1));route()}
$('toggle').onclick=() => menu(!$('sidenav').classList.contains('open'));
$('toLab').onclick=()=>go(state.step);
$('lab').addEventListener('input',e=>{if(e.target.id==='dial')update(+e.target.value)});
$('lab').addEventListener('click',e=>{
 const t=e.target.closest('button');
 if(!t)return;
 const d=t.dataset;
 if('go' in d)go(+d.go);
 if('set'in d){
  if([3,5].includes(state.step))update(+d.set);
  else{state.selected[state.step]=+d.set;paint(false);panel.querySelector(`[data-set="${d.set}"]`).focus({preventScroll:true})}
 }
 if('answer'in d){
  if(state.attempts[state.quiz]===undefined)state.attempts[state.quiz]=+d.answer;
  state.answers[state.quiz]=+d.answer;paint(false);panel.querySelector(`[data-answer="${d.answer}"]`).focus({preventScroll:true});$('why').scrollIntoView({block:'nearest'});
 }
 if('next'in d){
  if(state.step!==7)go(state.step+1);
  else if(state.finished){state.finished=false;state.quiz=0;state.answers=[];state.attempts=[];paint()}
  else if(state.answers[state.quiz]===quiz[state.quiz][2]){if(state.quiz===2)state.finished=true;else state.quiz++;paint()}
 }
});
$('toLab').hidden=false;
$('lab').hidden=false;
window.addEventListener('hashchange',route);
route();
})();

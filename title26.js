// Keep the old campaign handlers and shortcuts. The chapter drawer owns only layout.
function title26(){
 const el=ui.querySelector('.home15'),a=s.window26
 const old=Array.from(el.querySelectorAll('button'))
 const field=a?found26(a):0,n=a?6-total24(a.cases,-1):0
 const change=()=>{
  const show=el.classList.toggle('library26')
  el.querySelector('.shelf26').hidden=!show
  el.querySelector('.all26').textContent=show?'Close archive ×':'All chapters & tools +'
 }
 el.className='home15 lobby26'
 el.style.backgroundImage='url('+frames25[1]+')'
 el.innerHTML='<header><strong>09 <i></i> SOUTH PORT</strong><span>CARILLON LINE &nbsp; / &nbsp; 23:12</span></header>'+
 '<main><small>THE NIGHT SERVICE &nbsp; / &nbsp; V26</small><h1>The Ebb Line</h1>'+
 '<p>“Someone keeps paying my mother’s fare.”</p>'+
 btn('<span><small>'+(a?.started?n===6?'Revisit':'Resume route &nbsp; / &nbsp; '+field+' stops found':'New investigation')+'</small>The Window Seat</span><strong>→</strong>',depart26,'start26')+
 '<aside></aside></main><div class="shelf26" hidden><small>Cases &nbsp; / &nbsp; City &nbsp; / &nbsp; Tools</small><section></section></div>'+
 '<footer>'+btn('All chapters &amp; tools +',change,'all26')+'<div></div>'+btn('Export save',download,'export26')+'</footer>'
 const nav=el.querySelector('aside'),more=el.querySelector('.shelf26 section')
 for(const b of old){
  const label=b.querySelector('b')?.textContent||b.textContent
  b.textContent=label
  if(b.matches('.start24,.garage24,.start25,.start23,.primary'))nav.append(b)
  else if(label==='Load save'||label==='Save slots')el.querySelector('footer div').append(b)
  else more.append(b)
 }
 el.querySelector('.start26').setAttribute('aria-label','The Window Seat')
}

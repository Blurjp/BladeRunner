// A translucent booking strip slides over an opaque clock plate.
// Only the selected row can be read through the slot.
export const bands73=[
 ['15:00','WOMEN’S HOUR','The clock is fast by nine minutes.'],
 ['16:00','CLEANING','The pool is empty. One towel is still on its hook.'],
 ['17:00','FERRY CHANGE','Private booking. The pier keeps a lane for crew.'],
 ['18:00','ADMIT TWO','The two brass punches line up. A second date shows through.'],
 ['19:00','LAST LOCK','The last launch leaves from the west side.']
]
export function ticket73(host){
 const range=host.querySelector('input'),stamp=host.querySelector('output')
 const time=host.querySelector('strong'),note=host.querySelector('span')
 const thumb=host.querySelector('i'),extra=()=>document.querySelector('#choices [data-hold-ticket]')
 let active=false
 function refresh(){
  const i=Number(range.value)
  const row=bands73[i]
  time.textContent=row[0];stamp.textContent=row[1];note.textContent=row[2]
  range.setAttribute('aria-valuetext',row.join(' '))
  thumb.style.left=(i*25)+'%'
  host.dataset.match=i===3?'yes':'no'
  const b=extra()
  if(b)b.hidden=!active||i!==3
 }
 range.addEventListener('input',refresh)
 return {
  bind(type,st){
   active=type==='talk'&&!!st.row?.clock73
   host.hidden=!active
   if(active){range.value='0';refresh()}
  },
  accepts(id){return id!=='holdTicket'||active&&Number(range.value)===3}
 }
}

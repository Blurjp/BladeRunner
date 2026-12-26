import {writeFileSync} from 'node:fs'
import {first46,words46} from './channel46.mjs'
const by={ 'Lou Mercer':67,'Caleb Wren':38,'Lucas Wren':40 }
const bank={}
for(const at of ['page','lamp','statement','foot','passenger','order','bench','wrongClock','wrongVoice','tap','chair','approach','receiver','silence','proof','ask','call','return','sign','consent','agree','crew','hardware','joint','crewLater','hardwareLater','jointLater']){
 for(const signal of [0,1,2,3])for(const known of [false,true])for(const quote of [false,true])for(const weather of [1,5]){
  const [name,line]=words46({...first46({}),at,signal,known,quote,pilot:quote?'foot':'passenger',weather})
  if(!by[name])throw Error(at+' '+name)
  bank[line]=by[name]
 }
}
writeFileSync('radioLines46.json',JSON.stringify(Object.entries(bank).map(([line,id])=>[id,line]),null,1)+'\n')
console.log('Voiced radio lines',Object.keys(bank).length)

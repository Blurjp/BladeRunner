// Shared by Wren and the full campaign. Only the ride and weather belong
// in a save. The page, focus, movement keys and pause flag stay local.
import {history55,new55,validRide55} from './inside55.mjs'
import {mountCoach55} from './coach55.mjs'

export function board55(w,q,k,context,save,onChange,mount=mountCoach55,doc=globalThis.document){
 if(!['e','enter','6'].includes(k)||q.paused||q.riding55||w.talk||w.seated)return false
 const {near,coach55}=context(w)
 if(!coach55||near!=='gate'||!doc?.body)return false
 const copy=r=>JSON.parse(JSON.stringify(r))
 const ride=w.ride55?copy(w.ride55):new55(history55(w))
 if(!ride)return false
 const host=doc.createElement('div'),ui=doc.getElementById('ui'),inert=ui?.inert
 host.setAttribute('role','dialog')
 host.setAttribute('aria-modal','true')
 host.setAttribute('aria-label','Coach 04 · The Inside Seat')
 host.tabIndex=-1
 host.style.cssText='position:fixed;inset:0;z-index:2147483647;overflow:auto;pointer-events:auto'
 let open=true,stored=false
 function commit(r,weather){
  if(!open||!Number.isInteger(weather)||weather<0||weather>4||!validRide55(r,w))return false
  w.ride55=copy(r);w.weather=weather;stored=true
  save()
  return true
 }
 function exit(){
  if(!open)return
  open=false
  host.remove()
  if(ui)ui.inert=inert
  q.paused=q.riding55=false;q.keys={};q.walk=null
  onChange(false)
 }
 q.paused=q.riding55=true;q.keys={};q.walk=null
 try{
  onChange(true)
  if(ui)ui.inert=true
  doc.body.appendChild(host)
  host.focus({preventScroll:true})
  mount(host,{ride,weather:w.weather,save:commit,exit})
  if(!stored&&open)commit(ride,w.weather)
 }catch(error){
  exit()
  throw error
 }
 return true
}

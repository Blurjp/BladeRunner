"""Link the night directory to the existing free-drive and train simulations."""
def patch_journey(src):
    def once(old,new):
        nonlocal src
        if src.count(old)!=1:
            raise RuntimeError('Journey patch target '+old[:75]+' x '+str(src.count(old)))
        src=src.replace(old,new,1)
    # An address being browsed or a remote witness is separate from the actual departure stop.
    once("function walk18(v,guide=-1,warp=false){", "function walk18(v,guide=-1,warp=false){\n setOrigin19(v)")
    once('class="bottom18">\'+lower+', 'class="bottom18">\'+lower+tripButton19()+')
    once("'<footer>'+btn('Residents · Tab'", "'<footer>'+tripButton19()+btn('Residents · Tab'")
    once("if(n===-1&&open)command+=btn('Find in 3D',()=>walk18(g.venue,g.id))",
         """if(n===-1&&open)command+=btn('Find in 3D',()=>walk18(g.venue,g.id))
 if(open&&target>=0&&origin19()!==residents18[target].venue)command+=btn('Travel to '+residents18[target].name,()=>{if(active)follow18(i);planTrip19(residents18[target].venue,target,()=>file18(i))})""")
    once('function key18(e){', 'function key18(e){\n if(transitKey19(e))return true')
    # Preserve the pre-existing route layer on the minimap. Use this trip's target only when active.
    once("if(!t.route15)return\n const [,x,z]=stops15[point15()],G=86",
         "if(!t.route15&&!t.intercity19)return\n const [,x,z]=t.intercity19?streetStops19[t.intercity19.to]:stops15[point15()],G=86")
    once(' const px=1/mag\n c.save()', ' if(t.intercity19)t.path19=path\n const px=1/mag\n c.save()')
    once('t.route15=field15;if(field15)', "if(journey19&&i<2)placeCar19(t)\n t.route15=field15;if(field15)")
    once(' roadHUD15(t)\n}',""" roadHUD15(t)
 if(freeCar19(t))ui.querySelector('.menu').insertAdjacentHTML('beforeend',btn('Travel · T',()=>freeStop19(t)))
}""")
    once('function flightHud12(){','function flightHud12(){\n if(bay?.intercity19)return streetHud19(bay)')
    once('function pause12(){', 'function pause12(){\n if(bay?.intercity19)return restCar19(bay)')
    once('extra12(t,p,f);tick15(t,p);','extra12(t,p,f);tick15(t,p);if(t.intercity19)streetCue19(t,p,speed);')
    # Replace destinations only on Line 09. The Night Tenant keeps its original stop.
    for old,new in [
      ("['FLOOD EXCHANGE','NIGHT ACCESS   /   PLATFORM 4']", "[lineName19(), 'NIGHT ACCESS   /   PLATFORM 4']"),
      ("['PLATFORM   04','FLOOD EXCHANGE']", "['PLATFORM   04',lineName19()]"),
      ("['FLOOD EXCHANGE','09   /   NEXT STOP']", "[lineName19(),'09   /   NEXT STOP']"),
      ('LINE 09 &nbsp; / &nbsp; FLOOD EXCHANGE</small>',"LINE 09 &nbsp; / &nbsp; '+lineName19()+'</small>"),
      ("'LINE 09   /   FLOOD EXCHANGE',loss?", "'LINE 09   /   '+lineName19(),loss?"),
      ("'E · Enter Flood Exchange'", "'E · Enter '+(journey19?venues18[journey19.to]:'Flood Exchange')"),
      ("r.departed=true;t.idle=true;keys={};arriveRail16(t.active)", "r.departed=true;t.idle=true;keys={};if(journey19)return finishTrip19(true);arriveRail16(t.active)"),
      ("function leaveRail16(){", "function leaveRail16(){\n if(journey19)return finishTrip19(false)\n"),
      (" railStatus16(t,false)\n}\nfunction pauseRail16", " if(journey19)trainControls19(t)\n railStatus16(t,false)\n}\nfunction pauseRail16"),
    ]:once(old,new)
    return src

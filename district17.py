"""Patch the shared South Port driving/flight scene without changing story routes."""
from pathlib import Path


def patch_district(s):
    def change(old, new):
        nonlocal s
        if s.count(old) != 1:
            raise ValueError("District patch context count %s for %s" % (s.count(old), old))
        s = s.replace(old, new)
    change('const port=port15(t,b)', 'const port=port15(t,b)\n const district=t.district17=district17(t,b,port)')
    change('port.building(xx,zz,w,d,h,key,Math.sign(dx),Math.sign(dz))',
           'port.building(xx,zz,w,d,h,key,Math.sign(dx),Math.sign(dz))\n   district.tower(xx,zz,w,d,h,key,Math.sign(dx),Math.sign(dz))')
    change(' port.finish()\n flush()', ' district.finish()\n port.finish()\n flush()')
    change('face=0;face<2;face++)for(let rows', 'face=0;face<5;face++)for(let rows')
    change('let tex=load(face?31:9,9)', 'let tex=load([9,31,76,77,78][face],9)')
    change('const idx=rows-1+(pattern%3===0?0:4)', '''const precinct=Math.floor((x+172)/86)+Math.floor((z+172)/86)*2
  const theme=key%5<2?(precinct%3+3)%3+2:key%5
  const idx=rows-1+4*theme''')
    change('const shops=[12,13,14,15,32,33,34,35]', 'const shops=[12,13,14,15,32,33,34,35,79,80,81,82]')
    change('const style=place?place[1]:seed%8,cs=', 'const style=place?([8,9,4,11,3][place[0]-8]):seed%4===0?8+(seed>>3)%4:seed%8,cs=')
    change('detail(bands[style],-5.21', 'detail(bands[style<8?style:[0,1,3,2][style-8]],-5.21')
    change('if(!t.air)pool(x+sn*4.86', '''const spill=style===8?0xff9148:style===9?0x64eaff:style===10?0xffc178:style===11?0xed8a57:parseInt(signs[label][2].slice(1),16)
  if(!t.air)t.emitters17.push({x:x+sn*2.65-cs*handed*4,y:3.97,z:z+cs*2.65+sn*handed*4,color:spill,intensity:38,distance:10})
  if(!t.air)pool(x+sn*4.86''')
    change('a.x+=dt*a.v;if(Math.abs(a.x)>195)a.v=-Math.sign(a.x)*Math.abs(a.v)', '''if(!a.walk17){
   a.walk17=-129+86*Math.floor(t.peds.indexOf(a)/3)
   a.x=a.walk17-19+(t.peds.indexOf(a)*17)%39
  }
  a.x+=dt*a.v
  if(Math.abs(a.x-a.walk17)>27)a.v=-Math.sign(a.x-a.walk17)*Math.abs(a.v)''')
    change('function street14(t,dt){', 'function street14(t,dt){\n t.district17.update(t.elapsed14)')
    change('function flow14(t,dt){\n t.elapsed14+=dt', 'function flow14(t,dt){\n t.elapsed14+=dt;t.district17.drive(dt)')
    return s+'\n'+Path(__file__).with_name('district17.js').read_text()+'\n'

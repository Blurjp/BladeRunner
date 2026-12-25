"""Patch the generated V14 source in memory. No geometry changes to road colliders."""
from pathlib import Path


def patch_city(s):
    start = s.index('function city12(t){')
    terrain = s.index(' t.blocks=[]', start)
    # The old sky, asphalt and facade canvas generators consumed the first
    # part of this LCG. Resume it at the first city block to retain all
    # existing building dimensions and every collider.
    s = s[:start] + """function city12(t){
 let seed=1968580136;const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 const [b,flush]=batches12(t)
 const port=port15(t,b)
""" + s[terrain:]
    i=s.index('   let xx=x+dx,zz=z+dz',start)
    j=s.index('  }\n }\n for(let a=-5;',i)
    s=s[:i]+"""   let xx=x+dx,zz=z+dz,w=24+rand()*5,d=24+rand()*5,h=18+rand()**2*136
   rand() // legacy color sample
   if(Math.abs(xx)>480||Math.abs(zz)>480)continue
   const key=Math.floor(rand()*65536)
   port.building(xx,zz,w,d,h,key,Math.sign(dx),Math.sign(dz))
   solid12(t,xx,(h+4)*.5,zz,w+.6,h+4,d+.6);t.blocks.push([xx,zz,w*.5+.3,d*.5+.3,h+4])
""" +s[j:]
    i=s.index(' for(let a=-5;',start)
    j=s.index(' flush()\n t.dust=[]',i)
    segment=s[i:j].replace('glow11(x,.018,z+8*s,7,14,0xff984c,.24)','port.pool(x,z+8*s,7.8,14,0xff984c)')
    segment=segment.replace("if(Math.abs(x-172)>62)b","if(Math.abs(x-172)>37&&Math.abs(x%86)>12)b")
    # Keep intersection markings clear, separate cross streets from runway paint.
    segment=segment.replace("b('b69f68',x,.014","if(Math.abs(x%86)>12)b('b69f68',x,.014")
    s=s[:i]+segment+" port.finish()\n"+s[j:]
    # Sharper wet highlights with a static world-space ripple field.
    s=s.replace("mirror.material.uniforms.phase={value:0}", """mirror.material.uniforms.phase={value:0}
  mirror.material.uniforms.streetOrigin={value:new T.Vector2()}
  mirror.material.fragmentShader='uniform vec2 streetOrigin;\\n'+mirror.material.fragmentShader.replace('vec2 q=pavement;', 'vec2 q=pavement+streetOrigin;')
""")
    s=s.replace("t.mirror.material.uniforms.phase.value=t.clock", "t.mirror.material.uniforms.streetOrigin.value.set(p.x,-p.z);t.mirror.material.uniforms.phase.value=t.clock")
    return s+'\n'+Path(__file__).with_suffix('.js').read_text()+'\n'

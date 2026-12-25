"""Optional regeneration of head19.json. Uses offline 468-point estimates for the
24 fictional portrait photographs and matching projections of the six source
meshes. Source renders use orthographic 0.36 m at (0,-1,1.69), 600 px square.
Requires numpy and scipy. The regular game and Blender builds use the baked file.
"""
import numpy as np
from scipy.spatial import cKDTree,Delaunay,ConvexHull
import base64,struct,json
from pathlib import Path
root=Path(__file__).resolve().parent
ref=json.loads((root/'landmarks19.json').read_text())
cast=json.loads((root/'residents18.json').read_text())
bases=['Eli','Mara','Rowan','Lev','Jett','Vale']
# Sculpt adjustments by portrait. Width and length are proportional, then
# jaw span, cheek relief, chin depth, nose projection & tip bend all in mm.
# The last two columns tune exposed skin and hair in linear color space.
rows=[
(4,1.044,1.012, 1, 2,-2, 1,-1,'623623','180f0b'), # Nina
(0,1.012,1.005, 0, 2,-1, 3, 2,'995033','24160d'),
(2,.97,1.036,-2, 0, 2, 3, 2,'da9777','ccbeaf'),
(3,1.004,.992, 3, 2, 3, 1,-1,'955438','34231d'),
(4,.96,.985,-1, 4, 3, 0, 1,'754530','6b625e'),
(3,1.035,1.013,4, 0, 3, 2, 1,'da8967','763319'),
(4,1.02,1.023, 0, 1, 0, 3,-2,'bb7859','2d160f'),
(0,.958,.969,-4, 2, 0,-3,-1,'916049','211613'),
(4,.96,1.033,-4, 3, 2, 3,-1,'dfa681','706253'),
(3,.995,.97,-1, 2, 2,-4, 2,'603628','211710'),
(4,1.025,1.01,-3, 2,-1,-1, 1,'ae674b','180f0d'),
(3,.96,1.026,-3, 2, 3, 5,-3,'d09676','c5b5a5'),
(4,.964,1.037,-4, 2,-1, 3, 0,'bf7c63','3e221c'),
(3,1.015,.989, 3, 4, 0,-2,-1,'76442e','716659'),
(4,1.041,.977,-2, 3, 2, 0, 1,'e9a874','c19462'),
(0,1.024,1.017,1, 1, 1, 2, 0,'925234','24140f'),
(4,1.04,1.03, 3, 4, 2,-2, 1,'63351e','211511'),
(3,.967,1.013,0, 2, 3,-2,-1,'c17f5b','bcb6a7'),
(4,.977,1.04,-2, 3, 2, 3, 2,'bd7452','63574c'),
(0,.965,.987,-3, 3,-2, 1, 1,'82452c','16100f'),
(4,1.01,.987,-4, 4,-1,-2, 1,'9d5e40','362018'),
(3,.953,1.033,-3, 1, 3, 4, 0,'ca987e','9a918e'),
(4,1.044,.971, 2, 3, 0,-2,-1,'d68d68','211511'),
(0,1.043,1.007,5, 1, 1, 0,-3,'b4704a','251913')]
def points(i):
 a=ref[str(i)]
 p=np.array(a['landmarks'])
 # Orthonormal frame pinned to eye corners and chin. Remove camera roll,
 # yaw and pitch before transferring measurements to the neutral bind pose.
 x=p[263]-p[33]; span=np.linalg.norm(x);x/=span
 y=p[152]-p[10];y-=np.dot(x,y)*x;y/=np.linalg.norm(y)
 q=(p-(p[33]+p[263])*.5)@np.array([x,y,np.cross(x,y)]).T/span
 return p,q,x[2]
def readmesh(b):
 with open(root/(bases[b]+'.glb'),'rb') as f:
  f.seek(12);length=int.from_bytes(f.read(4),'little');f.seek(20)
  g=json.loads(f.read(length));f.seek(8,1)
  assert g['meshes'][0]['primitives'][0]['attributes']['POSITION']==0
  view=g['bufferViews'][0];f.seek(view.get('byteOffset',0),1)
  return np.frombuffer(f.read(view['byteLength']),dtype='<f4').reshape(-1,3).astype(float)
def ramp(v,x,y):
 f=np.clip((v-x)/(y-x),0,1);return f*f*(3-2*f)
def shade(h):
 return [round(((int(h[i:i+2],16)/255+.055)/1.055)**2.4,5) for i in (0,2,4)]
def make(j):
 base,w,h,jaw,cheek,chin,nose,bend,tone,hair=rows[j]
 mesh=readmesh(base)
 indices=np.where((mesh[:,1]>1.535)&(np.abs(mesh[:,0])<.135))[0]
 v=mesh[indices];x,y,z=v.T
 basePts,src,_=points(base-6);photo,dst,angle=points(j)
 # In Blender the camera is level with the face. Its XY projection is affine.
 xy=(basePts[:,:2]-300)*[.0006,-.0006]+[0,1.69]
 eye=(xy[33]+xy[263])/2;span=np.linalg.norm(xy[33]-xy[263])
 # Regularized smooth displacement interpolation. Control movement is bounded
 # to prevent an expressive or turned photo from collapsing the underlying face.
 tree=cKDTree(xy);d,k=tree.query(v[:,:2],k=64)
 weight=np.exp(-((d*d-d[:,0,None]**2)/(.0175**2)))
 weight/=np.sum(weight,axis=1,keepdims=True)
 delta=(dst-src)*[1,-1,-1]*span
 # Eye and lip separation come from the rig's own facial controls, not from
 # the resting expression of the reference subject.
 delta[:,1]*=.69
 delta=np.tanh(delta/.014)*.014
 delta=np.sum(delta[k]*weight[:,:,None],axis=1)
 cx=x-eye[0];sy=y-eye[1]
 front=ramp(z,{0:.04,2:.037,3:.015,4:.025}[base],{0:.116,2:.10,3:.073,4:.096}[base])
 reach=ramp(y,1.535,1.58)*ramp(np.abs(x),.135,.097)
 edge=ramp(y,1.82,1.77)*ramp(y,eye[1]-.145,eye[1]-.097)
 field=delta*np.array([.71,.71,.62])*front[:,None]*edge[:,None]
 g=lambda a,b,rx,ry: np.exp(-((np.abs(cx)-a)/rx)**2-((sy-b)/ry)**2)
 field[:,0]+=cx*(w-1)+np.tanh(cx/.03)*jaw*.001*g(.06,-.078,.055,.043)
 field[:,1]+=sy*(h-1)+bend*.001*g(0,-.037,.02,.022)*front
 field[:,2]+=(cheek*g(.04,-.032,.031,.026)+chin*g(0,-.11,.035,.035)+nose*g(0,-.043,.019,.024))*.001*front
 field*=reach[:,None]
 # Move the donor quiff behind the hairline for pulled-back and cropped looks.
 # The taper stays monotonic so the hair remains skinned through all poses.
 if base==4 and j!=14:
  warped=v+field
  xx,yy,zz=warped.T
  boundary=.13-.145*np.maximum(0,yy-1.685)-2.9*xx*xx
  field[:,2]-=.023*np.tanh(.265*np.logaddexp(0,(zz-boundary)/.009))*ramp(yy,1.677,1.7)
  field[:,1]+=.006*ramp(yy,1.674,1.706)*ramp(yy,1.775,1.711)
  if j in (0,6,16):field[:,1]-=.014*ramp(yy,1.721,1.815)
 if j==15:
  field[:,1]-=.021*ramp(y,1.737,1.85)
  field[:,2]-=.009*ramp(y,1.735,1.79)

 # Triangulated texture correspondence. Mirror the visible side on the few
 # extreme three-quarter references whose second cheek is nearly hidden.
 uv=photo[:,:2]/ref[str(j)]['size'];uv[:,1]=1-uv[:,1]
 project=v[:,:2].copy()
 if abs(angle)>.49:
  wrong=np.sign(angle)*(project[:,0]-eye[0])>0
  project[wrong,0]=2*eye[0]-project[wrong,0]
 tri=Delaunay(xy);simplex=tri.find_simplex(project)
 A=tri.transform[simplex];uv01=np.einsum('nij,nj->ni',A[:,:2,:],project-A[:,2,:])
 uvw=np.column_stack((uv01,1-uv01.sum(axis=1)))
 coords=np.einsum('ij,ijk->ik',uvw,uv[tri.simplices[simplex]])
 outside=simplex<0
 coords[outside]=uv[k[outside,0]]
 # Fade the projected surface inside the facial contour. Restrict it to
 # front-facing skin. This keeps ear pieces, collars and hair in native UVs.
 eq=ConvexHull(xy).equations
 margin=-np.max(project@eq[:,:2].T+eq[:,2],axis=1)
 mask=ramp(margin,0,.013)*front*reach
 if base==4 and j==14:
  mask*=1-ramp(sy,.029,.049)*ramp(-cx,.006,.038)
 if base==2:mask*=1-ramp(sy,.022,.061)*ramp(-cx,.012,.065)
 if j in (3,5,11,15,19,22):mask*=.89
 skin=reach*ramp(y,eye[1]-.146,eye[1]-.11)*ramp(z,-.035,.043)
 scalp=ramp(sy,{0:.057,2:.064,3:.068,4:.038}[base],{0:.082,2:.085,3:.084,4:.067}[base])
 tuft=ramp(abs(x),.058,.08)*ramp(sy,-.035,.04)
 strands=(1-ramp(z,.017,.07))*ramp(sy,-.08,-.022)
 hairmask=np.maximum.reduce([scalp,tuft,strands])*reach
 if base==3:hairmask*=.05
 if base==4 and j!=14:
  hairmask=np.maximum(hairmask,ramp(sy,.036,.056)*reach)
 # Quantize at 10 micrometres. One sparse record per vertex in the head region.
 pack=struct.Struct('<HhhhHHBBB')
 data=np.column_stack((indices,np.round(field*1e5),np.round(65535*np.clip(coords,0,1)),np.round(255*mask),np.round(255*skin),np.round(255*hairmask))).astype(int)
 buf=b''.join(pack.pack(*q) for q in data)
 assert len(indices)>2000 and (mask>.5).sum()>50 and np.max(abs(field))<.026
 print(j,cast[j]['name'],len(indices),(mask>.5).sum(), round(np.max(abs(field))*1000,2))
 return dict(base=base,vertices=len(mesh),tone=shade(tone),hair=shade(hair),records=base64.b64encode(buf).decode())
if __name__=='__main__':
 baked=[make(j) for j in range(24)]
 (root/'head19.json').write_text(json.dumps(baked,separators=(',',':')))

uniform vec3 axis28;
uniform float altitude28;
uniform vec2 frustum28;
vec3 scatter28(vec3 c,vec2 p){
 // Integrate the additional low layer of luminous maritime mist in world space.
 float d=texture2D(depth28,p).r;
 float z=.083*2000./(2000.-d*(2000.-.083));
 float h=dot(axis28,vec3((2.*p-1.)*frustum28,-1.));
 float h1=altitude28+z*h;
 float layer=exp(-abs(h1-35.)*.017);
 float airlight=(1.-exp(-z*.003))*(.07+.25*layer)*(1.-smoothstep(510.,1100.,z));
 vec3 fog=mix(vec3(.17,.27,.34),vec3(.48,.231,.092),warm);
 return mix(c,fog,airlight);
}

// Rough wet tarmac, paving seams and broken reflections in the gutter.
vec2 uv27=vMapUv+vec2(shift25.x,-shift25.y)*.05;
vec3 grit27=texture2D(map,uv27*3.02).rgb;
vec2 st27=nearLane==st.x?street.yx:street;
float noise27=texture2D(map,uv27*.46+grit27.rg*.043).r;
float films27=smoothstep(.032,.29,noise27+grit27.b*.25);
float tiles27=step(12.,nearLane);
float seam27=max(step(.97,fract(st27.x*.81)),step(.976,fract(st27.y*1.23)));
float track27=exp(-pow(abs(nearLane-8.1)*.63,2.))+.9*exp(-pow(abs(nearLane-3.)*.65,2.));
float led27=abs(fract(st27.x/12.+.044*grit27.g)-.5);
float light27=(.38+films27)*exp(-led27*18.)*smoothstep(1.,15.,nearLane)*mix(.56,1.,grit27.g);
vec3 neon27=mix(vec3(.09,.44,.49),vec3(.81,.26,.055),step(.48,fract(floor(st27.x/12.)*.614)));
diffuseColor.rgb=diffuseColor.rgb*vec3(.46,.58,.70)+vec3(.008,.016,.026)*(1.+track27);
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.037,.058,.071)*(1.-seam27*.5)+grit27*.115,tiles27);
diffuseColor.rgb+=neon27*light27*.34+vec3(.05,.14,.19)*track27*films27*.31;
float ripple27=sin(84.*length(fract(street*1.45)-.5)-pace25*9.);
diffuseColor.rgb+=max(0.,ripple27)*.016*films27*grit27.r;
if(enable27>.5){
 vec2 ray27=gl_FragCoord.xy/extent27;
 ray27.y=1.-ray27.y;
 vec2 warp27=vec2(grit27.g-grit27.r+.04*ripple27,noise27-.15+.05*ripple27);
 ray27=clamp(ray27+warp27*vec2(.015,.043),.002,.998);
 vec2 radius27=vec2(.001,.003+.005*grit27.r);
 vec3 r27=texture2D(mirror27,ray27).rgb*.38;
 r27+=(texture2D(mirror27,ray27+radius27).rgb+texture2D(mirror27,ray27-radius27).rgb)*.22;
 r27+=(texture2D(mirror27,ray27+2.4*radius27).rgb+texture2D(mirror27,ray27-2.4*radius27).rgb)*.09;
 float weight27=clamp(.16+.54*films27+.11*track27-.24*tiles27,.06,.72);
 diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*.46+r27*vec3(.62,.73,.81),weight27);
}

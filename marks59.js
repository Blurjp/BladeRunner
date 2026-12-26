// The Outside Room. Positions and lenses use world metres. The two
// speakers stand on opposite sides of Eli in the narrow rain passage.
const mark=(x,z,yaw,level=0)=>({x,y:12.27+4*level,z,yaw})
const setup=(ada,view,sylvie=null,light=ada)=>({ada,sylvie,view,light})
const lane=mark(1518.83,-47.80,.42),guide=mark(1519.94,-47.36,-.72)
const repair=mark(1522.74,-63.61,-2.27),helper=mark(1520.34,-62.76,2.43)
const cover={
 alley:setup(lane,[1519.83,13.92,-46.44,1518.93,13.74,-47.71,24.5]),
 // Stand the reverse beside Finn's left shoulder, clear of his ear,
 // the handlebar and the ring. The reflector's insert retains its lens.
 shed:setup(repair,[1522.36,13.83,-64.99,1522.61,13.74,-63.73,25.5]),
 room:setup(mark(1524.91,-45.89,1.17,2),[1525.96,21.84,-45.68,1525.01,21.73,-45.83,31]),
 desk:setup(mark(1524.89,-45.77,1.08),[1526.32,13.92,-45.61,1525.05,13.72,-45.78,25]),
 bell:setup(mark(1529.39,-54.88,-2.14,1),[1528.04,17.81,-55.62,1529.22,17.75,-54.90,26]),
 pane:setup(mark(1526.98,-54.78,2.14,2),[1528.18,21.79,-55.91,1527.13,21.75,-54.94,24])
}
const reverse={
 alley:setup(lane,[1518.93,13.89,-46.25,1519.80,13.78,-47.29,25],guide,guide),
 shed:setup(repair,[1521.49,13.91,-63.85,1520.41,13.79,-62.93,25.6],helper,helper)
}
// Hold on Ada when Eli must wait for an answer. Her glance remains on
// the same side of the lens as in the wider setup.
const close=Object.fromEntries(Object.entries(cover).map(([place,m])=>{
 const view=m.view.slice()
 view[6]*=.85
 view[4]+=.036
 return [place,{...m,view}]
}))
export function marks59(row,s){
 if(!row||row.walk||!row.at?.startsWith('outside-'))return null
 if(row.actor===88)return Object.hasOwn(reverse,row.place)?reverse[row.place]:null
 if(row.actor!==84||!Object.hasOwn(cover,row.place))return null
 const quiet=row.choices?.length>1||row.place==='alley'&&s?.sky!=null
 return (quiet?close:cover)[row.place]
}

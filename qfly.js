window.test12=(i,mode)=>{
 if(!bay||bay.i!==i||mode==='new')start12(i)
 let t=bay;t.clock+=.02;roam12(t,.02)
 return renderer.domElement.toDataURL('image/jpeg',.95)
}
window.phys12=(i,test)=>{
 start12(i)
 let t=bay,b=t.body
 if(test==='wall'){b.setTranslation({x:198,y:.06,z:0},true);b.setLinvel({x:36,y:0,z:0},true)}
 if(test==='low'){b.setTranslation({x:206.2,y:.02,z:0},true);b.setLinvel({x:5,y:0,z:0},true)}
 if(test==='fall'){b.setTranslation({x:-68,y:11,z:172},true);b.setLinvel({x:48,y:-27,z:0},true);t.pitch=-.47}
 if(test==='land'){b.setTranslation({x:-68,y:1.11,z:172},true);b.setLinvel({x:45,y:-1,z:0},true)}
 if(test==='turn'){keys.w=true;keys.d=true}
 for(let j=0;j<(test==='turn'?170:100);j++){step12(t,1/90);if(t.impact)break}
 return [test,t.health,t.impact,t.dents,t.shards.length,t.split.size,b.translation(),b.linvel()]
}

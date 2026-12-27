// Late visitors can still read the pass. The shift, the errand and the
// final favour each leave a different record. Replays never advance a save.
export const favour73={
 book:['NEXT SUNDAY','Two returns','Someone has slipped two ferry tickets inside the timetable. Nell has underlined the part about getting your money back if it rains.'],
 bench:['TABLE SIX','Leave the chairs','The table has been wiped clean around two elbows. The boy on early shift asks if you want your chair left like that tomorrow.'],
 lane:['LAST BOAT','Keep one warm','The new cook has left a bowl on the warming ring. A second spoon lies in it, handle sticking out the wrong side for Nell.'],
 trade:['ONE HOUR','Call upstairs','The timer above the soup is counting down from sixty. From the receiver comes Kit’s voice. “Do you need me to tell you when to stir?”'],
 space:['PRIVATE','Wash by hand','Nell has turned the receiver towards the wall. She waves to you in the glass and carries on talking.']
}
const kitchen={
 cover:'Nell has signed for four hours. She has drawn a small door on the side of Kit’s box.',
 private:'The old Sunday rota has reappeared. A wet thumb has blurred the last hour.',
 share:'Six weeks of morning slips are pinned to the hatch. There is a different joke for Kit on the back of each one.',
 back:'Two claims await review. On one copy the pen has gone through both signatures.',
 slot:'Three hours filled. Nell’s name is pencilled in for the fourth.',
 loan:'Your call sign has turned grey. It still admits one person to breakfast.'
}
const bedroom={
 cover:'A square of cardboard lies on the pillow, the size of the kitchen window.',
 private:'The timetable has slipped back under the pillow.',
 share:'Kit’s name has moved to the morning column. He has set two alarms a minute apart.',
 back:'The bell has been disconnected. Someone has folded the red tape back just far enough to get a hand underneath the pillow.',
 slot:'Someone has scratched the flat number off the receiver.',
 loan:'The visitor’s switch has clicked off. A thumbprint fills the empty square.'
}
const piano={
 cover:'Ruth has drawn two boxes on the facing page. There is a small arrow to show which one gets the kettle.',
 private:'The names on the rota stop at noon. The marks on the wood go on until six.',
 share:'Ruth has made three raised dots beneath the first payment. A fourth, in different handwriting, has been added beside them.',
 back:'Knots in a piece of string mark the width of a bed. The last knot just clears the door.',
 slot:'A second strip of felt lines the bell. You can see it ringing. You can’t hear it.',
 loan:'There is room beneath the music for one more name. A pencil sharpened at both ends lies across the space.'
}
function signal(s){
 if(s.after73==='trade')return 'Kit has put the receiver down on a folded towel. Through it you can hear someone in the kitchen moving a chair.'
 if(s.line73==='privateLine')return 'The system has billed Kit for five silent minutes. He’s circled the charge and written “worth it”.'
 if(s.line73==='company')return 'The line has been taken off speaker. Under “Emergency contact”, Kit has crossed out Mae’s name.'
 if(s.delivery73==='page')return 'Kit has written the ferry company a complaint in block letters. At the bottom he has left a blank for his sister’s permission.'
 if(s.delivery73==='return')return 'A square of polished brass the size of a key has worn through the felt of the hook.'
 if(s.ticket73==='punch')return 'The lamp across the water is still on. Kit has turned the mirror so he can see it without having to get out of bed.'
 if(s.ticket73==='loose')return 'The calendar is open at next month. Across it runs an unbroken row of empty squares.'
 if(s.ticket73==='holdTicket')return 'Two Sundays have been circled, one just inside the other.'
 if(s.delivery73==='plain')return 'A practice menu in the wastebasket starts “Dear Mae” and ends with a very long shopping list.'
 return 'A drawing of two chairs hangs by the window. Someone has drawn a folded menu under the short leg.'
}
export function revisit73(s,site){
 if(!s.done||!s.sunday73||!favour73[s.after73])return ''
 const d=s.duty73
 if(site==='tray72')return kitchen[d.decision]+'\n\n'+favour73[s.after73][2]
 if(site==='cot72')return bedroom[d.decision]+'\n\n'+signal(s)
 if(site==='piano72')return piano[d.decision]+'\n\n'+(d.want==='yes'?'Ruth’s signature catches the light in the grain of the paper.':'The line for Ruth’s address is still blank.')
 return ''
}

// What is left under the original deed depends on both investigations.
// Row is the broadcast decision and column is the custody decision.
const echo32=[
 [
  'A prison visit slip made out to Cal. Under it, the captain has written the private number for the hearing. They had a deal before Cal ever opened the studio door.',
  'Six new keys are taped to a print of Cal at the microphone. Someone has crossed out the number on his key. The other five have all been collected.',
  'Cal’s tape has been entered as a ferry expense. Both ledgers show a seventh fare paid in his name. It leaves tonight, two hours after his arrest.'
 ],[
  'The clerk has returned your sealed reel. Inside the can is a picture of the captain carrying Nora down the stairs. He was already on the pier when the alarm came.',
  'Five new deeds and one blank. The blank is embossed with a tiny raised switch, the kind Nora can feel with a fingertip. Next to it is an envelope addressed to you.',
  'The public books list a payment for the sealed testimony, dated tomorrow. Someone knows which clerk has the reel. The payee is the night porter at the Orison.'
 ],[
  'Nora’s handwritten objection is clipped to an old evacuation list. The captain was the first person to sign it. The last signature is in your handwriting.',
  'Six locked doors. Seven people on the new roll. The extra name is a girl the building declared drowned in the dock fire. Her key is warm.',
  'Two ledgers and a roll call agree on every name except one. A seventh apartment sits between the walls of six and eight. Someone there has been paying rent for eleven years.'
 ]
]
function echoes32(r){
 const b=r.d.clues32
 if(b.vote<0||b.file<0)return ''
 return echo32[b.vote][b.file]
}

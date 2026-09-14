export const PIANO_KEYS = [
  {name:"C", key:"a"}, {name:"C♯", key:"w"}, {name:"D", key:"s"}, {name:"D♯", key:"e"},
  {name:"E", key:"d"}, {name:"F", key:"f"}, {name:"F♯", key:"t"}, {name:"G", key:"g"},
  {name:"G♯", key:"y"}, {name:"A", key:"h"}, {name:"A♯", key:"u"}, {name:"B", key:"j"}, {name:"C′", key:"k"},
];
export const PIANO_DAILY_REWARD = 5;
export const PIANO_SONGS = [
  {id:"twinkle", name:"Twinkle, Twinkle", notes:[0,0,7,7,9,9,7,5,5,4,4,2,2,0,7,7,5,5,4,4,2,7,7,5,5,4,4,2,0,0,7,7,9,9,7,5,5,4,4,2,2,0]},
  {id:"joy", name:"Ode to Joy", notes:[4,4,5,7,7,5,4,2,0,0,2,4,4,2,2,4,4,5,7,7,5,4,2,0,0,2,4,2,0,0]},
  {id:"bells", name:"Morning Bells", notes:[0,2,4,0,0,2,4,0,4,5,7,4,5,7,7,9,7,5,4,0,7,9,7,5,4,0,0,7,0,0,7,0]},
  {id:"mary", name:"Mary Had a Little Lamb", notes:[4,2,0,2,4,4,4,2,2,2,4,7,7,4,2,0,2,4,4,4,4,2,2,4,2,0]},
  {id:"london", name:"London Bridge", notes:[7,9,7,5,4,5,7,2,4,5,4,5,7,7,9,7,5,4,5,7,2,7,4,0]},
  {id:"row", name:"Row, Row, Row Your Boat", notes:[0,0,0,2,4,4,2,4,5,7,12,12,12,7,7,7,4,4,4,0,0,0,7,5,4,2,0]},
];
export function advancePiano(notes: readonly number[], step: number, mistakes: number, note: number) {
  if (step >= notes.length) return {step, mistakes};
  return note === notes[step] ? {step:step+1, mistakes} : {step, mistakes:mistakes+1};
}
export function pianoStars(mistakes: number) { return mistakes === 0 ? 3 : mistakes <= 3 ? 2 : 1; }

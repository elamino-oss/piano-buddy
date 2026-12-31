/* All lessons and songs. To add a tune, write each line as notes: letter, finger, *beats.
   E3 = play E with finger 3 for one beat. C1*2 = C with the thumb for two beats.
   Capitals C to B start at the middle C. Small g a b are just below it, small c is above.
   A line starting with "L " is for the left hand, one octave lower.
   Keep names and personal details out of this file: the page may be opened by link. */
const LESSONS = [
  { id: 'l1', name: 'Sit and explore', items: [
    { t: 'card', pic: 'sit', say: 'Sit tall. Rest your feet on something.' },
    { t: 'card', pic: 'ball', say: 'Make your hand round, like it is holding a ball.' },
    { t: 'find', keys: [0], show: 1, say: 'Press the key at the far left. That is a low sound.' },
    { t: 'find', keys: [43], show: 1, say: 'Press the key at the far right. That is a high sound.' } ] },
  { id: 'l2', name: 'Finger numbers', items: [
    { t: 'card', pic: 'hands', say: 'Every finger has a number. Thumbs are 1. Little fingers are 5.' },
    { t: 'card', pic: 'right', say: 'Wiggle finger 2. Now finger 4. Now your thumb.' },
    { t: 'hand' },
    { t: 'play', name: 'Two black keys', lines: ['C#2 D#3 C#2 D#3*2'] },
    { t: 'play', name: 'Two black keys, other way', lines: ['D#3 C#2 D#3 C#2*2'] } ] },
  { id: 'l3', name: 'Black key groups', items: [
    { t: 'card', pic: 'groups', say: 'Black keys live in groups of two and groups of three.' },
    { t: 'find', keys: [8, 10, 20, 22, 32, 34], say: 'Find every group of two. Play both keys, one at a time.' },
    { t: 'find', keys: [25, 27, 29], say: 'Find the group of three near the middle. Play all three.' } ] },
  { id: 'l4', name: 'Up and down', items: [
    { t: 'card', pic: 'updown', say: 'Go right to climb up. Go left to climb down.' },
    { t: 'hand' },
    { t: 'play', name: 'Climb up', lines: ['F#2 G#3 A#4*2'] },
    { t: 'play', name: 'Climb down', lines: ['A#4 G#3 F#2*2'] },
    { t: 'play', name: 'Up and back', lines: ['F#2 G#3 A#4 G#3 F#2*2'] } ] },
  { id: 'l5', name: 'Find C', items: [
    { t: 'card', pic: 'findc', say: 'C sits just left of two black keys.' },
    { t: 'find', keys: [7, 19, 31], say: 'Find three Cs, each next to two black keys.' },
    { t: 'hand' },
    { t: 'play', name: 'Thumb on C', lines: ['C1 C1 C1*2'] } ] },
  { id: 'l6', name: 'C, D, E', items: [
    { t: 'hand' },
    { t: 'play', name: 'Three steps up', lines: ['C1 D2 E3*2'] },
    { t: 'play', name: 'Three steps down', lines: ['E3 D2 C1*2'] },
    { t: 'play', name: 'A real tune: Hot Cross Buns', lines: ['E3 D2 C1*2 E3 D2 C1*2'] } ] },
  { id: 'l7', name: 'Short and long', items: [
    { t: 'card', pic: 'long', say: 'Some notes are short. Some are long. Count one, two for a long one.' },
    { t: 'hand' },
    { t: 'play', name: 'Short, short, long', lines: ['C1 C1 C1*2 D2 D2 D2*2'] },
    { t: 'play', name: 'Walk home', lines: ['E3 E3 E3*2 D2 D2 C1*2'] } ] },
  { id: 'l8', name: 'Five fingers', items: [
    { t: 'card', pic: 'right', say: 'Five fingers, five keys. Thumb on C, little finger on G.' },
    { t: 'hand' },
    { t: 'play', name: 'All five, going up', lines: ['C1 D2 E3 F4 G5*2'] },
    { t: 'play', name: 'All five, going down', lines: ['G5 F4 E3 D2 C1*2'] },
    { t: 'play', name: 'Skipping', lines: ['C1 E3 G5 E3 C1*2'] } ] },
  { id: 'l9', name: 'A little lamb', items: [
    { t: 'hand' },
    { t: 'play', name: 'Mary, first half', lines: ['E3 D2 C1 D2 E3 E3 E3*2'] },
    { t: 'play', name: 'Mary, second half', lines: ['E3 D2 C1 D2 E3 E3 E3 E3 D2 D2 E3 D2 C1*4'] } ] },
  { id: 'l10', name: 'Left hand, then a concert', items: [
    { t: 'card', pic: 'left', say: 'Now the left hand. The little finger goes on C.' },
    { t: 'hand' },
    { t: 'play', name: 'Left hand up', lines: ['L C5 D4 E3 F2 G1*2'] },
    { t: 'play', name: 'Left hand down', lines: ['L G1 F2 E3 D4 C5*2'] },
    { t: 'card', pic: 'bow', say: 'Concert time! Call someone over to listen. Right hand now.' },
    { t: 'play', name: 'Ode to Joy', lines: ['E3 E3 F4 G5 G5 F4 E3 D2 C1 C1 D2 E3 E3*1.5 D2*.5 D2*2'] } ] }
];
/* Old tunes, in our own simple versions. bar = beats in a bar, up = beats before the first bar */
const JB1 = 'E3 E3 E3*2 E3 E3 E3*2', JB2 = 'E3 G5 C1*1.5 D2*.5 E3*4', JB3 = 'F4 F4 F4*1.5 F4*.5 F4 E3 E3 E3*.5 E3*.5';
const SONGS = [
  { id: 'jingle', name: 'Jingle Bells', level: 2, bar: 4, lines: [JB1, JB2, JB3, 'E3 D2 D2 E3 D2*2 G5*2', JB1, JB2, JB3, 'G5 G5 F4 D2 C1*4'] },
  { id: 'birthday', name: 'Happy Birthday', level: 3, bar: 3, up: 1, lines: ['g1*.5 g1*.5 a2 g1 C4 b3*2', 'g1*.5 g1*.5 a2 g1 D5 C4*2', 'g1*.5 g1*.5 G5 E3 C1 b2 a3', 'F4*.5 F4*.5 E3 C1 D2 C1*2'] },
  { id: 'buns', name: 'Hot Cross Buns', level: 1, bar: 4, lines: ['E3 D2 C1*2 E3 D2 C1*2', 'C1 C1 D2 D2 E3 D2 C1*2'] },
  { id: 'mary', name: 'Mary Had a Little Lamb', level: 1, bar: 4, lines: ['E3 D2 C1 D2 E3 E3 E3*2', 'D2 D2 D2*2 E3 E3 E3*2', 'E3 D2 C1 D2 E3 E3 E3 E3', 'D2 D2 E3 D2 C1*4'] },
  { id: 'ode', name: 'Ode to Joy', level: 2, bar: 4, lines: ['E3 E3 F4 G5 G5 F4 E3 D2', 'C1 C1 D2 E3 E3*1.5 D2*.5 D2*2', 'E3 E3 F4 G5 G5 F4 E3 D2', 'C1 C1 D2 E3 D2*1.5 C1*.5 C1*2'] },
  { id: 'twinkle', name: 'Twinkle, Twinkle', level: 3, bar: 4, lines: ['C1 C1 G4 G4 A5 A5 G4*2', 'F4 F4 E3 E3 D2 D2 C1*2', 'G5 G5 F4 F4 E3 E3 D2*2', 'G5 G5 F4 F4 E3 E3 D2*2', 'C1 C1 G4 G4 A5 A5 G4*2', 'F4 F4 E3 E3 D2 D2 C1*2'] }
];

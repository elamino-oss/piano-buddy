/* All lessons and songs. To add a tune, write each line as notes: letter, finger, *beats.
   E3 = play E with finger 3 for one beat. C1*2 = C with the thumb for two beats.
   Capitals C to B start at the middle C. Small g a b are just below it, small c d are above.
   r = a rest of one beat. L and R inside a line switch hands. ' & ' adds a part for the other hand at the same time.
   read: 1 shows notes on a staff instead of letters (right hand, middle C to A only).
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
    { t: 'play', name: 'Ode to Joy', lines: ['E3 E3 F4 G5 G5 F4 E3 D2 C1 C1 D2 E3 E3*1.5 D2*.5 D2*2'] } ] },
  { id: 'l11', name: 'Left hand tunes', song: 'rhody', items: [
    { t: 'card', pic: 'left', say: 'Left hand time. Little finger on C, thumb on G.' },
    { t: 'hand' },
    { t: 'play', name: 'Left hand buns', lines: ['L E3 D4 C5*2 E3 D4 C5*2'] },
    { t: 'play', name: 'Left hand skips', lines: ['L C5 E3 G1 E3 C5*2'] },
    { t: 'play', name: 'Left hand walk', lines: ['L G1 G1 F2 F2 E3 D4 C5*2'] } ] },
  { id: 'l12', name: 'Rests', song: 'lightly', items: [
    { t: 'card', pic: 'rest', say: 'This is a rest. Lift your hand and stay quiet while you count it.' },
    { t: 'hand' },
    { t: 'play', name: 'Three notes and a rest', lines: ['C1 C1 C1 r C1 C1 C1 r'] },
    { t: 'play', name: 'Walk, then rest', lines: ['E3 D2 C1 r C1 D2 E3 r'] },
    { t: 'play', name: 'Skip, then rest', lines: ['G5 E3 E3 r F4 D2 D2 r'] } ] },
  { id: 'l13', name: 'Count to three', song: 'cuckoo', items: [
    { t: 'card', pic: 'three', say: 'Some tunes count in threes. Play the first one a little stronger.' },
    { t: 'hand' },
    { t: 'play', name: 'One, two, three', bar: 3, lines: ['C1 E3 E3 C1 E3 E3'] },
    { t: 'play', name: 'One, two, three again', bar: 3, lines: ['D2 F4 F4 D2 F4 F4'] },
    { t: 'play', name: 'Long and short', bar: 3, lines: ['G5*2 E3 D2*2 C1 C1*2 r'] } ] },
  { id: 'l14', name: 'A new place: G', song: 'saints', items: [
    { t: 'card', pic: 'gplace', say: 'Your hand can move. Put your right thumb on the G above middle C.' },
    { t: 'find', keys: [26], say: 'Find that G and play it with your right thumb.' },
    { t: 'hand' },
    { t: 'play', name: 'Five fingers up from G', lines: ['G1 A2 B3 c4 d5*2'] },
    { t: 'play', name: 'Five fingers down to G', lines: ['d5 c4 B3 A2 G1*2'] },
    { t: 'play', name: 'A famous start', up: 3, lines: ['G1 B3 c4 d5*4'] } ] },
  { id: 'l15', name: 'Reach for A', song: 'london', items: [
    { t: 'card', pic: 'dplace', say: 'Slide your thumb up to D. Now your little finger lands on A.' },
    { t: 'hand' },
    { t: 'play', name: 'Up to A', lines: ['D1 E2 F3 G4 A5*2'] },
    { t: 'play', name: 'Rock and walk', lines: ['G4 A5 G4 F3 E2*2'] },
    { t: 'play', name: 'Slide the thumb back to C', lines: ['D1 D1 G4 G4 E2 C1*3'] } ] },
  { id: 'l16', name: 'Read C, D, E', song: 'clair', items: [
    { t: 'card', pic: 'staffC', say: 'Notes can live on five lines. Middle C sits below, on its own little line.' },
    { t: 'find', keys: [19], staff: 'C', say: 'Play this middle C.' },
    { t: 'card', pic: 'steps', say: 'One step up on the lines is the next white key.' },
    { t: 'find', keys: [21], staff: 'D', say: 'Which key is this? Play it.' },
    { t: 'find', keys: [23], staff: 'E', say: 'Now this one. Read it and play it.' },
    { t: 'play', read: 1, name: 'Read it: stepping up', lines: ['C1 D2 E3*2'] },
    { t: 'play', read: 1, name: 'Read it: up and back', lines: ['C1 C1 D2 D2 E3 D2 C1*2'] } ] },
  { id: 'l17', name: 'Read F and G', song: 'world', items: [
    { t: 'card', pic: 'staffG', say: 'The curly sign wraps around the G line. A note on that line is G.' },
    { t: 'find', keys: [26], staff: 'G', say: 'Play this G, above middle C.' },
    { t: 'find', keys: [24], staff: 'F', say: 'This note is one step below G. Play it.' },
    { t: 'play', read: 1, name: 'Read it: stepping down', lines: ['G5 F4 E3 D2 C1*4'] },
    { t: 'play', read: 1, name: 'Read it: skips', lines: ['C1 E3 G5 E3 C1*2 G5*2'] } ] },
  { id: 'l18', name: 'Hands take turns', song: 'sleeping', items: [
    { t: 'card', pic: 'hands', say: 'Both hands on the keys. The right hand plays, then the left hand answers.' },
    { t: 'hand' },
    { t: 'play', name: 'Ask and answer', lines: ['C1 D2 E3 r L C5 D4 E3 r'] },
    { t: 'play', name: 'High and low', lines: ['G5 E3 C1*2 L G1 E3 C5*2'] },
    { t: 'play', name: 'Thumbs take turns', lines: ['C1 L G1 R C1*2 C1 L G1 R C1*2'] } ] },
  { id: 'l19', name: 'Both hands at once', song: 'buns2', items: [
    { t: 'card', pic: 'hands', say: 'Now press with both hands at the same time. Go slowly.' },
    { t: 'hand' },
    { t: 'play', name: 'Press together', lines: ['C1*2 C1*2 C1*4 & L C5*2 C5*2 C5*4'] },
    { t: 'play', name: 'Left holds, right walks', lines: ['C1 D2 E3 D2 C1*4 & L C5*4 C5*4'] },
    { t: 'play', name: 'Left hand moves too', lines: ['E3*2 D2*2 C1*4 & L C5*2 G1*2 C5*4'] } ] },
  { id: 'l20', name: 'The big concert', song: 'ode2', items: [
    { t: 'hand' },
    { t: 'play', read: 1, name: 'Read it: a last check', lines: ['E3 G5 F4 D2 E3 C1*3'] },
    { t: 'play', name: 'Ode to Joy, both hands', lines: ['E3 E3 F4 G5 G5 F4 E3 D2 & L C5*4 G1*4'] },
    { t: 'card', pic: 'bow', say: 'Concert time! Pick your three best songs and call everyone over.' } ] }
];
/* Old tunes, in our own simple versions. bar = beats in a bar, up = beats before the first bar */
const JB1 = 'E3 E3 E3*2 E3 E3 E3*2', JB2 = 'E3 G5 C1*1.5 D2*.5 E3*4', JB3 = 'F4 F4 F4*1.5 F4*.5 F4 E3 E3 E3*.5 E3*.5';
const LR = 'G5 E3 E3 r F4 D2 D2 r', LB = 'G4*1.5 A5*.5 G4 F3 E2 F3 G4*2';
const SONGS = [
  { id: 'jingle', name: 'Jingle Bells', level: 2, bar: 4, lines: [JB1, JB2, JB3, 'E3 D2 D2 E3 D2*2 G5*2', JB1, JB2, JB3, 'G5 G5 F4 D2 C1*4'] },
  { id: 'birthday', name: 'Happy Birthday', level: 3, bar: 3, up: 1, lines: ['g1*.5 g1*.5 a2 g1 C4 b3*2', 'g1*.5 g1*.5 a2 g1 D5 C4*2', 'g1*.5 g1*.5 G5 E3 C1 b2 a3', 'F4*.5 F4*.5 E3 C1 D2 C1*2'] },
  { id: 'buns', name: 'Hot Cross Buns', level: 1, bar: 4, lines: ['E3 D2 C1*2 E3 D2 C1*2', 'C1 C1 D2 D2 E3 D2 C1*2'] },
  { id: 'mary', name: 'Mary Had a Little Lamb', level: 1, bar: 4, lines: ['E3 D2 C1 D2 E3 E3 E3*2', 'D2 D2 D2*2 E3 E3 E3*2', 'E3 D2 C1 D2 E3 E3 E3 E3', 'D2 D2 E3 D2 C1*4'] },
  { id: 'ode', name: 'Ode to Joy', level: 2, bar: 4, lines: ['E3 E3 F4 G5 G5 F4 E3 D2', 'C1 C1 D2 E3 E3*1.5 D2*.5 D2*2', 'E3 E3 F4 G5 G5 F4 E3 D2', 'C1 C1 D2 E3 D2*1.5 C1*.5 C1*2'] },
  { id: 'twinkle', name: 'Twinkle, Twinkle', level: 3, bar: 4, lines: ['C1 C1 G4 G4 A5 A5 G4*2', 'F4 F4 E3 E3 D2 D2 C1*2', 'G5 G5 F4 F4 E3 E3 D2*2', 'G5 G5 F4 F4 E3 E3 D2*2', 'C1 C1 G4 G4 A5 A5 G4*2', 'F4 F4 E3 E3 D2 D2 C1*2'] },
  /* after = the lesson that gets her ready for it */
  { id: 'rhody', name: 'Go Tell Aunt Rhody', after: 11, level: 1, bar: 4, lines: ['L E3 E3*.5 D4*.5 C5 C5 D4 D4 F2*.5 E3*.5 D4*.5 C5*.5', 'L G1 G1*.5 F2*.5 E3 E3 D4*.5 C5*.5 D4*.5 E3*.5 C5*2'] },
  { id: 'lightly', name: 'Lightly Row', after: 12, level: 2, bar: 4, lines: [LR, 'C1 D2 E3 F4 G5 G5 G5 r', LR, 'C1 E3 G5 G5 C1*3 r', 'D2 D2 D2 D2 D2 E3 F4 r', 'E3 E3 E3 E3 E3 F4 G5 r', LR, 'C1 E3 G5 G5 C1*3 r'] },
  { id: 'cuckoo', name: 'Cuckoo, Cuckoo', after: 13, level: 1, bar: 3, lines: ['G5 E3 r G5 E3 r', 'D2 C1 D2 C1*2 r', 'D2 D2 E3 F4*2 D2', 'E3 E3 F4 G5*2 E3', 'G5 E3 r G5 E3 r', 'F4 E3 D2 C1*2 r'] },
  { id: 'saints', name: 'When the Saints', after: 14, level: 2, bar: 4, up: 3, lines: ['G1 B3 c4 d5*4', 'r G1 B3 c4 d5*4', 'r G1 B3 c4 d5*2 B3*2 G1*2 B3*2 A2*4', 'B3*2 B3 A2 G1*3 G1 B3*2 d5*2 d5 c4*3', 'r*2 B3 c4 d5*2 B3*2 G1*2 A2*2 G1*4'] },
  { id: 'london', name: 'London Bridge', after: 15, level: 2, bar: 4, lines: [LB, 'D1 E2 F3*2 E2 F3 G4*2', LB, 'D1*2 G4*2 E2 C1*3'] },
  { id: 'oldman', name: 'This Old Man', after: 15, level: 3, bar: 4, lines: ['G4 E2 G4*2 G4 E2 G4*2', 'A5 G4 F3 E2 D1 E2 F3', 'E2*.5 F3*.5 G4 C1 C1*.5 C1*.5 C1', 'C1*.5 D2*.5 E3*.5 F4*.5 G5*2', 'G5 D2 D2 F4 E3 D2 C1*2'] },
  { id: 'clair', name: 'Au Clair de la Lune', after: 16, level: 1, bar: 4, read: 1, lines: ['C1 C1 C1 D2 E3*2 D2*2', 'C1 E3 D2 D2 C1*4', 'C1 C1 C1 D2 E3*2 D2*2', 'C1 E3 D2 D2 C1*4'] },
  { id: 'world', name: 'New World Tune', after: 17, level: 2, bar: 4, read: 1, lines: ['E3*1.5 G5*.5 G5*2 E3*1.5 D2*.5 C1*2', 'D2 E3 G5 E3 D2*4', 'E3*1.5 G5*.5 G5*2 E3*1.5 D2*.5 C1*2', 'D2 E3 D2*1.5 C1*.5 C1*4'] },
  { id: 'sleeping', name: 'Are You Sleeping?', after: 18, level: 2, bar: 4, lines: ['C1 D2 E3 C1 L C5 D4 E3 C5', 'E3 F4 G5*2 L E3 F2 G1*2', 'G4*.5 A5*.5 G4*.5 F3*.5 E2 C1 G4*.5 A5*.5 G4*.5 F3*.5 E2 C1', 'C1 L G1 R C1*2 C1 L G1 R C1*2'] },
  { id: 'buns2', name: 'Hot Cross Buns, both hands', after: 19, level: 2, bar: 4, lines: ['E3 D2 C1*2 E3 D2 C1*2 & L C5*4 C5*4', 'C1 C1 D2 D2 E3 D2 C1*2 & L C5*2 G1*2 C5*4'] },
  { id: 'ode2', name: 'Ode to Joy, both hands', after: 20, level: 3, bar: 4, lines: ['E3 E3 F4 G5 G5 F4 E3 D2 & L C5*4 G1*4', 'C1 C1 D2 E3 E3*1.5 D2*.5 D2*2 & L C5*4 G1*4', 'E3 E3 F4 G5 G5 F4 E3 D2 & L C5*4 G1*4', 'C1 C1 D2 E3 D2*1.5 C1*.5 C1*2 & L C5*4 G1*2 C5*2'] }
];

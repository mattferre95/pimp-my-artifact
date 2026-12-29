// Sample content, used by the gallery and the tracker.
const GAMES = [
  { id: 'hood', name: 'Corner Block', about: 'Build up one street, one empty lot at a time.' },
  { id: 'buzz', name: 'Night Buzz', about: 'You are the mosquito. Nobody sleeps tonight.' },
  { id: 'jug', name: 'Splash Range', about: 'Hit the target and make a mess.' },
  { id: 'ufo', name: 'Cloud Courier', about: 'Late parcels, delivered above the clouds.' },
];
const TASKS = [
  ['hood', 'Draw the first street'],
  ['hood', 'Choose the opening song'],
  ['hood', 'Write the first five minutes'],
  ['hood', 'Set up the project', 1],
  ['hood', 'Collect reference photos', 1],
  ['buzz', 'Record the wing sound'],
  ['buzz', 'Add a second bedroom'],
  ['buzz', 'Ask three friends to play'],
  ['buzz', 'Make the start screen', 1],
  ['jug', 'Design the third level'],
  ['jug', 'Make the splash bigger'],
  ['jug', 'Write the store text'],
  ['jug', 'Add a slow replay', 1],
  ['ufo', 'Sketch the city map'],
  ['ufo', 'Name the main character'],
  ['ufo', 'Test the controls on a phone'],
  ['ufo', 'Light the night sky', 1],
  ['ufo', 'Finish the first delivery', 1],
].map(([game, text, done], i) => ({ id: 't' + i, game, text, done: !!done }));

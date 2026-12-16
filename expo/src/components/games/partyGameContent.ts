/** Single-device prompts. Players judge out loud. Nothing is recorded or sent. */
export const syncTopics = [
  'A pizza topping', 'A fruit you peel', 'A superhero power', 'A beach essential',
  'A breakfast drink', 'A pet name', 'A famous landmark', 'A board game',
  'A flower', 'An ice cream flavor', 'A kitchen gadget', 'A way to travel',
  'A red food', 'An animal that jumps', 'A song everyone knows', 'A movie snack',
  'Something in a backpack', 'A jungle animal', 'An Olympic sport', 'A birthday gift',
  'A musical instrument', 'A rainy day activity', 'A green vegetable', 'A dance move',
  'Something in a hotel room', 'A shape', 'A city in Europe', 'A cartoon animal',
  'A planet', 'A sandwich filling', 'Something with wheels', 'A coffee shop order',
  'A dessert', 'A winter sport', 'A reason to be late', 'A thing you collect',
  'A job that needs a uniform', 'A school subject', 'A famous painting', 'A farm animal',
  'Something that flies', 'A yellow object', 'A wild cat', 'Something you wear in winter',
  'Something made of glass', 'A midnight snack', 'An ocean creature', 'A type of shoe',
  'A number from one to ten', 'A ball sport', 'An app you use every day', 'A party decoration',
  'A zoo animal', 'Something you can fold', 'A thing you might lose', 'A sign of summer',
  'A mode of exercise', 'A magical creature', 'A fast food order', 'Something you charge',
];

export const wrongQuestions = [
  'What color is fresh snow?', 'What sound does a cat make?', 'What do you use to brush your teeth?',
  'How many legs does a spider have?', 'What do bees make?', 'What do you wear on your feet?',
  'What do cows drink?', 'What do you use to see?', 'Where do fish live?',
  'What number comes after three?', 'What shape is a wheel?', 'What do you sleep on?',
  'What color is a ripe banana?', 'What do you put on a birthday cake?', 'What do chickens lay?',
  'What do you use to unlock a door?', 'How many days are in a week?', 'Where do birds build nests?',
  'What do you breathe?', 'What falls from clouds?', 'What do you use to tell time?',
  'What do you spread on toast?', 'Which animal has a trunk?', 'What is ice made of?',
  'What do you wash your hands with?', 'What sound does a dog make?', 'Which planet do we live on?',
  'What do you use to cut paper?', 'What is two plus two?', 'What keeps your food cold?',
  'What is the opposite of hot?', 'What do you use to smell?', 'What do you use to take a selfie?',
  'How many months are in a year?', 'What do you drive on a road?', 'What do you write with?',
  'Which fruit makes orange juice?', 'What do you do with a book?', 'What do you use to hear?',
  'What do you wear when it rains?', 'What color is grass?', 'What do airplanes fly through?',
  'What do you use to eat soup?', 'How many wheels does a bicycle have?', 'What do you do with a ball?',
  'What do you call a baby dog?', 'Which animal says moo?', 'What do you wear on your head?',
  'What do you use to dry yourself?', 'What color is a stop sign?', 'What is the opposite of up?',
  'How many fingers are on one hand?', 'What do you pour into a glass?', 'Where do you keep your clothes?',
  'What do you use to call a friend?', 'What day comes after Monday?', 'What is the capital of France?',
  'What do you sit on?', 'What color is a clear daytime sky?', 'What do you use to sweep a floor?',
  'What lights up the daytime sky?', 'Where do trains run?', 'What do you put on a pizza?',
  'Which animal has a long neck?', 'What do you wear on your hands in winter?', 'Where do you bake a cake?',
  'How many sides does a triangle have?', 'What are fries made from?', 'What do you do when you are tired?',
  'What do you use to paint a wall?', 'What is the opposite of left?', 'What swims in a fish tank?',
  'What do you use to open a can?', 'Where do you go to borrow books?', 'What do you call a baby cat?',
  'What do you put in a pencil case?', 'What do you wear over socks?', 'What shape is a basketball?',
  'What do you carry groceries in?', 'What do you take to the beach?', 'What do you use to make toast?',
  'What month comes after January?', 'What is popcorn made from?', 'What sound does a duck make?',
  'What do you use to comb your hair?', 'What does a clock tell you?', 'What is the opposite of day?',
  'What do you use to tie your shoes?', 'What animal has black and white stripes?', 'What comes out of a tap?',
  'What do you need to fly a kite?', 'What shape is a coin?', 'Where do you go to see a movie?',
  'How many hours are in a day?', 'Where do you put a pillow?', 'What do you put in a wallet?',
  'What do you read on a menu?', 'What do you wear to go swimming?', 'What do you do with a camera?',
  'What do you put in a vase?', 'What do you call a group of sheep?', 'What do you use to clean a window?',
];

export const missions = [
  'Get someone to say “banana” without saying it yourself.',
  'Get someone to hum part of a song.',
  'Get two people to agree on a pizza topping.',
  'Get someone to tell you their favorite movie.',
  'Get someone to count backwards from three.',
  'Make someone imitate an animal sound.',
  'Get someone to finish a sentence you start.',
  'Use the word “penguin” twice in one conversation.',
  'Get someone to describe their dream holiday.',
  'Get someone to name two things that fly.',
  'Make someone ask you “Why?” twice.',
  'Get someone to teach you a word in another language.',
  'Get someone to copy your hand gesture.',
  'Get someone to say the name of a planet.',
  'Get someone to guess your favorite color.',
  'Start a conversation about the best breakfast food.',
  'Get someone to name a song with a color in its title.',
  'Get someone to recommend a TV show.',
  'Use three different fruit names in one sentence.',
  'Get someone to say a number bigger than a hundred.',
  'Make someone laugh with a made-up word.',
  'Get someone to explain the rules of a sport.',
  'Get someone to name a city starting with the letter S.',
  'Get someone to tell a joke.',
  'Get someone to suggest a name for an imaginary pet.',
  'Get two people to choose between tea and coffee.',
  'Get someone to do a thumbs-up.',
  'Say “meanwhile” three times in different sentences.',
  'Get someone to tell you what day tomorrow is.',
  'Get someone to name a musical instrument.',
];

/** Rotate a circle of players around one fixed seat. For odd groups a bye
 * joins another player for a final pair. Both roles rotate each round. */
export function syncPairs(players: number, rounds: number) {
  const seats = Array.from({ length: players }, (_, i) => i);
  const result: [number, number][] = [];
  if (players % 2) seats.unshift(-1);
  for (let round = 0; round < rounds; round++) {
    for (let i = 0; i < seats.length / 2; i++) {
      const a = seats[i], b = seats[seats.length - 1 - i];
      if (a !== -1) result.push([a, b]);
    }
    if (seats[0] === -1) result.push([seats[players], seats[1]]);
    seats.splice(1, 0, seats.pop()!);
  }
  return result;
}

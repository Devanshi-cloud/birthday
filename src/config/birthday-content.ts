import type { PhotoId, QuizId } from "@/types/progress";

export const people = {
  recipientFullName: "Prashant",
  recipientNickname: "Prashant",
  sender: "Devanshi",
  birthdayLabel: "11 December",
  worldName: "our world",
} as const;

/** Puzzle code: day, month, and the final two digits of the year. */
export const secretCode = "111202";

export const intro = {
  darkLine: "Psst… there’s something waiting for you across the shore.",
  followButton: "Follow the waves",
  gateLines: [
    "This place was made for one special person.",
    "If you think that might be you… solve the little mystery.",
  ],
  gateButton: "Solve the mystery",
} as const;

export type StoryBeat =
  | { kind: "grow"; text: string; button: string }
  | {
      kind: "choice";
      text: string;
      choices: { label: string; response: string; restart?: boolean }[];
      continueButton: string;
    }
  | { kind: "text"; text: string; button: string }
  | { kind: "question"; question: string; instruction: string; button: string };

export const story: { title: string; beats: StoryBeat[] } = {
  title: "A little story about you",
  beats: [
    {
      kind: "grow",
      text: "Once upon a time, a little family welcomed someone who would grow up to become someone's favourite person, their biggest comfort, and the reason behind countless smiles.",
      button: "Aww, keep going",
    },
    {
      kind: "choice",
      text: "Hmm? He's handsome, thoughtful, and has a heart full of ambition. He gets so caught up in his work, always busy building something and chasing his dreams. Sometimes you wonder how one person can have so much on his plate and still make someone feel so special. ❤️",
      choices: [
        { label: "He loves taking pictures. ❤️", response: "That’s right. He always knows how to capture a moment." },
        { label: "He loves going parachute gliding. 🪂", response: "That brings back an unpleasant memory for him. Let’s start again.", restart: true },
      ],
      continueButton: "Keep going",
    },
    {
      kind: "text",
      text: "He grew up putting his whole heart into everything. Loving deeply, caring endlessly, and finding joy in the little things. He never really knew how to do things halfway, and perhaps that's what makes him so special. ❤️",
      button: "And then?",
    },
    {
      kind: "text",
      text: "But before all those adventures began, there was one special day when he came into this world, bringing new joy and happiness to his family. ❤️",
      button: "What was the day?",
    },
    {
      kind: "question",
      question: "What was the date he came into this world?",
      instruction: "Enter the day, month, and last two digits of the year. Six little numbers are your key.",
      button: "Enter the key",
    },
  ],
};

export const codeScreen = {
  title: "The secret gate",
  format: "Day · Month · Year (last two digits)",
  label: "Six-digit secret code",
  submit: "Open the gate",
  wrong: ["Hmm… that key doesn’t quite fit.", "Think of the birthday in the story and try again."],
  incomplete: "Your key needs all six digits.",
  hintsTitle: "Need a hint?",
  skip: "Skip animation",
};

export interface Hint {
  id: string;
  position: "Start" | "Middle" | "End";
  text: string;
  reveal: string;
}

export const hints: Hint[] = [
  { id: "day", position: "Start", text: "His birthday comes 21 days before New Year's Day. What date is 21 days before January 1?", reveal: "11" },
  { id: "month", position: "Middle", text: "His birthday month comes two months before his girlfriend's. Which month is two months before February?", reveal: "12" },
  { id: "year", position: "End", text: "He's turning 24 in 2026. What year was he born? Take the last two digits.", reveal: "02" },
];

export const poem = {
  title: "A Dream About Us",
  text: `Last night, I saw a dream about us.

It was morning, soft and golden,
the sun was waking slowly,
and we were somewhere in a field
where the sunflowers seemed to go on forever.

We were running through them, laughing,
with the flowers brushing against our hands,
and that cool little breeze kept following us,
playing with your hair as you ran.

I remember your laughter.

It was everywhere,
somewhere between the sound of the wind
and the flowers moving in the morning air.

You kept running ahead of me,
and I kept trying to catch you,
but honestly, I wasn't in much of a hurry.

I think I just wanted to watch you smile.

The whole world looked golden that morning.
The sky was blue,
the breeze was light,
and for once, nothing felt out of place.

Just you and me,
running without a reason,
laughing without a care,
with the wind in our hair
and sunlight everywhere.

Then you turned around.

You looked at me and smiled,
and somehow, for that little while,
everything became still.

The flowers kept dancing,
the wind kept blowing,
but I only remember you.

I remember wishing that morning
would forget how to end.

I wanted to stay there with you,
just a little longer,
in that field of gold,
where the breeze was cold
and your smile made everything warm.

Maybe it was only a dream.

But if dreams have a place
where beautiful moments stay,
then I know where I'd go tonight.

Back to that field,
back to that morning,
back to the wind through the flowers...

and back to you,
running ahead of me,
laughing as I try to catch you. 💙`,
} as const;

export const welcome = {
  title: "Welcome to our world, Prashant.",
  lines: [
    "This world was created and inspired by your poem.",
    "Just follow the path. I've left a few little surprises along the way, each one with a piece of us in it. ❤️",
  ],
  poemButton: "Open the poem",
  button: "Time to explore! 🗺️",
};

export const tutorial = {
  title: "Time to explore! 🗺️",
  keyboard: "Use ← → or A / D to move around. Press E or Enter when you're near something glowing.",
  touch: "Press and hold the arrow buttons to move. The action button appears when you're nearby.",
  easy: "Having trouble finding your way? Turn on “Easy Navigation” in the top corner.",
  button: "Got it",
};

export interface QuizContent {
  id: QuizId;
  speaker: "sign" | "crab";
  title: string;
  intro: string[];
  question: string;
  options: number[];
  unit?: string;
  answer: number;
  wrong: string;
  extraHelp: string;
  success: string[];
  successButton: string;
}

export const quizzes: Record<QuizId, QuizContent> = {
  distance: {
    id: "distance",
    speaker: "sign",
    title: "A little calculation before you go",
    intro: [],
    question: "The gate is 120 metres from the bridge, and the bridge is 180 metres from the garden. How far will you travel along this path?",
    options: [260, 300, 320],
    unit: "metres",
    answer: 300,
    wrong: "Add the two parts of the path together. Don’t worry, this won’t go on a work report.",
    extraHelp: "Hint: 120 + 180. First, 20 + 80 = 100. Then 100 + 100 = 200. What’s the total?",
    success: ["That’s right! 300 metres.", "The path to your surprise is officially open."],
    successButton: "Cross the bridge",
  },
  multiplication: {
    id: "multiplication",
    speaker: "crab",
    title: "The path guardian",
    intro: ["I’m the guardian of this path.", "The rule is simple. I hear you’re good at maths?"],
    question: "7 × 8 = …?",
    options: [54, 56, 64],
    answer: 56,
    wrong: "Hint: 7 × 4 is 28. Now just double it.",
    extraHelp: "Hint: 28 + 28. Eight plus eight is 16, so the last digit is 6.",
    success: ["56! All right, you may pass.", "I just wanted to make sure the surprise reached the right person."],
    successButton: "Thanks, little crab!",
  },
};

export const crabNotReady = ["Oh, wait a second.", "Something sparkly was near the flowers. Go have a look — I’ll wait here."];

export interface PhotoContent {
  id: PhotoId;
  title: string;
  caption: string[];
  alt: string;
}

export const photos: Record<PhotoId, PhotoContent> = {
  "photo-1": {
    id: "photo-1",
    title: "Little Prashant",
    caption: ["A little glimpse of the boy who grew up to become my favourite person."],
    alt: "A childhood photo collage of Prashant"
  },
  "photo-2": {
    id: "photo-2",
    title: "That little sparkle",
    caption: ["I hope you never lose that little sparkle in your eyes, no matter where life takes you."],
    alt: "A portrait photo of Prashant"
  },
  "photo-3": {
    id: "photo-3",
    title: "Adventures ahead",
    caption: [
      "Here’s to all the little adventures we haven’t had yet, the memories we haven’t made, and all the ordinary days that will become special just because we shared them.",
    ],
    alt: "A photo of two drinks shared together at a cafe"
  },
  "photo-4": {
    id: "photo-4",
    title: "A little love note",
    caption: ["A little reminder that you make every ordinary day feel more beautiful. ❤️"],
    alt: "Devanshi taking a full-length mirror selfie in a floral dress",
  },
  "photo-5": {
    id: "photo-5",
    title: "My favorite view",
    caption: ["The dress I wore when we became us"],
    alt: "A close-up car selfie of Devanshi wearing a heart pendant",
  },
  "photo-6": {
    id: "photo-6",
    title: "From the very beginning",
    caption: ["Before I knew what love would feel like."],
    alt: "A baby photo collage decorated with hearts",
  },
};

export const photoOneHint = "There’s something sparkling near the flowers. Take a closer look…";

export const letter = {
  greeting: "To my love,❤️",
  paragraphs: [
    "I want you to know how blessed I feel to have you in my life. More than anything, I wish to see you happy, at peace, and fulfilled in everything you do. I want to be the person you can turn to when the world feels heavy, when nothing makes sense, or when you just need someone to listen.",
    "I want to keep discovering new sides of you and understand you in ways no one else does. Your trust and loyalty mean more to me than I can ever explain, and I'll always cherish them.",
    "Sometimes I wonder, how did someone I once just talked to become my favourite person, my comfort, and such a beautiful part of my everyday life?",
    "You came into my life so unexpectedly, and yet loving you feels like the most natural thing in the world.",
    "I love the little things about you: your voice, your laughter, the way you talk, your little habits, even the things you probably don't realise I notice. Somehow, they've all found a special place in my heart.",
    "Sometimes I scroll through our old conversations and smile, wondering how I got so lucky to find someone like you. You bring me joy in the simplest ways, and even ordinary moments feel special when you're in them.",
    "I don't need perfect days or grand gestures. I just want more moments with you: more random conversations, more laughter, more adventures, and more memories we can look back on someday.",
    "I'm so proud of who you are and everything you're working towards. I hope I can keep cheering you on, standing beside you, and reminding you how deeply you're loved.",
    "If I could choose again, I'd still choose you. In every version of life, through every unexpected turn, I'd want our paths to find each other.",
    "I love you, more than these words could ever hold.",
  ],
  signature: "Yours, forever 🤍\nDevanshi",
  saveButton: "Save the letter & keep exploring",
  closeButton: "Close the letter",
};

export const stageContent = {
  arriveLines: ["All right, one last stop.", "No more calculations this time. Promise."],
  openButton: "Open your surprise",
  headline: `Happy Birthday, My Love! 🎂🤍`,
  date: people.birthdayLabel,
  wishLines: ["Before the candles go out, make a wish.", "You don’t have to say it out loud. Keep it in your heart."],
  wishButton: "I’m ready",
  blowLine: "Now blow out the candles…",
  holdButton: "Blow out the candles",
  holdHint: "Press and hold for about two seconds",
  clickAlternative: "Blow out the candles (tap once)",
};

export const finalMessage = {
  opening: "Happy Birthday, My Love! 🎂🤍",
  paragraphs: [
    "Thank you for being born and for making your way through life so beautifully.",
    "May every step you take bring you something good, may your heart always find reasons to be happy, and may everything you're working towards slowly fall into place.",
    "Stay healthy, keep laughing, eat lots of good food, and don't forget to make time for yourself.",
  ],
  love: "Stay Blessed baby! 🌷🌻🌹🌼",
  signature: "— Devanshi",
  showAll: "Show everything",
  buttons: { album: "See all the photos", letter: "Read the letter again", restart: "Start from the beginning" },
  restartConfirm: {
    title: "Start from the beginning?",
    body: "All progress (found photos, quizzes, and the letter) will be cleared from this device.",
    confirm: "Yes, start over",
    cancel: "Never mind",
  },
};

export const resume = {
  title: "You’ve been here before.",
  body: "Would you like to pick up where you left off, or start again at the beach?",
  continueButton: "Continue the journey",
  restartButton: "Start again",
};

export const worldText = {
  album: "Album",
  albumTitle: "Memory album",
  albumEmpty: "No photos yet. Let’s explore first.",
  easyModeOn: "Easy Navigation: on",
  easyModeOff: "Easy Navigation",
  nextLocation: "Next location",
  memoryProgress: (n: number, total: number) => `Memories found: ${n}/${total}`,
  barrierBridge: "The bridge is still up. Read the project board first.",
  barrierCrab: "The path guardian crab is still in the way.",
  barrierArchery: "The archery range is just ahead. Hit three bullseyes to continue.",
  barrierStage: "The path ahead is still closed. Find the garden memories first.",
};

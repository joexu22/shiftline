// The tales. Every spoken line is [speaker, words, direction]. The direction is for the
// actor only. Objects move the stage. voice/voice-sheet.xlsx is generated from this file.
const npc = (name, color, cloth, hair, shadow, cut, extra = {}) => ({
  name,
  color,
  cloth,
  hair,
  shadow,
  look: { hair: cut, ...extra },
})
// People who appear only in the tales. Shades are the dead of older books.
export const players = {
  virgil: { ...npc('Virgil', '#e8e0c8', '#6d7f9c', '#c9ccd2', '#7f8794', 'short', { robe: true }), shade: true },
  roland: { ...npc('Roland', '#9db4d8', '#39508a', '#7a4c30', '#4e3120', 'short', { tool: 'sword' }), shade: true },
  aglauros: { ...npc('Aglauros', '#b9c4b4', '#6f7f70', '#4a4644', '#33302f', 'long', { robe: true }), shade: true },
  achilles: { ...npc('Achilles', '#d9a24e', '#8f2434', '#e0c27a', '#a1833f', 'long'), shade: true },
  penelope: { ...npc('Penelope', '#8fb4dc', '#2f4f7d', '#4b4650', '#322e38', 'long', { robe: true }), shade: true },
  timon: { ...npc('Timon', '#c9b38a', '#7d6a4c', '#b9b9b4', '#83837e', 'spiky', { robe: true }), shade: true },
  pentheus: { ...npc('Pentheus', '#7fae7a', '#1f4a38', '#2d2622', '#1c1714', 'short', { tool: 'staff', robe: true }), shade: true },
  hippolytus: { ...npc('Hippolytus', '#f0f0f4', '#8f97ab', '#4a372b', '#30241c', 'spiky'), shade: true },
  pell: npc('Pell', '#e2c28f', '#7a6a52', '#c98a4a', '#8f5f30', 'spiky', { tool: 'shield' }),
  sef: npc('Sef', '#ffd9a0', '#a86a3c', '#b0683c', '#7a4527', 'long', { robe: true }),
  maren: npc('Maren', '#ffe9a8', '#7a2f5a', '#e6cf8a', '#b39a58', 'short', { robe: true }),
  brand: npc('Sergeant Brand', '#d98a6a', '#6b3a34', '#3c2a26', '#281b18', 'bun', { tool: 'sword' }),
  hob: npc('Hob', '#c7b08c', '#5a5348', '#6b5a48', '#463a2e', 'short'),
  oss: npc('Oss', '#a9d8b0', '#4b7a5a', '#8a5a34', '#5e3c22', 'spiky', { tool: 'vial' }),
  verra: npc('Captain Verra', '#e0a05a', '#5a3f6a', '#8c3f2a', '#5f2a1c', 'bun', { tool: 'sword' }),
  ivo: npc('Ivo', '#d8cfa8', '#5b5f7a', '#6a5038', '#473524', 'short', { tool: 'letter' }),
}
export const chapters = ['The Fall', 'The Shade', 'The Return']

// options: open ones continue with `then`. Locked ones say why this person cannot.
const choose = (...options) => ({ choose: options })
const can = (text, then, vow) => ({ text, then, vow })
const cannot = (text, why) => ({ text, why })

export const tales = {
  opening: {
    title: 'The Stair',
    kicker: 'Prologue',
    place: 'salt',
    mood: 'night',
    quote: ['To run o’er better waters hoists its sail', 'Purgatorio, Canto I'],
    stage: { virgil: [300, -1], ash: [205, 1] },
    script: [
      ['virgil', 'Well now. Come up out of the dark. Mind the first step, everyone trips on the first step.', 'Warm greeting to someone who has just arrived, a small chuckle in it.'],
      ['virgil', 'I led a poet up this mountain once. He was frightened of everything, and he wrote all of it down.', 'Fond memory. Dry amusement on the last clause.'],
      ['virgil', 'Seven terraces. On each one there is somebody who did a terrible thing, and had a beautiful word for it.', 'Slow campfire storytelling. Weight on beautiful.'],
      ['ash', 'I don’t need a guide. I hold the front. That’s all I do.', 'Flat, tired, certain. Not rude.'],
      ['virgil', 'So I heard. And what is your word for it, friend?', 'Gentle, already knowing the answer.'],
      ['ash', 'Humility.', 'One word. Completely sincere.'],
      ['virgil', 'Ah. Then we had better start with you.', 'Quiet, kind, a little sorry.'],
    ],
  },

  // ——— Ash and Roland ———
  ash1: {
    title: 'The Last Watch',
    who: 'ash',
    place: 'salt',
    mood: 'dusk',
    quote: ['O ye proud Christians! wretched, weary ones!', 'Purgatorio, Canto X'],
    stage: { ash: [120, 1], pell: [60, 1] },
    script: [
      ['virgil', 'There was a salt town with one gate, and a company of six to keep it. Ash had not slept in two days.', 'Opening a tale. Slow and low.'],
      ['pell', 'Let me take the second hour. Please. You’re swaying on your feet.', 'Young, eager, worried. Trying not to sound like it matters.'],
      ['ash', 'I’m fine. Go and check the boats.', 'Automatic. Not looking at him.'],
      ['pell', 'I checked them. They’re ready. They’ve been ready since noon. I can hold a gate, you know. You taught me how.', 'Hurt pride under the good humour.'],
      { mood: 'fire', sound: 'danger' },
      ['virgil', 'The raiders came at dusk. There was time to run. It would have taken one order.', 'Lower. The story turns.'],
      ['pell', 'Ash! There are too many! Do we stand, or do we go?', 'Shouting over noise, frightened, waiting to be told.'],
      choose(
        cannot('“Pell, take the arch with me.”', 'Then the gate would be someone else’s.'),
        cannot('“Everyone to the boats. Now.”', 'Ash has never once given that order.'),
        can('“Get behind me.”', [
          ['ash', 'Get behind me. All of you. Nobody touches this gate but me.', 'A command. Iron. It should almost sound noble.'],
          { at: { pell: 92 }, sound: 'hurt' },
          ['pell', 'I could have helped. I was right here.', 'Failing breath. Not angry. Puzzled.'],
          { fall: 'pell', sound: 'ko' },
          ['virgil', 'In the morning the gate was held, and there was no town behind it.', 'Very plain. No drama at all.'],
          ['ash', 'I never let one of them through. Not one.', 'Hollow. Said to nobody.'],
        ]),
      ),
    ],
  },
  ash2: {
    title: 'The Horn',
    who: 'ash',
    place: 'salt',
    mood: 'gray',
    quote: ['After the dolorous discomfiture / When Charlemagne the holy emprise lost, / So terribly Orlando sounded not.', 'Inferno, Canto XXXI'],
    stage: { ash: [180, 1], roland: [290, -1], io: [110, 1] },
    script: [
      ['roland', 'You stand well. I stood like that. They made a song of it.', 'Noble, resonant, exhausted. Admiring and warning at once.'],
      ['io', 'Ash, who is he? There’s frost on his armour.', 'Hushed, curious.'],
      ['virgil', 'Roland. Rearguard to Charlemagne. His friend Oliver asked him three times to blow that horn and bring help.', 'Introducing him respectfully, aside.'],
      ['roland', 'Three times. I said it would shame my family. Twenty thousand men were standing behind my family’s good name.', 'Controlled. The number costs him.'],
      ['ash', 'But you held the pass.', 'Needing it to be true.'],
      ['roland', 'I held it until there was nobody left to hold it for. Then I blew the horn. It was very loud. It burst my temple. And it was late.', 'Slow. Each short sentence lands alone.'],
      ['roland', 'There is a woman behind you with two good arms. What do you call it when you do not ask her?', 'Direct, soft, no mercy.'],
      choose(
        can('“I call it protecting her.”', [
          ['ash', 'I call it protecting her.', 'Defensive, less certain than usual.'],
          ['roland', 'So did I. Ask her what she calls it.', 'Almost a smile.'],
          ['io', 'Lonely, mostly. For both of us.', 'Kind and honest.'],
        ], 'shield'),
        can('“I don’t know how to ask.”', [
          ['ash', 'I don’t know how. To ask.', 'It is dragged out of them. Very quiet.'],
          ['roland', 'Nor did I. It is one breath. It weighs more than the sword.', 'Gentle, a soldier to a soldier.'],
          ['io', 'You just did it, I think.', 'Smiling, warm.'],
        ], 'ask'),
      ),
      ['roland', 'The arch up ahead has your face on it. Go on. And for pity’s sake, make some noise.', 'Gruff send-off, a hint of humour.'],
    ],
  },
  ash3: {
    title: 'The Second Hour',
    who: 'ash',
    place: 'salt',
    mood: 'dawn',
    stage: { ash: [120, 1], pell: [60, 1], io: [215, -1] },
    script: [
      ['virgil', 'The mountain does one kindness. When you have paid, it lets you stand in the old place again. Only to answer.', 'Hushed wonder.'],
      ['pell', 'Let me take the second hour. Please. You’re swaying on your feet.', 'Exactly as before: young, eager, worried.'],
      choose(
        cannot('“Get behind me.”', 'Not this time.'),
        can('“The gate is yours, Pell.”', [
          ['ash', 'The gate is yours, Pell.', 'Difficult. Then a long breath out.'],
          ['pell', 'Really? I mean, yes. Yes. I have it.', 'Astonished joy, then standing up straight.'],
          { at: { pell: 122, ash: 78 }, sound: 'road' },
          ['ash', 'Wake me if you need me. And Pell, if there are too many, you run. That’s an order.', 'Tender. The last sentence is the one that matters.'],
          ['io', 'You sat down. I’ve never seen you sit down.', 'Softly amazed.'],
          ['ash', 'It’s a good wall. I never noticed. It’s good to lean on.', 'Sleepy, surprised, nearly happy.'],
        ]),
      ),
    ],
  },

  // ——— Io and Aglauros ———
  io1: {
    title: 'The Rewritten Line',
    who: 'io',
    place: 'hall',
    mood: 'night',
    quote: ['My blood was so with envy set on fire, / That if I had beheld a man make merry, / Thou wouldst have seen me sprinkled o’er with pallor.', 'Purgatorio, Canto XIV'],
    stage: { io: [230, -1], sef: [160, 1], maren: [360, -1] },
    script: [
      ['virgil', 'A house of singers, and a fever in it. Four doses of medicine. Io kept the book that said who got them.', 'Storytelling. Quiet, candlelit.'],
      ['maren', 'Is that you, Io? They said you’d come round to me by evening. I can hardly hold a note.', 'Charming even when ill. A singer’s voice gone thin.'],
      ['sef', 'Give it to him. Everyone says so. I’m only the third row, Io. Nobody would hear the difference.', 'Weak, trying to be brave, believes it.'],
      ['io', 'I would hear it.', 'Low, fierce, loving.'],
      ['virgil', 'And that was true. That is the trouble with it. The best lies are built on something true.', 'Confiding, rueful.'],
      choose(
        cannot('“Maren first. He’s the sickest.”', 'Maren has been first all his life.'),
        cannot('“I’ll tell them both the truth.”', 'Then it would be a choice. Io prefers a correction.'),
        can('Write: “Maren. Already attended.”', [
          { sound: 'page' },
          ['io', 'Maren. Already attended. There. Now it’s fair.', 'Writing as she speaks. Calm, tidy, terrible.'],
          ['maren', 'Io? Is somebody there?', 'Calling into an empty corridor. Fading.'],
          { fall: 'maren', sound: 'ko' },
          ['io', 'Someone finally chose you, Sef. Remember that.', 'Tender, and slightly too bright.'],
          ['sef', 'Where’s Maren? Why isn’t he singing?', 'Recovering, small, beginning to understand.'],
        ]),
      ),
    ],
  },
  io2: {
    title: 'The Doorway',
    who: 'io',
    place: 'hall',
    mood: 'gray',
    quote: ['“I am Aglaurus, who became a stone!”', 'Purgatorio, Canto XIV'],
    stage: { io: [200, 1], aglauros: [300, -1], ash: [130, 1] },
    script: [
      ['aglauros', 'You can’t come through. I’m guarding the door. It’s what I’m for.', 'Brittle, precise, each word set down like a stone.'],
      ['io', 'Guarding it from whom?', 'Friendly, careful.'],
      ['aglauros', 'My sister. A god loved her. I sat down on the step so he could never reach her. I said I would not move. He took me at my word.', 'Even and cold, with old fury far down in it.'],
      ['virgil', 'Ovid tells it. Envy breathed on her while she slept, and in the morning she could not bear one happy person in the house.', 'Aside, sad.'],
      ['io', 'You must have thought you were protecting someone.', 'Recognising herself. Slower.'],
      ['aglauros', 'I kept a count of everything she was given. You know the feeling. It’s warm, at first. Then you find you can’t feel your hands.', 'Intimate, almost seductive, then bleak.'],
      choose(
        can('“I only ever helped people.”', [
          ['io', 'I only ever helped people. The ones no one helped.', 'Quick, a little shaken.'],
          ['aglauros', 'Yes. And what did you feel when the others were happy?', 'Gentle as a blade.'],
          ['io', 'Oh. I felt robbed.', 'The realisation arrives as she says it. Tiny.'],
        ], 'robbed'),
        can('“I still have the count. All of it.”', [
          ['io', 'I still have it. The count. Every slight, every favour. I could recite it.', 'Confessing something she was proud of.'],
          ['aglauros', 'Then put it down while you still have fingers.', 'The first warmth she has shown.'],
          ['io', 'It’s very heavy. I hadn’t noticed.', 'Wondering, soft.'],
        ], 'count'),
      ),
      ['aglauros', 'Go in. I can’t move. But I can look the other way. That’s new.', 'Dry, cracked, a trace of humour.'],
    ],
  },
  io3: {
    title: 'Already Attended',
    who: 'io',
    place: 'hall',
    mood: 'dawn',
    stage: { io: [280, 1], sef: [190, 1], maren: [360, -1] },
    script: [
      ['maren', 'Is that you, Io? They said you’d come round to me by evening.', 'As before, thin and charming.'],
      choose(
        cannot('Write: “Already attended.”', 'The pen will not make the mark.'),
        can('Go in and sit with him.', [
          { at: { io: 325 } },
          ['io', 'It’s me. I’m late. I was angry with you, and you never did anything but sing.', 'Plain, ashamed, warm.'],
          ['maren', 'Well, I did sing rather a lot. Was it any good?', 'Laughing weakly. Really asking.'],
          ['io', 'It was the best thing in this house. I used to stand on the stairs so nobody would see me listening.', 'Giving it away at last. Tears and a smile.'],
          { sound: 'road' },
          ['sef', 'Io, there’s enough. If we cut it five ways there’s enough for a start. Did nobody ask?', 'Clear and practical, stronger now.'],
          ['io', 'No. Nobody asked. I had the book.', 'Quiet. Rueful. Closing it.'],
        ]),
      ),
    ],
  },

  // ——— Cal and Achilles ———
  cal1: {
    title: 'The Clean Order',
    who: 'cal',
    place: 'market',
    mood: 'dusk',
    quote: ['And they the knot of anger go unloosing.', 'Purgatorio, Canto XVI'],
    stage: { cal: [170, 1], brand: [115, 1] },
    script: [
      ['virgil', 'A market city, a cloth hall, a gang inside it with thirty hostages. Cal had the watch, and one order left to give.', 'Brisk scene-setting. Tension underneath.'],
      ['brand', 'They’re mixed in together, sir. If we loose now we hit both. But if we go in now, we save most of them.', 'Urgent, professional, controlled.'],
      ['cal', 'Most. Listen to yourself, Sergeant.', 'Quiet and even. Disgust held very still.'],
      ['brand', 'I am listening. I’m listening to them.', 'Tight. Barely holding on.'],
      { sound: 'hurt' },
      ['virgil', 'He was so angry that his hands were perfectly steady. He noticed that. He was proud of it.', 'Close, low, almost a whisper.'],
      ['brand', 'That was a scream. Sir. Give the order.', 'Pleading through her teeth.'],
      choose(
        cannot('“Go. Now. Save who you can.”', 'Someone innocent would die by Cal’s hand.'),
        cannot('“I’m too angry to decide. You call it.”', 'Cal has never told anyone about the anger.'),
        can('“We wait until it’s clean.”', [
          ['cal', 'We wait until it’s clean.', 'Perfectly calm. That is what is wrong with it.'],
          { mood: 'night' },
          ['virgil', 'They waited one hour. The hall got quieter, the way a room does.', 'Slow. Leave space after hour.'],
          ['cal', 'Now. They’re standing apart. Loose.', 'Crisp, satisfied.'],
          { sound: 'break' },
          ['brand', 'It’s a perfect volley, sir. There’s nobody left in there to hear it.', 'Dead voice. All the feeling gone.'],
        ]),
      ),
    ],
  },
  cal2: {
    title: 'The Tent',
    who: 'cal',
    place: 'market',
    mood: 'gray',
    quote: ['and saw the great Achilles, / Who at the last hour combated with Love.', 'Inferno, Canto V'],
    stage: { cal: [190, 1], achilles: [300, -1], io: [125, 1] },
    script: [
      ['achilles', 'Look at this armour. Not a scratch. Do you know how you keep armour this clean?', 'Bitter brightness, an edge of mania.'],
      ['cal', 'You don’t fight in it.', 'Level. He sees it coming.'],
      ['achilles', 'You don’t fight in it! They took something that was mine, so I sat in my tent and let my friends die until they were sorry.', 'Bursting out, then ashamed.'],
      ['virgil', 'The first word of the oldest poem we have is rage. His. And most of that poem, he is sitting down.', 'Dry scholar’s aside.'],
      ['achilles', 'Patroclus couldn’t stand it. He put on my armour and went out instead of me. You know the rest. Everybody knows the rest.', 'It breaks on the name. Then flat.'],
      ['cal', 'I counted. Mine was an hour. Three thousand six hundred seconds.', 'Still even, but the evenness is failing.'],
      choose(
        can('“I wasn’t angry. I was careful.”', [
          ['cal', 'I wasn’t angry. I was being careful.', 'By rote. He has said it many times.'],
          ['achilles', 'Were your hands steady? Mine were. I played the lyre.', 'Leaning in, quiet, knowing.'],
          ['cal', 'They were very steady.', 'Defeated. Barely audible.'],
        ], 'careful'),
        can('“I wanted all of them dead.”', [
          ['cal', 'I wanted to burn the hall down with everyone in it. So I did nothing. I thought that was the good part of me.', 'First time aloud. Rough, fast.'],
          ['achilles', 'Good. There it is. Now you can carry it, instead of hiding behind it.', 'Fierce approval.'],
          ['cal', 'It’s loud.', 'Two words. Shaken, almost relieved.'],
        ], 'rage'),
      ),
      ['achilles', 'Get your armour dirty, Captain. Do it while there’s someone left to be ashamed in front of.', 'A soldier’s blessing, rough and warm.'],
    ],
  },
  cal3: {
    title: 'Four Seconds',
    who: 'cal',
    place: 'market',
    mood: 'dawn',
    stage: { cal: [170, 1], brand: [115, 1] },
    script: [
      ['brand', 'That was a scream. Sir. Give the order.', 'As before. Pleading through her teeth.'],
      choose(
        cannot('“We wait until it’s clean.”', 'It will never be clean.'),
        can('“Go. It’s going to be ugly. Go.”', [
          ['cal', 'Go. It’s going to be ugly, and it’s my order. Go, go!', 'Shouting. Raw. Nothing even about it.'],
          { at: { cal: 250, brand: 215 }, sound: 'break' },
          ['brand', 'Nineteen. We got nineteen out, sir.', 'Out of breath, crying, triumphant.'],
          ['cal', 'And eleven we didn’t. I want their names, Sergeant. All of them. I’ll go to the houses myself.', 'Hoarse. Taking the weight properly.'],
          { sound: 'road' },
          ['brand', 'Your hands are shaking, sir.', 'Gently.'],
          ['cal', 'Yes. Good.', 'Looking at them. Wonder.'],
        ]),
      ),
    ],
  },

  // ——— Vex and Penelope ———
  vex1: {
    title: 'The Dry Letter',
    who: 'vex',
    place: 'peaks',
    mood: 'night',
    fx: 'rain',
    quote: ['“Quick! quick! so that the time may not be lost / By little love!”', 'Purgatorio, Canto XVIII'],
    stage: { vex: [150, 1] },
    script: [
      ['virgil', 'One road, one storm, one letter. It said: leave the mine tonight, the seam is going to blow. Vex was the fastest courier in the hills.', 'Quickening pace, rain on the roof.'],
      ['vex', 'Bridge, checked. Horses, checked. Checked the bridge again, because you never know with bridges!', 'Rapid, cheerful, delighted with himself.'],
      ['vex', 'Now. “Proceed to the north ridge.” North? Or northern? If they go to the wrong ridge, that’s on me. I’ll just rewrite it.', 'Fussing happily. Talking himself into it.'],
      ['virgil', 'I never met anyone so busy. He did forty things that night, and every one of them was sensible.', 'Amused, then not.'],
      ['vex', 'Look at that seal. That’s a beautiful seal. And the rain’s coming down in sheets. It’ll smear.', 'Pride, then a flicker of worry.'],
      choose(
        cannot('Run. Wet, wrong word and all.', 'What if it isn’t good enough when it gets there?'),
        cannot('Forget the letter. Go and shout.', 'Anyone could shout. Vex is a professional.'),
        can('“I’ll wait for the rain to thin.”', [
          ['vex', 'I’ll just wait for the rain to thin. Ten minutes. I’ll re-check the horses.', 'Bright. Fooling himself completely.'],
          { mood: 'dusk', fx: null, stage: { hob: [330, -1] }, at: { vex: 290 }, sound: 'phase' },
          ['vex', 'Letter for the foreman! Perfectly dry! Not a drop on it!', 'Triumphant arrival, breathless, then slowing.'],
          ['hob', 'Foreman’s under there, lad. They’re all under there. What’s it say?', 'Numb, gentle, a miner who has been digging with his hands.'],
          ['vex', 'It’s, um. It says to leave.', 'All the speed drains out. Small.'],
        ]),
      ),
    ],
  },
  vex2: {
    title: 'The Shroud',
    who: 'vex',
    place: 'peaks',
    mood: 'gray',
    quote: ['nor the due affection / Which joyous should have made Penelope,', 'Inferno, Canto XXVI'],
    stage: { vex: [190, 1], penelope: [300, -1], cal: [125, 1] },
    script: [
      ['penelope', 'Sit down, you’re making the threads nervous. I’ve three rows to finish.', 'Wry, motherly, quick.'],
      ['vex', 'Finish what? You’re pulling them out! I just watched you pull out a whole row!', 'Fascinated and scandalised.'],
      ['penelope', 'I told a hundred suitors I’d marry when the shroud was done. I wove all day and unpicked it all night. Three years. Nobody noticed. Men never look at weaving.', 'Enjoying it. A storyteller’s timing.'],
      ['virgil', 'She is the cleverest person in either of Homer’s books. Don’t play cards with her.', 'Fond, sotto voce.'],
      ['vex', 'So you were stalling. That’s what I do! I’m extremely good at it!', 'Excited recognition, then hears what he said.'],
      ['penelope', 'I knew I was stalling. I did it on purpose, for somebody. Who was yours for?', 'Kind. Puts the needle exactly in.'],
      choose(
        can('“I wanted it to be perfect.”', [
          ['vex', 'I wanted it to be perfect. So they’d know I tried.', 'Slower. Earnest.'],
          ['penelope', 'So they’d know. Not so they’d live.', 'Without cruelty.'],
          ['vex', 'I never thought of it as two different things.', 'Quiet, winded.'],
        ], 'perfect'),
        can('“I was scared to arrive.”', [
          ['vex', 'If I was still getting ready, it hadn’t gone wrong yet.', 'Suddenly honest. No speed at all.'],
          ['penelope', 'Yes. That’s a warm place to live. I had to be dragged out of it myself.', 'Recognition, tender.'],
          ['vex', 'What did you do?', 'Really asking.'],
          ['penelope', 'I let someone see it unfinished.', 'Simple.'],
        ], 'scared'),
      ),
      ['penelope', 'Off you go. And leave something undone. It’ll itch. You’ll live.', 'Brisk, affectionate dismissal.'],
    ],
  },
  vex3: {
    title: 'Wet Ink',
    who: 'vex',
    place: 'peaks',
    mood: 'dawn',
    fx: 'rain',
    stage: { vex: [150, 1], hob: [330, -1] },
    script: [
      ['virgil', 'The same rain. The same letter, with the wrong word in it.', 'Hushed. Holding a breath.'],
      choose(
        cannot('Wait for the rain to thin.', 'It is not going to thin.'),
        can('Run.', [
          { at: { vex: 290 }, sound: 'shift' },
          ['vex', 'Get out! Everyone out! It’s all smeared, I can’t read it, I think it says north, just run uphill!', 'Yelling, soaked, gasping, completely unprofessional.'],
          ['hob', 'You heard the lad! Leave the tools! Leave them!', 'Roaring to a crowd.'],
          { at: { hob: 200, vex: 230 }, sound: 'phase' },
          ['hob', 'Is that a letter or a dishcloth?', 'Afterwards, on the ridge, laughing shakily.'],
          { sound: 'road' },
          ['vex', 'It’s the worst delivery I’ve ever made. I left my bag. I left a horse! I feel sick. I feel amazing.', 'Breathless laughter tumbling over itself.'],
        ]),
      ),
    ],
  },

  // ——— Nia and Timon ———
  nia1: {
    title: 'The Second Room',
    who: 'nia',
    place: 'river',
    mood: 'night',
    quote: ['Virtue with poverty didst thou prefer / To the possession of great wealth with vice.', 'Purgatorio, Canto XX'],
    stage: { nia: [170, 1], oss: [260, -1] },
    script: [
      ['virgil', 'By the river there was a ward with free beds, and a woman who had never once sent anyone away.', 'Warm. We should like her at once.'],
      ['oss', 'Nia, look! She fixed my roof. For the poultice. She wanted to. She looked so pleased with herself.', 'Bubbling, proud, showing his teacher.'],
      ['nia', 'You let her pay you.', 'Soft. Something has gone cold beneath it.'],
      ['oss', 'I let her stop owing me. There’s a difference. You could try it.', 'Lightly, affectionately, not knowing.'],
      ['virgil', 'Every night after that, a little of his medicine went missing. It always turned up in somebody’s cup. She was not a thief. She gave it all away.', 'Low, careful, reluctant to tell it.'],
      { mood: 'dusk' },
      ['oss', 'I’ve caught it, I think. The fever. It’s all right. You’ve one left, haven’t you?', 'Weak, trusting her entirely.'],
      choose(
        cannot('“It’s yours, Oss. I’m sorry about the room.”', 'He would get well, and thank her, and not need her.'),
        cannot('“Help me decide.”', 'Nobody else gets to be the one who gives.'),
        can('Give the vial to a stranger.', [
          ['nia', 'There’s a man by the door. He has nobody at all. You understand, don’t you?', 'So gentle. Asking to be admired.'],
          ['oss', 'I had somebody.', 'Three words. No accusation, just surprise.'],
          { fall: 'oss', sound: 'ko' },
          ['nia', 'I gave everything. I gave everything I had.', 'Whispered, rocking, arguing with no one.'],
        ]),
      ),
    ],
  },
  nia2: {
    title: 'The Banquet',
    who: 'nia',
    place: 'river',
    mood: 'gray',
    quote: ['And the misery of avaricious Midas,', 'Purgatorio, Canto XX'],
    stage: { nia: [190, 1], timon: [300, -1], vex: [125, 1] },
    script: [
      ['timon', 'Gold! Take it! Dug it up this morning looking for a turnip. Go on, take it, everybody always does!', 'Cackling, ragged, furious.'],
      ['nia', 'You’re hurt. Let me see your hands.', 'Immediate, professional, kind.'],
      ['timon', 'Ha. I know that voice. That was my voice. Timon of Athens! Dinner for the whole city, every night! Never took so much as a fig in return.', 'Mocking her and himself. Relishing the memory, then curdling.'],
      ['virgil', 'When the money ran out he asked his friends for help. Not one of them came. So he moved to a cave, and hated everybody equally.', 'Even, compassionate.'],
      ['nia', 'They were ungrateful.', 'Too quick.'],
      ['timon', 'They tried to pay me back, girl. For years! I wouldn’t have it. I liked them owing. I bought a whole city, and I called it love.', 'The mockery drops. Hoarse and true.'],
      choose(
        can('“They needed me.”', [
          ['nia', 'But they did need me. That was real.', 'Holding on to it.'],
          ['timon', 'It was. And who did you need?', 'Quiet, for once.'],
          ['nia', 'I never told him. He was right there, and I never told him.', 'Realising. Tears close.'],
        ], 'needed'),
        can('“I was jealous of my own student.”', [
          ['nia', 'I was jealous. He was better at it than I was. He let people leave.', 'Naming it the way she names a wound.'],
          ['timon', 'Took me a cave and twenty years to say that. You’re quick.', 'Gruff respect.'],
          ['nia', 'I wasn’t quick enough.', 'Very soft.'],
        ], 'jealous'),
      ),
      ['timon', 'There’s one up there that takes people. You’ll want to leap in. Don’t. Let them get up. Now clear off, and take a coin. No? Good girl.', 'Barking, with affection poking through.'],
    ],
  },
  nia3: {
    title: 'The Key',
    who: 'nia',
    place: 'river',
    mood: 'dawn',
    stage: { nia: [170, 1], oss: [260, -1] },
    script: [
      ['oss', 'I’ve caught it, I think. The fever. It’s all right. You’ve one left, haven’t you?', 'As before. Weak and trusting.'],
      choose(
        cannot('Give the vial to a stranger.', 'She knows now who it would be for.'),
        can('“I took your medicine, Oss. This is yours.”', [
          ['nia', 'It was me. Your stores. Every night. I couldn’t bear how well you were doing. Here. This is yours, and so is the key.', 'Steady confession. No request for forgiveness.'],
          ['oss', 'I know. I counted the shelves. I was waiting for you to say.', 'Tired, forgiving, a bit amused.'],
          { sound: 'road' },
          ['oss', 'You look dreadful. Sit. I’ll make the soup. You’re going to eat it, and you’re going to owe me.', 'Bossy, better already.'],
          ['nia', 'Yes. All right. I’ll owe you.', 'Laughing and crying. Finally receiving.'],
        ]),
      ),
    ],
  },

  // ——— Rue and Pentheus ———
  rue1: {
    title: 'The Locked Kitchen',
    who: 'rue',
    place: 'fort',
    mood: 'night',
    quote: ['I saw for hunger bite the empty air', 'Purgatorio, Canto XXIV'],
    stage: { rue: [230, 1], verra: [330, -1] },
    script: [
      ['virgil', 'The battle was won. Remember that. This is a story about the night after they won.', 'Pointed. Wry.'],
      ['verra', 'Open the stores, Rue. Meat, wine, all of it. I’ve sixty wounded in the yard, and they march at dawn.', 'Exhausted, victorious, generous.'],
      ['rue', 'No. There are dead men on the wall. It isn’t decent to feast.', 'Dry, clipped, sure of her ground.'],
      ['verra', 'It isn’t a feast. It’s supper.', 'Disbelieving.'],
      ['rue', 'It’s always supper. Then it’s singing. Then nobody remembers how to stop.', 'A glimpse of old fear, quickly shut.'],
      ['virgil', 'You could smell the bread through the door. She could smell it too. She was starving. It made her feel wonderful.', 'Close and quiet. Weight on wonderful.'],
      choose(
        cannot('Hand over the keys.', 'If the door opens, Rue will be hungry in front of people.'),
        cannot('“One night. Then I lock it again.”', 'Rue does not believe in one night.'),
        can('“They can have broth.”', [
          ['rue', 'They can have broth. It’s enough.', 'Final. A key turning.'],
          { mood: 'gray' },
          ['verra', 'Fourteen didn’t get up. They weren’t hurt that badly, Rue. They were empty.', 'Next morning. Too tired to shout.'],
          ['rue', 'I took nothing for myself. Not a crust.', 'Offered like a medal. Then uncertain.'],
          ['verra', 'I know. That’s the part I can’t forgive.', 'Walking away.'],
        ]),
      ),
    ],
  },
  rue2: {
    title: 'The Guest at Thebes',
    who: 'rue',
    place: 'fort',
    mood: 'gray',
    quote: ['If but the Thebans were in need of Bacchus,', 'Purgatorio, Canto XVIII'],
    stage: { rue: [190, 1], pentheus: [300, -1], nia: [125, 1] },
    script: [
      ['pentheus', 'You there. Do you hear drums? I have forbidden drums.', 'Stiff, officious, rattled.'],
      ['rue', 'There’s ivy in your sleeves.', 'Deadpan.'],
      ['pentheus', 'There is no ivy. I am the king of Thebes, and I do not permit ivy.', 'Crisp denial, voice climbing slightly.'],
      ['virgil', 'A god came to his city with wine and dancing, and asked to be let in. The king put him in jail. You can’t, as it turns out, jail that one.', 'Relishing it, soft chuckle.'],
      ['pentheus', 'I was being sensible! Someone had to be! And then he asked me if I would like to go and watch. Only watch. From a tree.', 'Indignant, then lowering to a shamed murmur.'],
      ['rue', 'You wanted to.', 'Not a question.'],
      ['pentheus', 'I have never wanted anything so much in my life. And I had no practice at it. None. It tore me to pieces.', 'Naked terror and longing.'],
      choose(
        can('“Wanting is how it starts.”', [
          ['rue', 'That’s how it starts. You give it one finger.', 'Guarded. Agreeing too hard.'],
          ['pentheus', 'I gave it nothing, madam, and it took the arm.', 'Bleak wit.'],
          ['rue', 'Hm. Nothing isn’t an amount.', 'Thinking aloud. A lock clicking.'],
        ], 'nothing'),
        can('“I could smell the bread.”', [
          ['rue', 'I could smell the bread. All night. I wanted it so badly I was shaking, and I thought that was virtue.', 'It comes out against her will.'],
          ['pentheus', 'Did you ever simply have some?', 'Tentative, curious, like a child.'],
          ['rue', 'No. Did you?', 'Dry, but kind.'],
          ['pentheus', 'No. How was it that nobody told us?', 'Lost.'],
        ], 'bread'),
      ),
      ['pentheus', 'If you see a table up there, would you sit at it? I should like to know that somebody did.', 'Formal, fragile request.'],
    ],
  },
  rue3: {
    title: 'Supper',
    who: 'rue',
    place: 'fort',
    mood: 'dawn',
    stage: { rue: [230, 1], verra: [330, -1] },
    script: [
      ['verra', 'Open the stores, Rue. I’ve sixty wounded in the yard, and they march at dawn.', 'As before. Exhausted, generous.'],
      choose(
        cannot('“They can have broth.”', 'It was never enough.'),
        can('Open the door.', [
          { sound: 'shift' },
          ['rue', 'Take it. The good wine is behind the flour. I hid it from myself.', 'Gruff, embarrassed.'],
          ['verra', 'There’s a place next to me. Sit down before I make it an order.', 'Mouth full, delighted.'],
          { at: { rue: 300 }, sound: 'road' },
          ['rue', 'This is very good bread.', 'Astonished. Trying to stay composed and failing.'],
          ['verra', 'You’re crying on it.', 'Fond.'],
          ['rue', 'It needed salt. Pass the butter. No, leave it here.', 'Deadpan through tears.'],
        ]),
      ),
    ],
  },

  // ——— Len and Hippolytus ———
  len1: {
    title: 'Three Openings',
    who: 'len',
    place: 'alley',
    mood: 'night',
    quote: ['Diana ran, and drove forth Helice / Therefrom, who had of Venus felt the poison.', 'Purgatorio, Canto XXV'],
    stage: { len: [150, 1], ivo: [290, -1] },
    script: [
      ['virgil', 'Len had the finest sword in the city, and had sworn it to a clerk. The clerk was called Ivo. He talked too much. Len never minded.', 'Affectionate. A little smile.'],
      ['ivo', 'You know you’re allowed to say it, Len. Whatever it is you keep not saying. I’m only a clerk. I won’t faint.', 'Teasing, tender, nervous underneath.'],
      ['len', 'It isn’t ready.', 'Barely spoken. Stiff with feeling.'],
      ['ivo', 'It isn’t a sonnet. I’d take a bad draft.', 'Laughing softly. A small sadness.'],
      { mood: 'dusk', sound: 'danger' },
      ['virgil', 'Three men in the alley. Len saw a chance at once. A man’s back. It would have been a butcher’s stroke.', 'Tight, quick, breath held.'],
      ['ivo', 'Len? Now would be good. Any time you like.', 'Trying to joke. Terrified.'],
      choose(
        cannot('Take the back. It’s ugly. Take it.', 'Not with this sword. Not in front of Ivo.'),
        cannot('Tell him. Now, badly.', 'It has to be right.'),
        can('Wait for the perfect opening.', [
          ['len', 'Not yet.', 'A whisper. Total concentration.'],
          { sound: 'hurt' },
          ['ivo', 'Len.', 'Just the name. A breath.'],
          { fall: 'ivo', sound: 'break' },
          ['virgil', 'The fourth opening was beautiful. One stroke. People would have applauded.', 'Quiet, terrible.'],
          ['len', 'I was going to tell you. I had almost got it right.', 'Kneeling. Cracking.'],
        ]),
      ),
    ],
  },
  len2: {
    title: 'The Garland',
    who: 'len',
    place: 'alley',
    mood: 'gray',
    quote: ['As forth from Athens went Hippolytus, / By reason of his step-dame false and cruel,', 'Paradiso, Canto XVII'],
    stage: { len: [190, 1], hippolytus: [300, -1], rue: [125, 1] },
    script: [
      ['hippolytus', 'Don’t touch the flowers. They’re from a meadow no one has ever walked in.', 'Aloof, musical, distant.'],
      ['len', 'Then how did you pick them?', 'Four plain words and a trap in them.'],
      ['hippolytus', 'I walked in it. I was careful.', 'A crack in the poise. Irritated.'],
      ['virgil', 'Hippolytus. He served the goddess of the hunt, and told the goddess of love he’d greet her from a distance. She took it personally.', 'Dry, amused, then sorry.'],
      ['hippolytus', 'I was the purest man in Greece. I said so often. It ended with my horses dragging me along a beach.', 'Cool irony that cannot quite hold.'],
      ['hippolytus', 'My goddess came, at the end. She stood over there. She said the gods aren’t permitted to weep. Then she left, before I died. So as to stay clean.', 'Slow. The great hurt of his life. Almost no volume.'],
      choose(
        can('“At least you kept your vow.”', [
          ['len', 'You kept your vow.', 'Offering it as comfort.'],
          ['hippolytus', 'It was the only thing I ever held. Is it warm, yours?', 'Weary.'],
          ['len', 'No.', 'One word, after a long pause.'],
        ], 'vow'),
        can('“I had someone. I didn’t tell him.”', [
          ['len', 'There was a man. I loved him. I was waiting for the right words.', 'Halting. Each sentence costs.'],
          ['hippolytus', 'What were the wrong ones?', 'Suddenly interested, gentle.'],
          ['len', 'I’m glad when you talk.', 'Simple, clumsy, devastating.'],
          ['hippolytus', 'Oh. Those would have done.', 'Barely breathed.'],
        ], 'words'),
      ),
      ['hippolytus', 'Take the garland. Go on. Crush it a little. It’s only flowers.', 'Letting go. The first human warmth.'],
    ],
  },
  len3: {
    title: 'A Bad Draft',
    who: 'len',
    place: 'alley',
    mood: 'dawn',
    stage: { len: [150, 1], ivo: [290, -1] },
    script: [
      ['ivo', 'Len? Now would be good. Any time you like.', 'As before. Joking, terrified.'],
      choose(
        cannot('Wait for the perfect opening.', 'There were three. They were enough.'),
        can('Take the ugly one.', [
          { at: { len: 262 }, sound: 'break' },
          ['ivo', 'Was that a flowerpot? Did you hit that man with a flowerpot?', 'High with shock, starting to laugh.'],
          ['len', 'It was closer than the sword.', 'Panting, entirely serious.'],
          { sound: 'road' },
          ['len', 'I’m glad when you talk. That’s it. It’s not finished.', 'Blurted. Terrified and brave.'],
          ['ivo', 'Len. It’s a terrible draft. Say it again.', 'Overcome, tender, delighted.'],
        ]),
      ),
    ],
  },

  summit: {
    title: 'The Top of the Stair',
    kicker: 'The Summit',
    place: 'city',
    mood: 'dusk',
    quote: ['Expect no more or word or sign from me; / Free and upright and sound is thy free-will,', 'Purgatorio, Canto XXVII'],
    stage: { virgil: [270, -1], ash: [180, 1], io: [140, 1], cal: [105, 1], vex: [212, 1], nia: [75, 1], rue: [48, 1], len: [22, 1] },
    script: [
      ['virgil', 'Well. This is as far as I go.', 'Light. Hiding how much he minds.'],
      ['vex', 'What? No. You’re coming with us. I’ve planned a route!', 'Alarmed, immediate.'],
      ['virgil', 'I was born too early for what’s past that machine. I only know the way up to it. I’ve walked it a great many times.', 'Matter of fact, wistful.'],
      ['nia', 'And who walks back down with you?', 'Gentle. Noticing him.'],
      ['virgil', 'Now there’s a question. Nobody ever asked me that one.', 'Caught off guard. Moved. A pause before the second sentence.'],
      ['ash', 'We’ll take it from here. You can rest. That’s allowed, I’m told.', 'Warm. Passing on the lesson.'],
      ['virgil', 'That thing up there will tell you that you are the worst day you ever had. You’ll know what to say to it. Go on, now. Don’t look back. I always do, and it’s no use at all.', 'Fatherly, thick with feeling, then a chuckle to cover it.'],
    ],
  },
  finale: {
    title: 'Weather',
    kicker: 'Epilogue',
    place: 'salt',
    mood: 'dawn',
    quote: ['Pure and disposed to mount unto the stars.', 'Purgatorio, Canto XXXIII'],
    stage: { ash: [240, 1], io: [205, 1], cal: [170, 1], vex: [290, -1], nia: [135, 1], rue: [100, 1], len: [325, -1] },
    script: [
      ['vex', 'It’s raining.', 'Quiet wonder. For once, slow.'],
      ['cal', 'It’s ordinary rain. Give me a minute with it.', 'Soft. He is not counting.'],
      ['rue', 'Is anyone else hungry? I am. I’m just saying it.', 'Dry, trying it out.'],
      ['io', 'Len, you’re smiling. I’m not writing it down. I only noticed.', 'Teasing, warm.'],
      ['len', 'It’s a clumsy sort of smile.', 'Shy, pleased.'],
      ['nia', 'Will somebody carry this for me? It’s heavy.', 'Light, but it is a milestone.'],
      ['ash', 'Give it here. No. Wait. Pell’s about somewhere. Let’s ask him.', 'Starting out of habit, stopping, smiling.'],
    ],
  },
}
// What each choice with a shade leaves behind, shown in the ending.
export const vows = {
  ash: { shield: 'Still says “protecting”. Now asks first.', ask: 'Asks for help about once a week. Loudly.' },
  io: { robbed: 'When someone is happy, Io goes and stands near them.', count: 'The count is gone. Io kept the pen.' },
  cal: { careful: 'Stopped saying “careful” when the word is “angry”.', rage: 'Shouts sometimes. Apologises. Is trusted more.' },
  vex: { perfect: 'Leaves one mistake in every letter, for luck.', scared: 'Arrives early, terrified, every time.' },
  nia: { needed: 'Told Oss. Tells him most days.', jealous: 'Sends her best patients to the second room.' },
  rue: { nothing: 'Has worked out that some is an amount.', bread: 'Bakes. Eats the heel while it is hot.' },
  len: { vow: 'Made a new vow. It has jokes in it.', words: 'Says the wrong words first now.' },
}

// Recordings are filed by who says what, so an edited line asks for a new take.
export function takeId(who, words) {
  let h = 0x811c9dc5
  for (const ch of who + '|' + words) h = Math.imul(h ^ ch.codePointAt(0), 0x01000193) >>> 0
  return who + '-' + h.toString(36)
}
export function spoken(script) {
  return script.flatMap((step) =>
    Array.isArray(step) ? [step] : (step.choose ?? []).flatMap((o) => spoken(o.then ?? [])),
  )
}

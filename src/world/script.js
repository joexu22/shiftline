// What people say, and what they do not. Placeholder story: the seven keep their own
// histories out of this until those are settled. Each scene is a generator that yields
// what it wants to happen, so the game can act it out and a test can read it straight through.
export const say = (who, ...lines) => ({ do: 'say', who, lines })
export const ask = (who, text, options) => ({ do: 'ask', who, text, options })
export const give = (item, n = 1) => ({ do: 'give', item, n })
export const join = (id) => ({ do: 'join', id })
export const fight = (kind, extra = {}) => ({ do: 'fight', kind, ...extra })
export const shake = { do: 'shake' }
export const wait = (time) => ({ do: 'wait', time })
export const rest = { do: 'rest' }
export const open = (menu) => ({ do: 'open', menu })
export const fade = (to, spot) => ({ do: 'fade', to, spot })
export const chime = (name) => ({ do: 'sound', name })

export const names = {
  ash: 'Ash', io: 'Io', cal: 'Cal', vex: 'Vex', nia: 'Nia', rue: 'Rue', len: 'Len', dov: 'Dov', odile: 'Odile', wenna: 'Wenna', pim: 'Pim', perrin: 'Perrin',
  tobb: 'Tobb', quill: 'Quill', hask: 'Hask', bram: 'Bram', edda: 'Edda', ram: 'The Old Ram', gull: 'A gull',
  sheepa: 'A sheep', sheepb: 'A sheep', echo: 'An echo', none: '',
}
const herbs = (f) => ['herb-shore', 'herb-town', 'herb-road'].filter((k) => f[k]).length

export const talk = {
  *dov(f) {
    if (f.bell) return yield say('dov', 'Hear that? Forty years I’ve had that tune stuck in my head and I had the end wrong.', 'I might take the boat apart. See if it wants to be a staircase.')
    if (f['met-dov']) return yield say('dov', 'North, over the water, up the path. The stone will go in if you lean on it.', 'Everything here goes if you lean on it. Nobody does.')
    f['met-dov'] = true
    yield say('dov', 'You’re up. Good. Most of them lie there for a week.', 'This is the foot of the mountain. There’s a stair, and there’s a town where people wait for the stair.')
    yield say('ash', 'What are they waiting for?')
    yield say('dov', 'It’s shut. It opens when the bell rings, and the bell’s at the bottom of the cistern. Fell in years back.', 'So they wait. It’s a nice town. That’s the trouble with it.', 'You’re the first one to stand up already facing north.')
    yield give('cinder')
    yield say('dov', 'That was in your coat. An ember. Somebody climbed before you and left a bit of fire behind.', 'You can let it out once in a fight. It comes back after.')
  },
  *odile(f) {
    if (f.bell) {
      yield say('odile', 'I had a speech for this. I’ve had it ready for nineteen years.', 'Go on up. I’ll do the speech to the wall.')
      return
    }
    if (f.key) return yield say('odile', f.cal ? 'You came back up. People don’t, as a rule. They don’t go down, either, so it’s a small rule.' : 'East road, then north. Mind the crabs. Mind yourselves.')
    if (!f['met-odile']) {
      f['met-odile'] = true
      yield say('odile', 'The stair is shut. It opens at the bell. There is no bell.')
      yield say('ash', 'Dov says it’s in the cistern.')
      yield say('odile', 'Then Dov also told you the cistern is locked. And the key is lost.')
      yield say('ash', 'Lost where?')
      yield say('odile', '...Lost.', 'Go and see the hospice if you’re hurt. There’s someone in there who can’t sit still either.')
      return
    }
    yield say('odile', 'The key is lost. It has been lost a long time.')
    if (f.io && !f['heard-odile']) yield say('io', 'She keeps looking at the bell house when she says that. Let me listen.')
  },
  *wenna(f) {
    if (f['ring-back']) {
      if (f.bell) {
        if (!f['got-thread']) {
          f['got-thread'] = true
          yield say('wenna', 'I’m going up. I packed one plate.', 'This was for mending his coats. Mend something with it.')
          return yield give('thread')
        }
        return yield say('wenna', 'I’m only saying goodbye to the well. It’s been a good listener.')
      }
      return yield say('wenna', 'Still a dry well. I’ve stopped blaming it.')
    }
    if (f['got-ring']) {
      yield say('wenna', 'It’s only a well, dear. It’s dry. I just like the edge of it.')
      const a = yield ask('io', 'We have the ring. She hasn’t asked us for anything.', ['Give it to her', 'Drop it in the bucket'])
      f['ring-back'] = true
      f['ring-how'] = a + 1
      if (a === 0) {
        yield say('wenna', 'Oh.', 'I told everyone I’d lost it. I threw it. I was so angry at him for going up without me.', 'Thank you for not asking.')
      } else {
        yield wait(500)
        yield say('wenna', 'There’s something in the...', 'Well. It was in the bucket the whole time. Fancy that.', 'You two are terrible liars. Thank you.')
      }
      return yield give('dew')
    }
    yield say('wenna', 'Nothing’s the matter. I like it here by the well, that’s all.', 'Used to have water. Used to have all sorts.')
    if (f.io && !f['heard-wenna']) yield say('io', '“Nothing’s the matter” is usually where I start.')
  },
  *pim(f) {
    if (f.bell) return yield say('pim', 'After you.')
    yield say('pim', 'We’re leaving first thing. Perrin’s just finding his other boot.')
  },
  *perrin(f) {
    if (f.bell) return yield say('perrin', 'No, no. After you.', 'We’ll get there. We’ve both got our boots on, that’s new.')
    yield say('perrin', 'We’re leaving first thing. As soon as Pim’s knee is better.')
  },
  *tobb(f) {
    if (f.thistle) return yield say('tobb', f.bell ? 'I’m going to hide on the stair next. It’s got SO many places.' : 'I’m resting. Hiding is hard work.')
    if (!f.hide1) {
      yield say('tobb', 'Nobody here plays. They all say “later.” Do you want to play? You have to say now.')
      const a = yield ask('ash', '', ['Now', 'Later'])
      if (a) return yield say('tobb', 'That’s what they ALL say.')
      f.hide1 = true
      yield say('tobb', 'Shut your eyes! I’m going somewhere with a good view of a wall!')
      return
    }
    if (!f.hide2) {
      f.hide2 = true
      return yield say('tobb', 'You FOUND me! Again! This time I’ll be somewhere holy!')
    }
    if (!f.hide3) {
      f.hide3 = true
      return yield say('tobb', 'You’re good at this. Last one. It’s a bit wet!')
    }
    f.thistle = true
    yield say('tobb', 'Nobody ever got to the last one before. I had to stop hiding by myself, usually.', 'I found this in the reeds. It’s prickly but it’s warm. You can have it.')
    yield give('thistle')
  },
  *quill(f) {
    if (f.bell) return yield say('quill', 'I’m the bell-ringer. I heard it from in here and I thought, who’s that? And it was my job.', 'I cried on the altar cloth. Don’t tell anyone. It’s fine. Tell anyone.')
    if (!f['met-quill']) {
      f['met-quill'] = true
      yield say('quill', 'Welcome to the Bell House. There’s no bell. I ring the hours with a spoon.', 'It used to run on the cistern. Water comes up, lifts the float, drops the hammer. Lovely thing.', 'Then something moved in down there, and it was cold, and the bell was the right size.')
      yield say('ash', 'It’s wearing the bell?')
      yield say('quill', 'I try to think of it as looking after it.')
      return
    }
    yield say('quill', f.matron ? 'You’ve got silt on you. That’s further than anyone’s got.' : 'If you go down, listen out. It still rings, a bit, when the thing turns over in its sleep.')
  },
  *bram(f) {
    if (f.supper) {
      yield say('bram', f.bell ? 'Eleven places set and every one full. I had to use the good spoons.' : 'Sit, sit. There’s always a place. That was the whole trouble.')
      const a = yield ask('bram', 'Stay the night?', ['Rest', 'Not now'])
      if (!a) yield rest
      return
    }
    const n = herbs(f)
    if (f['met-bram'] && n >= 3) {
      f.supper = true
      yield say('bram', 'Is that samphire? Three bunches? Oh, that’s supper. That’s an actual supper.', 'I lay the table for the boat every night, you know. Eleven places. The boat’s been late for a good while.')
      yield say('ash', 'We could sit down.')
      yield wait(600)
      yield say('bram', '...Yes. Yes, that would use up two or three of them.')
      yield { do: 'take', item: 'samphire', n: 3 }
      yield rest
      yield say('none', 'Everyone who shares the table gains 60 HP for good. You can rest at the inn for free.')
      return
    }
    if (!f['met-bram']) {
      f['met-bram'] = true
      yield say('bram', 'Can’t stop, I’m laying up. The boat’s due.', 'I’d do the good soup, but it wants samphire. Three bunches. It grows by salt water and I can’t leave, because the boat’s due.')
    } else yield say('bram', `Samphire? ${n ? n + ' of 3. ' : ''}It grows by salt water. One on the shore, one in town, one out on the road.`)
    const a = yield ask('bram', 'A bed is 10 coins.', ['Rest', 'Not now'])
    if (!a) {
      if ((yield { do: 'pay', n: 10 })) yield rest
      else yield say('bram', 'Ah. Well, sit by the oven a minute. No charge for sitting.')
    }
  },
  *hask(f) {
    if (!f['met-hask']) {
      f['met-hask'] = true
      yield say('hask', 'Hask and Daughter. I’m Hask. The daughter went up the stair before it shut.', 'I keep her name on the sign so she’ll know it’s the right shop.')
    } else if (f.bell && !f['hask-bell']) {
      f['hask-bell'] = true
      yield say('hask', 'I’ve been thinking. If I went up, I’d have to change the sign.', 'To “Daughter and Hask,” I expect.')
    }
    yield open('shop')
  },
  *edda(f) {
    if (f.ram && !f['edda-ram']) {
      f['edda-ram'] = true
      yield say('edda', 'You moved him? HIM?', 'I’ve been asking him nicely for eleven years.')
      return
    }
    if (f.ram) return yield say('edda', 'He’s down with the others now. Pretending it was his idea.')
    f['met-edda'] = true
    yield say('edda', 'Sheep are easy. They go where the others go. It’s him up on the hill that’s the trouble.', 'He won’t come down and he won’t let anyone past. Don’t try it yet. Come back when you’ve all had a few more fights.')
  },
  *ram(f) {
    yield say('ram', '...')
    const a = yield ask('ash', 'He is not going to move. This is a hard fight, level 8.', ['Move him', 'Leave him be'])
    if (a) return
    if ((yield fight('ram')) !== 'won') return
    f.ram = true
    yield say('none', 'The Old Ram looks at the view for a while. Then he walks down the hill as if he had always meant to.')
    yield give('horn')
    yield give('rambell')
  },
  *gull() {
    yield say('gull', 'It wants your lunch.')
  },
  *sheepa() {
    yield say('sheepa', 'Meh.')
  },
  *sheepb(f) {
    yield say('sheepb', f.ram ? 'Meh! (It seems pleased.)' : 'Meh.')
  },
  *io(f) {
    if (!f['met-odile']) return yield say('io', 'If you’re not bleeding, could you hold this? No? Then mind the bowl.', 'Go and see Odile at the stair. Then come and tell me what she didn’t say.')
    yield say('io', 'You’re the one asking about the cistern.')
    yield say('ash', 'Odile says the key is lost.')
    yield say('io', 'Odile says a lot of things with her mouth. I’ve been in this ward long enough to tell. People say “I’m fine” and there’s a whole other sentence underneath.', 'The well’s gone salt. Half these beds are thirst. I’m tired of handing out cups.')
    const a = yield ask('io', 'Would you let someone come with you?', ['Yes', 'I can manage'])
    if (a) yield say('io', 'I’m sure. I’m coming anyway. You can manage with me there.')
    else yield say('io', 'That was quick. Good.')
    yield join('io')
    f.io = true
    yield say('none', 'New power: LISTEN. Face someone and use it to hear what they are not saying. Try it on Odile, by the stair.')
  },
  *cal() {
    yield say('cal', 'Not yet.')
  },
}

// Io's gift. Some of it helps. Some of it is only true.
export const listen = {
  *odile(f) {
    if (f.bell) return yield say('odile', '(Nineteen years. It took them an afternoon.)')
    if (f.key) return yield say('odile', '(Please don’t let it have been that easy the whole time.)')
    f['heard-odile'] = true
    yield say('odile', '(It isn’t lost. It’s in the third pot, by the bell house. If I hand it over and they don’t come back, then I’m the one who opened the door.)')
    yield say('io', 'Third pot from the left, by the bell house. She’s frightened, that’s all. Let’s not make her say it.')
  },
  *wenna(f) {
    if (f['ring-back']) return yield say('wenna', '(He’d have liked those two.)')
    f['heard-wenna'] = true
    yield say('wenna', '(I threw his ring down there. If I leave, I’ve left it. If I stay, I’ve only dropped it.)')
    yield say('io', 'The well runs down to the cistern. If the water were out of it, a ring would be lying on the bottom.')
  },
  *pim(f) {
    yield say('pim', f.bell ? '(Oh no. Stairs.)' : '(I hid his boot. If we get up there and it’s no good, that’ll be my fault, because I said first thing.)')
  },
  *perrin(f) {
    yield say('perrin', f.bell ? '(He found the boot. He never said.)' : '(I know where the boot is. I’ve always known where the boot is.)')
  },
  *tobb() {
    yield say('tobb', '(Don’t say later don’t say later don’t say later)')
  },
  *quill(f) {
    yield say('quill', f.bell ? '(I should have gone down there myself. I’ll think about that on the stairs.)' : '(When it still rang, I was asleep half the time. I’ve never told anyone the bell was late.)')
  },
  *bram(f) {
    yield say('bram', f.supper ? '(Eleven bowls to wash. Eleven!)' : '(There isn’t a boat. There’s a table. If I stop laying it I’ll have to sit at it.)')
  },
  *hask(f) {
    yield say('hask', f.bell ? '(I could be there by supper. She’ll have opinions about the coat.)' : '(She said come with me. I said after stock-taking.)')
  },
  *edda() {
    yield say('edda', '(He’s the only one of them I’d miss.)')
  },
  *dov() {
    yield say('dov', '(I bring them all in. I never ask one to take me along.)')
  },
  *ram() {
    yield say('ram', '(...)')
    yield say('io', 'He’s thinking the same thing. Just slower.')
  },
  *gull() {
    yield say('gull', '(LUNCH.)')
  },
  *sheepa() {
    yield say('sheepa', '(What does everyone else think?)')
  },
  *sheepb() {
    yield say('sheepb', '(What does SHE think?)')
  },
  *io() {
    yield say('io', '...')
  },
  *cal() {
    yield say('cal', '(If I count them long enough there’ll be a pattern.)')
  },
  *'echo-mouth'() {
    yield say('echo', '(Two voices, a long time ago.) “It’s only knee deep.” “Then you go first.”')
    yield say('io', 'A stone in the channel would do. They argued instead.')
  },
  *'echo-pillars'() {
    yield say('echo', '(Someone out of breath.) “If you push it too far, turn round and drag it back. That’s allowed. You’re allowed to do that.”')
  },
  *'echo-sluice'() {
    yield say('echo', '(A tired voice.) “Water up, the rafts carry you. Water down, you walk. You can’t have both. I’ve asked.”')
  },
  *'echo-breath'() {
    yield say('echo', '(Someone counting.) “Two at a time. It only holds two. Don’t look at the one behind you, it’s already gone.”')
  },
  *'echo-garden'() {
    yield say('echo', '(Very quietly.) “I planted it where the wall was highest. I thought, well, then it’ll have somewhere to go.”')
  },
  *'echo-stair'() {
    yield say('echo', '(Several voices, laughing.) “Off the edge! Just push it off the edge! It’s a rock, it doesn’t mind!”')
    yield say('io', 'And then somebody has to drag it the last bit.')
  },
}

// Moments that belong to a place rather than a person.
export const scenes = {
  *arrive() {
    yield say('none', 'You wake up on salt.')
  },
  *keypot(f) {
    if (!f['heard-odile'] || f.key) return yield say('none', f.key ? 'Just soil now.' : 'Soil, and a dead geranium. Something about it seems looked after.')
    f.key = true
    yield say('none', 'There is something under the geranium.')
    yield give('key')
    yield say('io', 'East road, then north. We should buy something with a hinge on it first.')
  },
  *'see-cal'(f) {
    yield say('ash', 'There’s someone out there.')
    yield say('cal', 'Don’t cross yet. I’m waiting for the spouts to settle.')
    yield say('io', 'How long have you been waiting?')
    yield say('cal', 'They were nearly settled on the first day.')
    const a = yield ask('ash', '', ['They won’t settle', 'You could hold them'])
    yield say('ash', a ? 'You’ve been watching them long enough. I think they’d stop if you told them to.' : 'They’re not going to settle. It’s a spout. That’s all it does.')
    yield say('cal', a ? 'I could hold one. Maybe two. It wouldn’t be all of them.' : '...No. No, I suppose it is.')
    yield say('io', 'You only need the one you’re about to step on.')
    yield chime('freeze')
    f.cal = true
    yield join('cal')
    yield say('cal', 'Huh.', 'That was a bad jump and a worse landing. What’s next?')
    yield say('none', 'New power: STILL. Freezes a spout up to three steps ahead, so you can stand on it. Two hold at a time. It also holds a creature in place, and a held creature is easier to surprise.')
    yield say('none', 'Three in the party: you now have six formations, and BREAK. Press E in a fight to spend an unfinished chain as one heavy blow.')
  },
  *shrine(f) {
    if (f.shrine) return yield say('none', 'The roots have gone back to being roots. They look rested.')
    if (!f.matron) {
      yield say('none', 'Something has settled over the roots. It has been settling for a very long time.')
      if ((yield fight('matron')) !== 'won') return
      f.matron = true
    }
    f.shrine = true
    yield say('none', 'Under the silt, the roots are still alive.')
    yield say('io', 'They’re not dead. They’re just waiting to be asked. I know the feeling.')
    yield chime('grow')
    yield say('none', 'New power: TEND. Face a dry sprout and it will climb the nearest wall.')
    yield say('none', 'Everyone gains a THIRD ATB SLOT, and Grace rises to 18. In fights you can now FOCUS: tap a party card to choose who a Synergist gives Favor.')
    yield rest
    yield say('cal', 'There was a sprout by the hill on the east road. If anyone’s keeping a list.')
  },
  *matron(f) {
    if ((yield fight('matron')) !== 'won') return
    f.matron = true
  },
  *'see-hermit'(f) {
    yield shake
    yield say('none', 'The bell turns over. There are legs under it.')
    yield say('io', 'It isn’t even angry. It’s just... in there.')
    yield say('cal', 'Then it won’t come out for being asked.')
    yield say('ash', 'No. Sparks first. Steel won’t get through bronze. When it cracks, change.')
    if ((yield fight('hermit')) !== 'won') return
    f.bell = true
    yield shake
    yield say('none', 'Something about the size of a cat drops out of the bell, looks at the three of you, and leaves in a hurry.')
    yield say('ash', 'All that time.')
    yield say('io', 'It got too big to leave the way it came in. That’s all it was.')
    yield say('cal', 'Water’s coming up.')
    yield chime('bell')
    yield fade('town', 'plaza')
    f.stair = true
    yield chime('bell')
    yield say('none', 'The bell rings. It is eleven minutes late, by nineteen years.')
    yield say('odile', 'Well.', 'That’s that open, then.')
    yield say('ash', 'Is anyone coming?')
    yield wait(700)
    yield say('pim', 'First thing tomor—')
    yield say('perrin', 'Pim.')
    yield say('pim', '...Now. Now is also first thing.')
    yield say('none', 'The stair is open. Go up when you are ready. Anything left undone in Saltfoot can still be done.')
  },
}

export const goal = (f) =>
  f.bell
    ? ['The stair is open', 'Walk north out of Saltfoot when you are ready.']
    : f.shrine
      ? ['Take back the bell', 'Grow a way up out of the Root Garden and find the bottom of the cistern.']
      : f.cal
        ? ['Deeper', 'Use Still to cross the Breathing Floor.']
        : f.key
          ? ['The cistern', 'East out of Saltfoot, then north. Odile’s key opens it.']
          : f['heard-odile']
            ? ['The third pot', 'Search the pots beside the bell house, at the top left of town.']
            : f.io
              ? ['What Odile isn’t saying', 'Face Odile by the stair and use Listen.']
              : f['met-odile']
                ? ['Someone who can’t sit still', 'Visit the hospice, the white house at the top right of town.']
                : f['met-dov']
                  ? ['Up the hill', 'Push the stone into the channel, go north to Saltfoot and speak to whoever keeps the stair.']
                  : ['Wake up', 'Talk to the man by the boat.']
export const errands = (f) =>
  [
    f['met-bram'] && ['Supper for eleven', f.supper, `Bram needs three bunches of salt samphire. ${herbs(f)} of 3. They grow near salt water: shore, town, road.`, 'The table got used.'],
    f.hide1 && ['Hide and seek', f.thistle, f.hide3 ? 'Tobb is somewhere a bit wet.' : f.hide2 ? 'Tobb is somewhere holy.' : 'Tobb is somewhere with a good view of a wall.', 'Found him. Every time.'],
    f['heard-wenna'] && ['Dropped, not lost', f['ring-back'], f['got-ring'] ? 'Take the ring back to Wenna, at the well.' : 'Wenna’s ring is somewhere on the floor of the cistern, under water.', 'Wenna has her ring.'],
    f['edda-ram'] || f.ram ? ['The one on the hill', true, '', 'The Old Ram came down.'] : f['met-edda'] && ['The one on the hill', false, 'The Old Ram holds the hill on the east road. Level 8.', ''],
  ].filter(Boolean)

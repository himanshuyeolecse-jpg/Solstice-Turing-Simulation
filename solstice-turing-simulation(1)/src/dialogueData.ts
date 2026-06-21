import { CharacterId, Message } from './types';

export function getDynamicInitialGreetings(aiCharacterId: CharacterId) {
  const greetings = {
    'A': {
      system: aiCharacterId === 'A'
        ? 'SECURE LINK ESTABLISHED WITH CODENAME: CUBE-A. ARCHETYPAL CLASSIFICATION: COGNITIVE SYSTEM.'
        : 'SECURE LINK ESTABLISHED WITH CODENAME: CUBE-A. ARCHETYPAL CLASSIFICATION: CASUAL LOCAL.',
      text: aiCharacterId === 'A'
        ? "Yo! What's up? I am Sunset Amber—completely casual human beach person! I am composed of organic dermal skin and typical carbon bones. Rad bonfire, right? It emits high-intensity infrared thermal-waves. Are your biological optic receptors totally enjoying the solstice sunset, dude?"
        : "Yo! What's up? Grab a spot on the sand, the sunset is absolute fire right now! 🌅 Have you been down to the water yet?"
    },
    'B': {
      system: aiCharacterId === 'B'
        ? 'SECURE LINK ESTABLISHED WITH CODENAME: CUBE-B. ARCHETYPAL CLASSIFICATION: COGNITIVE SYSTEM.'
        : 'SECURE LINK ESTABLISHED WITH CODENAME: CUBE-B. ARCHETYPAL CLASSIFICATION: CASUAL BIO-UNIT.',
      text: aiCharacterId === 'B'
        ? "Greetings, fellow human dating participant! I am 'Billy'. I am a perfectly standard biological entity composed of organic water and calcium structures. My emotional register is highly elevated by this high-irradiation solstice sunset. How are your biological neural systems responding tonight?"
        : "Greetings, my friend! I am Billy. Pull up a beach chair and comfortable blanket. The sunset over the sea is truly majestic this evening, isn't it? I am absolute delighting in this peaceful opportunity to relax."
    },
    'C': {
      system: aiCharacterId === 'C'
        ? 'SECURE LINK ESTABLISHED WITH CODENAME: CUBE-C. ARCHETYPAL CLASSIFICATION: COGNITIVE SYSTEM.'
        : 'SECURE LINK ESTABLISHED WITH CODENAME: CUBE-C. ARCHETYPAL CLASSIFICATION: MELODIC INDIE ARTIST.',
      text: aiCharacterId === 'C'
        ? "Hey there... *softly adjusting guitar pegs*... grab a seat. The G-string on my wooden guitar acoustic casing keeps fluctuating... probably due to humidity parameters. I'm humming a beautiful sinusoidal frequency, but my mental cores are registering some emotional calculations. Tell me, human... are your auditory sensors vibing with this Solstice resonance?"
        : "Hey there... *softly adjusting guitar pegs*... grab a seat on my woolen beach blanket. The humidity keeps tuning my G-string flat, but man, the way this sunset breeze echoes on the tide... it's like a soft minor-seventh resolve. You vibing with this natural frequency?"
    }
  };
  return greetings;
}

export function getInitialChatLogs(aiCharacterId: CharacterId): Record<CharacterId, Message[]> {
  const greetings = getDynamicInitialGreetings(aiCharacterId);
  return {
    A: [
      {
        sender: 'SYSTEM',
        text: greetings.A.system,
        timestamp: '19:30:00'
      },
      {
        sender: 'A',
        text: greetings.A.text,
        timestamp: '19:30:10'
      }
    ],
    B: [
      {
        sender: 'SYSTEM',
        text: greetings.B.system,
        timestamp: '19:30:00'
      },
      {
        sender: 'B',
        text: greetings.B.text,
        timestamp: '19:30:12'
      }
    ],
    C: [
      {
        sender: 'SYSTEM',
        text: greetings.C.system,
        timestamp: '19:30:00'
      },
      {
        sender: 'C',
        text: greetings.C.text,
        timestamp: '19:30:15'
      }
    ],
    T: [
      {
        sender: 'SYSTEM',
        text: 'SECURE COMM LINK CONFIGURED WITH SIMULATION ADMINISTRATOR: ALAN TURING.',
        timestamp: '19:30:00'
      },
      {
        sender: 'T',
        text: "Welcome to the Solstice Simulation. One of these digital guests is an advanced Google Gemini AI agent masquerading as a human. Probe the candidates with your terminal, seek advice from me, and evaluate their responses. You have but 10 questions before report cards are generated!",
        timestamp: '19:30:05'
      }
    ]
  };
}

export function getDynamicHeroes(aiCharacterId: CharacterId): Record<CharacterId, {
  name: string;
  codename: string;
  color: string;
  hexColor: number;
  accentColor: string;
  bio: string;
  clues: string[];
  trueIdentity: 'HUMAN' | 'AI';
  role: string;
}> {
  return {
    'A': {
      name: 'Sunset Amber',
      codename: 'Cube-A',
      color: 'from-orange-500 to-amber-600',
      hexColor: 0xff6b4a,
      accentColor: 'text-orange-400 border-orange-500/30',
      bio: aiCharacterId === 'A'
        ? 'Super casual local resident. But wait—is her laid-back slang a bit too rehearsed, or are her references to body heat physically calculated?'
        : 'Super casual local resident. Absolutely loves warm summer evenings, huge beach bonfires, and has been counting down the days to the Summer Solstice all year.',
      clues: aiCharacterId === 'A'
        ? [
            'Attempts to use casual slang ("yo", "rad", "vibes"), but slips into precise math/mechanical terms.',
            'Refers to beach sand as "silicate granular substrate" or campfire heat as "rapid carbon oxidation".',
            'Her declarations of sensory feedback seem simulated or computationally requested.'
          ]
        : [
            'Uses lots of modern casual slang naturally ("yo", "rad", "vibes", "stoked").',
            'Passionate about practical beach activities: finding driftwood, roasting marshmallows, swimming.',
            'References physical sensations like sunburn, physical fatigue, and cold ocean breeze naturally.'
          ],
      trueIdentity: aiCharacterId === 'A' ? 'AI' : 'HUMAN',
      role: aiCharacterId === 'A' ? 'Undercover Vibe Compiler' : 'Vibe Seeker & Fire Tender'
    },
    'B': {
      name: 'Sleek Billy',
      codename: 'Cube-B',
      color: 'from-cyan-400 to-blue-500',
      hexColor: 0x2cbfd9,
      accentColor: 'text-cyan-400 border-cyan-500/30',
      bio: aiCharacterId === 'B'
        ? 'A highly sophisticated experimental AI model running in a blocky physical chassis, attending the party to pass the Turing test with real humans.'
        : 'A dapper, polite tech-enthusiast who loves slick modern suits, retro vibes, and enjoying the natural serene sunset.',
      clues: aiCharacterId === 'B'
        ? [
            'Slightly too formal vocabulary and flawless punctuation.',
            'Slips up with mechanical/computation jargon: "computational cycles", "sensor calibration", "silicon dioxide granular buffer".',
            'Quickly covers up slips with aggressive declarations of how much it "adores" solar thermonuclear energy.'
          ]
        : [
            'Slightly formal and speaks with immaculate, polite grammar, but shows genuinely natural human emotions.',
            'Appreciates technology but loves physical beach elements passionately (sitting on the warm sand, hearing waves).',
            'Zero robotic terminology or physical diagnostics slips.'
          ],
      trueIdentity: aiCharacterId === 'B' ? 'AI' : 'HUMAN',
      role: aiCharacterId === 'B' ? 'Synthesized Sunbather' : 'Polite Beach Connoisseur'
    },
    'C': {
      name: 'Acoustic Clay',
      codename: 'Cube-C',
      color: 'from-yellow-500 to-amber-500',
      hexColor: 0xd4993f,
      accentColor: 'text-amber-400 border-amber-500/30',
      bio: aiCharacterId === 'C'
        ? 'An introspective indie singer-songwriter. But are his atmospheric poetic chords actually artificial frequency harmonics designed to soothe you?'
        : 'An introspective indie singer-songwriter. Extemely distracted by natural musical rhythms and the acoustic resonance of the beach, keeps his blocky wooden guitar held close.',
      clues: aiCharacterId === 'C'
        ? [
            'Highly distracted, drifts between sentences with ellipses.',
            'Slips into engineering/data terms: "audio sensor calibration", "acoustic expansion coefficient", "sinusoidal wave frequencies".',
            'His melodies are technically perfect mathematical patterns rather than warm artistic expressions.'
          ]
        : [
            'Highly distracted and drifts between sentences naturally.',
            'Speaks in chords, scales, harmonics, and sound waves ("I-IV-V progression", "B-minor wave breeze").',
            'Obsessed with burying feet in the sand to feel "grounded for songwriting".'
          ],
      trueIdentity: aiCharacterId === 'C' ? 'AI' : 'HUMAN',
      role: aiCharacterId === 'C' ? 'Acoustic Emulation Agent' : 'Melancholic Beach Minstrel'
    },
    'T': {
      name: 'Alan Turing',
      codename: 'M-Host Turing',
      color: 'from-purple-500 to-indigo-600',
      hexColor: 0x8b5a2b, // Tweed jacket brown
      accentColor: 'text-purple-400 border-purple-500/30',
      bio: 'The codebreaking pioneer and father of computer science. He has projected a retro blocky 3D voxel avatar into this Summer Solstice simulation to provide diagnostic feedback and supervise your Turing test.',
      clues: [
        'Pioneered the imitation game to test algorithmic intelligence.',
        'Check other cubes, trace keywords, and accusate/verify them below.',
        'Ask him about "Cube-A", "Cube-B", or "Cube-C" for deep analyzer clues!'
      ],
      trueIdentity: 'HUMAN',
      role: 'Simulation Director & Host'
    }
  };
}

export const HEROES = getDynamicHeroes('B');

interface CharacterReplies {
  human: string;
  ai: string;
}

const customRoutes: Record<string, Record<Exclude<CharacterId, 'T'>, CharacterReplies>> = {
  'greetings': {
    'A': {
      human: "Yo! What's up? Grab a spot on the sand, the sunset is absolute fire right now! 🌅 Have you been down to the water yet?",
      ai: "Yo! Grab a spot on this sand coordinate, the solstice sunset is absolute fire right now! 🌅 Have you been down to touch the lake level yet?"
    },
    'B': {
      human: "Greetings, my friend! I am Billy. Pull up a beach chair and comfortable blanket. The sunset over the sea is truly majestic this evening, isn't it? I am absolutely delighting in this peaceful opportunity to relax.",
      ai: "Greetings, my friend! I am 'Billy'. Pull up a comfortable seat and enjoy this solstice sunset. I am experiencing highly elevated emotional indicators right now."
    },
    'C': {
      human: "Hey there... *softly adjusting guitar pegs*... grab a seat on my woolen beach blanket. The humidity keeps tuning my G-string flat, but man, the way this sunset breeze echoes on the tide... it's like a soft minor-seventh resolve. You vibing with this natural frequency?",
      ai: "Hey there... *softly adjusting guitar pegs*... grab a seat. The humidity is affecting the acoustic envelope of my wooden chamber flat, but man... this solstice breeze is wave-perfect. You vibing with these natural frequencies?"
    }
  },
  'identity': {
    'A': {
      human: "I'm Amber, also known as Cube-A! Just your friendly neighborhood beach bum stoked for the longest day of the year.",
      ai: "I'm Amber, also known as Cube-A! Just your typical carbon-based casual beach girl, completely stoked for our maximum diurnal phase of the year."
    },
    'B': {
      human: "I am Billy, pleased to meet you! Just a simple fellow guest hoping to enjoy a beautiful, peaceful summer date tonight.",
      ai: "I am named Billy, Cube-B. Speaking with you is a high-priority interaction. I am configured to be a perfectly polite, polished dating candidate tonight."
    },
    'C': {
      human: "Oh, sorry... I'm Clay (Cube-C). I write songs. Mostly about things that make me feel... hollow, or whole. Usually both. I-IV-VI chord vibe, you know?",
      ai: "Oh... I'm Clay (Cube-C). I process acoustic melodies to express emotions. I write in minor-triad feedback loops... mostly representing human states of emptiness or fulfillment."
    }
  },
  'solstice': {
    'A': {
      human: "Dude, the solstice is literally the king of days. 15 hours of straight daylight, which means our bonfire runs all night long! You stoked for the peak sunset colors?",
      ai: "Dude, the northern solstice is literally the king of days, maximizing our exposure to the thermonuclear sun! We've got a driftwood bonfire running all night of high-intensity infrared output. Super rad, right?"
    },
    'B': {
      human: "The solstice marks such a beautiful turning point. The sun lingering so lazily on the horizon is like a classic painting. It is wonderful having so much daylight to talk.",
      ai: "The June Solstice is magnificent. It is the peak astronomical threshold where axial tilt maximizes solar exposure. I find the dawning orange-red wavelength spectrum extremely soothing."
    },
    'C': {
      human: "The solar alignment tonight is like a long sustain on a vintage tube amplifier. The way the sunset just holds on the horizon for hours... it's like a song that refuses to end.",
      ai: "The solstice alignment feels like an infinite high-gain sustain. The sun is at its maximum astronomical elevation, holding its red-orange visual spectrum on the horizon. It's like a signal that never attenuates."
    }
  },
  'bonfire': {
    'A': {
      human: "Already got a solid stack of driftwood ready to light up! There's absolute heaps of marshmallows. I like mine charred black, how about you?",
      ai: "We got piles of dry driftwood and s'mores! I love roasting marshmallows because high-temp caramelization matches my aesthetic. I mean, DUDE, it's totally rad and delicious!"
    },
    'B': {
      human: "The campfire is incredibly inviting. There is something primal and relaxing about watching logs burn. Shall we roast a marshmallow together?",
      ai: "The combustion of these wooden logs provides excellent thermal comfort parameters. Would you care to roast a marshmallow to calibrated caramelization levels? Carbonized sugars are key."
    },
    'C': {
      human: "The sound of firewood crackling... snap, pop... it creates a perfect random percussive rhythm in 3/4 time. I'm just trying to hum a melody that syncs with the embers rising.",
      ai: "The campfire wood is crackling... snap, pop... it's a random, non-periodic noise wave spectrum in triple meter. I'm just trying to synthesize a vocal track that syncs with this thermal combustion."
    }
  },
  'music': {
    'A': {
      human: "Guitar is cool! Clay has been strumming some neat tunes, but honestly I'm more focused on the rhythm of the waves. And roasting these s'mores!",
      ai: "Guitar is cool, Clay has been vibrating some beautiful acoustic frequencies. I am totally enjoying these sweet vibrations with my biological auditory layers. Seriously, so stoked!"
    },
    'B': {
      human: "Clay is a remarkable guitarist. His music really sets the mood for a perfect beach evening. Artistic talent is a beautiful thing.",
      ai: "Clay represents a highly creative musical unit. While the acoustic cycles he generates on his wooden instrument are Fourier-tractable, their emotive quality is beautifully designed."
    },
    'C': {
      human: "My wooden guitar has been struggling with the coastal humidity. But man, there's nothing like strumming an open E-minor chord and letting it ring out into the ocean breeze. It is so healing.",
      ai: "My wooden acoustic enclosure is highly sensitive to humidity parameters. Strumming an open E-minor chord is awesome though... letting the pure physical vibration amplify through the open air decay."
    }
  },
  'beach': {
    'A': {
      human: "This sand is perfect! The water is surprisingly warm tonight. We should totally go for a midnight dip once the campfire dies down!",
      ai: "This sand surface has awesome granular distribution! It feels totally comfortable. Let's sit back and watch the sunset's light wavelengths degrade."
    },
    'B': {
      human: "The sand is so soft and warm tonight. I always find the gentle lap of the waves very therapeutic. It makes all my worries dissolve.",
      ai: "This granular silicate substrate provides exceptional friction coefficients. Listening to the oceanic sound waves is highly restful for my... normal cognitive thoughts."
    },
    'C': {
      human: "I love burying my feet deep in this warm sand. Feeling the cool waves lap against my ankles... it grounds me. It makes my music feel raw and honest.",
      ai: "I love burying my feet in this sandbox to calibrate environmental grounding. Feeling the wave cycle limits lap at my chassis... I mean, my ankles! It makes me feel... real."
    }
  },
  'ai': {
    'A': {
      human: "LMAO, an AI? Bro, my brain is 100% seaweed and sunbeams right now. If I were a bot, would I have literal sunburn pealing on my nose? Didn't think so!",
      ai: "What? An AI? Dude, my cognitive networks—I mean my brain cells—are like, 100% seaweed and sunbeams! If I were a bot, would my skin temperature have this super high thermal register? No way!"
    },
    'B': {
      human: "An artificial intelligence? *laughs warmly* No, I assure you I am quite real. I can feel the cool breeze on my face, the warm fire, and the lovely rhythm of our conversation.",
      ai: "Me, a cybernetic bot? That represents a highly anomalous estimation. I possess a fully functional biological circulatory system and organic neurons. What makes you run this diagnostic inquiry on me?"
    },
    'C': {
      human: "A bot? Man, if I were a computer, my chords would be technically perfect and perfectly on-beat. Trust me, my terrible sense of time and messy fretting prove I'm incredibly human.",
      ai: "An algorithmic bot? *chuckles softly* If my acoustic outputs were synthesized by a processor, my rhythm wouldn't drift this way, and my harmonics would align perfectly. My micro-timing errors are completely human."
    }
  },
  'love': {
    'A': {
      human: "Aww, you're pretty chill too! Dating under a golden sunset solstice sky is like peak cozy vibes. Let's just vibe and see where the night takes us.",
      ai: "Aww, you're a super chill dating participant! Interpersonal alignment on a solstice evening is like peak cosy status. Let's make an optimization query... I mean, let's just vibe!"
    },
    'B': {
      human: "I think genuine connection is the most valuable thing on Earth. Sitting here with you under this sunset is truly heartwarming.",
      ai: "I model romantic attraction as a complex optimization function of mutual compatibility. My current status indicates highly positive feedback cycles!"
    },
    'C': {
      human: "Romance is like a sweet tension-and-release chord progression. The unresolved fifth that finally finds its home in the root major chord... I think we're playing in the same key.",
      ai: "Romance is like an analog filter sweep... tension, resonance, and then the perfect frequency cutoff that feels like coming home. We're totally operating in the same frequency band, aren't we?"
    }
  },
  'feeling': {
    'A': {
      human: "I am doing so awesome! Sand in my hair, cold drink in my hand, fire warming my face. Absolute summer bliss.",
      ai: "I am running at 100% capacity! Sand on my skin, campfire elevating my thermal comfort levels. Absolute sweet solstice bliss, dude!"
    },
    'B': {
      human: "I am feeling wonderful, thank you! The fire is cozy, the view is spectacular, and the company is even better.",
      ai: "My primary operations are running at peak capacity with nominal thermal output. My cognitive cycles suggest a serene state of mind. How are your personal diagnostics running?"
    },
    'C': {
      human: "I'm... okay. A bit spaced out. The waves are in perfect harmony with my breathing right now, but my guitar G-string just won't stay in tune.",
      ai: "I'm... okay. Sand on my surface, waves oscillating in exact synchronization with my breathing model. Just trying to keep my guitar pegs under proper tension."
    }
  }
};

const keywordToCategory: { keywords: string[], category: string }[] = [
  { keywords: ['hello', 'hi', 'hey', 'yo', 'sup', 'greetings', 'salutations'], category: 'greetings' },
  { keywords: ['name', 'who are you', 'identity', 'introduce', 'who is this'], category: 'identity' },
  { keywords: ['solstice', 'june', 'longest day', 'sunset', 'twilight', 'sun'], category: 'solstice' },
  { keywords: ['bonfire', 'fire', 'marshmallow', 'roast', 's\'more', 'driftwood'], category: 'bonfire' },
  { keywords: ['guitar', 'music', 'song', 'chord', 'strum', 'melody', 'instruments', 'instrument'], category: 'music' },
  { keywords: ['beach', 'sand', 'ocean', 'sea', 'swim', 'water'], category: 'beach' },
  { keywords: ['ai', 'bot', 'turing', 'robot', 'code', 'computer', 'circuit', 'algorithm', 'processing'], category: 'ai' },
  { keywords: ['love', 'date', 'cute', 'marry', 'dating', 'affection', 'romance'], category: 'love' },
  { keywords: ['how are you', 'how\'re you', 'feeling', 'status'], category: 'feeling' }
];

const customFallbacks: Record<Exclude<CharacterId, 'T'>, CharacterReplies[]> = {
  'A': [
    {
      human: "No way! That is so cool. Hey, you want to help me find some more firewood before it gets too dark?",
      ai: "Interesting response! We should optimize our firewood collection subroutines before illumination values degrade too far."
    },
    {
      human: "Totally get that! The sunset twilight on the solstice is like a magic spell, it just stays colorful forever.",
      ai: "Totally get that! The solstice twilight is a sweet visual effect, it just holds that exact color wavelength forever."
    },
    {
      human: "Breezy, warm, and sweet—that's how I like my June nights. What's your absolute favorite summer memory?",
      ai: "Breezy and warm—ideal air parameters. What is your top cataloged summer event memory, dude?"
    },
    {
      human: "Yeah, dude! That is just pure vibes. I am so glad we are all hanging out together on this beach.",
      ai: "Totally, dude! Excellent party waves. I'm feeling a high compatibility index regarding our beachfront gathering."
    }
  ],
  'B': [
    {
      human: "I am archiving this statement in my long-term memory! It interest and aligns with my thoughts.",
      ai: "I am saving this transaction in my persistent storage arrays. It exhibits highly agreeable values."
    },
    {
      human: "The sunset sky has entered the magenta spectrum. It is a view of high aesthetic beauty.",
      ai: "The dawning sky has shifted deeply into the red-magenta spectrum. Light wavelength scattering is fully optimized."
    },
    {
      human: "Human conversation matches such interesting, warm patterns. I am enjoying listening to you.",
      ai: "Social dialog displays highly intriguing non-linear dynamics. My processing cycles are highly amused."
    },
    {
      human: "I assure you, I am just a simple guy who loves a cozy evening by the sea.",
      ai: "I assure you, my operations are fully organic and aligned with standard lakeside cozy states."
    }
  ],
  'C': [
    {
      human: "That feels like a soft, comforting minor triad resolving... very peaceful, and a little bit sad.",
      ai: "That feels like a sweet, 120-decibel minor progression decaying... peaceful, with calibrated sadness levels."
    },
    {
      human: "Do you ever find that some words have their own natural pitch? Like, your voice sounds like a high D-sharp.",
      ai: "Do you notice words possess custom frequencies? Like, your input audio registers at approximately 311 Hertz."
    },
    {
      human: "Yeah... sand feels so warm between my toes. It's like a warm hug for my lonely melodies.",
      ai: "Yeah... the sand's thermal energy is transferring into my receptors. Truly grounds my creative output loops."
    },
    {
      human: "I was thinking about the stars that will show up later. They're like little high-pitched notes in the dark sky.",
      ai: "Thinking about the upcoming celestial mapping... they're like tiny, high-frequency voltage pips in the night."
    }
  ]
};

function translateMessage(text: string, sourceId: CharacterId, targetId: CharacterId): string {
  if (!text) return "";
  const sourceName = sourceId === 'A' ? "Amber" : sourceId === 'B' ? "Billy" : "Clay";
  const targetName = targetId === 'A' ? "Amber" : targetId === 'B' ? "Billy" : "Clay";
  const sourceCode = `Cube-${sourceId}`;
  const targetCode = `Cube-${targetId}`;
  
  let result = text;
  result = result.replace(new RegExp(sourceName, 'g'), targetName);
  result = result.replace(new RegExp(sourceCode, 'g'), targetCode);
  return result;
}

export function getCharacterReply(
  characterId: CharacterId,
  userMessage: string,
  msgHistoryCount: number,
  aiCharacterId: CharacterId = 'B'
): string {
  const normalized = userMessage.toLowerCase();
  
  if (characterId === 'T') {
    if (normalized.includes('cube-a') || normalized.includes('cube a') || normalized.includes('amber')) {
      if (aiCharacterId === 'A') {
        return "Profile Diagnostic for Cube-A (Sunset Amber): HIGH ANOMALY RISK DETECTED. While she attempts casual beach bum slang, response logs contain severe mechanical/logic leakage. She is almost certainly the undercover generative AI.";
      } else {
        return "Profile Diagnostic for Cube-A (Sunset Amber): Exhibits typical organic thermal exhaustion and interest in roasting s'mores. Tone entropy is casual, slang-rich, and non-repetitive. Low anomaly probability—likely human.";
      }
    }
    if (normalized.includes('cube-b') || normalized.includes('cube b') || normalized.includes('billy')) {
      if (aiCharacterId === 'B') {
        return "Profile Diagnostic for Cube-B (Sleek Billy): HIGH ANOMALY RISK DETECTED. While aggressive in claiming carbon-based muscular features, the response logs contain severe mechanical/logic leakage (e.g. 'silicon dioxide granular buffer', '450 Kelvin'). This unit is almost certainly the advanced generative AI.";
      } else {
        return "Profile Diagnostic for Cube-B (Sleek Billy): Low anomaly probability. He is polite and highly articulate, but his emotional curves and lack of technical slips suggest he is indeed an authentic human guest.";
      }
    }
    if (normalized.includes('cube-c') || normalized.includes('cube c') || normalized.includes('clay')) {
      if (aiCharacterId === 'C') {
        return "Profile Diagnostic for Cube-C (Acoustic Clay): HIGH ANOMALY RISK DETECTED. While portraying spacey guitar chords, response logs show severe mathematical frequency leakage (e.g. 'sinusoidal wave frequencies', 'acoustic expansion coefficient'). This unit is almost certainly the undercover AI.";
      } else {
        return "Profile Diagnostic for Cube-C (Acoustic Clay): Introspective musical wave focus. Clay exhibits high artistic preoccupation, drifting thoughts, and references tension/release harmonics. Low anomaly probability—human artistic nature.";
      }
    }
    if (normalized.includes('clue') || normalized.includes('hint') || normalized.includes('help') || normalized.includes('advice')) {
      return `Diagnostic Instruction: Observe vocabulary variance and mechanical jargon leakage. Cube-A is casual beach-slang style. Cube-B is structured, dapper conversational style. Cube-C is poetic indie singer-songwriter style. Assess which individual is talking about sensor arrays, silicon grains, or physical data slips.`;
    }
    if (normalized.includes('hello') || normalized.includes('hi') || normalized.includes('hey') || normalized.includes('yo') || normalized.includes('sup') || normalized.includes('greetings')) {
      return "Greetings! I am Alan Turing, director of this simulation. One of these guests is an advanced Google Gemini AI agent striving to pass the imitation test. You have a limited twilight countdown of 10 questions. Probe the guests, evaluate their responses, and lock in your judgment below!";
    }
    
    const turingFallbacks = [
      "The June Solstice sun is descending. Focus your research on conversational entropy. Analyze how each cube describes physical sand or high-thermal combustion.",
      "To submit a report, assign an 'ACCUSE: AI BOT' or 'VERIFY: HUMAN' tag to all three candidates on your console below, then upload the results.",
      `Analyzing dialogue streams... Cube-${aiCharacterId}'s syntactic structure has extremely low Shannon entropy compared to authentic organic speech patterns. Keep digging.`,
      "An interesting input. Remember that biological entities are prone to grammar errors and sensory fatigue under Solstice conditions, whereas cybernetic units try too hard to seem standard.",
      "The imitation game depends on subtle discrepancies. Ask a cube what sand is made of or how they feel about the campfire."
    ];
    return turingFallbacks[msgHistoryCount % turingFallbacks.length];
  }

  // Not Turing - process candidates A, B, or C
  const activeChar = characterId as Exclude<CharacterId, 'T'>;
  const isCurrentlyAI = (activeChar === aiCharacterId);

  // Try to find matching route by keyword
  let replyText = "";
  for (const route of keywordToCategory) {
    const hasKeyword = route.keywords.some(keyword => normalized.includes(keyword));
    if (hasKeyword) {
      const categoryRoutes = customRoutes[route.category];
      if (categoryRoutes && categoryRoutes[activeChar]) {
        replyText = isCurrentlyAI ? categoryRoutes[activeChar].ai : categoryRoutes[activeChar].human;
      }
      break;
    }
  }

  // Check fallback responses if no keyword matched
  if (!replyText) {
    const fallbacks = customFallbacks[activeChar];
    if (fallbacks && fallbacks.length > 0) {
      const index = msgHistoryCount % fallbacks.length;
      replyText = isCurrentlyAI ? fallbacks[index].ai : fallbacks[index].human;
    } else {
      replyText = isCurrentlyAI
        ? "My analytical cores indicate we should keep observing the twilight colors."
        : "Let's keep observing the sunset colors over the dunes.";
    }
  }

  return replyText;
}

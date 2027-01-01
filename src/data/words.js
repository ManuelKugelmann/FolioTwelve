// Everything the game says, in English, and how what happened (the events of src/sim/game.js) becomes lines on the page.
// A line is { voice: 'scribe' | 'folk' | 'party', who: a name or null, text } or { roll: the throw }.
// The place is Dol Amroth, by the owner's word; the people, the book and every line are our own.
import { FOLK, HOURS, PLACES } from './court.js';
import { PARTY, SKILLS } from './party.js';
import { pick } from '../random.js';

const cap = (text) => text[0].toUpperCase() + text.slice(1);
const name = (id) => FOLK[id].name;
export const tell = (text) => ({ voice: 'scribe', who: null, text });
const folk = (id, text) => ({ voice: 'folk', who: cap(name(id)), text });
const says = (id, text) => ({ voice: 'party', who: PARTY[id].short, text });

/** The title page. */
export const TITLE = {
    folio: 'fol. xii', sub: 'A chronicle of Dol Amroth, and of six who came there',
    blurb: 'The red ink is gone from the Prince\'s library. At Sundown the Keeper of the Books scrapes the unfinished page clean, and the tale of six companions with it. They have nine candle-marks to find out who took it.',
    resume: 'Go on with the chronicle', fresh: 'Begin a new page', open: 'Open the book'
};

export const HINT = tell('Tap the page to walk. Tap folk to talk to them, places to search them.');

export const INTRO = [
    tell('Dol Amroth, the library of the Prince. Folio twelve of the Book of the Swan-ships tells of six companions who came up from the quay: a man-at-arms of the High Men, a thief, a fire mage, a sailor, an elf who reads the weather and a man of the plains.'),
    tell('Master Ivren had written them as far as the yard. Then the red ink was gone, the whole pot of it. No red: no capitals, no rubrics, no sails at sunset.'),
    tell('At Sundown the Keeper of the Books inspects the page. Unfinished pages are scraped clean, and whoever is written on them.'),
    says('astaron', 'By the stars, we do not end in a yard. We find the red before Sundown. Nine candle-marks.'),
    says('drun', 'For the record: I did not take it. That is new for me.'),
    says('erdan', 'I could make red. Briefly. The library would not thank me.')
];
export const RESUMED = tell('The chronicle goes on where the quill was put down.');

const by = (skill) => `${PARTY[SKILLS[skill].by].short} · ${SKILLS[skill].name}`;

/** What the party can do: the words on the button, and who does it. */
export const CHOICES = {
    ask: { id: 'ask', label: 'Ask straight out', by: by('persuasion') },
    watch: { id: 'watch', label: 'Watch from the side', by: by('observation') },
    cross: { id: 'cross', label: 'Cross-examine', by: by('lore') },
    search: { id: 'search', label: 'Search the place', by: by('search') },
    leave: { id: 'leave', label: 'Walk on' },
    notYet: { id: 'leave', label: 'Not yet' },
    again: { id: 'again', label: 'Turn the page' }
};

const OPENERS = {
    ask: [says('astaron', 'You there, of the court. Where is the red? I ask plainly; it is the only way I know.'), says('astaron', 'I shall ask straight out. I have ranks in straight out.')],
    watch: [says('drun', 'Nobody looks at the one who is not talking. That is the whole trade.'), says('drun', 'I will stand here and be uninteresting. It takes practice.')],
    cross: [says('sulwen', 'Let us go through that again. Where, when, and who held the lamp?'), says('sulwen', 'I have listened to the weather for three hundred years. People are easier: they repeat themselves.')],
    search: [says('hagbart', 'Every ship has a corner where things roll to. So has every yard.'), says('hagbart', 'If I were a pot, where would I have slid? Low, and to lee.')]
};
/** What the one who tries something says before. */
export const opener = (type, seed, marks) => pick(OPENERS[type], seed, 'opens', marks);

const GREETINGS = {
    ivren: 'You are from my page. You were to wait in the yard until I had red for your capitals.',
    sirwen: 'Mind the sailcloth, travellers. Road dust does not wash out.',
    brokk: 'Six more mouths, and not one of them on my list.',
    pim: 'Oh! You are the six from folio twelve! Is that a real shield?',
    swan: 'Hiss.'
};
export const greeting = (who) => folk(who, GREETINGS[who]);

const SILENT = {
    ivren: 'I have no time. I have a page to finish and nothing to finish it with.',
    sirwen: 'I have a sail to dye before the tide, and no time for strangers.',
    brokk: 'Off with you, before I fetch the Keeper.',
    pim: 'The knights say I am not to talk to adventurers.'
};

const LOOKS = {
    library: 'The library of the Prince. On the desk, a dry ring where the pot stood.',
    tower: 'The sea-tower. A bell, a great many stairs, and nobody looking out of the window.',
    arcade: 'The arcade. From under these arches one sees the library door.',
    well: 'The well. The bucket has opinions.',
    quay: 'The quay. A swan-ship lies at her ropes; the sea leads out into the world, which is on another page.',
    garden: 'The kitchen garden. Cabbages. So many cabbages.'
};
export const placeLine = (where) => tell(LOOKS[where]);

const HIDING = { library: 'the desk', tower: 'the bell rope', arcade: 'a loose flagstone', well: 'the bucket rope', quay: 'a coil of ship\'s rope', garden: 'the biggest cabbage' };
const NOTHING = { library: 'a dry ring on the desk', tower: 'stairs', arcade: 'pigeons and old verses', well: 'wet stones', quay: 'tar and gulls', garden: 'cabbages' };

/** What somebody knows, as they say it. Seen, heard or made up: it sounds the same, that is what Sûlwen is for. */
export function sentence({ kind, who, where, hour, gone }) {
    if (kind === 'full') return `The pot was brim-full when I left my desk at ${HOURS[hour]}. ${gone === null ? 'Gone? Nonsense. Nobody steals a colour.' : `When I sat down again at ${HOURS[gone]}: gone.`}`;
    if (kind === 'entered') return `${cap(name(who))} went into the library at ${HOURS[hour]}.`;
    return `${cap(name(who))} was ${PLACES[where].at} at ${HOURS[hour]}.`;
}

const about = ({ kind, who, hour }) => (kind === 'full' ? 'About the pot' : `About ${name(who)} at ${HOURS[hour]}`);
const VERDICTS = {
    seen: () => 'seen with their own eyes. The ink is dry.',
    heard: ({ from }) => `hearsay. It comes from ${name(from)}.`,
    invented: ({ speaker }) => `still wet. ${cap(name(speaker))} made that up.`
};

/** Red hands that come with the trade (stained in data/court.js): why they prove nothing. */
const TRADES = { sirwen: 'Then again: a dyer. Madder root. It proves nothing, and she knows it.', pim: 'Then again: he paints the lance pennons. It proves nothing, and he has not noticed.' };

function seenText({ who, stained, carrying }) {
    const hands = who === 'swan' ? (stained ? 'There is red on its bill. It looks pleased.' : 'Its bill is the colour bills are.')
        : stained ? `${cap(name(who))}'s hands are red to the wrist.${FOLK[who].stained ? ` ${TRADES[who]}` : ''}` : 'Clean hands. Not suspiciously clean. Just clean.';
    return carrying ? `${hands} And there is something pot-shaped under the ${who === 'swan' ? 'wing' : 'cloak'}. It sloshes.` : hands;
}

/** What folk make of a companion's dress (the traits of data/wearables.js), where it helps and where it harms. */
const REGARDS = {
    martial: { up: 'stands a little straighter at the sight of the ironware.', down: 'takes a step back from the ironware.' },
    learned: { up: 'nods at the scholar\'s dress. One of us.', down: 'snorts at the scholar\'s dress. Clerks.' },
    loyal: { up: 'softens at the sight of the Prince\'s colours.', down: 'has seen enough of the Prince\'s colours for one lifetime.' },
    fine: { up: 'looks the good cloth up and down, and approves.', down: 'eyes the good cloth. Somebody paid too much for that.' }
};
const UNSEEN = { quiet: 'Soft cloth. In soft cloth I am barely a rumour.', loud: 'I clink. Thieves are not supposed to clink.' };

/** Why a throw got more or less for the dress: lines before the die. */
function dressLines({ by, dress: { liked, scorned } }, who) {
    const say = (trait, way) => (REGARDS[trait] ? tell(`${cap(name(who))} ${REGARDS[trait][way]}`) : says(by, UNSEEN[trait]));
    return [...(liked ? [say(liked, 'up')] : []), ...(scorned ? [say(scorned, 'down')] : [])];
}

/** The lines for what happened. game: as it is after that. who: the one it was tried on, where there was one. */
export function linesOf(events, game, who = null) {
    const lines = [];
    let thrown = null;
    for (const event of events) {
        const entry = event.entry === undefined ? null : game.diary[event.entry];
        switch (event.type) {
            case 'roll': thrown = event; lines.push(...dressLines(event, who), { voice: 'roll', roll: event }); break;
            case 'hiss': lines.push(folk(event.who, 'Hiss.'), pick([says('astaron', 'It is not talking.'), says('tarn', 'On the plains we leave birds of that size alone.'), says('erdan', 'I have sat in councils with worse.')], game.seed, 'hiss', game.marks)); break;
            case 'silent': lines.push(folk(event.who, SILENT[event.who])); break;
            case 'empty': lines.push(folk(event.who, 'That is all I know. I am one of the court, not the chronicle.')); break;
            case 'statement': lines.push(folk(event.who, sentence(entry.item))); break;
            case 'unseen': lines.push(says('drun', `They looked straight at me. I rolled ${thrown.rolled}${thrown.throws.length > 1 ? ', open-ended, the wrong way' : ''}. Are we allowed to say that out loud?`)); break;
            case 'seen': lines.push(says('drun', seenText(entry))); break;
            case 'unasked': lines.push(says('sulwen', `${cap(name(event.who))} has told us nothing yet. I cannot weigh silence.`)); break;
            case 'slipped': lines.push(says('sulwen', 'I lost the thread. It happens, even to elves.'), folk(event.who, SILENT[event.who])); break;
            case 'verdicts': for (const index of event.entries) lines.push(says('sulwen', `${about(game.diary[index].item)}: ${VERDICTS[game.diary[index].verdict](game.diary[index])}`)); break;
            case 'overlooked': lines.push(says('hagbart', 'Too dark. Or too bright. My eyes are made for horizons.')); break;
            case 'searched':
                if (entry.found) lines.push(tell(`Under ${HIDING[event.where]}: the pot of vermilion! It has lain here since ${HOURS[entry.since]}.`), says('astaron', 'Red! By the stars, we have red again. Now: who put it there?'));
                else lines.push(says('hagbart', `Nothing here but ${NOTHING[event.where]}.`));
                break;
            case 'hour': lines.push(tell(`The bell of the sea-tower rings ${HOURS[event.hour]}.${event.moves.length ? ' The folk of the court go about their day.' : ''}`)); break;
            case 'sundown': lines.push(tell('The Keeper of the Books opens the chronicle at folio twelve and reaches for the pumice stone.'), says('astaron', 'Now or never. Who took the red?')); break;
            case 'ended':
                if (event.right) lines.push(
                    tell(event.thief === 'swan' ? 'The swan says nothing. It is the bill that confesses.' : `${cap(name(event.thief))} goes the colour of the missing ink, and confesses.`),
                    tell('"Let the six stand," says the Keeper. "Their page is finished after all." And the red runs back into the book.'),
                    says('tarn', 'Good. I did not come this far to be scraped off.'));
                else lines.push(
                    tell(`${cap(name(event.accused))} scrubs the quay for a week, for nothing. It was ${name(event.thief)} all along.`),
                    tell('The pumice comes down on folio twelve. But parchment remembers: hold the leaf against the light, and six faint figures still walk up from the quay.'),
                    says('erdan', 'Technically we are a palimpsest now. I have been called worse.'));
                break;
            default: throw new Error(`No words for what happened: ${event.type}`);
        }
    }
    return lines;
}

/** A line of the diary: { text, note } */
export function diaryLine(entry) {
    if (entry.kind === 'said') return { text: `${cap(name(entry.speaker))}: “${sentence(entry.item)}”`, note: entry.verdict ? `${PARTY[SKILLS.lore.by].short}: ${VERDICTS[entry.verdict](entry)}` : '' };
    if (entry.kind === 'seen') return { text: `${PARTY[SKILLS.observation.by].short}, at ${HOURS[entry.hour]}: ${seenText(entry)}`, note: '' };
    return { text: `${cap(PLACES[entry.where].name)}, searched at ${HOURS[entry.hour]}: ${entry.found ? `the pot, lying there since ${HOURS[entry.since]}` : 'nothing'}.`, note: '' };
}

export const walksOff = (who) => tell(`${cap(name(who))} has somewhere else to be.`);
export const ACCUSE = says('astaron', 'We go to the Keeper. Who took the red?');
export const suspectChoice = (id) => ({ id, label: cap(name(id)) });
export const DIARY = { title: 'Diary of folio twelve', none: 'Nothing yet. The page is as blank as Drûn\'s alibi.', close: 'Close the diary' };

/** The wardrobe: its labels, the names of the slots and of the traits a thing has. */
export const WARDROBE = {
    title: 'Wardrobe of the company', close: 'Close the wardrobe', none: 'nothing', plain: 'plain',
    hint: 'Folk judge a stranger by their dress. Iron clinks; soft cloth does not.',
    slots: { head: 'Head', back: 'Back', armour: 'Armour', body: 'Cloth' },
    traits: { martial: 'martial', learned: 'learned', loyal: 'loyal', fine: 'fine', quiet: 'quiet', loud: 'loud' }
};

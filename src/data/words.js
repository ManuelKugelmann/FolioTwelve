// Everything the game says, in English, and how what happened (the events of src/sim/game.js) becomes lines on the page.
// A line is { voice: 'scribe' | 'folk' | 'doodle', who: a name or null, text } or { roll: the throw }.
// The place is Dol Amroth, by the owner's word; the people, the book and every line are our own.
import { FOLK, HOURS, PLACES } from './court.js';
import { PARTY } from './party.js';
import { pick } from '../random.js';

const cap = (text) => text[0].toUpperCase() + text.slice(1);
const name = (id) => FOLK[id].name;
export const tell = (text) => ({ voice: 'scribe', who: null, text });
const folk = (id, text) => ({ voice: 'folk', who: cap(name(id)), text });
const doodle = (id, text) => ({ voice: 'doodle', who: PARTY[id].name, text });

/** The title page. */
export const TITLE = {
    folio: 'fol. xii', sub: 'A chronicle of Dol Amroth, kept in its margins',
    blurb: 'The red ink is gone from the Prince\'s library. At Sundown the Keeper of the Books scrapes the unfinished pages clean, margins first. Three doodles have nine candle-marks to find out who took it.',
    resume: 'Go on with the chronicle', fresh: 'Begin a new page', open: 'Open the book'
};

export const HINT = tell('Tap the page to walk. Tap folk to talk to them, places to search them.');

export const INTRO = [
    tell('Dol Amroth, the library of the Prince. Folio twelve of the Book of the Swan-ships. While the red ink dried, Master Ivren drew three little figures in the margin: a man-at-arms, an elf with a book and, where the pen blotted, a very small orc.'),
    tell('Then the red ink was gone, the whole pot of it. No red: no capitals, no rubrics, no sails at sunset.'),
    tell('At Sundown the Keeper of the Books inspects the page. Unfinished pages are scraped clean. Margins first.'),
    doodle('nib', 'Right. We find the red before Sundown. Nine candle-marks. Nobody panic.'),
    doodle('blot', 'I was a mistake to begin with. I am very calm.')
];
export const RESUMED = tell('The chronicle goes on where the quill was put down.');

/** What a doodle can do: the words on the button, and who does it. */
export const CHOICES = {
    ask: { id: 'ask', label: 'Ask straight out', by: 'Nib · Persuasion' },
    watch: { id: 'watch', label: 'Watch from the side', by: 'Blot · Observation' },
    cross: { id: 'cross', label: 'Cross-examine', by: 'Gloss · Intrigue' },
    search: { id: 'search', label: 'Search the place', by: 'Blot · Search' },
    leave: { id: 'leave', label: 'Walk on' },
    notYet: { id: 'leave', label: 'Not yet' },
    again: { id: 'again', label: 'Turn the page' }
};

const OPENERS = {
    ask: [doodle('nib', 'You there! Person of the court! Where is the red?'), doodle('nib', 'I shall ask directly. I have a plus five in directly.')],
    watch: [doodle('blot', 'Nobody looks at a blot. That is the whole build.'), doodle('blot', 'I will just stand here and be a mistake.')],
    cross: [doodle('gloss', 'According to me, and I am a footnote, so I am authoritative: let us go through that again.'), doodle('gloss', 'Citation needed. Where, when, and who held the lamp?')],
    search: [doodle('blot', 'I am good with dark corners. I AM a dark corner.'), doodle('blot', 'If I were red, where would I hide? I have never been red. Still.')]
};
/** What a doodle says before it tries something. */
export const opener = (type, seed, marks) => pick(OPENERS[type], seed, 'opens', marks);

const GREETINGS = {
    ivren: 'Doodles. Walking doodles. I must water the harbour wine.',
    sirwen: 'Mind the sailcloth, scribble-folk. You smudge.',
    brokk: 'Margins keep to the margins. That is what margins are for.',
    pim: 'Oh! You are the little folk from folio twelve! I love your work.',
    swan: 'Hiss.'
};
export const greeting = (who) => folk(who, GREETINGS[who]);

const SILENT = {
    ivren: 'I have no time for marginalia.',
    sirwen: 'I have a sail to dye before the tide, and you have no ears to hear about it.',
    brokk: 'Off with you, before I fetch the pumice.',
    pim: 'The knights say I am not to talk to the drawings.'
};

const LOOKS = {
    library: 'The library of the Prince. On the desk, a dry ring where the pot stood.',
    tower: 'The sea-tower. A bell, a great many stairs, and nobody looking out of the window.',
    arcade: 'The arcade. From under these arches one sees the library door.',
    well: 'The well. The bucket has opinions.',
    quay: 'The quay. A swan-ship lies at her ropes; the sea leads out into the world, which is not on this page.',
    garden: 'The kitchen garden. Cabbages. So many cabbages.'
};
export const placeLine = (where) => tell(LOOKS[where]);

const HIDING = { library: 'the desk', tower: 'the bell rope', arcade: 'a loose flagstone', well: 'the bucket rope', quay: 'a coil of ship\'s rope', garden: 'the biggest cabbage' };
const NOTHING = { library: 'a dry ring on the desk', tower: 'stairs', arcade: 'pigeons and old verses', well: 'wet stones', quay: 'tar and gulls', garden: 'cabbages' };

/** What somebody knows, as they say it. Seen, heard or made up: it sounds the same, that is what Gloss is for. */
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

/** What folk make of a doodle's dress (the traits of data/wearables.js), where it helps and where it harms. */
const REGARDS = {
    martial: { up: 'stands a little straighter at the sight of the ironware.', down: 'takes a step back from the ironware.' },
    learned: { up: 'nods at the scholar\'s dress. One of us.', down: 'snorts at the scholar\'s dress. Clerks.' },
    loyal: { up: 'softens at the sight of the Prince\'s colours.', down: 'has seen enough of the Prince\'s colours for one lifetime.' },
    fine: { up: 'looks the good cloth up and down, and approves.', down: 'eyes the good cloth. Somebody paid too much for that.' }
};
const UNSEEN = { quiet: 'Soft cloth. A blot in soft cloth is barely a rumour.', loud: 'I clink. Blots are not supposed to clink.' };

/** Why a throw got one more or one less for the dress: lines before the dice. */
function dressLines({ by, dress: { liked, scorned } }, who) {
    const say = (trait, way) => (REGARDS[trait] ? tell(`${cap(name(who))} ${REGARDS[trait][way]}`) : doodle(by, UNSEEN[trait]));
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
            case 'hiss': lines.push(folk(event.who, 'Hiss.'), pick([doodle('nib', 'It is not talking.'), doodle('gloss', 'It declines to be cited.')], game.seed, 'hiss', game.marks)); break;
            case 'silent': lines.push(folk(event.who, SILENT[event.who])); break;
            case 'empty': lines.push(folk(event.who, 'That is all I know. I am a figure in a book, not the book.')); break;
            case 'statement': lines.push(folk(event.who, sentence(entry.item))); break;
            case 'unseen': lines.push(doodle('blot', `They looked straight at me. At ME. I rolled a ${thrown.dice[0] + thrown.dice[1]}. Are we allowed to say that out loud?`)); break;
            case 'seen': lines.push(doodle('blot', seenText(entry))); break;
            case 'unasked': lines.push(doodle('gloss', `${cap(name(event.who))} has told us nothing yet. I cannot footnote silence.`)); break;
            case 'slipped': lines.push(doodle('gloss', 'I lost my place. It happens to footnotes.'), folk(event.who, SILENT[event.who])); break;
            case 'verdicts': for (const index of event.entries) lines.push(doodle('gloss', `${about(game.diary[index].item)}: ${VERDICTS[game.diary[index].verdict](game.diary[index])}`)); break;
            case 'overlooked': lines.push(doodle('blot', 'Too dark. Or too bright. I cannot tell, I was drawn squinting.')); break;
            case 'searched':
                if (entry.found) lines.push(tell(`Under ${HIDING[event.where]}: the pot of vermilion! It has lain here since ${HOURS[entry.since]}.`), doodle('nib', 'RED! We have red again! Now: who put it there?'));
                else lines.push(doodle('blot', `Nothing here but ${NOTHING[event.where]}.`));
                break;
            case 'hour': lines.push(tell(`The bell of the sea-tower rings ${HOURS[event.hour]}.${event.moves.length ? ' The folk of the court go about their day.' : ''}`)); break;
            case 'sundown': lines.push(tell('The Keeper of the Books opens the chronicle at folio twelve and reaches for the pumice stone.'), doodle('nib', 'Now or never. Who took the red?')); break;
            case 'ended':
                if (event.right) lines.push(
                    tell(event.thief === 'swan' ? 'The swan says nothing. It is the bill that confesses.' : `${cap(name(event.thief))} goes the colour of the missing ink, and confesses.`),
                    tell('"Leave the doodles," says the Keeper. "They have earned their margin." And the red runs back into the page.'),
                    doodle('blot', 'We get to stay! I am still a mistake. But a documented one.'));
                else lines.push(
                    tell(`${cap(name(event.accused))} scrubs the quay for a week, for nothing. It was ${name(event.thief)} all along.`),
                    tell('The pumice comes down on the margin. But parchment remembers: hold folio twelve against the light, and three faint figures are still there.'),
                    doodle('gloss', 'Technically we are a palimpsest now. That is a promotion.'));
                break;
            default: throw new Error(`No words for what happened: ${event.type}`);
        }
    }
    return lines;
}

/** A line of the diary: { text, note } */
export function diaryLine(entry) {
    if (entry.kind === 'said') return { text: `${cap(name(entry.speaker))}: “${sentence(entry.item)}”`, note: entry.verdict ? `Gloss: ${VERDICTS[entry.verdict](entry)}` : '' };
    if (entry.kind === 'seen') return { text: `Blot, at ${HOURS[entry.hour]}: ${seenText(entry)}`, note: '' };
    return { text: `${cap(PLACES[entry.where].name)}, searched at ${HOURS[entry.hour]}: ${entry.found ? `the pot, lying there since ${HOURS[entry.since]}` : 'nothing'}.`, note: '' };
}

export const walksOff = (who) => tell(`${cap(name(who))} has somewhere else to be.`);
export const ACCUSE = doodle('nib', 'We go to the Keeper. Who took the red?');
export const suspectChoice = (id) => ({ id, label: cap(name(id)) });
export const DIARY = { title: 'Diary of folio twelve', none: 'Nothing yet. The page is as blank as Blot\'s conscience.', close: 'Close the diary' };

/** The wardrobe: its labels, the names of the slots and of the traits a thing has. */
export const WARDROBE = {
    title: 'Wardrobe of the margin', close: 'Close the wardrobe', none: 'nothing', plain: 'plain',
    hint: 'Folk judge a doodle by its ink. Iron clinks; soft cloth does not.',
    slots: { head: 'Head', back: 'Back', armour: 'Armour', body: 'Cloth' },
    traits: { martial: 'martial', learned: 'learned', loyal: 'loyal', fine: 'fine', quiet: 'quiet', loud: 'loud' }
};

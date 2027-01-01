import test from 'node:test';
import assert from 'node:assert/strict';
import { FOLK, MARKS, MARKS_PER_HOUR, MORNING, PLACES } from '../src/data/court.js';
import { ORDER, PARTY, RANKS, rankBonus, SKILLS, statBonus, STATS } from '../src/data/party.js';
import { bonusOf, bonusParts, DRESS, OPEN, openEnded, roll } from '../src/sim/check.js';
import { act, marksLeft, replay, start } from '../src/sim/game.js';
import { SUSPECTS } from '../src/sim/world.js';

const everything = [
    ...Object.keys(FOLK).flatMap((who) => ['ask', 'watch', 'cross'].map((type) => ({ type, who }))),
    ...Object.keys(PLACES).map((where) => ({ type: 'search', where }))
];
/** A game played by somebody who does whatever comes next in the list. */
function played(seed, skip = 0) {
    const actions = Array.from({ length: MARKS }, (_, n) => everything[(n * 7 + skip) % everything.length]);
    return { actions, game: replay(seed, actions) };
}

test('a throw is one open-ended die and what the doer adds, and the same luck throws the same', () => {
    // one for every four points of a stat over 50; ranks are worth 6, then 4, then 2; no ranks at all cost something
    assert.deepEqual([50, 53, 54, 90, 100, 46, 1].map(statBonus), [0, 0, 1, 10, 12, -1, -12]);
    assert.deepEqual([0, 1, 5, 6, 10, 11, 14].map(rankBonus), [RANKS.none, 6, 30, 34, 50, 52, 58]);
    assert.ok(RANKS.none < 0);
    for (const [skill, { by, pair }] of Object.entries(SKILLS)) {
        assert.ok(pair.every((stat) => stat in STATS), `${skill} is helped by two stats`);
        assert.deepEqual(bonusParts(skill), { stats: statBonus(PARTY[by].stats[pair[0]]) + statBonus(PARTY[by].stats[pair[1]]), ranks: rankBonus(PARTY[by].skills[skill]) });
        for (const who of ORDER) assert.ok(bonusOf(skill, who) <= bonusOf(skill), `nobody is better at ${skill} than ${by}, who does it`);
    }
    for (const [id, sheet] of Object.entries(PARTY)) {
        assert.deepEqual(Object.keys(sheet.stats), Object.keys(STATS), `${id} has every stat`);
        assert.ok(Object.values(sheet.stats).every((stat) => Number.isInteger(stat) && stat >= 1 && stat <= 100) && sheet.name && sheet.short && sheet.calling);
        assert.ok(Object.values(sheet.skills).every((ranks) => Number.isInteger(ranks) && ranks > 0));
    }
    assert.deepEqual(Object.keys(PARTY), ORDER);
    assert.equal(bonusOf('persuasion'), 53);
    const plain = { much: 0, liked: null, scorned: null }, thrown = roll('search', 71, plain, 'seed', 3);
    assert.deepEqual(thrown, roll('search', 71, plain, 'seed', 3));
    assert.equal(thrown.total, thrown.rolled + thrown.stats + thrown.ranks);
    assert.equal(thrown.bonus, bonusOf('search'));
    assert.equal(roll('search', 71, { much: DRESS, liked: 'quiet', scorned: null }, 'seed', 3).total, thrown.total + DRESS);
    assert.ok(thrown.throws.every((die) => Number.isInteger(die) && die >= 1 && die <= 100));
    assert.equal(thrown.ok, thrown.total >= 71);
});

test('an open-ended throw goes on up from 96 and down from 5, and the same luck chains the same', () => {
    const seen = { plain: 0, up: 0, down: 0, twice: 0 }, sums = [];
    for (let n = 0; n < 20000; n++) {
        const { throws, rolled } = openEnded('open', n), [first, ...more] = throws;
        assert.deepEqual(openEnded('open', n), { throws, rolled });
        assert.ok(throws.every((die) => die >= 1 && die <= 100));
        // every die but the last of a chain is one that is thrown again
        assert.ok(more.slice(0, -1).every((die) => die >= OPEN.high) && (more.length === 0 || more.at(-1) < OPEN.high));
        const sum = more.reduce((all, die) => all + die, 0);
        if (first >= OPEN.high) { assert.ok(more.length >= 1); assert.equal(rolled, first + sum); seen.up++; }
        else if (first <= OPEN.low) { assert.ok(more.length >= 1); assert.equal(rolled, first - sum); assert.ok(rolled <= 4); seen.down++; }
        else { assert.deepEqual(throws, [rolled]); seen.plain++; }
        if (more.length >= 2) seen.twice++;
        sums.push(rolled);
    }
    assert.ok(seen.up > 800 && seen.up < 1200 && seen.down > 800 && seen.down < 1200 && seen.twice > 40, JSON.stringify(seen));
    assert.ok(Math.max(...sums) > 200 && Math.min(...sums) < -95);
    // a die from 6 to 95 is what it is: so a throw reaches 18 or more as often as a plain die does
    const reached = sums.filter((rolled) => rolled >= 18).length / sums.length;
    assert.ok(Math.abs(reached - 0.83) < 0.01, `${reached}`);
});

test('the same seed and the same actions write the same diary, die for die', () => {
    for (let n = 0; n < 6; n++) {
        const { actions } = played(`again-${n}`, n), rolls = (seed) => {
            let game = start(seed);
            const thrown = [];
            for (const action of actions) { const { game: next, events } = act(game, action); thrown.push(...events.filter((event) => event.type === 'roll')); game = next; }
            return { diary: game.diary, thrown };
        };
        const once = rolls(`again-${n}`), again = rolls(`again-${n}`);
        assert.deepEqual(again, once);
        assert.deepEqual(replay(`again-${n}`, actions).diary, once.diary);
        assert.ok(once.thrown.length > 0 && once.thrown.every((event) => event.total === event.rolled + event.bonus + event.dress.much && event.ok === (event.total >= event.needs)));
    }
});

test('a game is its seed and its actions', () => {
    for (let n = 0; n < 12; n++) {
        const { actions, game } = played(`replay-${n}`, n);
        assert.deepEqual(replay(`replay-${n}`, actions), game);
    }
});

test('act leaves the game it was given alone', () => {
    const game = start('untouched'), copy = structuredClone(game);
    act(game, { type: 'ask', who: 'sirwen' });
    assert.deepEqual(game, copy);
});

test('every action costs a mark, every third mark an hour, and then it is Sundown', () => {
    let game = start('marks');
    for (let n = 0; n < MARKS; n++) {
        const { game: next, events } = act(game, everything[n]);
        assert.equal(marksLeft(next), MARKS - n - 1);
        assert.equal(events.some((event) => event.type === 'hour'), (n + 1) % MARKS_PER_HOUR === 0);
        assert.equal(events.some((event) => event.type === 'sundown'), n === MARKS - 1);
        game = next;
    }
    assert.equal(game.world.hour, MORNING - 1 + MARKS / MARKS_PER_HOUR);
    assert.throws(() => act(game, { type: 'watch', who: 'brokk' }), /Sundown/);
});

test('an accusation ends the game, rightly or wrongly', () => {
    const game = start('verdict'), thief = game.world.theft.by, other = SUSPECTS.find((id) => id !== thief);
    const right = act(game, { type: 'accuse', who: thief }).game, wrong = act(game, { type: 'accuse', who: other }).game;
    assert.deepEqual(right.over, { accused: thief, thief, right: true });
    assert.equal(wrong.over.right, false);
    assert.throws(() => act(right, { type: 'ask', who: 'sirwen' }), /closed/);
    assert.throws(() => act(game, { type: 'accuse', who: 'ivren' }), /accused/);
});

test('the page cannot send nonsense', () => {
    const game = start('nonsense');
    assert.throws(() => act(game, { type: 'dance', who: 'brokk' }), /Unknown action/);
    assert.throws(() => act(game, { type: 'ask', who: 'nobody' }));
    assert.throws(() => act(game, { type: 'search', where: 'moon' }));
});

test('the diary holds what was found out, and nothing is said twice', () => {
    for (let n = 0; n < 12; n++) {
        const { game } = played(`diary-${n}`, n), said = game.diary.filter((entry) => entry.kind === 'said');
        const keys = said.map(({ speaker, item }) => `${speaker}:${item.kind}:${item.who}:${item.where}:${item.hour}`);
        assert.equal(new Set(keys).size, keys.length);
        for (const entry of game.diary) {
            if (entry.kind === 'seen' && entry.carrying) assert.equal(entry.who, game.world.theft.by);
            if (entry.kind === 'seen' && entry.who === game.world.theft.by) assert.ok(entry.stained);
            if (entry.kind === 'searched' && entry.found) assert.equal(game.found, entry.where);
            if (entry.kind === 'said' && entry.verdict === 'invented') assert.equal(entry.speaker, game.world.theft.by);
        }
    }
});

test('a thief who is asked tells the made-up story first, and a good cross-examination finds it wet', () => {
    let found = 0;
    for (let n = 0; n < 40 && !found; n++) {
        let game = start(`story-${n}`);
        const thief = game.world.theft.by;
        if (!FOLK[thief].speaks) continue;
        for (let tries = 0; tries < MARKS; tries++) {
            game = act(game, { type: game.diary.some((entry) => entry.kind === 'said') ? 'cross' : 'ask', who: thief }).game;
            const [first] = game.diary;
            if (first) assert.ok(first.item.lie, 'the first thing a thief says is the story');
            if (first?.verdict) { assert.equal(first.verdict, 'invented'); found++; break; }
        }
    }
    assert.ok(found > 0);
});

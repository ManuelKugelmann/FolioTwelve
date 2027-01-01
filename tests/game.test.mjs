import test from 'node:test';
import assert from 'node:assert/strict';
import { FOLK, MARKS, MARKS_PER_HOUR, MORNING, PLACES } from '../src/data/court.js';
import { bonusOf, roll } from '../src/sim/check.js';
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

test('a throw is two dice and the bonus, and the same luck throws the same', () => {
    assert.equal(bonusOf('persuasion'), 5);
    assert.equal(bonusOf('observation'), 4);
    assert.equal(bonusOf('search'), 5);
    assert.equal(bonusOf('intrigue'), 5);
    const plain = { much: 0, liked: null, scorned: null }, thrown = roll('search', 10, plain, 'seed', 3);
    assert.deepEqual(thrown, roll('search', 10, plain, 'seed', 3));
    assert.equal(thrown.total, thrown.dice[0] + thrown.dice[1] + 5);
    assert.equal(roll('search', 10, { much: 1, liked: 'quiet', scorned: null }, 'seed', 3).total, thrown.total + 1);
    assert.ok(thrown.dice.every((pips) => pips >= 1 && pips <= 6));
    assert.equal(thrown.ok, thrown.total >= 10);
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
    assert.throws(() => act(game, { type: 'watch', who: 'gwathor' }), /Sundown/);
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
    assert.throws(() => act(game, { type: 'dance', who: 'gwathor' }), /Unknown action/);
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

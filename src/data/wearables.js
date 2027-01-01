// What the companions can put on: capes, cloth and armour. Each thing goes into one slot and is made as parts on the
// body (src/form/worn.js, by `draw`); colours are names of inks (src/ink/pen.js). After AdventureCraft a thing is a node
// with traits, and what it does comes from the traits: folk judge a companion by them (their drives, data/court.js), and
// iron clinks where somebody wants to go unseen.

/** Where something is worn, in the order the wardrobe shows it. */
export const SLOTS = ['head', 'back', 'armour', 'body'];

/** coat: hem (units below the hip) or long (down to the shoes), flare, weave (plain, quilt, rings), sleeve (short, long, wide). */
export const WEARABLES = {
    pot: { slot: 'head', name: 'Cooking pot', draw: 'pot', metal: 'steel', trim: 'gold', traits: ['martial', 'loud'] },
    kettle: { slot: 'head', name: 'Kettle hat', draw: 'kettle', metal: 'steel', traits: ['martial'] },
    cap: { slot: 'head', name: 'Scholar\'s cap', draw: 'cap', cloth: 'green', trim: 'gold', traits: ['learned'] },
    hood: { slot: 'head', name: 'Hood with a tail', draw: 'hood', cloth: 'blue', tail: true, cowl: true, traits: ['quiet'] },
    coif: { slot: 'head', name: 'Linen coif', draw: 'hood', cloth: 'white', traits: [] },

    cape: { slot: 'back', name: 'Azure cape', draw: 'cape', cloth: 'blue', trim: 'gold', traits: ['fine'] },
    feast: { slot: 'back', name: 'Feast-day cape', draw: 'cape', cloth: 'red', trim: 'gold', traits: ['fine'] },
    cloak: { slot: 'back', name: 'Travelling cloak', draw: 'cape', cloth: 'brown', trim: 'dark', long: true, collar: true, traits: ['quiet'] },
    warden: { slot: 'back', name: 'Harbour-warden\'s mantle', draw: 'cape', cloth: 'grey', trim: 'white', long: true, collar: true, badge: true, traits: ['loyal'] },

    jack: { slot: 'armour', name: 'Padded jack', draw: 'coat', cloth: 'ochre', trim: 'brown', belt: 'brown', hem: 8, flare: 4, weave: 'quilt', sleeve: 'long', traits: ['martial'] },
    mail: { slot: 'armour', name: 'Mail shirt', draw: 'coat', cloth: 'grey', trim: 'shade', belt: 'brown', hem: 10, flare: 5, weave: 'rings', sleeve: 'short', traits: ['martial', 'loud'] },
    plate: { slot: 'armour', name: 'Breastplate', draw: 'plate', metal: 'steel', traits: ['martial', 'loud'] },

    sack: { slot: 'body', name: 'Sackcloth', draw: 'coat', cloth: 'brown', trim: 'dark', belt: 'dark', hem: 10, flare: 4, weave: 'plain', sleeve: null, traits: [] },
    tunic: { slot: 'body', name: 'Linen tunic', draw: 'coat', cloth: 'stone', trim: 'blue', belt: 'brown', hem: 13, flare: 8, weave: 'plain', sleeve: 'short', traits: [] },
    surcoat: { slot: 'body', name: 'Azure surcoat', draw: 'coat', cloth: 'blue', trim: 'gold', belt: 'gold', hem: 18, flare: 9, weave: 'plain', sleeve: null, traits: ['fine'] },
    gown: { slot: 'body', name: 'Scholar\'s gown', draw: 'coat', cloth: 'green', trim: 'ochre', belt: null, long: true, flare: 12, weave: 'plain', sleeve: 'wide', traits: ['learned'] },
    jerkin: { slot: 'body', name: 'Dark jerkin', draw: 'coat', cloth: 'dark', trim: 'grey', belt: 'brown', hem: 9, flare: 3, weave: 'plain', sleeve: 'long', traits: [] },
    smock: { slot: 'body', name: 'Sailor\'s smock', draw: 'coat', cloth: 'white', trim: 'navy', belt: 'brown', hem: 11, flare: 6, weave: 'plain', sleeve: 'short', traits: [] },
    wrap: { slot: 'body', name: 'Plains wrap', draw: 'coat', cloth: 'ochre', trim: 'brown', belt: 'dark', hem: 12, flare: 5, weave: 'plain', sleeve: null, traits: [] },
    livery: { slot: 'body', name: 'Borrowed livery', draw: 'coat', cloth: 'navy', trim: 'white', belt: 'white', long: true, flare: 10, weave: 'plain', sleeve: 'wide', traits: ['loyal'] }
};

/** What each of the party has on when the book is opened. */
export const OUTFITS = {
    astaron: { head: null, back: 'cape', armour: 'plate', body: 'tunic' },
    drun: { head: 'hood', back: null, armour: null, body: 'jerkin' },
    erdan: { head: 'cap', back: null, armour: null, body: 'gown' },
    hagbart: { head: null, back: null, armour: null, body: 'smock' },
    sulwen: { head: null, back: 'cloak', armour: null, body: 'gown' },
    tarn: { head: null, back: null, armour: null, body: 'wrap' }
};

/** Which drive of the folk a trait speaks to: who has much of it respects the dress, who has little scorns it. */
export const REGARD = { speaks: { martial: 'dominance', learned: 'knowledge', loyal: 'lawful', fine: 'luxury' }, respects: 4, scorns: 1 };

/** Where somebody wants to go unseen. */
export const STEALTH = { helps: ['quiet'], hinders: ['loud'] };

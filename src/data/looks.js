// How the painted folk of the abbey look: colours are names of inks (src/ink/pen.js), sizes are beside a grown monk.
// tag: the name written over their head; stout: how broad; tops: how high the figure reaches, in the units it is drawn in.
export const LOOKS = {
    anselm: { tag: 'Anselm', tall: 1, stout: 1, tops: 126, robe: 'habit', trim: 'white', head: 'tonsure', holds: 'quill' },
    hilde: { tag: 'Hilde', tall: 0.95, stout: 1.1, tops: 128, robe: 'rose', trim: 'blue', head: 'wimple', holds: 'cloth' },
    odo: { tag: 'Odo', tall: 1, stout: 1.5, tops: 126, robe: 'brown', trim: 'ochre', head: 'tonsure', holds: 'keys' },
    piet: { tag: 'Piet', tall: 0.8, stout: 0.9, tops: 128, robe: 'grey', trim: 'white', head: 'bowl', holds: 'broom' },
    goose: { tag: 'Goose', tall: 1, stout: 1, tops: 76 }
};

/** The sheets figures are drawn on, in metres, and how many pixels a metre gets. */
export const FOLK_SHEET = { wide: 2.2, high: 2.7, px: 96 };
export const STICK_SHEET = { wide: 1.8, high: 2.1, px: 96 };

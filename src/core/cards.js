export const RANKS = ["Ace", "2", "3", "4", "5", "6", "7", "8", "9", "10", "Jack", "Queen", "King"];
export const SUITS = ["Spades", "Hearts", "Diamonds", "Clubs"];

const RANK_NAMES = {
  en: { Ace: "Ace", Jack: "Jack", Queen: "Queen", King: "King", Joker: "Joker" },
  es: { Ace: "As", Jack: "Jota", Queen: "Reina", King: "Rey", Joker: "Comodín" },
  fr: { Ace: "As", Jack: "Valet", Queen: "Dame", King: "Roi", Joker: "Joker" },
  ja: { Ace: "エース", Jack: "ジャック", Queen: "クイーン", King: "キング", Joker: "ジョーカー" },
};

const SUIT_NAMES = {
  en: { Spades: "Spades", Hearts: "Hearts", Diamonds: "Diamonds", Clubs: "Clubs" },
  es: { Spades: "picas", Hearts: "corazones", Diamonds: "diamantes", Clubs: "tréboles" },
  fr: { Spades: "piques", Hearts: "cœurs", Diamonds: "carreaux", Clubs: "trèfles" },
  ja: { Spades: "スペード", Hearts: "ハート", Diamonds: "ダイヤ", Clubs: "クラブ" },
};

export function freshDeck(jokers = false) {
  const cards = [];
  for (const suit of SUITS) {
    for (const rank of RANKS) cards.push({ rank, suit, id: `${rank}-of-${suit}` });
  }
  if (jokers) {
    cards.push({ rank: "Joker", suit: "1", id: "Joker-1" });
    cards.push({ rank: "Joker", suit: "2", id: "Joker-2" });
  }
  return cards;
}

export function cardName(card, locale = "en") {
  const ranks = RANK_NAMES[locale] || RANK_NAMES.en;
  const suits = SUIT_NAMES[locale] || SUIT_NAMES.en;
  if (card.rank === "Joker") {
    const label = ranks.Joker;
    return card.suit === "2" ? `${label} 2` : label;
  }
  const rank = ranks[card.rank] || card.rank;
  const suit = suits[card.suit] || card.suit;
  if (locale === "en") return `${rank} of ${suit}`;
  if (locale === "ja") return `${suit}の${rank}`;
  if (locale === "es") return `${rank} de ${suit}`;
  return `${rank} de ${suit}`;
}

export function drawFromDeck(deck, count, { replace = false, rng }) {
  if (!replace && count > deck.length) return { error: "short", left: deck.length };
  if (replace) {
    if (deck.length === 0) return { error: "empty", drawn: [], deck };
    const drawn = [];
    for (let i = 0; i < count; i += 1) drawn.push(deck[rng.int(deck.length)]);
    return { drawn, deck };
  }
  const shuffled = rng.shuffle(deck);
  return { drawn: shuffled.slice(0, count), deck: shuffled.slice(count) };
}

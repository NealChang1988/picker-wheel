export function createQuestionDeck(questions) {
  let items = questions.slice();
  let bag = [];
  let used = 0;
  return {
    total() {
      return items.length;
    },
    used() {
      return used;
    },
    questions() {
      return items.slice();
    },
    setQuestions(next) {
      items = next.slice();
      bag = [];
      used = 0;
    },
    draw(rng) {
      if (items.length === 0) return { error: "empty", used, total: 0 };
      if (bag.length === 0) {
        bag = rng.shuffle(items.map((_, index) => index));
        used = 0;
      }
      const index = bag.pop();
      used += 1;
      return { question: items[index], index, used, total: items.length };
    },
  };
}

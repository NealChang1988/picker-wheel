export function createHistory(limit = 100) {
  const items = [];
  return {
    add(item) {
      items.unshift(item);
      if (items.length > limit) items.length = limit;
    },
    all() {
      return items.slice();
    },
    clear() {
      items.length = 0;
    },
    get length() {
      return items.length;
    },
  };
}

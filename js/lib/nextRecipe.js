// Picks which recipe comes after this one. No DOM, no storage.

// The next one in the list's own order, or null at the end.
export function nextInOrder(ids, currentId) {
  return ids[ids.indexOf(currentId) + 1] || null;
}

// Any one you haven't seen yet, or null when you have seen them all.
// seen: a Set of ids. random: gives a number from 0 up to 1, like Math.random.
export function nextAtRandom(ids, seen, random) {
  const left = ids.filter((id) => !seen.has(id));
  return left[Math.floor(random() * left.length)] || null;
}

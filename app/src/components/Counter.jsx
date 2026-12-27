// The column of numbers that shows how many are done and how many remain.
// count: how many numbers in the round. done: how many are finished. now: the one on screen, or -1.
export default function Counter({ count, done, now }) {
  const items = [];
  for (let i = 0; i < count; i++) {
    items.push(
      <li key={i} className={i === now ? 'now' : i < done ? 'done' : ''} aria-current={i === now ? 'step' : undefined}>{i + 1}</li>,
    );
  }
  return (
    <ol className="counter" id="counter" aria-label="Numbers in this round" style={{ '--rows': Math.min(count, 10) }}>{items}</ol>
  );
}

const COLORS = ['#0e7c66', '#1d4f91', '#9a5b00', '#7a3b8f', '#b3261e', '#2f6f3e'];

export default function Avatar({ name = '?', size = 32 }) {
  const initials =
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase())
      .join('') || '?';
  let hash = 0;
  for (const ch of name) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  return (
    <span
      className="avatar"
      aria-hidden="true"
      style={{ width: size, height: size, fontSize: size * 0.4, background: COLORS[hash % COLORS.length] }}
    >
      {initials}
    </span>
  );
}

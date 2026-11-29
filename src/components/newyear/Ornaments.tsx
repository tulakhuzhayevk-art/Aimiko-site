/**
 * Ёлочные шары на нитках, свисающие с верхнего края блока.
 * Родитель — relative overflow-hidden.
 */
const balls = [
  { left: "62%", len: 70, size: 34, color: "#E8324A", delay: "0s" },
  { left: "74%", len: 120, size: 46, color: "#00FF99", delay: "-1.4s" },
  { left: "86%", len: 54, size: 30, color: "#FFC94D", delay: "-0.7s" },
  { left: "94%", len: 96, size: 26, color: "#8FE3FF", delay: "-2.1s" },
];

export function Ornaments() {
  return (
    <div className="ny-ornaments" aria-hidden="true">
      {balls.map((b) => (
        <span
          key={b.left}
          className="ny-ornament"
          style={{ left: b.left, animationDelay: b.delay }}
        >
          <span className="ny-ornament__thread" style={{ height: b.len }} />
          <span className="ny-ornament__cap" />
          <span
            className="ny-ornament__ball"
            style={{ width: b.size, height: b.size, ["--ball" as string]: b.color }}
          />
        </span>
      ))}
    </div>
  );
}

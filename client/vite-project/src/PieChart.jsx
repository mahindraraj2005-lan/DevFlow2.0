import { useState } from "react";

const COLORS = {
  Critical: "#ef4444",
  High: "#f59e0b",
  Medium: "#4f46e5",
  Low: "#22c55e",
};

const css = `
.slice {
  cursor: pointer;
  transform-origin: 105px 105px;
  transition: transform 0.28s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 0.25s ease, filter 0.25s ease;
}
.slice:hover { opacity: 0.9; }
.legend-row {
  padding: 8px 10px;
  border-radius: 10px;
  cursor: pointer;
  transition: transform 0.25s ease, background 0.25s ease, box-shadow 0.25s ease;
}
.legend-row:hover {
  transform: translateY(-3px);
  background: rgba(139, 92, 246, 0.18);
  box-shadow: 0 6px 16px rgba(0,0,0,0.2);
}
.legend-row.active {
  background: rgba(139, 92, 246, 0.28);
  box-shadow: 0 6px 16px rgba(0,0,0,0.25);
  transform: translateY(-2px);
}
`;

const CX = 105;
const CY = 105;
const R = 82;
const r = 54;

function polar(radius, deg) {
  const rad = (deg * Math.PI) / 180;
  return [CX + radius * Math.cos(rad), CY + radius * Math.sin(rad)];
}

function slicePath(startDeg, endDeg, isFull) {
  if (isFull) {
    return [
      `M ${CX} ${CY - R} A ${R} ${R} 0 1 1 ${CX} ${CY + R} A ${R} ${R} 0 1 1 ${CX} ${CY - R} Z`,
      `M ${CX} ${CY - r} A ${r} ${r} 0 1 0 ${CX} ${CY + r} A ${r} ${r} 0 1 0 ${CX} ${CY - r} Z`,
    ].join(" ");
  }
  const [x1, y1] = polar(R, startDeg);
  const [x2, y2] = polar(R, endDeg);
  const [x3, y3] = polar(r, endDeg);
  const [x4, y4] = polar(r, startDeg);
  const largeArc = endDeg - startDeg > 180 ? 1 : 0;
  return `M ${x1} ${y1} A ${R} ${R} 0 ${largeArc} 1 ${x2} ${y2} L ${x3} ${y3} A ${r} ${r} 0 ${largeArc} 0 ${x4} ${y4} Z`;
}

export default function PieChart({ issues = [] }) {
  const [active, setActive] = useState(null);

  const counts = Object.keys(COLORS).map((k) => ({
    k,
    n: issues.filter((i) => i.priority === k).length,
  }));
  const total = counts.reduce((sum, c) => sum + c.n, 0);

  let angle = -90;
  const parts = counts.map(({ k, n }) => {
    const pct = total ? Math.round((n / total) * 100) : 0;
    const sweep = total ? (n / total) * 360 : 0;
    const startDeg = angle;
    const endDeg = angle + sweep;
    const midRad = (((startDeg + endDeg) / 2) * Math.PI) / 180;
    angle = endDeg;

    const isFull = n > 0 && n === total;
    return {
      k,
      n,
      pct,
      d: n > 0 ? slicePath(startDeg, endDeg, isFull) : "",
      dx: isFull ? 0 : Math.cos(midRad) * 8,
      dy: isFull ? 0 : Math.sin(midRad) * 8,
    };
  });

  const activePart = parts.find((p) => p.k === active);

  return (
    <div className="panel" style={{ marginTop: 18 }}>
      <style>{css}</style>
      <h3 style={{ marginBottom: 20 }}>Issues by Priority</h3>
      <div style={{ display: "flex", alignItems: "center", gap: 40, flexWrap: "wrap" }}>
        <div style={{ position: "relative", width: 210, height: 210 }}>
          <svg width="210" height="210" viewBox="0 0 210 210" style={{ overflow: "visible" }}>
            {total === 0 ? (
              <circle
                cx={CX}
                cy={CY}
                r={(R + r) / 2}
                fill="none"
                stroke="#e5e9f2"
                strokeWidth={R - r}
              />
            ) : (
              parts.map((p) => {
                if (!p.d) return null;
                const isSelected = active === p.k;
                return (
                  <path
                    key={p.k}
                    d={p.d}
                    fill={COLORS[p.k]}
                    fillRule="evenodd"
                    className="slice"
                    onClick={() => setActive(isSelected ? null : p.k)}
                    style={{
                      transform: isSelected
                        ? `translate(${p.dx}px, ${p.dy}px) scale(1.08)`
                        : "translate(0px, 0px) scale(1)",
                      opacity: active && !isSelected ? 0.55 : 1,
                      filter: isSelected ? "drop-shadow(0 8px 14px rgba(0,0,0,0.22))" : "none",
                    }}
                  />
                );
              })
            )}
          </svg>

          <div
            style={{
              position: "absolute",
              inset: 0,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              pointerEvents: "none",
            }}
          >
            <span style={{ fontSize: 32, fontWeight: 700 }}>
              {activePart ? activePart.n : total}
            </span>
            <span style={{ fontSize: 12, color: "#64748b" }}>
              {activePart ? activePart.k : "Total Issues"}
            </span>
          </div>
        </div>

        <div style={{ flex: 1, minWidth: 240 }}>
          {parts.map((p) => {
            const isSelected = active === p.k;
            return (
              <div
                key={p.k}
                className={`legend-row ${isSelected ? "active" : ""}`}
                onClick={() => p.n > 0 && setActive(isSelected ? null : p.k)}
              >
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14 }}>
                  <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span
                      style={{ width: 10, height: 10, borderRadius: 3, background: COLORS[p.k] }}
                    />
                    {p.k}
                  </span>
                  <b>
                    {p.n}{" "}
                    <span style={{ color: "#94a3b8", fontWeight: 400 }}>({p.pct}%)</span>
                  </b>
                </div>
                <div style={{ height: 6, background: "#eef2f7", borderRadius: 6, marginTop: 6 }}>
                  <div
                    style={{
                      width: `${p.pct}%`,
                      height: "100%",
                      background: COLORS[p.k],
                      borderRadius: 6,
                      transition: "width 0.6s ease",
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
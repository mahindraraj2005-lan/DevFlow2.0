import { useState } from "react";

const COLORS = {
  Critical: "#ef4444",
  High: "#f59e0b",
  Medium: "#3b82f6",
  Low: "#10b981",
};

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
    <div className="panel panel-gold">
      <div className="panel-header">
        <div>
          <h3 className="panel-title">Issues by Severity Priority</h3>
          <small>Click a slice or priority row to isolate metrics</small>
        </div>
        {active && (
          <button type="button" className="btn-secondary btn-sm" onClick={() => setActive(null)}>
            Reset Selection
          </button>
        )}
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 36, flexWrap: "wrap" }}>
        <div style={{ position: "relative", width: 210, height: 210, flexShrink: 0 }}>
          <svg width="210" height="210" viewBox="0 0 210 210" style={{ overflow: "visible" }}>
            {total === 0 ? (
              <circle
                cx={CX}
                cy={CY}
                r={(R + r) / 2}
                fill="none"
                stroke="rgba(142, 164, 202, 0.16)"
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
                    onClick={() => setActive(isSelected ? null : p.k)}
                    style={{
                      cursor: "pointer",
                      transformOrigin: "105px 105px",
                      transition: "transform 0.25s ease, opacity 0.22s ease",
                      transform: isSelected
                        ? `translate(${p.dx}px, ${p.dy}px) scale(1.07)`
                        : "translate(0px, 0px) scale(1)",
                      opacity: active && !isSelected ? 0.45 : 1,
                      filter: isSelected
                        ? "drop-shadow(0 8px 18px rgba(212, 175, 55, 0.26))"
                        : "none",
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
            <span className="tabular" style={{ fontSize: 32, fontWeight: 800, color: "var(--text)" }}>
              {activePart ? activePart.n : total}
            </span>
            <span style={{ fontSize: 12, color: "var(--muted)" }}>
              {activePart ? activePart.k : "Total Issues"}
            </span>
          </div>
        </div>

        <div style={{ flex: 1, minWidth: 230, display: "grid", gap: 8 }}>
          {parts.map((p) => {
            const isSelected = active === p.k;
            return (
              <button
                key={p.k}
                type="button"
                onClick={() => p.n > 0 && setActive(isSelected ? null : p.k)}
                style={{
                  width: "100%",
                  display: "block",
                  textAlign: "left",
                  padding: "10px 12px",
                  borderRadius: 10,
                  background: isSelected ? "rgba(212, 175, 55, 0.14)" : "rgba(15, 31, 68, 0.45)",
                  border: `1px solid ${isSelected ? "var(--gold)" : "var(--line-soft)"}`,
                  color: "var(--text)",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13 }}>
                  <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span
                      style={{ width: 10, height: 10, borderRadius: 3, background: COLORS[p.k] }}
                    />
                    {p.k}
                  </span>
                  <strong className="tabular">
                    {p.n}{" "}
                    <span style={{ color: "var(--muted)", fontWeight: 400 }}>({p.pct}%)</span>
                  </strong>
                </div>
                <div
                  style={{
                    height: 6,
                    background: "rgba(142, 164, 202, 0.15)",
                    borderRadius: 6,
                    marginTop: 7,
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      width: `${p.pct}%`,
                      height: "100%",
                      background: COLORS[p.k],
                      borderRadius: 6,
                      transition: "width 0.5s ease",
                    }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

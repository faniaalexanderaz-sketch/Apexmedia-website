/* Filo di luci di Natale sotto la testata: solo CSS, accensione lenta e sfalsata. */
export function Luci() {
  return (
    <div className="luci" aria-hidden="true">
      {Array.from({ length: 16 }, (_, s) => (
        <span key={s} style={{ "--s": s } as React.CSSProperties}><i /><i /><i /></span>
      ))}
    </div>
  );
}

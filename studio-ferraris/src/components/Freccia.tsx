/** Freccia sottile: un filetto con una punta aperta. Si allunga con la larghezza del contenitore. */
export function Freccia({ verso = "destra" }: { verso?: "destra" | "giu" }) {
  if (verso === "giu")
    return (
      <svg className="freccia" viewBox="0 0 10 20" aria-hidden="true" style={{ width: "0.6em", height: "1.1em" }}>
        <path d="M5 0v19M1 15l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1" vectorEffect="non-scaling-stroke" />
      </svg>
    );
  return (
    <svg className="freccia" viewBox="0 0 40 10" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 5h39" fill="none" stroke="currentColor" strokeWidth="1" vectorEffect="non-scaling-stroke" />
      <path d="M34.5 1 39 5l-4.5 4" fill="none" stroke="currentColor" strokeWidth="1" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

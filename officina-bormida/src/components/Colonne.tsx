/** Le 12 colonne della griglia, disegnate come linee sottili sulla tavola. */
export default function Colonne() {
  return (
    <div className="colonne" aria-hidden="true">
      {Array.from({ length: 12 }, (_, i) => (
        <span key={i} />
      ))}
    </div>
  );
}

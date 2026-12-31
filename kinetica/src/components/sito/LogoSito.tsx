// Il nome in Kanit come sulle maglie: tre strisce di spinta e la scritta inclinata.
export function LogoSito({ className = "" }: { className?: string }) {
  return (
    <span className={`logo-sito ${className}`} role="img" aria-label="Kinetica">
      <svg aria-hidden="true" viewBox="0 0 30 20">
        <path d="M8 1h20l-1.2 4H6.8zM4 8h20l-1.2 4H2.8zM8 15h16l-1.2 4H6.8z" fill="var(--color-arancio)" />
      </svg>
      <span aria-hidden="true">Kinetica</span>
    </span>
  );
}

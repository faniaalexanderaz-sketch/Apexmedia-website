/** Logotipo: "Netto" in serif, con il punto sulla linea di base che fa da firma. */
export function Logo({ grande = false }: { grande?: boolean }) {
  return (
    <span className={grande ? "logo logo-grande" : "logo"}>
      <span className="logo-parola">Netto</span>
      <span className="logo-punto" aria-hidden="true" />
      {!grande && <span className="logo-sotto">Barberia</span>}
    </span>
  );
}

"""Espressioni del copione: piccole formule (posizione, rotazione, scala nel tempo) scritte come testo.
Si accettano solo numeri, nomi previsti, operazioni e funzioni previste: niente altro viene eseguito."""
import ast, math

_OPERAZIONI = (ast.Add, ast.Sub, ast.Mult, ast.Div, ast.Pow, ast.Mod, ast.FloorDiv, ast.USub, ast.UAdd,
               ast.Lt, ast.LtE, ast.Gt, ast.GtE, ast.Eq, ast.NotEq, ast.And, ast.Or, ast.Not)
_NODI = (ast.Expression, ast.BinOp, ast.UnaryOp, ast.Constant, ast.Name, ast.Load, ast.Call, ast.IfExp, ast.Compare, ast.BoolOp) + _OPERAZIONI

cl = lambda x: max(0., min(1., x))
seg = lambda t, a, b: cl((t - a) / (b - a))
out = lambda x: 1 - (1 - x) ** 4
def back(x, s=1.7): return 0 if x <= 0 else 1 + (s + 1) * (x - 1) ** 3 + s * (x - 1) ** 2
def pop(t, t0, d=.16): return back(seg(t, t0, t0 + d), 2.4)
def spin(t, t0, d=.26): return 1 - out(seg(t, t0, t0 + d))

FUNZIONI = {"sin": math.sin, "cos": math.cos, "abs": abs, "min": min, "max": max, "int": int,
            "cl": cl, "seg": seg, "out": out, "back": back, "pop": pop, "spin": spin}
NOMI = {"t", "q", "u", "a", "b", "g", "pi"}


class EspressioneNonValida(ValueError):
    pass


def compila(testo, funzioni_in_piu=()):
    """Da testo a funzione(ambiente) -> numero. Un numero resta un numero."""
    if isinstance(testo, bool):
        raise EspressioneNonValida("vero/falso non e' un numero")
    if isinstance(testo, (int, float)):
        v = float(testo)
        return lambda amb: v
    if not isinstance(testo, str) or len(testo) > 400:
        raise EspressioneNonValida("espressione troppo lunga o non testo")
    try:
        albero = ast.parse(testo, mode="eval")
    except SyntaxError as e:
        raise EspressioneNonValida(f"non si legge: {testo!r}") from e
    ammesse = set(FUNZIONI) | set(funzioni_in_piu)
    for n in ast.walk(albero):
        if not isinstance(n, _NODI):
            raise EspressioneNonValida(f"non ammesso in {testo!r}: {type(n).__name__}")
        if isinstance(n, ast.Constant) and (isinstance(n.value, bool) or not isinstance(n.value, (int, float))):
            raise EspressioneNonValida(f"solo numeri in {testo!r}")
        if isinstance(n, ast.Call):
            if not isinstance(n.func, ast.Name) or n.func.id not in ammesse or n.keywords:
                raise EspressioneNonValida(f"funzione non prevista in {testo!r}")
        if isinstance(n, ast.Name) and n.id not in NOMI and n.id not in ammesse:
            raise EspressioneNonValida(f"nome non previsto in {testo!r}: {n.id}")
    codice = compile(albero, "<copione>", "eval")
    return lambda amb: float(eval(codice, {"__builtins__": {}}, amb))

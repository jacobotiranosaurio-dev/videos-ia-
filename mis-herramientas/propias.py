#!/usr/bin/env python3
"""Lanzador con ideas propias: carga herramientas/curiosidades.py SIN tocarlo y le añade las ideas de «Mis guiones».

    ./curiosidades voz 6 / montar 6 ...   (las 5 de la plantilla siguen funcionando igual)
"""
import importlib.util
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location("curiosidades", RAIZ / "herramientas" / "curiosidades.py")
cur = importlib.util.module_from_spec(spec)
spec.loader.exec_module(cur)

MIS_GUIONES = RAIZ / "Mis guiones"
PROPIAS = {
    6: {"titulo": "La guerra del cerdo", "subir": "Casi estalla una guerra por un cerdo 🐷", "descripcion": "La Guerra del Cerdo (isla de San Juan, 1859).", "tags": "#curiosidades #historia #shorts", "musica": "sneaky-snitch.mp3"},
    7: {"titulo": "Niños enviados por correo", "subir": "En 1913 mandaron a un bebé por correo… con sellos 📦👶", "descripcion": "Cuando en Estados Unidos se podía enviar a un niño por paquete postal (1913-1914).", "tags": "#curiosidades #historia #shorts", "musica": "mischief-maker.mp3"},
    8: {"titulo": "El pollo sin cabeza", "subir": "Le cortaron la cabeza… y siguió vivo 18 meses 🐔", "descripcion": "Mike, el pollo sin cabeza (Fruita, Colorado, 1945-1947).", "tags": "#curiosidades #historia #shorts", "musica": "sneaky-snitch.mp3"},
    9: {"titulo": "El cerebro de Einstein", "subir": "El médico que se llevó a casa el cerebro de Einstein 🧠", "descripcion": "Thomas Harvey guardó el cerebro de Einstein en tarros de 1955 a 1998.", "tags": "#curiosidades #historia #shorts", "musica": "marty-gots-a-plan.mp3"},
    10: {"titulo": "El hipo de 68 años", "subir": "Tuvo hipo durante 68 años seguidos 😮", "descripcion": "Charles Osborne (Iowa, 1922-1990), récord Guinness del hipo más largo.", "tags": "#curiosidades #historia #shorts", "musica": "mischief-maker.mp3"},
    11: {"titulo": "El robo de la Mona Lisa", "subir": "La robaron… y por eso es el cuadro más famoso del mundo 🖼️", "descripcion": "El robo de la Mona Lisa (Louvre, 1911-1913).", "tags": "#curiosidades #historia #shorts", "musica": "sneaky-snitch.mp3"},
    12: {"titulo": "La chica que cayó en la selva", "subir": "Cayó 3 km atada a su asiento… y sobrevivió 😱", "descripcion": "Juliane Koepcke, única superviviente del vuelo LANSA 508 (Perú, 24 de diciembre de 1971).", "tags": "#curiosidades #historia #shorts", "musica": "marty-gots-a-plan.mp3"},
    13: {"titulo": "La barra de hierro de Phineas Gage", "subir": "Una barra de hierro le atravesó la cabeza… y siguió hablando 😳", "descripcion": "Phineas Gage (Vermont, 1848): sobrevivió a una barra de hierro que le cruzó el cráneo.", "tags": "#curiosidades #historia #shorts", "musica": "sneaky-snitch.mp3"},
    14: {"titulo": "La rana que se congela", "subir": "Se congela entera… y en primavera revive 🐸❄️", "descripcion": "La rana de bosque de Alaska (Lithobates sylvaticus) sobrevive congelada todo el invierno.", "tags": "#curiosidades #animales #shorts", "musica": "mischief-maker.mp3"},
}
cur.IDEAS.update(PROPIAS)
_guion_original = cur.guion


def guion(n):
    f = next(MIS_GUIONES.glob(f"{n} - *.txt"), None)
    return f.read_text(encoding="utf-8").strip() if f else _guion_original(n)


cur.guion = guion

if __name__ == "__main__":
    if len(sys.argv) < 2 or sys.argv[1] not in cur.ORDENES:
        print(cur.__doc__)
        sys.exit(1)
    cur.ORDENES[sys.argv[1]](sys.argv[2:])

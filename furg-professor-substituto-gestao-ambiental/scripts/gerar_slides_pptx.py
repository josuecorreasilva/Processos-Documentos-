#!/usr/bin/env python3
"""Gera as 9 apresentações PPTX (Pontos 01 a 09) para a Prova Didática
do Processo Seletivo Simplificado IO/FURG (Edital nº 21/2026),
no padrão visual exato da apresentação-modelo de Júlia Celestino Luçardo.
"""

from pathlib import Path
from slide_engine import SlideDeckBuilder
from dados_bloco_a import DECKS_BLOCO_A
from dados_bloco_b import DECKS_BLOCO_B
from dados_bloco_c import DECKS_BLOCO_C

BASE_DIR = Path(__file__).resolve().parent.parent
SLIDES_DIR = BASE_DIR / "slides"


def main():
    all_decks = DECKS_BLOCO_A + DECKS_BLOCO_B + DECKS_BLOCO_C
    for deck in all_decks:
        builder = SlideDeckBuilder(
            ponto_num=deck["ponto_num"],
            ponto_title=deck["title"],
            disciplina=deck["disciplina"],
        )
        for slide_spec in deck["slides"]:
            builder.add_slide_spec(slide_spec)
        out_path = SLIDES_DIR / deck["filename"]
        builder.build(out_path)
        print(f"Generated: {out_path.name} ({len(builder.prs.slides)} slides · tema: {builder.theme['theme_name']})")


if __name__ == "__main__":
    main()

#!/usr/bin/env python3
"""Extrai os 9 Planos de Aula (Markdown) e as 9 Apresentações (dados_bloco_a/b/c)
para JSON estruturado consumido pela Plataforma de Estudos em React/TypeScript.
"""

import json
import re
import sys
from pathlib import Path

BASE = Path(__file__).resolve().parent.parent
SCRIPTS_DIR = BASE / "scripts"
MD_DIR = BASE / "planos-de-aula" / "markdown"
OUT_PATH = BASE / "plataforma-estudos" / "src" / "data" / "generatedTopics.json"

sys.path.insert(0, str(SCRIPTS_DIR))
from dados_bloco_a import DECKS_BLOCO_A
from dados_bloco_b import DECKS_BLOCO_B
from dados_bloco_c import DECKS_BLOCO_C
from temas_visuais import get_theme

BLOCK_META = {
    1: {"blockId": "A", "blockName": "Bloco A · Extensão & Educação Ambiental", "shortTitle": "Extensão na Formação em GA"},
    2: {"blockId": "A", "blockName": "Bloco A · Extensão & Educação Ambiental", "shortTitle": "EA nos 3 Setores"},
    3: {"blockId": "A", "blockName": "Bloco A · Extensão & Educação Ambiental", "shortTitle": "EA, Políticas & Conflitos"},
    4: {"blockId": "B", "blockName": "Bloco B · Gestão, Ferramentas & Conflitos", "shortTitle": "Gestão Ambiental nos 3 Setores"},
    5: {"blockId": "B", "blockName": "Bloco B · Gestão, Ferramentas & Conflitos", "shortTitle": "Ferramentas Técnicas & Legais"},
    6: {"blockId": "B", "blockName": "Bloco B · Gestão, Ferramentas & Conflitos", "shortTitle": "Gestão de Conflitos Socioambientais"},
    7: {"blockId": "C", "blockName": "Bloco C · Saberes, Comunidades & Energia", "shortTitle": "Saberes Científicos & Tradicionais"},
    8: {"blockId": "C", "blockName": "Bloco C · Saberes, Comunidades & Energia", "shortTitle": "Comunidades, Atividades & Impactos"},
    9: {"blockId": "C", "blockName": "Bloco C · Saberes, Comunidades & Energia", "shortTitle": "Energia, Consumo & Impactos"},
}


def strip_md(text: str) -> str:
    text = re.sub(r"\*\*(.*?)\*\*", r"\1", text)
    text = re.sub(r"\*(.*?)\*", r"\1", text)
    text = re.sub(r"`(.*?)`", r"\1", text)
    return text.strip()


def parse_markdown_plan(md_path: Path) -> dict:
    raw = md_path.read_text(encoding="utf-8")
    sections = re.split(r"\n##\s+", raw)
    sec_map = {}
    for s in sections[1:]:
        lines = s.strip().splitlines()
        heading = lines[0].strip()
        body = "\n".join(lines[1:]).strip()
        sec_map[heading] = body

    def get_sec(prefix: str) -> str:
        for k, v in sec_map.items():
            if k.lower().startswith(prefix.lower()):
                return v
        return ""

    # 2. Contextualização
    context = strip_md(get_sec("2.").replace("---", "").strip())

    # 3. Objetivos
    obj_raw = get_sec("3.")
    general = ""
    specifics = []
    m_gen = re.search(r"###\s*Objetivo Geral\s*\n+(.*?)(?=\n###|\Z)", obj_raw, re.S)
    if m_gen:
        general = strip_md(m_gen.group(1).replace("---", "").strip())
    m_spec = re.search(r"###\s*Objetivos Específicos\s*\n+(.*?)(?=\n---|\Z)", obj_raw, re.S)
    if m_spec:
        for line in m_spec.group(1).splitlines():
            m = re.match(r"^\s*\d+\.\s+(.*)", line)
            if m:
                specifics.append(strip_md(m.group(1)))

    # 4. Conteúdo Programático (grouped into numbered modules with sub-bullets)
    cont_raw = get_sec("4.")
    syllabus = []
    current = None
    for line in cont_raw.splitlines():
        if line.strip() == "---":
            continue
        m_top = re.match(r"^(\d+)\.\s+\*\*(.*?)\*\*(.*)", line.strip())
        if m_top:
            current = {
                "id": f"mod-{m_top.group(1)}",
                "title": strip_md(m_top.group(2) + m_top.group(3)),
                "items": [],
            }
            syllabus.append(current)
        elif re.match(r"^\s*-\s+", line) and current is not None:
            item_txt = re.sub(r"^\s*-\s+", "", line)
            current["items"].append(strip_md(item_txt))

    # 5. Cronograma (table rows)
    crono_raw = get_sec("5.")
    approach = ""
    m_app = re.search(r"\*\*Abordagem pedagógica:\*\*\s*(.*)", crono_raw)
    if m_app:
        approach = strip_md(m_app.group(1))
    timeline = []
    for line in crono_raw.splitlines():
        if line.strip().startswith("|") and not re.match(r"^\|\s*:?---", line.strip()):
            cells = [strip_md(c) for c in line.strip().strip("|").split("|")]
            if len(cells) >= 5 and cells[0].lower() != "tempo":
                timeline.append({
                    "time": cells[0],
                    "duration": cells[1],
                    "stage": cells[2],
                    "strategy": cells[3],
                    "resources": cells[4],
                })

    # 6. Atividade e Avaliação
    ativ_raw = get_sec("6.")
    activities = []
    for line in ativ_raw.splitlines():
        if line.strip().startswith("- "):
            activities.append(strip_md(line.strip()[2:]))

    # 7. Recursos
    rec_raw = get_sec("7.")
    resources = []
    for line in rec_raw.splitlines():
        if line.strip().startswith("- "):
            resources.append(strip_md(line.strip()[2:]))

    # 8. Referências
    ref_raw = get_sec("8.")
    references = []
    for line in ref_raw.splitlines():
        if line.strip().startswith("- "):
            references.append(strip_md(line.strip()[2:]))

    return {
        "context": context,
        "generalObjective": general,
        "specificObjectives": specifics,
        "syllabus": syllabus,
        "approach": approach,
        "timeline": timeline,
        "activities": activities,
        "resources": resources,
        "references": references,
        "markdownFile": md_path.name,
    }


def main():
    all_decks = DECKS_BLOCO_A + DECKS_BLOCO_B + DECKS_BLOCO_C
    md_files = sorted(MD_DIR.glob("ponto-*.md"))
    md_by_num = {}
    for f in md_files:
        m = re.match(r"ponto-(\d+)-", f.name)
        if m:
            md_by_num[int(m.group(1))] = f

    topics = []
    for deck in all_decks:
        num = deck["ponto_num"]
        plan = parse_markdown_plan(md_by_num[num])
        meta = BLOCK_META[num]
        theme = get_theme(num)
        slides = list(deck["slides"])
        if not any(s.get("kind") == "diagram_visual" for s in slides):
            insert_idx = min(theme["diagram_insert_after"], len(slides) - 1)
            slides.insert(insert_idx, theme["diagram_slide"])
        topics.append({
            "id": f"ponto-{num:02d}",
            "number": num,
            "shortTitle": meta["shortTitle"],
            "title": deck["title"],
            "blockId": meta["blockId"],
            "blockName": meta["blockName"],
            "disciplina": deck["disciplina"],
            "pptxFilename": deck["filename"],
            "docxFilename": f"Plano-de-Aula-Ponto-{num:02d}.docx",
            "theme": {
                "themeName": theme["theme_name"],
                "primaryHex": theme["primary_hex"],
                "secondaryHex": theme["secondary_hex"],
                "secondaryDarkHex": theme["secondary_dark_hex"],
                "accentHex": theme["accent_hex"],
                "illustrationUrl": f"/assets/illustrations/{theme['illustration'].name}",
                "diagramUrl": f"/assets/diagrams/{theme['diagram'].name}",
            },
            "plan": plan,
            "slides": slides,
        })

    OUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    OUT_PATH.write_text(json.dumps(topics, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Exported {len(topics)} topics to {OUT_PATH}")
    for t in topics:
        print(
            f"  Ponto {t['number']:02d}: {len(t['plan']['syllabus'])} módulos, "
            f"{len(t['plan']['timeline'])} etapas, {len(t['slides'])} slides, "
            f"{len(t['plan']['references'])} refs"
        )


if __name__ == "__main__":
    main()

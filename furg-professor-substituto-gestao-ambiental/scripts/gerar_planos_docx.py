#!/usr/bin/env python3
"""Gera arquivos DOCX padronizados (identidade visual Navy/Teal/Gold)
para o Plano de Ação e para os 9 Planos de Aula do certame FURG (Edital nº 21/2026).
"""

import re
from pathlib import Path
from docx import Document
from docx.shared import Inches, Pt, RGBColor, Cm
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_ALIGN_VERTICAL
from docx.oxml import OxmlElement, parse_xml
from docx.oxml.ns import qn, nsdecls

BASE_DIR = Path(__file__).resolve().parent.parent
MD_PLANS_DIR = BASE_DIR / "planos-de-aula" / "markdown"
DOCX_PLANS_DIR = BASE_DIR / "planos-de-aula" / "docx"

# Paleta oficial do modelo visual de Júlia Celestino Luçardo
HEX_NAVY = "0F2A44"
HEX_TEAL = "007A8C"
HEX_DARK_TEAL = "005A68"
HEX_GOLD = "B88C3A"
HEX_ICE = "E8F4F6"
HEX_PALE = "F8FAFB"
HEX_BORDER = "D2DCE0"

RGB_NAVY = RGBColor(0x0F, 0x2A, 0x44)
RGB_TEAL = RGBColor(0x00, 0x7A, 0x8C)
RGB_GOLD = RGBColor(0xB8, 0x8C, 0x3A)
RGB_TEXT = RGBColor(0x1C, 0x24, 0x2C)
RGB_MUTED = RGBColor(0x5A, 0x62, 0x6A)
RGB_WHITE = RGBColor(0xFF, 0xFF, 0xFF)


def set_cell_background(cell, hex_color: str):
    tcPr = cell._tc.get_or_add_tcPr()
    shd = parse_xml(f'<w:shd {nsdecls("w")} w:fill="{hex_color}"/>')
    tcPr.append(shd)


def set_cell_margins(cell, top=80, bottom=80, left=120, right=120):
    tcPr = cell._tc.get_or_add_tcPr()
    tcMar = OxmlElement("w:tcMar")
    for m, val in [("top", top), ("bottom", bottom), ("left", left), ("right", right)]:
        node = OxmlElement(f"w:{m}")
        node.set(qn("w:w"), str(val))
        node.set(qn("w:type"), "dxa")
        tcMar.append(node)
    tcPr.append(tcMar)


def set_table_borders(table, border_color=HEX_BORDER):
    tblPr = table._tbl.tblPr
    borders = parse_xml(
        f'<w:tblBorders {nsdecls("w")}>'
        f'<w:top w:val="single" w:sz="6" w:space="0" w:color="{HEX_TEAL}"/>'
        f'<w:bottom w:val="single" w:sz="6" w:space="0" w:color="{HEX_TEAL}"/>'
        f'<w:insideH w:val="single" w:sz="4" w:space="0" w:color="{border_color}"/>'
        f'<w:left w:val="none"/>'
        f'<w:right w:val="none"/>'
        f'<w:insideV w:val="single" w:sz="4" w:space="0" w:color="{border_color}"/>'
        f"</w:tblBorders>"
    )
    tblPr.append(borders)


def add_bottom_border(paragraph, color=HEX_GOLD, size="12"):
    pPr = paragraph._p.get_or_add_pPr()
    pBdr = parse_xml(
        f'<w:pBdr {nsdecls("w")}>'
        f'<w:bottom w:val="single" w:sz="{size}" w:space="4" w:color="{color}"/>'
        f"</w:pBdr>"
    )
    pPr.append(pBdr)


def add_callout_shading(paragraph, fill_hex=HEX_ICE, left_hex=HEX_GOLD):
    pPr = paragraph._p.get_or_add_pPr()
    shd = parse_xml(f'<w:shd {nsdecls("w")} w:fill="{fill_hex}"/>')
    pBdr = parse_xml(
        f'<w:pBdr {nsdecls("w")}>'
        f'<w:left w:val="single" w:sz="24" w:space="10" w:color="{left_hex}"/>'
        f"</w:pBdr>"
    )
    pPr.append(shd)
    pPr.append(pBdr)


def add_formatted_runs(paragraph, text: str, font_size=10.5, base_color=RGB_TEXT, base_bold=False):
    text = text.replace("<br>", "\n")
    tokens = re.split(r"(\*\*.*?\*\*|\*[^*]+?\*|`[^`]+?`)", text)
    for tok in tokens:
        if not tok:
            continue
        bold = base_bold
        italic = False
        color = base_color
        content = tok
        if tok.startswith("**") and tok.endswith("**") and len(tok) > 4:
            bold = True
            content = tok[2:-2]
        elif tok.startswith("*") and tok.endswith("*") and len(tok) > 2:
            italic = True
            content = tok[1:-1]
        elif tok.startswith("`") and tok.endswith("`") and len(tok) > 2:
            content = tok[1:-1]
            color = RGB_TEAL
        parts = content.split("\n")
        for idx, part in enumerate(parts):
            if idx > 0:
                paragraph.add_run().add_break()
            r = paragraph.add_run(part)
            r.font.name = "Calibri"
            r.font.size = Pt(font_size)
            r.font.bold = bold
            r.font.italic = italic
            r.font.color.rgb = color


def add_page_number_to_run(run):
    fldChar1 = parse_xml(r'<w:fldChar %s w:fldCharType="begin"/>' % nsdecls("w"))
    instrText = parse_xml(r'<w:instrText %s xml:space="preserve"> PAGE </w:instrText>' % nsdecls("w"))
    fldChar2 = parse_xml(r'<w:fldChar %s w:fldCharType="separate"/>' % nsdecls("w"))
    fldChar3 = parse_xml(r'<w:fldChar %s w:fldCharType="end"/>' % nsdecls("w"))
    run._r.append(fldChar1)
    run._r.append(instrText)
    run._r.append(fldChar2)
    run._r.append(fldChar3)


def configure_document(header_title: str) -> Document:
    doc = Document()
    for section in doc.sections:
        section.page_width = Cm(21.0)
        section.page_height = Cm(29.7)
        section.top_margin = Cm(2.0)
        section.bottom_margin = Cm(1.8)
        section.left_margin = Cm(2.0)
        section.right_margin = Cm(2.0)
        section.header_distance = Cm(0.9)
        section.footer_distance = Cm(0.9)

        # Header
        hdr = section.header
        hp = hdr.paragraphs[0]
        hp.alignment = WD_ALIGN_PARAGRAPH.LEFT
        r1 = hp.add_run("UNIVERSIDADE FEDERAL DO RIO GRANDE – FURG  ·  INSTITUTO DE OCEANOGRAFIA (IO)")
        r1.font.name = "Calibri"
        r1.font.size = Pt(8.5)
        r1.font.bold = True
        r1.font.color.rgb = RGB_TEAL
        r2 = hp.add_run(f"\n{header_title}  |  Edital nº 21/2026  ·  Processo nº 23116.016203/2026-63")
        r2.font.name = "Calibri"
        r2.font.size = Pt(8.0)
        r2.font.color.rgb = RGB_MUTED
        add_bottom_border(hp, color=HEX_GOLD, size="8")

        # Footer
        ftr = section.footer
        fp = ftr.paragraphs[0]
        fp.alignment = WD_ALIGN_PARAGRAPH.RIGHT
        rf = fp.add_run("Candidata: Júlia Celestino Luçardo  ·  CST em Gestão Ambiental (IO/FURG)   |   Página ")
        rf.font.name = "Calibri"
        rf.font.size = Pt(8.0)
        rf.font.color.rgb = RGB_MUTED
        rp = fp.add_run()
        rp.font.name = "Calibri"
        rp.font.size = Pt(8.0)
        rp.font.bold = True
        rp.font.color.rgb = RGB_NAVY
        add_page_number_to_run(rp)

    normal = doc.styles["Normal"]
    normal.font.name = "Calibri"
    normal.font.size = Pt(10.5)
    normal.font.color.rgb = RGB_TEXT
    return doc


def render_markdown_to_docx(md_path: Path, out_path: Path, header_title: str, banner_sub: str):
    lines = md_path.read_text(encoding="utf-8").splitlines()
    doc = configure_document(header_title)

    # Top visual banner box
    banner_tbl = doc.add_table(rows=1, cols=1)
    banner_tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
    bcell = banner_tbl.cell(0, 0)
    bcell.width = Cm(17.0)
    set_cell_background(bcell, HEX_NAVY)
    set_cell_margins(bcell, top=140, bottom=140, left=180, right=180)

    # First H1 from markdown
    main_title = header_title
    start_idx = 0
    for idx, line in enumerate(lines):
        if line.startswith("# "):
            main_title = line[2:].strip()
            start_idx = idx + 1
            break

    bp = bcell.paragraphs[0]
    bp.paragraph_format.space_before = Pt(0)
    bp.paragraph_format.space_after = Pt(2)
    r_sub = bp.add_run(banner_sub.upper())
    r_sub.font.name = "Calibri"
    r_sub.font.size = Pt(9.0)
    r_sub.font.bold = True
    r_sub.font.color.rgb = RGB_GOLD

    bp2 = bcell.add_paragraph()
    bp2.paragraph_format.space_before = Pt(2)
    bp2.paragraph_format.space_after = Pt(0)
    r_tit = bp2.add_run(main_title)
    r_tit.font.name = "Calibri"
    r_tit.font.size = Pt(15.5)
    r_tit.font.bold = True
    r_tit.font.color.rgb = RGB_WHITE

    i = start_idx
    n = len(lines)
    while i < n:
        line = lines[i].rstrip()
        stripped = line.strip()

        if not stripped or stripped == "---":
            i += 1
            continue

        # Table block
        if stripped.startswith("|") and stripped.endswith("|"):
            tbl_lines = []
            while i < n and lines[i].strip().startswith("|") and lines[i].strip().endswith("|"):
                tbl_lines.append(lines[i].strip())
                i += 1
            rows_data = []
            for tl in tbl_lines:
                cells = [c.strip() for c in tl.strip("|").split("|")]
                if all(re.match(r"^:?-{2,}:?$", c) for c in cells):
                    continue
                rows_data.append(cells)
            if rows_data:
                ncols = max(len(r) for r in rows_data)
                table = doc.add_table(rows=len(rows_data), cols=ncols)
                table.alignment = WD_TABLE_ALIGNMENT.CENTER
                set_table_borders(table)
                for r_idx, row in enumerate(rows_data):
                    tr = table.rows[r_idx]
                    trPr = tr._tr.get_or_add_trPr()
                    if r_idx == 0:
                        trPr.append(parse_xml(f'<w:tblHeader {nsdecls("w")}/>'))
                    trPr.append(parse_xml(f'<w:cantSplit {nsdecls("w")}/>'))
                    for c_idx in range(ncols):
                        val = row[c_idx] if c_idx < len(row) else ""
                        cell = tr.cells[c_idx]
                        cell.vertical_alignment = WD_ALIGN_VERTICAL.CENTER
                        set_cell_margins(cell, top=65, bottom=65, left=100, right=100)
                        p = cell.paragraphs[0]
                        p.paragraph_format.space_before = Pt(0)
                        p.paragraph_format.space_after = Pt(0)
                        p.paragraph_format.line_spacing = 1.1
                        if r_idx == 0:
                            set_cell_background(cell, HEX_NAVY)
                            add_formatted_runs(p, val, font_size=9.5, base_color=RGB_WHITE, base_bold=True)
                        else:
                            if r_idx % 2 == 0:
                                set_cell_background(cell, HEX_PALE)
                            elif c_idx == 0 and ncols == 2:
                                set_cell_background(cell, HEX_ICE)
                            add_formatted_runs(p, val, font_size=9.5, base_color=RGB_TEXT)
                sp = doc.add_paragraph()
                sp.paragraph_format.space_before = Pt(0)
                sp.paragraph_format.space_after = Pt(4)
            continue

        # Blockquote callout
        if stripped.startswith(">"):
            quote_lines = []
            while i < n and lines[i].strip().startswith(">"):
                q = lines[i].strip()[1:].strip()
                if q:
                    quote_lines.append(q)
                i += 1
            for q_idx, ql in enumerate(quote_lines):
                p = doc.add_paragraph()
                p.paragraph_format.left_indent = Cm(0.35)
                p.paragraph_format.right_indent = Cm(0.2)
                p.paragraph_format.space_before = Pt(4 if q_idx == 0 else 1)
                p.paragraph_format.space_after = Pt(4 if q_idx == len(quote_lines) - 1 else 2)
                p.paragraph_format.line_spacing = 1.15
                add_callout_shading(p, fill_hex=HEX_ICE, left_hex=HEX_GOLD)
                add_formatted_runs(p, ql, font_size=9.8, base_color=RGB_NAVY)
            continue

        # Headings
        if stripped.startswith("## "):
            p = doc.add_paragraph()
            p.paragraph_format.space_before = Pt(11)
            p.paragraph_format.space_after = Pt(4)
            p.paragraph_format.keep_with_next = True
            r = p.add_run(stripped[3:].strip())
            r.font.name = "Calibri"
            r.font.size = Pt(12.5)
            r.font.bold = True
            r.font.color.rgb = RGB_NAVY
            add_bottom_border(p, color=HEX_TEAL, size="8")
            i += 1
            continue

        if stripped.startswith("### "):
            p = doc.add_paragraph()
            p.paragraph_format.space_before = Pt(8)
            p.paragraph_format.space_after = Pt(2.5)
            p.paragraph_format.keep_with_next = True
            r = p.add_run(stripped[4:].strip())
            r.font.name = "Calibri"
            r.font.size = Pt(11.0)
            r.font.bold = True
            r.font.color.rgb = RGB_TEAL
            i += 1
            continue

        # Checklist items
        if stripped.startswith("- [ ] "):
            p = doc.add_paragraph()
            p.paragraph_format.left_indent = Cm(0.6)
            p.paragraph_format.first_line_indent = Cm(-0.4)
            p.paragraph_format.space_before = Pt(1.5)
            p.paragraph_format.space_after = Pt(2)
            r_box = p.add_run("☐  ")
            r_box.font.name = "Calibri"
            r_box.font.size = Pt(10.5)
            r_box.font.color.rgb = RGB_TEAL
            add_formatted_runs(p, stripped[6:], font_size=10.0)
            i += 1
            continue

        # Bullets (nested or top-level)
        m_bul = re.match(r"^(\s*)[-*]\s+(.*)$", line)
        if m_bul:
            indent_spaces = len(m_bul.group(1))
            content = m_bul.group(2).strip()
            level = 1 if indent_spaces >= 2 else 0
            p = doc.add_paragraph()
            p.paragraph_format.left_indent = Cm(0.65 + level * 0.55)
            p.paragraph_format.first_line_indent = Cm(-0.35)
            p.paragraph_format.space_before = Pt(1.5)
            p.paragraph_format.space_after = Pt(2.0)
            p.paragraph_format.line_spacing = 1.15
            bullet_char = "▪  " if level == 0 else "◦  "
            rb = p.add_run(bullet_char)
            rb.font.name = "Calibri"
            rb.font.size = Pt(9.5)
            rb.font.color.rgb = RGB_TEAL if level == 0 else RGB_GOLD
            add_formatted_runs(p, content, font_size=10.0)
            i += 1
            continue

        # Numbered lists
        m_num = re.match(r"^(\s*)(\d+\.)\s+(.*)$", line)
        if m_num:
            indent_spaces = len(m_num.group(1))
            num_tok = m_num.group(2)
            content = m_num.group(3).strip()
            level = 1 if indent_spaces >= 2 else 0
            p = doc.add_paragraph()
            p.paragraph_format.left_indent = Cm(0.65 + level * 0.55)
            p.paragraph_format.first_line_indent = Cm(-0.45)
            p.paragraph_format.space_before = Pt(2.0)
            p.paragraph_format.space_after = Pt(2.5)
            p.paragraph_format.line_spacing = 1.15
            rn = p.add_run(f"{num_tok} ")
            rn.font.name = "Calibri"
            rn.font.size = Pt(10.0)
            rn.font.bold = True
            rn.font.color.rgb = RGB_NAVY
            add_formatted_runs(p, content, font_size=10.0)
            i += 1
            continue

        # Regular paragraph
        p = doc.add_paragraph()
        p.paragraph_format.space_before = Pt(2)
        p.paragraph_format.space_after = Pt(4)
        p.paragraph_format.line_spacing = 1.15
        p.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
        add_formatted_runs(p, stripped, font_size=10.2)
        i += 1

    out_path.parent.mkdir(parents=True, exist_ok=True)
    doc.save(str(out_path))
    print(f"Generated: {out_path.name}")


def main():
    # 1. Plano de Ação Estratégico
    render_markdown_to_docx(
        BASE_DIR / "00-plano-de-acao-certame-furg.md",
        BASE_DIR / "00-plano-de-acao-certame-furg.docx",
        header_title="Plano de Ação Estratégico — Seleção Professor Substituto",
        banner_sub="FURG · Instituto de Oceanografia · Planejamento de Certame",
    )

    # 2. Os 9 Planos de Aula
    md_files = sorted(MD_PLANS_DIR.glob("ponto-*.md"))
    for md_file in md_files:
        m = re.match(r"ponto-(\d+)-", md_file.name)
        num = m.group(1) if m else "00"
        out_name = f"Plano-de-Aula-Ponto-{num}.docx"
        render_markdown_to_docx(
            md_file,
            DOCX_PLANS_DIR / out_name,
            header_title=f"Plano de Aula — Ponto {num} (Prova Didática)",
            banner_sub=f"FURG · Instituto de Oceanografia · CST em Gestão Ambiental · Prova Didática",
        )


if __name__ == "__main__":
    main()

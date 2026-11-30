#!/usr/bin/env python3
"""Motor de geração de apresentações PPTX reproduzindo fielmente o padrão visual
da apresentação-modelo de Júlia Celestino Luçardo (16:9, Navy #0F2A44, Teal #007A8C,
Gold #B88C3A, Ice #E8F4F6, fonte Calibri).
"""

from pathlib import Path
from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.enum.shapes import MSO_SHAPE
from pptx.oxml import parse_xml
from pptx.oxml.ns import nsdecls

# Paleta oficial extraída do modelo (Leitor de PDF.pptx)
C_NAVY = RGBColor(0x0F, 0x2A, 0x44)
C_TEAL = RGBColor(0x00, 0x7A, 0x8C)
C_DARK_TEAL = RGBColor(0x00, 0x5A, 0x68)
C_GOLD = RGBColor(0xB8, 0x8C, 0x3A)
C_ICE = RGBColor(0xE8, 0xF4, 0xF6)
C_PALE = RGBColor(0xF8, 0xFA, 0xFB)
C_TABLE_HI = RGBColor(0xD6, 0xE8, 0xEC)
C_DIVIDER = RGBColor(0xD2, 0xDC, 0xE0)
C_TEXT = RGBColor(0x1C, 0x24, 0x2C)
C_MUTED = RGBColor(0x5A, 0x62, 0x6A)
C_WHITE = RGBColor(0xFF, 0xFF, 0xFF)

FONT_FAMILY = "Calibri"
FOOTER_LEFT = "Júlia Celestino Luçardo  |  Prova Didática — IO / FURG  |  Edital nº 21/2026"


def _add_rect(slide, left, top, width, height, fill_color):
    shape = slide.shapes.add_shape(
        MSO_SHAPE.RECTANGLE, Inches(left), Inches(top), Inches(width), Inches(height)
    )
    shape.fill.solid()
    shape.fill.fore_color.rgb = fill_color
    shape.line.fill.background()
    return shape


def _add_textbox(
    slide,
    left,
    top,
    width,
    height,
    text="",
    font_size=14,
    bold=False,
    italic=False,
    color=C_TEXT,
    align=PP_ALIGN.LEFT,
    valign=MSO_ANCHOR.TOP,
    line_spacing=1.15,
):
    tb = slide.shapes.add_textbox(Inches(left), Inches(top), Inches(width), Inches(height))
    tf = tb.text_frame
    tf.word_wrap = True
    tf.vertical_anchor = valign
    tf.margin_left = Inches(0.04)
    tf.margin_right = Inches(0.04)
    tf.margin_top = Inches(0.02)
    tf.margin_bottom = Inches(0.02)
    p = tf.paragraphs[0]
    p.alignment = align
    p.line_spacing = line_spacing
    if text:
        r = p.add_run()
        r.text = text
        r.font.name = FONT_FAMILY
        r.font.size = Pt(font_size)
        r.font.bold = bold
        r.font.italic = italic
        r.font.color.rgb = color
    return tb


def _add_bullet_list(
    slide,
    left,
    top,
    width,
    height,
    items,
    font_size=15.5,
    color=C_TEXT,
    bullet_color=C_TEAL,
    space_after=8,
    line_spacing=1.18,
    bullet_char="▪  ",
):
    tb = slide.shapes.add_textbox(Inches(left), Inches(top), Inches(width), Inches(height))
    tf = tb.text_frame
    tf.word_wrap = True
    tf.margin_left = Inches(0.04)
    tf.margin_right = Inches(0.04)
    tf.margin_top = Inches(0.02)
    tf.margin_bottom = Inches(0.02)
    for idx, item in enumerate(items):
        p = tf.paragraphs[0] if idx == 0 else tf.add_paragraph()
        p.space_after = Pt(space_after)
        p.line_spacing = line_spacing
        if bullet_char:
            rb = p.add_run()
            rb.text = bullet_char
            rb.font.name = FONT_FAMILY
            rb.font.size = Pt(font_size - 1)
            rb.font.bold = True
            rb.font.color.rgb = bullet_color
        # Support "Lead bold: rest" syntax with "**"
        if isinstance(item, tuple):
            lead, body = item
            rl = p.add_run()
            rl.text = lead + " "
            rl.font.name = FONT_FAMILY
            rl.font.size = Pt(font_size)
            rl.font.bold = True
            rl.font.color.rgb = color
            r = p.add_run()
            r.text = body
            r.font.name = FONT_FAMILY
            r.font.size = Pt(font_size)
            r.font.color.rgb = color
        else:
            r = p.add_run()
            r.text = item
            r.font.name = FONT_FAMILY
            r.font.size = Pt(font_size)
            r.font.color.rgb = color
    return tb


def _set_notes(slide, notes_text: str):
    if not notes_text:
        return
    notes_slide = slide.notes_slide
    tf = notes_slide.notes_text_frame
    tf.text = notes_text


def _add_chrome(slide, section: str, title: str, slide_num: int, total_slides: int):
    # Top teal header bar
    _add_rect(slide, 0.0, 0.0, 13.333, 0.64, C_TEAL)
    _add_textbox(
        slide, 0.39, 0.16, 10.2, 0.32, section.upper(), font_size=12, bold=True, color=C_WHITE
    )
    _add_textbox(
        slide,
        11.50,
        0.16,
        1.44,
        0.32,
        f"{slide_num:02d}",
        font_size=12,
        bold=True,
        color=C_WHITE,
        align=PP_ALIGN.RIGHT,
    )

    # Slide title + gold accent bar
    _add_textbox(slide, 0.39, 0.78, 12.56, 0.56, title, font_size=23, bold=True, color=C_NAVY)
    _add_rect(slide, 0.39, 1.43, 1.11, 0.045, C_GOLD)

    # Bottom navy footer bar
    _add_rect(slide, 0.0, 7.22, 13.333, 0.28, C_NAVY)
    _add_textbox(slide, 0.39, 7.24, 10.5, 0.22, FOOTER_LEFT, font_size=10, color=C_WHITE)
    _add_textbox(
        slide,
        11.75,
        7.24,
        1.20,
        0.22,
        f"{slide_num} / {total_slides}",
        font_size=10,
        color=C_WHITE,
        align=PP_ALIGN.RIGHT,
    )


def _set_cell_border_thin(cell, color_hex="D2DCE0"):
    tcPr = cell._tc.get_or_add_tcPr()
    for side in ("lnL", "lnR", "lnT", "lnB"):
        ln = parse_xml(
            f'<a:{side} {nsdecls("a")} w="6350" cap="flat" cmpd="sng" algn="ctr">'
            f'<a:solidFill><a:srgbClr val="{color_hex}"/></a:solidFill>'
            f"</a:{side}>"
        )
        tcPr.append(ln)


class SlideDeckBuilder:
    def __init__(self, ponto_num: int, ponto_title: str, disciplina: str):
        self.prs = Presentation()
        self.prs.slide_width = Inches(13.3333)
        self.prs.slide_height = Inches(7.5)
        self.blank_layout = self.prs.slide_layouts[6]
        self.ponto_num = ponto_num
        self.ponto_title = ponto_title
        self.disciplina = disciplina
        self.slides_spec = []

    def add_slide_spec(self, spec: dict):
        self.slides_spec.append(spec)

    def build(self, output_path: Path):
        total = len(self.slides_spec)
        for idx, spec in enumerate(self.slides_spec, start=1):
            kind = spec["kind"]
            slide = self.prs.slides.add_slide(self.blank_layout)
            if kind == "cover":
                self._render_cover(slide, spec)
            else:
                _add_chrome(slide, spec["section"], spec["title"], idx, total)
                if kind == "objectives":
                    self._render_objectives(slide, spec)
                elif kind == "bullets_kpi":
                    self._render_bullets_kpi(slide, spec)
                elif kind == "callout_bullets":
                    self._render_callout_bullets(slide, spec)
                elif kind == "two_cols_contrast":
                    self._render_two_cols_contrast(slide, spec)
                elif kind == "four_cols":
                    self._render_four_cols(slide, spec)
                elif kind == "four_cards_header":
                    self._render_four_cards_header(slide, spec)
                elif kind == "horizontal_bands":
                    self._render_horizontal_bands(slide, spec)
                elif kind == "table_slide":
                    self._render_table_slide(slide, spec)
                elif kind == "case_activity":
                    self._render_case_activity(slide, spec)
                elif kind == "refs_closing":
                    self._render_refs_closing(slide, spec)
                else:
                    raise ValueError(f"Unknown slide kind: {kind}")
            _set_notes(slide, spec.get("notes", ""))

        output_path.parent.mkdir(parents=True, exist_ok=True)
        self.prs.save(str(output_path))

    # --- Layout Renderers ---

    def _render_cover(self, slide, spec):
        _add_rect(slide, 0.0, 0.0, 13.333, 7.50, C_NAVY)
        _add_rect(slide, 0.0, 0.0, 0.19, 7.50, C_TEAL)
        _add_rect(slide, 0.0, 6.94, 13.333, 0.56, C_DARK_TEAL)

        # Clean vector institutional badge top-right
        _add_rect(slide, 10.15, 0.42, 2.78, 0.92, C_DARK_TEAL)
        _add_rect(slide, 10.15, 0.42, 0.08, 0.92, C_GOLD)
        _add_textbox(
            slide, 10.35, 0.50, 2.50, 0.34, "FURG  ·  IO", font_size=15, bold=True, color=C_WHITE
        )
        _add_textbox(
            slide,
            10.35,
            0.85,
            2.50,
            0.40,
            "CST Gestão Ambiental\nCampus Carreiros",
            font_size=10,
            color=C_ICE,
            line_spacing=1.1,
        )

        _add_textbox(
            slide,
            0.56,
            1.18,
            9.30,
            0.30,
            "UNIVERSIDADE FEDERAL DO RIO GRANDE  ·  INSTITUTO DE OCEANOGRAFIA (IO)",
            font_size=12.5,
            bold=True,
            color=C_GOLD,
        )
        _add_textbox(
            slide,
            0.56,
            1.58,
            12.10,
            0.34,
            f"PROVA DIDÁTICA  ·  PONTO {self.ponto_num:02d}  ·  PROFESSOR SUBSTITUTO (EDITAL Nº 21/2026)",
            font_size=13.5,
            color=C_WHITE,
        )
        _add_textbox(
            slide,
            0.56,
            2.22,
            12.15,
            2.05,
            self.ponto_title,
            font_size=27,
            bold=True,
            color=C_WHITE,
            line_spacing=1.18,
        )
        _add_rect(slide, 0.56, 4.46, 1.67, 0.05, C_GOLD)

        _add_textbox(
            slide,
            0.56,
            4.72,
            11.8,
            0.36,
            "Candidata: Júlia Celestino Luçardo",
            font_size=16.5,
            bold=True,
            color=C_WHITE,
        )
        _add_textbox(
            slide,
            0.56,
            5.14,
            11.8,
            0.34,
            "Tecnóloga em Saneamento Ambiental  ·  Mestre em Ciências Ambientais  ·  Doutoranda PPG MACSA / UFPel",
            font_size=13.5,
            color=C_ICE,
        )
        _add_textbox(
            slide,
            0.56,
            5.56,
            11.8,
            0.55,
            f"Disciplina(s) vinculada(s): {self.disciplina}",
            font_size=13,
            bold=True,
            color=C_GOLD,
        )
        _add_textbox(
            slide,
            0.56,
            7.06,
            6.5,
            0.30,
            "Rio Grande – RS, 2026  ·  Processo nº 23116.016203/2026-63",
            font_size=12,
            color=C_WHITE,
        )
        _add_textbox(
            slide,
            7.2,
            7.06,
            5.7,
            0.30,
            "Banca Examinadora — IO/FURG  ·  Aula de 45 min",
            font_size=12,
            color=C_ICE,
            align=PP_ALIGN.RIGHT,
        )

    def _render_objectives(self, slide, spec):
        # Navy banner for Objetivo Geral (exact geometry of template slide 6)
        _add_rect(slide, 0.39, 1.66, 12.56, 1.24, C_NAVY)
        _add_textbox(
            slide, 0.61, 1.76, 12.11, 0.26, "OBJETIVO GERAL", font_size=11.5, bold=True, color=C_GOLD
        )
        _add_textbox(
            slide,
            0.61,
            2.04,
            12.11,
            0.78,
            spec["general"],
            font_size=14,
            color=C_WHITE,
            line_spacing=1.18,
        )

        # Specific objectives numbered list
        _add_textbox(
            slide, 0.39, 3.06, 12.56, 0.28, "OBJETIVOS ESPECÍFICOS", font_size=11.5, bold=True, color=C_TEAL
        )
        items = [f"{i+1}.  {txt}" for i, txt in enumerate(spec["specifics"])]
        _add_bullet_list(
            slide,
            0.39,
            3.38,
            12.56,
            2.50,
            items,
            font_size=14.5,
            color=C_TEXT,
            bullet_char="",
            space_after=8,
            line_spacing=1.16,
        )

        # Bottom 45-min roadmap strip
        if spec.get("roadmap"):
            _add_rect(slide, 0.39, 6.02, 12.56, 0.96, C_ICE)
            _add_rect(slide, 0.39, 6.02, 0.10, 0.96, C_TEAL)
            _add_textbox(
                slide,
                0.61,
                6.10,
                12.15,
                0.24,
                "ROTEIRO DA AULA (45 MINUTOS)",
                font_size=11,
                bold=True,
                color=C_TEAL,
            )
            _add_textbox(
                slide,
                0.61,
                6.38,
                12.15,
                0.52,
                spec["roadmap"],
                font_size=12.5,
                bold=True,
                color=C_NAVY,
                line_spacing=1.15,
            )

    def _render_bullets_kpi(self, slide, spec):
        # Left bullets (template slide 2)
        _add_bullet_list(
            slide,
            0.39,
            1.70,
            7.00,
            5.15,
            spec["bullets"],
            font_size=15.5,
            color=C_TEXT,
            bullet_color=C_TEAL,
            space_after=11,
            line_spacing=1.20,
        )
        # Right Ice KPI/Anchor card
        _add_rect(slide, 7.72, 1.72, 5.22, 5.10, C_ICE)
        _add_rect(slide, 7.72, 1.72, 5.22, 0.08, C_TEAL)
        _add_textbox(
            slide,
            8.02,
            2.00,
            4.62,
            0.28,
            spec["kpi_label"].upper(),
            font_size=12,
            bold=True,
            color=C_TEAL,
        )
        _add_textbox(
            slide,
            8.02,
            2.42,
            4.62,
            1.15,
            spec["kpi_value"],
            font_size=30 if len(spec["kpi_value"]) <= 18 else 24,
            bold=True,
            color=C_NAVY,
            line_spacing=1.1,
        )
        _add_textbox(
            slide,
            8.02,
            3.62,
            4.62,
            0.90,
            spec["kpi_sub"],
            font_size=14,
            color=C_TEXT,
            line_spacing=1.18,
        )
        _add_rect(slide, 8.02, 4.65, 4.62, 0.02, C_DIVIDER)
        _add_textbox(
            slide,
            8.02,
            4.85,
            4.62,
            0.36,
            spec["kpi_source"],
            font_size=13.5,
            bold=True,
            color=C_TEAL,
        )
        _add_textbox(
            slide,
            8.02,
            5.25,
            4.62,
            1.35,
            spec["kpi_note"],
            font_size=12.8,
            color=C_MUTED,
            line_spacing=1.18,
        )

    def _render_callout_bullets(self, slide, spec):
        # Top Ice callout box (template slide 4)
        _add_rect(slide, 0.39, 1.68, 12.56, 1.32, C_ICE)
        _add_rect(slide, 0.39, 1.68, 0.10, 1.32, C_GOLD)
        _add_textbox(
            slide,
            0.64,
            1.80,
            12.10,
            0.26,
            spec["callout_label"].upper(),
            font_size=11.5,
            bold=True,
            color=C_TEAL,
        )
        _add_textbox(
            slide,
            0.64,
            2.10,
            12.10,
            0.82,
            spec["callout_text"],
            font_size=15,
            bold=True,
            color=C_NAVY,
            line_spacing=1.18,
        )
        _add_bullet_list(
            slide,
            0.39,
            3.22,
            12.56,
            3.70,
            spec["bullets"],
            font_size=15.5,
            color=C_TEXT,
            bullet_color=C_TEAL,
            space_after=10,
            line_spacing=1.18,
        )

    def _render_two_cols_contrast(self, slide, spec):
        # Left Ice Panel (template slide 5)
        _add_rect(slide, 0.39, 1.68, 6.14, 5.18, C_ICE)
        _add_rect(slide, 0.39, 1.68, 6.14, 0.08, C_TEAL)
        _add_textbox(
            slide,
            0.66,
            1.92,
            5.60,
            0.36,
            spec["left_title"].upper(),
            font_size=14,
            bold=True,
            color=C_TEAL,
        )
        _add_bullet_list(
            slide,
            0.66,
            2.38,
            5.60,
            4.25,
            spec["left_items"],
            font_size=14.2,
            color=C_NAVY,
            bullet_color=C_TEAL,
            space_after=9,
            line_spacing=1.18,
        )

        # Right Navy Panel
        _add_rect(slide, 6.80, 1.68, 6.14, 5.18, C_NAVY)
        _add_rect(slide, 6.80, 1.68, 6.14, 0.08, C_GOLD)
        _add_textbox(
            slide,
            7.07,
            1.92,
            5.60,
            0.36,
            spec["right_title"].upper(),
            font_size=14,
            bold=True,
            color=C_GOLD,
        )
        _add_bullet_list(
            slide,
            7.07,
            2.38,
            5.60,
            4.25,
            spec["right_items"],
            font_size=14.2,
            color=C_WHITE,
            bullet_color=C_GOLD,
            space_after=9,
            line_spacing=1.18,
        )

    def _render_four_cols(self, slide, spec):
        cols = spec["cols"]  # 3 or 4 dicts: {title, items, dark (optional)}
        n = len(cols)
        gap = 0.20
        total_w = 12.56
        col_w = (total_w - gap * (n - 1)) / n
        for idx, col in enumerate(cols):
            x = 0.39 + idx * (col_w + gap)
            is_dark = col.get("dark", idx == n - 1)
            bg = C_NAVY if is_dark else C_ICE
            t_col = C_GOLD if is_dark else C_TEAL
            body_col = C_WHITE if is_dark else C_TEXT
            bul_col = C_GOLD if is_dark else C_TEAL

            _add_rect(slide, x, 1.68, col_w, 5.18, bg)
            _add_rect(slide, x, 1.68, col_w, 0.08, C_GOLD if is_dark else C_TEAL)
            _add_textbox(
                slide,
                x + 0.18,
                1.90,
                col_w - 0.36,
                0.50,
                col["title"].upper(),
                font_size=13,
                bold=True,
                color=t_col,
                line_spacing=1.1,
            )
            _add_bullet_list(
                slide,
                x + 0.18,
                2.48,
                col_w - 0.36,
                4.20,
                col["items"],
                font_size=13.2 if n == 4 else 14.0,
                color=body_col,
                bullet_color=bul_col,
                space_after=8,
                line_spacing=1.15,
            )

    def _render_four_cards_header(self, slide, spec):
        # Template slide 15: 4 cards with teal header + ice body + bottom synthesis
        cards = spec["cards"]  # 4 dicts: {header, body}
        n = len(cards)
        gap = 0.20
        total_w = 12.56
        card_w = (total_w - gap * (n - 1)) / n
        card_h = 3.85
        for idx, card in enumerate(cards):
            x = 0.39 + idx * (card_w + gap)
            _add_rect(slide, x, 1.74, card_w, card_h, C_ICE)
            _add_rect(slide, x, 1.74, card_w, 0.66, C_TEAL if idx < n - 1 else C_NAVY)
            _add_textbox(
                slide,
                x + 0.14,
                1.86,
                card_w - 0.28,
                0.44,
                card["header"],
                font_size=14.5 if len(card["header"]) > 10 else 17,
                bold=True,
                color=C_WHITE if idx < n - 1 else C_GOLD,
                valign=MSO_ANCHOR.MIDDLE,
            )
            _add_bullet_list(
                slide,
                x + 0.14,
                2.54,
                card_w - 0.28,
                2.92,
                card["items"],
                font_size=13.0,
                color=C_TEXT,
                bullet_color=C_TEAL,
                space_after=7,
                line_spacing=1.14,
            )

        # Bottom takeaway box
        if spec.get("footer_note"):
            _add_rect(slide, 0.39, 5.82, 12.56, 1.04, C_PALE)
            _add_rect(slide, 0.39, 5.82, 0.10, 1.04, C_GOLD)
            _add_textbox(
                slide,
                0.62,
                5.94,
                12.15,
                0.82,
                spec["footer_note"],
                font_size=14,
                bold=True,
                color=C_NAVY,
                valign=MSO_ANCHOR.MIDDLE,
                line_spacing=1.18,
            )

    def _render_horizontal_bands(self, slide, spec):
        # Template slide 16: 4 or 5 horizontal bands (left teal badge + right ice content)
        rows = spec["rows"]  # list of (label, text)
        n = len(rows)
        top_y = 1.68
        avail_h = 5.20
        gap = 0.14
        row_h = (avail_h - gap * (n - 1)) / n
        for idx, (label, text) in enumerate(rows):
            y = top_y + idx * (row_h + gap)
            is_last = idx == n - 1 and spec.get("highlight_last", False)
            _add_rect(slide, 0.39, y, 2.55, row_h, C_NAVY if is_last else C_TEAL)
            _add_textbox(
                slide,
                0.52,
                y + 0.08,
                2.30,
                row_h - 0.16,
                label.upper(),
                font_size=12,
                bold=True,
                color=C_GOLD if is_last else C_WHITE,
                valign=MSO_ANCHOR.MIDDLE,
            )
            _add_rect(slide, 2.94, y, 10.01, row_h, C_ICE)
            _add_textbox(
                slide,
                3.16,
                y + 0.06,
                9.60,
                row_h - 0.12,
                text,
                font_size=14.0 if n <= 4 else 12.6,
                color=C_NAVY,
                valign=MSO_ANCHOR.MIDDLE,
                line_spacing=1.12,
            )

    def _render_table_slide(self, slide, spec):
        # Template slide 17: styled comparison table
        headers = spec["headers"]
        rows = spec["rows"]
        nrows = len(rows) + 1
        ncols = len(headers)
        top_y = 1.68
        tbl_h = 4.65 if spec.get("caption") else 5.22
        shape = slide.shapes.add_table(nrows, ncols, Inches(0.39), Inches(top_y), Inches(12.56), Inches(tbl_h))
        table = shape.table

        if spec.get("col_widths"):
            for i, w in enumerate(spec["col_widths"]):
                table.columns[i].width = Inches(w)

        for c_idx, h in enumerate(headers):
            cell = table.cell(0, c_idx)
            cell.fill.solid()
            cell.fill.fore_color.rgb = C_NAVY
            cell.vertical_anchor = MSO_ANCHOR.MIDDLE
            _set_cell_border_thin(cell, "0F2A44")
            p = cell.text_frame.paragraphs[0]
            p.alignment = PP_ALIGN.LEFT
            r = p.add_run()
            r.text = h
            r.font.name = FONT_FAMILY
            r.font.size = Pt(12.5)
            r.font.bold = True
            r.font.color.rgb = C_WHITE

        for r_idx, row in enumerate(rows, start=1):
            bg = C_PALE if r_idx % 2 == 1 else C_ICE
            for c_idx, val in enumerate(row):
                cell = table.cell(r_idx, c_idx)
                cell.fill.solid()
                cell.fill.fore_color.rgb = C_TABLE_HI if c_idx == 0 else bg
                cell.vertical_anchor = MSO_ANCHOR.MIDDLE
                _set_cell_border_thin(cell, "D2DCE0")
                p = cell.text_frame.paragraphs[0]
                p.alignment = PP_ALIGN.LEFT
                p.line_spacing = 1.12
                r = p.add_run()
                r.text = val
                r.font.name = FONT_FAMILY
                r.font.size = Pt(11.8)
                r.font.bold = (c_idx == 0)
                r.font.color.rgb = C_NAVY if c_idx == 0 else C_TEXT

        if spec.get("caption"):
            _add_textbox(
                slide,
                0.39,
                6.45,
                12.56,
                0.55,
                spec["caption"],
                font_size=12.5,
                italic=True,
                color=C_MUTED,
            )

    def _render_case_activity(self, slide, spec):
        # Left: Regional Case Study (Ice card), Right: Active Learning Activity (Navy card)
        _add_rect(slide, 0.39, 1.68, 7.15, 5.18, C_ICE)
        _add_rect(slide, 0.39, 1.68, 7.15, 0.56, C_TEAL)
        _add_textbox(
            slide,
            0.58,
            1.78,
            6.75,
            0.36,
            spec["case_header"].upper(),
            font_size=13,
            bold=True,
            color=C_WHITE,
        )
        _add_bullet_list(
            slide,
            0.58,
            2.38,
            6.75,
            4.35,
            spec["case_items"],
            font_size=13.2,
            color=C_NAVY,
            bullet_color=C_TEAL,
            space_after=6,
            line_spacing=1.14,
        )

        _add_rect(slide, 7.78, 1.68, 5.17, 5.18, C_NAVY)
        _add_rect(slide, 7.78, 1.68, 5.17, 0.56, C_DARK_TEAL)
        _add_textbox(
            slide,
            7.98,
            1.78,
            4.77,
            0.36,
            spec["activity_header"].upper(),
            font_size=13,
            bold=True,
            color=C_GOLD,
        )
        _add_bullet_list(
            slide,
            7.98,
            2.38,
            4.77,
            3.35,
            spec["activity_items"],
            font_size=12.8,
            color=C_WHITE,
            bullet_color=C_GOLD,
            space_after=6,
            line_spacing=1.14,
        )
        if spec.get("eval_note"):
            _add_rect(slide, 7.98, 5.88, 4.77, 0.78, C_DARK_TEAL)
            _add_textbox(
                slide,
                8.10,
                5.94,
                4.53,
                0.66,
                spec["eval_note"],
                font_size=11.5,
                color=C_ICE,
                valign=MSO_ANCHOR.MIDDLE,
                line_spacing=1.12,
            )

    def _render_refs_closing(self, slide, spec):
        # Top: Key takeaways strip, Bottom: References in 2 columns or clean list
        if spec.get("takeaways"):
            _add_rect(slide, 0.39, 1.66, 12.56, 1.38, C_NAVY)
            _add_textbox(
                slide,
                0.60,
                1.74,
                12.14,
                0.24,
                "SÍNTESE FINAL · MENSAGENS-CHAVE DA AULA",
                font_size=11,
                bold=True,
                color=C_GOLD,
            )
            _add_bullet_list(
                slide,
                0.60,
                2.02,
                12.14,
                0.96,
                spec["takeaways"],
                font_size=12.2,
                color=C_WHITE,
                bullet_color=C_GOLD,
                space_after=3,
                line_spacing=1.10,
            )

        _add_textbox(
            slide,
            0.39,
            3.18,
            12.56,
            0.26,
            "REFERÊNCIAS BIBLIOGRÁFICAS (PPC IO/FURG E MARCOS COMPLEMENTARES)",
            font_size=11.5,
            bold=True,
            color=C_TEAL,
        )
        _add_bullet_list(
            slide,
            0.39,
            3.48,
            12.56,
            3.45,
            spec["references"],
            font_size=11.2,
            color=C_TEXT,
            bullet_color=C_GOLD,
            space_after=4,
            line_spacing=1.12,
        )

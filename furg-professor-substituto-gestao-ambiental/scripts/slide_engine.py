#!/usr/bin/env python3
"""Motor de geração de apresentações PPTX com identidade visual temática própria
para cada Ponto (01 a 09), combinando o rigor acadêmico do modelo de Júlia Celestino
Luçardo (16:9 widescreen, Calibri, hierarquia limpa) com paletas inclinadas a cada
tema, ilustrações editoriais autorais e diagramas científicos em alta resolução.
"""

from io import BytesIO
from pathlib import Path
from PIL import Image
from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.enum.shapes import MSO_SHAPE
from pptx.oxml import parse_xml
from pptx.oxml.ns import nsdecls

from temas_visuais import get_theme

C_TEXT = RGBColor(0x1C, 0x24, 0x2C)
C_MUTED = RGBColor(0x5A, 0x62, 0x6A)
C_WHITE = RGBColor(0xFF, 0xFF, 0xFF)
C_DIVIDER = RGBColor(0xD2, 0xDC, 0xE0)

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


def _add_picture_cover(slide, img_path: Path, left: float, top: float, width: float, height: float):
    """Insere imagem recortada proporcionalmente (center-crop) sem distorção."""
    if not img_path.exists():
        return None
    with Image.open(img_path) as im:
        im = im.convert("RGB")
        iw, ih = im.size
        target_ratio = width / height
        src_ratio = iw / ih
        if src_ratio > target_ratio:
            new_w = int(ih * target_ratio)
            x0 = (iw - new_w) // 2
            im = im.crop((x0, 0, x0 + new_w, ih))
        else:
            new_h = int(iw / target_ratio)
            y0 = (ih - new_h) // 2
            im = im.crop((0, y0, iw, y0 + new_h))
        buf = BytesIO()
        im.save(buf, format="JPEG", quality=92)
        buf.seek(0)
        return slide.shapes.add_picture(
            buf, Inches(left), Inches(top), width=Inches(width), height=Inches(height)
        )


def _add_picture_contain(slide, img_path: Path, left: float, top: float, max_w: float, max_h: float):
    """Insere imagem mantendo integralmente sua proporção original, centralizada na área."""
    if not img_path.exists():
        return None
    with Image.open(img_path) as im:
        iw, ih = im.size
    ratio = iw / ih
    box_ratio = max_w / max_h
    if ratio > box_ratio:
        w = max_w
        h = max_w / ratio
    else:
        h = max_h
        w = max_h * ratio
    x = left + (max_w - w) / 2
    y = top + (max_h - h) / 2
    return slide.shapes.add_picture(str(img_path), Inches(x), Inches(y), width=Inches(w), height=Inches(h))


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
    bullet_color=C_TEXT,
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

        # Tema visual exclusivo deste Ponto
        self.theme = get_theme(ponto_num)
        self.c_primary = self.theme["primary"]
        self.c_secondary = self.theme["secondary"]
        self.c_secondary_dark = self.theme["secondary_dark"]
        self.c_accent = self.theme["accent"]
        self.c_soft = self.theme["soft"]
        self.c_pale = self.theme["pale"]
        self.c_table_hi = self.theme["table_hi"]

    def add_slide_spec(self, spec: dict):
        self.slides_spec.append(spec)

    def _with_injected_diagram(self) -> list:
        specs = list(self.slides_spec)
        if any(s.get("kind") == "diagram_visual" for s in specs):
            return specs
        insert_idx = min(self.theme["diagram_insert_after"], len(specs) - 1)
        specs.insert(insert_idx, self.theme["diagram_slide"])
        return specs

    def _add_chrome(self, slide, section: str, title: str, slide_num: int, total_slides: int):
        # Clean subtle pale canvas
        _add_rect(slide, 0.0, 0.0, 13.333, 7.50, C_WHITE)

        # Top thematic header bar + accent underline
        _add_rect(slide, 0.0, 0.0, 13.333, 0.60, self.c_secondary)
        _add_rect(slide, 0.0, 0.60, 13.333, 0.045, self.c_accent)

        _add_textbox(
            slide, 0.39, 0.14, 7.2, 0.32, section.upper(), font_size=12, bold=True, color=C_WHITE
        )

        # Thematic identity pill right-side of top bar
        _add_rect(slide, 8.20, 0.12, 3.85, 0.36, self.c_secondary_dark)
        _add_textbox(
            slide,
            8.30,
            0.15,
            3.65,
            0.30,
            f"PONTO {self.ponto_num:02d}  ·  {self.theme['theme_name'].upper()}",
            font_size=10,
            bold=True,
            color=self.c_soft,
            align=PP_ALIGN.CENTER,
            valign=MSO_ANCHOR.MIDDLE,
        )

        _add_textbox(
            slide,
            12.15,
            0.14,
            0.82,
            0.32,
            f"{slide_num:02d}",
            font_size=12,
            bold=True,
            color=C_WHITE,
            align=PP_ALIGN.RIGHT,
        )

        # Slide title + thematic accent rule
        _add_textbox(
            slide, 0.39, 0.78, 12.56, 0.56, title, font_size=22.5, bold=True, color=self.c_primary
        )
        _add_rect(slide, 0.39, 1.43, 1.25, 0.048, self.c_accent)

        # Bottom primary footer bar
        _add_rect(slide, 0.0, 7.22, 13.333, 0.28, self.c_primary)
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

    def build(self, output_path: Path):
        all_specs = self._with_injected_diagram()
        total = len(all_specs)
        for idx, spec in enumerate(all_specs, start=1):
            kind = spec["kind"]
            slide = self.prs.slides.add_slide(self.blank_layout)
            if kind == "cover":
                self._render_cover(slide, spec)
            else:
                self._add_chrome(slide, spec["section"], spec["title"], idx, total)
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
                elif kind == "diagram_visual":
                    self._render_diagram_visual(slide, spec)
                elif kind == "refs_closing":
                    self._render_refs_closing(slide, spec)
                else:
                    raise ValueError(f"Unknown slide kind: {kind}")
            _set_notes(slide, spec.get("notes", ""))

        output_path.parent.mkdir(parents=True, exist_ok=True)
        self.prs.save(str(output_path))

    # --- Layout Renderers ---

    def _render_cover(self, slide, spec):
        # Split editorial cover: Left 62% deep thematic canvas, Right 38% custom editorial illustration
        split_x = 8.28
        _add_rect(slide, 0.0, 0.0, split_x, 7.50, self.c_primary)
        _add_rect(slide, 0.0, 0.0, 0.20, 7.50, self.c_secondary)

        # Full-bleed bespoke editorial illustration on right side
        _add_picture_cover(slide, self.theme["illustration"], split_x + 0.08, 0.0, 13.333 - (split_x + 0.08), 6.94)
        # Sleek vertical thematic divider bar framing the illustration
        _add_rect(slide, split_x, 0.0, 0.09, 6.94, self.c_accent)

        # Bottom institutional strip across full width
        _add_rect(slide, 0.0, 6.94, 13.333, 0.56, self.c_secondary_dark)

        # Top thematic eyebrow badge on left canvas
        _add_rect(slide, 0.54, 0.52, 4.45, 0.36, self.c_secondary)
        _add_textbox(
            slide,
            0.66,
            0.55,
            4.25,
            0.30,
            f"PONTO {self.ponto_num:02d}  ·  {self.theme['theme_name'].upper()}",
            font_size=10.5,
            bold=True,
            color=C_WHITE,
            valign=MSO_ANCHOR.MIDDLE,
        )

        _add_textbox(
            slide,
            0.54,
            1.12,
            7.45,
            0.30,
            "UNIVERSIDADE FEDERAL DO RIO GRANDE  ·  INSTITUTO DE OCEANOGRAFIA (IO)",
            font_size=11.5,
            bold=True,
            color=self.c_accent,
        )
        _add_textbox(
            slide,
            0.54,
            1.46,
            7.45,
            0.32,
            "PROVA DIDÁTICA  ·  PROFESSOR SUBSTITUTO (EDITAL Nº 21/2026)",
            font_size=12,
            color=self.c_soft,
        )

        # Main title
        title_size = 24.5 if len(self.ponto_title) > 90 else 26.5
        _add_textbox(
            slide,
            0.54,
            2.02,
            7.42,
            2.30,
            self.ponto_title,
            font_size=title_size,
            bold=True,
            color=C_WHITE,
            line_spacing=1.18,
        )
        _add_rect(slide, 0.54, 4.48, 1.85, 0.055, self.c_accent)

        # Candidate credentials
        _add_textbox(
            slide,
            0.54,
            4.72,
            7.42,
            0.34,
            "Candidata: Júlia Celestino Luçardo",
            font_size=16,
            bold=True,
            color=C_WHITE,
        )
        _add_textbox(
            slide,
            0.54,
            5.10,
            7.42,
            0.44,
            "Tecnóloga em Saneamento Ambiental  ·  Me. em Ciências Ambientais\nDoutoranda PPG MACSA / UFPel",
            font_size=12.2,
            color=self.c_soft,
            line_spacing=1.18,
        )
        _add_textbox(
            slide,
            0.54,
            5.74,
            7.42,
            0.85,
            f"Disciplina(s): {self.disciplina}",
            font_size=12.0,
            bold=True,
            color=self.c_accent,
            line_spacing=1.18,
        )

        # Footer text
        _add_textbox(
            slide,
            0.54,
            7.07,
            6.8,
            0.30,
            "Rio Grande – RS, 2026  ·  Processo nº 23116.016203/2026-63",
            font_size=11.5,
            color=C_WHITE,
        )
        _add_textbox(
            slide,
            7.4,
            7.07,
            5.5,
            0.30,
            "Banca Examinadora — IO/FURG  ·  CST Gestão Ambiental  ·  45 min",
            font_size=11.5,
            color=self.c_soft,
            align=PP_ALIGN.RIGHT,
        )

    def _render_diagram_visual(self, slide, spec):
        # Framed card showcasing the custom 300-DPI scientific diagram
        _add_rect(slide, 0.39, 1.62, 12.56, 4.72, self.c_pale)
        _add_rect(slide, 0.39, 1.62, 12.56, 0.06, self.c_secondary)
        _add_picture_contain(slide, self.theme["diagram"], 0.55, 1.74, 12.24, 4.50)

        # Bottom thematic synthesis bar
        _add_rect(slide, 0.39, 6.42, 12.56, 0.66, self.c_soft)
        _add_rect(slide, 0.39, 6.42, 0.10, 0.66, self.c_accent)
        _add_textbox(
            slide,
            0.62,
            6.46,
            12.18,
            0.58,
            spec.get("caption", ""),
            font_size=12.0,
            bold=True,
            color=self.c_primary,
            valign=MSO_ANCHOR.MIDDLE,
            line_spacing=1.15,
        )

    def _render_objectives(self, slide, spec):
        _add_rect(slide, 0.39, 1.66, 12.56, 1.24, self.c_primary)
        _add_textbox(
            slide, 0.61, 1.76, 12.11, 0.26, "OBJETIVO GERAL", font_size=11.5, bold=True, color=self.c_accent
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

        _add_textbox(
            slide, 0.39, 3.06, 12.56, 0.28, "OBJETIVOS ESPECÍFICOS", font_size=11.5, bold=True, color=self.c_secondary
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
            bullet_color=self.c_secondary,
            bullet_char="",
            space_after=8,
            line_spacing=1.16,
        )

        if spec.get("roadmap"):
            _add_rect(slide, 0.39, 6.02, 12.56, 0.96, self.c_soft)
            _add_rect(slide, 0.39, 6.02, 0.10, 0.96, self.c_secondary)
            _add_textbox(
                slide,
                0.61,
                6.10,
                12.15,
                0.24,
                "ROTEIRO DA AULA (45 MINUTOS)",
                font_size=11,
                bold=True,
                color=self.c_secondary,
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
                color=self.c_primary,
                line_spacing=1.15,
            )

    def _render_bullets_kpi(self, slide, spec):
        _add_bullet_list(
            slide,
            0.39,
            1.70,
            7.00,
            5.15,
            spec["bullets"],
            font_size=15.2,
            color=C_TEXT,
            bullet_color=self.c_secondary,
            space_after=10,
            line_spacing=1.20,
        )
        _add_rect(slide, 7.72, 1.72, 5.22, 5.10, self.c_soft)
        _add_rect(slide, 7.72, 1.72, 5.22, 0.08, self.c_secondary)
        _add_textbox(
            slide,
            8.02,
            2.00,
            4.62,
            0.28,
            spec["kpi_label"].upper(),
            font_size=12,
            bold=True,
            color=self.c_secondary,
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
            color=self.c_primary,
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
        _add_rect(slide, 8.02, 4.65, 4.62, 0.03, self.c_accent)
        _add_textbox(
            slide,
            8.02,
            4.85,
            4.62,
            0.36,
            spec["kpi_source"],
            font_size=13.5,
            bold=True,
            color=self.c_secondary,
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
        _add_rect(slide, 0.39, 1.66, 12.56, 1.18, self.c_soft)
        _add_rect(slide, 0.39, 1.66, 0.10, 1.18, self.c_accent)
        _add_textbox(
            slide,
            0.66,
            1.74,
            12.05,
            0.26,
            spec.get("callout_label", "CONCEITO CENTRAL").upper(),
            font_size=11,
            bold=True,
            color=self.c_secondary,
        )
        _add_textbox(
            slide,
            0.66,
            2.02,
            12.05,
            0.76,
            spec["callout_text"],
            font_size=14.8,
            bold=True,
            color=self.c_primary,
            line_spacing=1.18,
        )
        _add_bullet_list(
            slide,
            0.39,
            3.08,
            12.56,
            3.90,
            spec["bullets"],
            font_size=15,
            color=C_TEXT,
            bullet_color=self.c_secondary,
            space_after=10,
            line_spacing=1.20,
        )

    def _render_two_cols_contrast(self, slide, spec):
        _add_rect(slide, 0.39, 1.70, 6.10, 5.15, self.c_soft)
        _add_rect(slide, 0.39, 1.70, 6.10, 0.56, self.c_secondary)
        _add_textbox(
            slide,
            0.60,
            1.80,
            5.70,
            0.36,
            spec["left_title"],
            font_size=15,
            bold=True,
            color=C_WHITE,
        )
        _add_bullet_list(
            slide,
            0.60,
            2.42,
            5.70,
            4.25,
            spec["left_items"],
            font_size=14.2,
            color=self.c_primary,
            bullet_color=self.c_secondary,
            space_after=9,
            line_spacing=1.18,
        )

        _add_rect(slide, 6.85, 1.70, 6.10, 5.15, self.c_primary)
        _add_rect(slide, 6.85, 1.70, 6.10, 0.56, self.c_secondary_dark)
        _add_textbox(
            slide,
            7.06,
            1.80,
            5.70,
            0.36,
            spec["right_title"],
            font_size=15,
            bold=True,
            color=self.c_accent,
        )
        _add_bullet_list(
            slide,
            7.06,
            2.42,
            5.70,
            4.25,
            spec["right_items"],
            font_size=14.2,
            color=C_WHITE,
            bullet_color=self.c_accent,
            space_after=9,
            line_spacing=1.18,
        )

    def _render_four_cols(self, slide, spec):
        cols = spec["cols"]
        n = len(cols)
        gap = 0.22
        total_w = 12.56
        col_w = (total_w - gap * (n - 1)) / n
        for idx, col in enumerate(cols):
            x = 0.39 + idx * (col_w + gap)
            is_dark = col.get("dark", idx == n - 1)
            bg = self.c_primary if is_dark else self.c_soft
            top_bar = self.c_accent if is_dark else self.c_secondary
            t_col = self.c_accent if is_dark else self.c_primary
            body_col = C_WHITE if is_dark else C_TEXT
            bul_col = self.c_accent if is_dark else self.c_secondary

            _add_rect(slide, x, 1.72, col_w, 5.12, bg)
            _add_rect(slide, x, 1.72, col_w, 0.08, top_bar)
            _add_textbox(
                slide,
                x + 0.18,
                1.92,
                col_w - 0.36,
                0.48,
                col["title"],
                font_size=14.5 if n == 4 else 15.5,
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
        cards = spec["cards"]
        n = len(cards)
        gap = 0.20
        total_w = 12.56
        card_w = (total_w - gap * (n - 1)) / n
        card_h = 3.85
        for idx, card in enumerate(cards):
            x = 0.39 + idx * (card_w + gap)
            _add_rect(slide, x, 1.74, card_w, card_h, self.c_soft)
            _add_rect(slide, x, 1.74, card_w, 0.66, self.c_secondary if idx < n - 1 else self.c_primary)
            _add_textbox(
                slide,
                x + 0.14,
                1.86,
                card_w - 0.28,
                0.44,
                card["header"],
                font_size=14.5 if len(card["header"]) > 10 else 17,
                bold=True,
                color=C_WHITE if idx < n - 1 else self.c_accent,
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
                bullet_color=self.c_secondary,
                space_after=7,
                line_spacing=1.14,
            )

        if spec.get("footer_note"):
            _add_rect(slide, 0.39, 5.82, 12.56, 1.04, self.c_pale)
            _add_rect(slide, 0.39, 5.82, 0.10, 1.04, self.c_accent)
            _add_textbox(
                slide,
                0.62,
                5.94,
                12.15,
                0.82,
                spec["footer_note"],
                font_size=14,
                bold=True,
                color=self.c_primary,
                valign=MSO_ANCHOR.MIDDLE,
                line_spacing=1.18,
            )

    def _render_horizontal_bands(self, slide, spec):
        rows = spec["rows"]
        n = len(rows)
        top_y = 1.68
        avail_h = 5.20
        gap = 0.14
        row_h = (avail_h - gap * (n - 1)) / n
        for idx, (label, text) in enumerate(rows):
            y = top_y + idx * (row_h + gap)
            is_last = idx == n - 1 and spec.get("highlight_last", False)
            _add_rect(slide, 0.39, y, 2.55, row_h, self.c_primary if is_last else self.c_secondary)
            _add_textbox(
                slide,
                0.52,
                y + 0.06,
                2.30,
                row_h - 0.12,
                label.upper(),
                font_size=12,
                bold=True,
                color=self.c_accent if is_last else C_WHITE,
                valign=MSO_ANCHOR.MIDDLE,
            )
            _add_rect(slide, 2.94, y, 10.01, row_h, self.c_soft)
            _add_textbox(
                slide,
                3.16,
                y + 0.06,
                9.60,
                row_h - 0.12,
                text,
                font_size=14.0 if n <= 4 else 12.6,
                color=self.c_primary,
                valign=MSO_ANCHOR.MIDDLE,
                line_spacing=1.12,
            )

    def _render_table_slide(self, slide, spec):
        headers = spec["headers"]
        rows = spec["rows"]
        nrows = len(rows) + 1
        ncols = len(headers)
        top_y = 1.68
        tbl_h = 4.65 if spec.get("caption") else 5.22
        shape = slide.shapes.add_table(
            nrows, ncols, Inches(0.39), Inches(top_y), Inches(12.56), Inches(tbl_h)
        )
        table = shape.table

        if spec.get("col_widths"):
            for i, w in enumerate(spec["col_widths"]):
                table.columns[i].width = Inches(w)

        primary_hex_clean = self.theme["primary_hex"].lstrip("#")
        for c_idx, h in enumerate(headers):
            cell = table.cell(0, c_idx)
            cell.fill.solid()
            cell.fill.fore_color.rgb = self.c_primary
            cell.vertical_anchor = MSO_ANCHOR.MIDDLE
            _set_cell_border_thin(cell, primary_hex_clean)
            p = cell.text_frame.paragraphs[0]
            p.alignment = PP_ALIGN.LEFT
            r = p.add_run()
            r.text = h
            r.font.name = FONT_FAMILY
            r.font.size = Pt(12.5)
            r.font.bold = True
            r.font.color.rgb = C_WHITE

        for r_idx, row in enumerate(rows, start=1):
            bg = self.c_pale if r_idx % 2 == 1 else self.c_soft
            for c_idx, val in enumerate(row):
                cell = table.cell(r_idx, c_idx)
                cell.fill.solid()
                cell.fill.fore_color.rgb = self.c_table_hi if c_idx == 0 else bg
                cell.vertical_anchor = MSO_ANCHOR.MIDDLE
                _set_cell_border_thin(cell, "D2DCE0")
                p = cell.text_frame.paragraphs[0]
                p.alignment = PP_ALIGN.LEFT
                p.line_spacing = 1.12
                r = p.add_run()
                r.text = val
                r.font.name = FONT_FAMILY
                r.font.size = Pt(11.8)
                r.font.bold = c_idx == 0
                r.font.color.rgb = self.c_primary if c_idx == 0 else C_TEXT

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
        _add_rect(slide, 0.39, 1.68, 7.15, 5.18, self.c_soft)
        _add_rect(slide, 0.39, 1.68, 7.15, 0.56, self.c_secondary)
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
            color=self.c_primary,
            bullet_color=self.c_secondary,
            space_after=6,
            line_spacing=1.14,
        )

        _add_rect(slide, 7.78, 1.68, 5.17, 5.18, self.c_primary)
        _add_rect(slide, 7.78, 1.68, 5.17, 0.56, self.c_secondary_dark)
        _add_textbox(
            slide,
            7.98,
            1.78,
            4.77,
            0.36,
            spec["activity_header"].upper(),
            font_size=13,
            bold=True,
            color=self.c_accent,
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
            bullet_color=self.c_accent,
            space_after=6,
            line_spacing=1.14,
        )
        if spec.get("eval_note"):
            _add_rect(slide, 7.98, 5.88, 4.77, 0.78, self.c_secondary_dark)
            _add_textbox(
                slide,
                8.10,
                5.94,
                4.53,
                0.66,
                spec["eval_note"],
                font_size=11.5,
                color=self.c_soft,
                valign=MSO_ANCHOR.MIDDLE,
                line_spacing=1.12,
            )

    def _render_refs_closing(self, slide, spec):
        # Left 9.45": Key takeaways + ABNT References | Right 2.85": Framed bespoke visual anchor
        content_w = 9.45
        if spec.get("takeaways"):
            _add_rect(slide, 0.39, 1.66, content_w, 1.48, self.c_primary)
            _add_textbox(
                slide,
                0.58,
                1.74,
                content_w - 0.36,
                0.24,
                "SÍNTESE FINAL · MENSAGENS-CHAVE DA AULA",
                font_size=11,
                bold=True,
                color=self.c_accent,
            )
            _add_bullet_list(
                slide,
                0.58,
                2.02,
                content_w - 0.36,
                1.06,
                spec["takeaways"],
                font_size=11.6,
                color=C_WHITE,
                bullet_color=self.c_accent,
                space_after=3,
                line_spacing=1.10,
            )

        _add_textbox(
            slide,
            0.39,
            3.28,
            content_w,
            0.26,
            "REFERÊNCIAS BIBLIOGRÁFICAS (PPC IO/FURG E MARCOS COMPLEMENTARES)",
            font_size=11.2,
            bold=True,
            color=self.c_secondary,
        )
        _add_bullet_list(
            slide,
            0.39,
            3.58,
            content_w,
            3.42,
            spec["references"],
            font_size=10.6,
            color=C_TEXT,
            bullet_color=self.c_accent,
            space_after=3.5,
            line_spacing=1.10,
        )

        # Right thematic visual anchor card
        _add_rect(slide, 10.08, 1.66, 2.87, 5.26, self.c_soft)
        _add_rect(slide, 10.08, 1.66, 2.87, 0.08, self.c_accent)
        _add_picture_cover(slide, self.theme["illustration"], 10.18, 1.84, 2.67, 3.72)
        _add_rect(slide, 10.18, 5.66, 2.67, 1.14, self.c_primary)
        _add_textbox(
            slide,
            10.28,
            5.74,
            2.47,
            0.98,
            f"Obrigada pela atenção!\n\nPonto {self.ponto_num:02d} · IO/FURG\nÀ disposição da Banca.",
            font_size=11.0,
            bold=True,
            color=C_WHITE,
            align=PP_ALIGN.CENTER,
            valign=MSO_ANCHOR.MIDDLE,
            line_spacing=1.18,
        )

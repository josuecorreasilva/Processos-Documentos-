#!/usr/bin/env python3
"""Gera 9 diagramas/infográficos científicos em alta resolução (300 DPI),
cada um estilizado na paleta temática própria do respectivo Ponto (01 a 09),
para integração nas apresentações PPTX e na Plataforma Web de Estudos.
"""

from pathlib import Path
import shutil
import numpy as np
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import FancyBboxPatch, Circle, FancyArrowPatch, Wedge

BASE = Path(__file__).resolve().parent.parent
OUT_SLIDES = BASE / "slides" / "assets" / "diagrams"
OUT_WEB = BASE / "plataforma-estudos" / "public" / "assets" / "diagrams"
OUT_SLIDES.mkdir(parents=True, exist_ok=True)
OUT_WEB.mkdir(parents=True, exist_ok=True)

plt.rcParams["font.sans-serif"] = ["Carlito", "DejaVu Sans", "Liberation Sans"]
plt.rcParams["axes.unicode_minus"] = False


def save_fig(fig, filename: str):
    p1 = OUT_SLIDES / filename
    fig.savefig(p1, dpi=240, bbox_inches="tight", facecolor=fig.get_facecolor())
    plt.close(fig)
    shutil.copy2(p1, OUT_WEB / filename)
    print(f"Generated diagram: {filename}")


def rounded_box(ax, x, y, w, h, fc, ec="none", lw=1.5, radius=0.03, zorder=3):
    patch = FancyBboxPatch(
        (x, y),
        w,
        h,
        boxstyle=f"round,pad=0.012,rounding_size={radius}",
        facecolor=fc,
        edgecolor=ec,
        linewidth=lw,
        zorder=zorder,
    )
    ax.add_patch(patch)
    return patch


# ---------------------------------------------------------------------------
# PONTO 01 — Arco de Maguerez x Disciplinas EGA I-IV
# Palette: Deep Navy #0F2A44, Coastal Teal #007A8C, Terracotta #C86D3B, Ice #E8F4F6
# ---------------------------------------------------------------------------
def build_p01():
    fig, ax = plt.subplots(figsize=(10.5, 4.8), facecolor="#F8FAFB")
    ax.set_xlim(0, 10)
    ax.set_ylim(0, 5.0)
    ax.axis("off")

    # Base reality bar
    rounded_box(ax, 0.35, 0.30, 9.30, 0.72, "#0F2A44", radius=0.14, zorder=2)
    ax.text(
        5.0,
        0.66,
        "REALIDADE SOCIOAMBIENTAL CONCRETA  ·  TERRITÓRIO DE RIO GRANDE / ZONA SUL DO RS",
        ha="center",
        va="center",
        color="#FFFFFF",
        fontsize=10.5,
        fontweight="bold",
        zorder=4,
    )

    # Arch curve connecting the 5 stages
    t = np.linspace(0.08 * np.pi, 0.92 * np.pi, 200)
    arch_x = 5.0 - 3.75 * np.cos(t)
    arch_y = 1.25 + 2.85 * np.sin(t)
    ax.plot(arch_x, arch_y, color="#007A8C", lw=4.5, alpha=0.35, zorder=1)
    ax.plot(arch_x, arch_y, color="#007A8C", lw=1.8, ls="--", zorder=1)

    stages = [
        (1.35, 2.05, "1. OBSERVAÇÃO\nDA REALIDADE", "Leitura territorial &\ndiagnóstico participativo", "EGA I (60h)", "#007A8C"),
        (2.85, 3.45, "2. PONTOS-CHAVE", "Priorização coletiva\ndos problemas centrais", "EGA I / II", "#005A68"),
        (5.00, 4.15, "3. TEORIZAÇÃO", "Ciência + legislação +\nsaberes locais", "EGA II (45h)", "#0F2A44"),
        (7.15, 3.45, "4. HIPÓTESES\nDE SOLUÇÃO", "Planejamento conjunto\nde ações viáveis", "EGA III (60h)", "#B55D30"),
        (8.65, 2.05, "5. APLICAÇÃO\nÀ REALIDADE", "Intervenção, avaliação &\ndevolução social", "EGA IV (45h)", "#C86D3B"),
    ]

    for x, y, title, desc, badge, color in stages:
        rounded_box(ax, x - 0.98, y - 0.56, 1.96, 1.12, "#FFFFFF", ec=color, lw=2.2, radius=0.14, zorder=4)
        rounded_box(ax, x - 0.58, y + 0.42, 1.16, 0.28, color, radius=0.08, zorder=5)
        ax.text(x, y + 0.56, badge, ha="center", va="center", color="#FFFFFF", fontsize=8, fontweight="bold", zorder=6)
        ax.text(x, y + 0.10, title, ha="center", va="center", color="#0F2A44", fontsize=8.8, fontweight="bold", zorder=6)
        ax.text(x, y - 0.30, desc, ha="center", va="center", color="#4A5568", fontsize=7.6, zorder=6)

    # Arrows from & back to Reality
    ax.annotate("", xy=(1.2, 1.48), xytext=(1.2, 1.05), arrowprops=dict(arrowstyle="->", color="#007A8C", lw=2.5))
    ax.annotate("", xy=(8.8, 1.05), xytext=(8.8, 1.48), arrowprops=dict(arrowstyle="->", color="#C86D3B", lw=2.5))

    ax.text(5.0, 2.25, "PRÁXIS FREIREANA\nAção → Reflexão → Ação", ha="center", va="center",
            color="#005A68", fontsize=9.8, fontweight="bold",
            bbox=dict(boxstyle="round,pad=0.45", facecolor="#E8F4F6", edgecolor="#007A8C", lw=1.2))

    save_fig(fig, "diagram-ponto-01.png")


# ---------------------------------------------------------------------------
# PONTO 02 — 3 Macrotendências da EA (Layrargues & Lima) x 3 Setores
# Palette: Forest Pine #14362B, Emerald #1E7A5F, Ochre Gold #C49234, Mint #E8F4EF
# ---------------------------------------------------------------------------
def build_p02():
    fig, ax = plt.subplots(figsize=(10.5, 4.8), facecolor="#F6FAF8")
    ax.set_xlim(0, 10.5)
    ax.set_ylim(0, 4.9)
    ax.axis("off")

    ax.text(5.25, 4.62, "EVOLUÇÃO DAS MACROTENDÊNCIAS DA EDUCAÇÃO AMBIENTAL (LAYRARGUES & LIMA, 2014)",
            ha="center", va="center", color="#14362B", fontsize=10.5, fontweight="bold")

    cols = [
        (0.35, "1. CONSERVACIONISTA", "#648E7E", "#EEF6F3",
         "• Foco afetivo ('amar a natureza')\n• Ênfase em fauna, flora e trilhas\n• Limite: despolitiza causas sociais\n• Comum em campanhas e ONGs"),
        (3.75, "2. PRAGMÁTICA", "#C49234", "#FDF8EE",
         "• Foco comportamental / de mercado\n• Reciclagem e economia verde\n• Limite: risco de greenwashing\n• Comum em ações corporativas"),
        (7.15, "3. CRÍTICA / EMANCIPATÓRIA", "#14362B", "#E2F2EC",
         "• Problematiza poder e desigualdades\n• Integra conflitos e justiça ambiental\n• Base do PPGEA/FURG e IN IBAMA 02/12\n• Pilar da Gestão Ambiental Pública"),
    ]

    for x, title, hdr_c, bg_c, body in cols:
        rounded_box(ax, x, 1.35, 3.0, 2.95, bg_c, ec=hdr_c, lw=2.0, radius=0.14)
        rounded_box(ax, x, 3.72, 3.0, 0.58, hdr_c, radius=0.12, zorder=4)
        ax.text(x + 1.5, 4.01, title, ha="center", va="center", color="#FFFFFF", fontsize=9.0, fontweight="bold", zorder=5)
        ax.text(x + 0.14, 2.55, body, ha="left", va="center", color="#1A2E26", fontsize=7.9, linespacing=1.6, zorder=5)

    # Arrows between columns
    ax.annotate("", xy=(3.70, 2.85), xytext=(3.40, 2.85), arrowprops=dict(arrowstyle="->", color="#1E7A5F", lw=2.5))
    ax.annotate("", xy=(7.10, 2.85), xytext=(6.80, 2.85), arrowprops=dict(arrowstyle="->", color="#14362B", lw=2.5))

    # Bottom bar connecting 3 sectors
    rounded_box(ax, 0.35, 0.25, 9.80, 0.80, "#14362B", radius=0.12)
    ax.text(5.25, 0.65,
            "ARTICULAÇÃO NOS 3 SETORES:   PÚBLICO (ProNEA · PEAs · Conselhos)   |   PRIVADO (SGA ISO 14001 · Condicionantes)   |   3º SETOR (Advocacy · Educação Popular)",
            ha="center", va="center", color="#E8F4EF", fontsize=8.5, fontweight="bold", zorder=5)

    save_fig(fig, "diagram-ponto-02.png")


# ---------------------------------------------------------------------------
# PONTO 03 — EA no Ciclo de Políticas Públicas & Gestão de Conflitos
# Palette: Indigo #192A51, Civic Teal #0E7490, Amber #D97706, Mist #ECF3F9
# ---------------------------------------------------------------------------
def build_p03():
    fig, ax = plt.subplots(figsize=(10.5, 4.8), facecolor="#F6F9FC")
    ax.set_xlim(0, 10.5)
    ax.set_ylim(0, 4.9)
    ax.axis("off")

    # Center hub
    center = Circle((5.25, 2.45), 1.05, facecolor="#192A51", edgecolor="#D97706", lw=3, zorder=4)
    ax.add_patch(center)
    ax.text(5.25, 2.45, "EPGA\nEducação no\nProcesso de\nGestão Ambiental\n(Quintas)",
            ha="center", va="center", color="#FFFFFF", fontsize=8.8, fontweight="bold", zorder=5)

    nodes = [
        (1.65, 3.70, "1. FORMAÇÃO DE AGENDA", "Visibiliza injustiças socioambientais\ne mobiliza demandas do território", "#0E7490"),
        (8.85, 3.70, "2. FORMULAÇÃO PARTICIPATIVA", "Qualifica planos municipais (PMEA,\nsaneamento, bacias) e leis locais", "#192A51"),
        (8.85, 1.20, "3. IMPLEMENTAÇÃO & PRÁTICAS", "Difunde práticas sustentáveis com\ninfraestrutura e protagonismo local", "#D97706"),
        (1.65, 1.20, "4. CONTROLE SOCIAL & CONFLITOS", "Empodera conselhos (CONDEMA/CBH),\naudiências e mediação simétrica", "#0F5E73"),
    ]

    for x, y, title, desc, color in nodes:
        rounded_box(ax, x - 1.45, y - 0.65, 2.90, 1.30, "#FFFFFF", ec=color, lw=2.2, radius=0.14, zorder=3)
        rounded_box(ax, x - 1.45, y + 0.25, 2.90, 0.40, color, radius=0.10, zorder=4)
        ax.text(x, y + 0.45, title, ha="center", va="center", color="#FFFFFF", fontsize=8.4, fontweight="bold", zorder=5)
        ax.text(x, y - 0.20, desc, ha="center", va="center", color="#1E293B", fontsize=8.1, linespacing=1.35, zorder=5)

    # Clockwise cycle arrows
    arrow_kw = dict(arrowstyle="-|>", mutation_scale=16, lw=2.4, color="#0E7490")
    ax.add_patch(FancyArrowPatch((3.20, 3.85), (7.30, 3.85), connectionstyle="arc3,rad=-0.12", **arrow_kw))
    ax.add_patch(FancyArrowPatch((9.10, 3.00), (9.10, 1.90), connectionstyle="arc3,rad=-0.18", **arrow_kw))
    ax.add_patch(FancyArrowPatch((7.30, 1.05), (3.20, 1.05), connectionstyle="arc3,rad=-0.12", **arrow_kw))
    ax.add_patch(FancyArrowPatch((1.40, 1.90), (1.40, 3.00), connectionstyle="arc3,rad=-0.18", **arrow_kw))

    save_fig(fig, "diagram-ponto-03.png")


# ---------------------------------------------------------------------------
# PONTO 04 — Governança Ambiental Multissetorial + Evolução de Barbieri
# Palette: Deep Navy #0E2439, Steel Blue #1D5B79, Brass #B88C3A, Ice #EBF2F7
# ---------------------------------------------------------------------------
def build_p04():
    fig, ax = plt.subplots(figsize=(10.5, 4.8), facecolor="#F7FAFC")
    ax.set_xlim(0, 10.5)
    ax.set_ylim(0, 4.9)
    ax.axis("off")

    # Left: Triad of Governance
    ax.text(2.9, 4.55, "GOVERNANÇA MULTISSETORIAL", ha="center", va="center", color="#0E2439", fontsize=10, fontweight="bold")
    tri_pts = [(2.9, 3.55), (1.1, 1.15), (4.7, 1.15)]
    for i in range(3):
        p1, p2 = tri_pts[i], tri_pts[(i + 1) % 3]
        ax.plot([p1[0], p2[0]], [p1[1], p2[1]], color="#1D5B79", lw=2.5, alpha=0.5, zorder=1)

    hub = Circle((2.9, 2.05), 0.65, facecolor="#B88C3A", edgecolor="#0E2439", lw=2, zorder=3)
    ax.add_patch(hub)
    ax.text(2.9, 2.05, "GESTÃO\nINTEGRADA\nTERRITORIAL", ha="center", va="center", color="#FFFFFF", fontsize=7.6, fontweight="bold", zorder=4)

    vertices = [
        (2.9, 3.70, "SETOR PÚBLICO", "SISNAMA · LC 140/2011\nRegulação & Políticas", "#0E2439"),
        (1.25, 1.00, "SETOR PRIVADO", "SGA ISO 14001 · P+L\nESG & Conformidade", "#1D5B79"),
        (4.55, 1.00, "TERCEIRO SETOR", "ONGs · Redes · Conselhos\nControle Social", "#2A7B88"),
    ]
    for x, y, t, d, c in vertices:
        rounded_box(ax, x - 1.05, y - 0.48, 2.10, 0.96, "#FFFFFF", ec=c, lw=2.0, radius=0.12, zorder=4)
        rounded_box(ax, x - 1.05, y + 0.14, 2.10, 0.34, c, radius=0.08, zorder=5)
        ax.text(x, y + 0.31, t, ha="center", va="center", color="#FFFFFF", fontsize=8, fontweight="bold", zorder=6)
        ax.text(x, y - 0.18, d, ha="center", va="center", color="#1E293B", fontsize=7.5, zorder=6)

    # Divider
    ax.plot([5.9, 5.9], [0.4, 4.5], color="#CBD5E1", lw=1.5, ls="--")

    # Right: Barbieri's 3 Stages Staircase
    ax.text(8.2, 4.55, "EVOLUÇÃO DA GA EMPRESARIAL (BARBIERI)", ha="center", va="center", color="#0E2439", fontsize=9.8, fontweight="bold")
    steps = [
        (6.25, 0.70, 3.85, 0.98, "1. CONTROLE DA POLUIÇÃO (Reativo)", "Soluções 'fim-de-tubo'; foco mínimo em evitar multas.", "#64748B"),
        (6.25, 1.95, 3.85, 0.98, "2. PREVENÇÃO DA POLUIÇÃO (Proativo)", "Produção mais Limpa (P+L), ecoeficiência, redução na fonte.", "#1D5B79"),
        (6.25, 3.20, 3.85, 0.98, "3. ABORDAGEM ESTRATÉGICA (Integrado)", "ISO 14001, ACV, Economia Circular e governança ESG.", "#0E2439"),
    ]
    for x, y, w, h, t, d, c in steps:
        rounded_box(ax, x, y, w, h, "#FFFFFF", ec=c, lw=2.0, radius=0.12, zorder=3)
        rounded_box(ax, x, y + h - 0.36, w, 0.36, c, radius=0.08, zorder=4)
        ax.text(x + 0.14, y + h - 0.18, t, ha="left", va="center", color="#FFFFFF", fontsize=8.2, fontweight="bold", zorder=5)
        ax.text(x + 0.14, y + 0.30, d, ha="left", va="center", color="#334155", fontsize=7.9, zorder=5)

    ax.annotate("", xy=(8.15, 1.92), xytext=(8.15, 1.70), arrowprops=dict(arrowstyle="->", color="#B88C3A", lw=2.4))
    ax.annotate("", xy=(8.15, 3.17), xytext=(8.15, 2.95), arrowprops=dict(arrowstyle="->", color="#B88C3A", lw=2.4))

    save_fig(fig, "diagram-ponto-04.png")


# ---------------------------------------------------------------------------
# PONTO 05 — Licenciamento Trifásico (LP -> LI -> LO) + Ciclo PDCA ISO 14001
# Palette: Charcoal Slate #1A2634, Cyan Tech #0284C7, Copper #C27832, Cool Mist #EAF3FA
# ---------------------------------------------------------------------------
def build_p05():
    fig, ax = plt.subplots(figsize=(10.5, 4.8), facecolor="#F5F9FD")
    ax.set_xlim(0, 10.5)
    ax.set_ylim(0, 4.9)
    ax.axis("off")

    # Top half: Three-phase Licensing (CONAMA 237/1997)
    ax.text(5.25, 4.60, "LICENCIAMENTO AMBIENTAL TRIFÁSICO (RES. CONAMA Nº 237/1997 · PNMA)",
            ha="center", va="center", color="#1A2634", fontsize=10, fontweight="bold")

    phases = [
        (0.40, "LP · LICENÇA PRÉVIA", "Viabilidade ambiental & localização\nEIA/RIMA + Audiência Pública", "#0284C7"),
        (3.85, "LI · LICENÇA DE INSTALAÇÃO", "Autoriza obras e implantação\nPlanos de controle & mitigação (PBA)", "#0369A1"),
        (7.30, "LO · LICENÇA DE OPERAÇÃO", "Autoriza operação efetiva\nMonitoramento contínuo & condicionantes", "#1A2634"),
    ]
    for x, t, d, c in phases:
        rounded_box(ax, x, 3.05, 2.85, 1.25, "#FFFFFF", ec=c, lw=2.1, radius=0.12, zorder=3)
        rounded_box(ax, x, 3.88, 2.85, 0.42, c, radius=0.09, zorder=4)
        ax.text(x + 1.425, 4.09, t, ha="center", va="center", color="#FFFFFF", fontsize=8.4, fontweight="bold", zorder=5)
        ax.text(x + 1.425, 3.45, d, ha="center", va="center", color="#1E293B", fontsize=8.0, linespacing=1.4, zorder=5)

    ax.annotate("", xy=(3.80, 3.68), xytext=(3.30, 3.68), arrowprops=dict(arrowstyle="-|>", color="#C27832", lw=2.6))
    ax.annotate("", xy=(7.25, 3.68), xytext=(6.75, 3.68), arrowprops=dict(arrowstyle="-|>", color="#C27832", lw=2.6))

    # Bottom half: PDCA ISO 14001:2015
    ax.text(5.25, 2.52, "MELHORIA CONTÍNUA EM SGA — CICLO PDCA (ABNT NBR ISO 14001:2015)",
            ha="center", va="center", color="#1A2634", fontsize=10, fontweight="bold")

    pdca = [
        (0.40, "P · PLAN (Planejar)", "Aspectos & impactos,\nrequisitos legais e metas", "#0284C7"),
        (2.95, "D · DO (Executar)", "Competência, controle\noperacional e emergências", "#0E7490"),
        (5.50, "C · CHECK (Verificar)", "Monitoramento, auditorias\ne conformidade legal", "#C27832"),
        (8.05, "A · ACT (Agir)", "Análise crítica e ações\ncorretivas contínuas", "#1A2634"),
    ]
    for x, t, d, c in pdca:
        rounded_box(ax, x, 0.45, 2.15, 1.72, "#FFFFFF", ec=c, lw=2.0, radius=0.12, zorder=3)
        rounded_box(ax, x, 1.72, 2.15, 0.45, c, radius=0.09, zorder=4)
        ax.text(x + 1.075, 1.94, t, ha="center", va="center", color="#FFFFFF", fontsize=8.2, fontweight="bold", zorder=5)
        ax.text(x + 1.075, 1.08, d, ha="center", va="center", color="#1E293B", fontsize=7.9, linespacing=1.4, zorder=5)

    for x0, x1 in [(2.58, 2.92), (5.13, 5.47), (7.68, 8.02)]:
        ax.annotate("", xy=(x1, 1.30), xytext=(x0, 1.30), arrowprops=dict(arrowstyle="-|>", color="#0284C7", lw=2.2))

    # Return arrow A -> P
    ax.add_patch(FancyArrowPatch((9.12, 0.42), (1.47, 0.42), connectionstyle="arc3,rad=0.10",
                                 arrowstyle="-|>", mutation_scale=14, lw=2.0, color="#C27832"))

    save_fig(fig, "diagram-ponto-05.png")


# ---------------------------------------------------------------------------
# PONTO 06 — Tipologia & Escada de Resolução de Conflitos (RAD -> Judicial)
# Palette: Deep Plum-Slate #241E38, Slate Teal #0F6B7A, Terracotta Amber #C96A2B
# ---------------------------------------------------------------------------
def build_p06():
    fig, ax = plt.subplots(figsize=(10.5, 4.8), facecolor="#F8F7FB")
    ax.set_xlim(0, 11.1)
    ax.set_ylim(0, 4.9)
    ax.axis("off")

    # Left: Tipologia (Zhouri & Laschefski)
    ax.text(2.15, 4.55, "TIPOLOGIA DOS CONFLITOS", ha="center", va="center", color="#241E38", fontsize=9.8, fontweight="bold")
    types = [
        (3.25, "DISTRIBUTIVOS", "Desigualdade no acesso/uso\nde água, pescado e recursos", "#0F6B7A"),
        (1.85, "ESPACIAIS", "Externalidades e poluição\natingindo territórios vizinhos", "#C96A2B"),
        (0.45, "TERRITORIAIS", "Sobreposição de projetos\nsobre modos de vida locais", "#241E38"),
    ]
    for y, t, d, c in types:
        rounded_box(ax, 0.30, y, 3.70, 1.05, "#FFFFFF", ec=c, lw=2.0, radius=0.12)
        rounded_box(ax, 0.30, y, 0.22, 1.05, c, radius=0.05)
        ax.text(0.68, y + 0.72, t, ha="left", va="center", color=c, fontsize=8.8, fontweight="bold")
        ax.text(0.68, y + 0.30, d, ha="left", va="center", color="#334155", fontsize=8.0, linespacing=1.35)

    # Right: Escalation / Resolution Ladder
    ax.text(7.35, 4.55, "ESPECTRO DE GESTÃO E RESOLUÇÃO DE CONFLITOS", ha="center", va="center", color="#241E38", fontsize=9.8, fontweight="bold")
    rungs = [
        (0.45, "1. NEGOCIAÇÃO DIRETA", "Diálogo consensual entre as partes · Maior autonomia", "#0F6B7A"),
        (1.42, "2. MEDIAÇÃO SOCIOAMBIENTAL", "Facilitador imparcial nivela informações e constrói pactos", "#1B5B6E"),
        (2.39, "3. CONCILIAÇÃO & CONSELHOS", "Câmaras técnicas, Comitês de Bacia e mesas multiatores", "#8C5B32"),
        (3.36, "4. TAC (MINISTÉRIO PÚBLICO) / VIA JUDICIAL", "Força executiva / decisão heterônoma quando falha o consenso", "#241E38"),
    ]
    for idx, (y, t, d, c) in enumerate(rungs):
        w = 5.65 - idx * 0.18
        rounded_box(ax, 4.50, y, w, 0.78, c, radius=0.11)
        ax.text(4.72, y + 0.50, t, ha="left", va="center", color="#FFFFFF", fontsize=8.5, fontweight="bold")
        ax.text(4.72, y + 0.20, d, ha="left", va="center", color="#E2E8F0", fontsize=7.6)

    ax.annotate("", xy=(10.42, 0.65), xytext=(10.42, 3.95),
                arrowprops=dict(arrowstyle="->", color="#0F6B7A", lw=2.4))
    ax.text(10.75, 2.30, "Maior autonomia\ne vínculo social", ha="center", va="center",
            rotation=90, fontsize=7.8, fontweight="bold", color="#0F6B7A")

    save_fig(fig, "diagram-ponto-06.png")


# ---------------------------------------------------------------------------
# PONTO 07 — Ciência Pós-Normal (Funtowicz & Ravetz) & Ecologia de Saberes
# Palette: Deep Lagoon #102E37, Seafoam Teal #0D7A72, Sand Gold #C7933B
# ---------------------------------------------------------------------------
def build_p07():
    fig, ax = plt.subplots(figsize=(10.5, 4.8), facecolor="#F5FAF9")
    ax.set_xlim(0, 10.5)
    ax.set_ylim(0, 4.9)
    ax.axis("off")

    # Left: Classic 2D Post-Normal Science Quadrant (Quarter-concentric rings)
    ox, oy = 0.85, 0.75
    w_outer = Wedge((ox, oy), 3.75, 0, 90, facecolor="#102E37", alpha=0.92, edgecolor="#FFFFFF", lw=2)
    w_mid = Wedge((ox, oy), 2.45, 0, 90, facecolor="#0D7A72", alpha=0.92, edgecolor="#FFFFFF", lw=2)
    w_in = Wedge((ox, oy), 1.30, 0, 90, facecolor="#C7933B", alpha=0.92, edgecolor="#FFFFFF", lw=2)
    for w in (w_outer, w_mid, w_in):
        ax.add_patch(w)

    # Axes
    ax.annotate("", xy=(5.05, oy), xytext=(ox - 0.05, oy), arrowprops=dict(arrowstyle="-|>", color="#102E37", lw=2.4))
    ax.annotate("", xy=(ox, 4.70), xytext=(ox, oy - 0.05), arrowprops=dict(arrowstyle="-|>", color="#102E37", lw=2.4))
    ax.text(2.95, 0.32, "INCERTEZAS SISTÊMICAS  →", ha="center", va="center", color="#102E37", fontsize=9.2, fontweight="bold")
    ax.text(0.42, 2.72, "VALORES EM DISPUTA  →", ha="center", va="center", rotation=90, color="#102E37", fontsize=9.2, fontweight="bold")

    ax.text(1.42, 1.25, "Ciência\nAplicada", ha="center", va="center", color="#FFFFFF", fontsize=8.0, fontweight="bold")
    ax.text(2.15, 2.05, "Consultoria\nProfissional", ha="center", va="center", color="#FFFFFF", fontsize=8.4, fontweight="bold")
    ax.text(3.05, 3.05, "CIÊNCIA PÓS-NORMAL\n(Comunidade Estendida\nde Pares)", ha="center", va="center", color="#FDE68A", fontsize=9.2, fontweight="bold")

    # Right: Integration Card (Lagoa dos Patos)
    rounded_box(ax, 5.45, 0.55, 4.75, 3.95, "#FFFFFF", ec="#0D7A72", lw=2.2, radius=0.14)
    rounded_box(ax, 5.45, 3.92, 4.75, 0.58, "#102E37", radius=0.10)
    ax.text(7.82, 4.21, "DIÁLOGO DE SABERES NA GESTÃO COSTEIRA", ha="center", va="center", color="#FDE68A", fontsize=8.8, fontweight="bold")

    rows = [
        (3.25, "INFORMAÇÃO CIENTÍFICA", "Séries oceanográficas, SIG, modelagem, laboratórios.\nForça: quantificação e replicabilidade.", "#0D7A72"),
        (2.12, "CONHECIMENTO TRADICIONAL (TEK)", "Memória de longa duração sobre ventos, salinidade,\nsafra do camarão-rosa e ciclos estuarinos.", "#C7933B"),
        (0.95, "COGESTÃO (EX.: FÓRUM DA LAGOA DOS PATOS)", "Etnobiologia + SIG Participativo + Acordos de Pesca\n+ Ética (Lei 13.123/15 · OIT 169 · PNPCT).", "#102E37"),
    ]
    for y, t, d, c in rows:
        rounded_box(ax, 5.68, y - 0.30, 4.28, 0.90, "#F3FAF8", ec=c, lw=1.4, radius=0.10)
        ax.text(5.84, y + 0.36, t, ha="left", va="center", color=c, fontsize=8.2, fontweight="bold")
        ax.text(5.84, y - 0.04, d, ha="left", va="center", color="#1E293B", fontsize=7.6, linespacing=1.35)

    save_fig(fig, "diagram-ponto-07.png")


# ---------------------------------------------------------------------------
# PONTO 08 — Modelo Analítico FPEIR / DPSIR aplicado à Zona Sul do RS
# Palette: Earth Charcoal #1F2925, Wetland Teal #176B6B, Clay Ochre #C67B35
# ---------------------------------------------------------------------------
def build_p08():
    fig, ax = plt.subplots(figsize=(10.5, 4.8), facecolor="#F8F6F2")
    ax.set_xlim(0, 10.5)
    ax.set_ylim(0, 4.9)
    ax.axis("off")

    ax.text(5.25, 4.62, "MODELO ANALÍTICO FPEIR (DPSIR) — SISTEMAS SOCIOECOLÓGICOS NA ZONA SUL DO RS",
            ha="center", va="center", color="#1F2925", fontsize=9.8, fontweight="bold")

    boxes = [
        (0.30, 2.40, "F · FORÇAS MOTRIZES", "Urbanização costeira,\nexpansão portuária,\nagropecuária & clima", "#1F2925"),
        (2.35, 2.40, "P · PRESSÕES", "Esgoto sem tratamento,\naterro de banhados,\ndragagem & erosão", "#C67B35"),
        (4.40, 2.40, "E · ESTADO", "Perda de dunas/banhados,\neutrofização hídrica &\nsolo impermeabilizado", "#8F4E24"),
        (6.45, 2.40, "I · IMPACTOS", "Inundações severas,\ninjustiça socioambiental,\nperda pesqueira & saúde", "#991B1B"),
        (8.50, 2.40, "R · RESPOSTAS", "Saneamento universal,\nSbN (banhados/dunas),\nZEE & gestão adaptativa", "#176B6B"),
    ]

    for x, y, t, d, c in boxes:
        rounded_box(ax, x, y, 1.72, 1.78, "#FFFFFF", ec=c, lw=2.2, radius=0.12)
        rounded_box(ax, x, y + 1.26, 1.72, 0.52, c, radius=0.09)
        ax.text(x + 0.86, y + 1.52, t, ha="center", va="center", color="#FFFFFF", fontsize=7.6, fontweight="bold")
        ax.text(x + 0.86, y + 0.62, d, ha="center", va="center", color="#1E293B", fontsize=7.6, linespacing=1.4)

    for x0 in [2.04, 4.09, 6.14, 8.19]:
        ax.annotate("", xy=(x0 + 0.29, 3.28), xytext=(x0, 3.28), arrowprops=dict(arrowstyle="-|>", color="#1F2925", lw=2.2))

    # Feedback loop from Respostas back to F, P, E, I
    for target_x in [1.16, 3.21, 5.26, 7.31]:
        ax.add_patch(FancyArrowPatch((9.36, 2.36), (target_x, 2.36), connectionstyle="arc3,rad=0.22",
                                     arrowstyle="-|>", mutation_scale=13, lw=1.6, color="#176B6B", alpha=0.85))

    # Bottom Ecosystem Services strip
    rounded_box(ax, 0.30, 0.30, 9.90, 0.92, "#176B6B", radius=0.12)
    ax.text(5.25, 0.90, "SERVIÇOS ECOSSISTÊMICOS PROTEGIDOS PELAS SOLUÇÕES BASEADAS NA NATUREZA (SbN)",
            ha="center", va="center", color="#FDE68A", fontsize=8.4, fontweight="bold")
    ax.text(5.25, 0.54, "Provisão (água, pescado)   ·   Regulação (contenção de cheias e ressacas por banhados/dunas)   ·   Suporte (solo, nutrientes)   ·   Culturais (identidade)",
            ha="center", va="center", color="#FFFFFF", fontsize=8.0)

    save_fig(fig, "diagram-ponto-08.png")


# ---------------------------------------------------------------------------
# PONTO 09 — Matriz Energética vs. Matriz Elétrica Brasileira (EPE/BEN)
# Palette: Midnight Blue #0E1F38, Wind Cyan #027A94, Solar Amber #D99116
# ---------------------------------------------------------------------------
def build_p09():
    fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(10.5, 4.8), facecolor="#F5F9FC")
    fig.subplots_adjust(wspace=0.28, top=0.82, bottom=0.14)
    fig.suptitle(
        "BRASIL: MATRIZ ENERGÉTICA TOTAL vs. MATRIZ ELÉTRICA (REFERÊNCIA EPE / BEN)",
        fontsize=10.8,
        fontweight="bold",
        color="#0E1F38",
        y=0.95,
    )

    # Chart 1: Matriz Energética (~49% renovável vs ~51% não renovável)
    e_labels = ["Petróleo e\nDerivados", "Derivados\nda Cana", "Hidráulica", "Gás\nNatural", "Lenha/Carvão\nVegetal", "Eólica &\nSolar", "Outras\n(Carvão/Nuc.)"]
    e_vals = [35.1, 16.9, 12.1, 9.6, 8.6, 8.0, 9.7]
    e_cols = ["#475569", "#027A94", "#0E4F73", "#64748B", "#0D9488", "#D99116", "#94A3B8"]

    y_pos = np.arange(len(e_labels))
    bars1 = ax1.barh(y_pos, e_vals, color=e_cols, height=0.62, edgecolor="none")
    ax1.set_yticks(y_pos)
    ax1.set_yticklabels(e_labels, fontsize=8.2, color="#0E1F38")
    ax1.invert_yaxis()
    ax1.set_xlim(0, 44)
    ax1.set_title("Matriz Energética Total (~49% Renovável)", fontsize=9.5, fontweight="bold", color="#0E1F38", pad=10)
    ax1.set_facecolor("#FFFFFF")
    for spine in ["top", "right"]:
        ax1.spines[spine].set_visible(False)
    ax1.spines["left"].set_color("#CBD5E1")
    ax1.spines["bottom"].set_color("#CBD5E1")
    ax1.tick_params(axis="x", labelsize=8, colors="#64748B")
    ax1.set_xlabel("% da Oferta Interna de Energia (OIE)", fontsize=8, color="#475569")
    for bar, v in zip(bars1, e_vals):
        ax1.text(v + 0.8, bar.get_y() + bar.get_height() / 2, f"{v:.1f}%", va="center", fontsize=8, fontweight="bold", color="#0E1F38")

    # Chart 2: Matriz Elétrica (~89% renovável!)
    el_labels = ["Hidráulica", "Eólica", "Solar\nFotovoltaica", "Biomassa", "Gás Natural\n& Fósseis", "Nuclear"]
    el_vals = [58.9, 13.8, 9.3, 7.6, 8.3, 2.1]
    el_cols = ["#0E4F73", "#027A94", "#D99116", "#0D9488", "#64748B", "#94A3B8"]

    y_pos2 = np.arange(len(el_labels))
    bars2 = ax2.barh(y_pos2, el_vals, color=el_cols, height=0.62, edgecolor="none")
    ax2.set_yticks(y_pos2)
    ax2.set_yticklabels(el_labels, fontsize=8.2, color="#0E1F38")
    ax2.invert_yaxis()
    ax2.set_xlim(0, 70)
    ax2.set_title("Matriz Elétrica Brasileira (~89% Renovável)", fontsize=9.5, fontweight="bold", color="#027A94", pad=10)
    ax2.set_facecolor("#FFFFFF")
    for spine in ["top", "right"]:
        ax2.spines[spine].set_visible(False)
    ax2.spines["left"].set_color("#CBD5E1")
    ax2.spines["bottom"].set_color("#CBD5E1")
    ax2.tick_params(axis="x", labelsize=8, colors="#64748B")
    ax2.set_xlabel("% da Oferta Interna de Eletricidade", fontsize=8, color="#475569")
    for bar, v in zip(bars2, el_vals):
        ax2.text(v + 1.0, bar.get_y() + bar.get_height() / 2, f"{v:.1f}%", va="center", fontsize=8, fontweight="bold", color="#0E1F38")

    fig.text(
        0.5,
        0.02,
        "Destaque RS / Rio Grande: contraste entre transição justa do carvão (Candiota) e expansão eólica onshore/offshore + Hidrogênio Verde (H2V).",
        ha="center",
        fontsize=8.2,
        fontweight="bold",
        color="#0E1F38",
        bbox=dict(boxstyle="round,pad=0.35", facecolor="#E9F4FA", edgecolor="#027A94", lw=1.0),
    )

    save_fig(fig, "diagram-ponto-09.png")


if __name__ == "__main__":
    build_p01()
    build_p02()
    build_p03()
    build_p04()
    build_p05()
    build_p06()
    build_p07()
    build_p08()
    build_p09()

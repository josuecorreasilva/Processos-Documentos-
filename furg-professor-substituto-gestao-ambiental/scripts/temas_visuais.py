"""Identidades visuais temáticas (paletas, ilustrações editoriais e diagramas
científicos exclusivos) para cada um dos 9 Pontos da Prova Didática IO/FURG.
"""

from pathlib import Path
from pptx.dml.color import RGBColor

BASE_DIR = Path(__file__).resolve().parent.parent
ILLUS_DIR = BASE_DIR / "slides" / "assets" / "illustrations"
DIAG_DIR = BASE_DIR / "slides" / "assets" / "diagrams"


def _rgb(hex_str: str) -> RGBColor:
    h = hex_str.lstrip("#")
    return RGBColor(int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16))


TOPIC_THEMES = {
    1: {
        "theme_name": "Território & Comunidade",
        "primary_hex": "#0F2A44",
        "secondary_hex": "#007A8C",
        "secondary_dark_hex": "#005A68",
        "accent_hex": "#C86D3B",
        "soft_hex": "#E8F4F6",
        "pale_hex": "#F7FAFB",
        "table_hi_hex": "#D6E8EC",
        "illustration": ILLUS_DIR / "ponto-01-extensao.jpg",
        "diagram": DIAG_DIR / "diagram-ponto-01.png",
        "diagram_insert_after": 5,
        "diagram_slide": {
            "kind": "diagram_visual",
            "section": "ESQUEMA INTEGRATIVO · PPC IO/FURG",
            "title": "Arco de Maguerez articulado à trilha EGA I–IV",
            "caption": "Fluxo da Metodologia da Problematização (Arco de Maguerez) conectando as 210h de Extensão em Gestão Ambiental I a IV à realidade socioambiental de Rio Grande/RS.",
            "notes": "[23–28 min] Apresentar visualmente o Arco de Maguerez conectado às quatro disciplinas (EGA I–IV) do PPC 2023 da FURG, reforçando o movimento ação–reflexão–ação no quadro branco.",
        },
    },
    2: {
        "theme_name": "Semente & Diálogo Crítico",
        "primary_hex": "#14362B",
        "secondary_hex": "#1E7A5F",
        "secondary_dark_hex": "#155945",
        "accent_hex": "#C49234",
        "soft_hex": "#E8F4EF",
        "pale_hex": "#F6FAF8",
        "table_hi_hex": "#D5EBE1",
        "illustration": ILLUS_DIR / "ponto-02-educacao-ambiental.jpg",
        "diagram": DIAG_DIR / "diagram-ponto-02.png",
        "diagram_insert_after": 4,
        "diagram_slide": {
            "kind": "diagram_visual",
            "section": "MAPA CONCEITUAL · EDUCAÇÃO AMBIENTAL",
            "title": "As 3 Macrotendências da EA e sua atuação nos 3 setores",
            "caption": "Síntese comparativa das macrotendências Conservacionista, Pragmática e Crítica (Layrargues & Lima, 2014) articuladas aos espaços público, privado e do terceiro setor.",
            "notes": "[14–19 min] Explorar as diferenças entre EA Conservacionista, Pragmática e Crítica — destacando por que a tradição da FURG (PPGEA) e a IN IBAMA 02/2012 privilegiam a abordagem crítica.",
        },
    },
    3: {
        "theme_name": "Cidadania & Ágora Ambiental",
        "primary_hex": "#192A51",
        "secondary_hex": "#0E7490",
        "secondary_dark_hex": "#0B556B",
        "accent_hex": "#D97706",
        "soft_hex": "#ECF3F9",
        "pale_hex": "#F7F9FC",
        "table_hi_hex": "#DAE7F4",
        "illustration": ILLUS_DIR / "ponto-03-politicas-sustentaveis.jpg",
        "diagram": DIAG_DIR / "diagram-ponto-03.png",
        "diagram_insert_after": 4,
        "diagram_slide": {
            "kind": "diagram_visual",
            "section": "CICLO DE POLÍTICAS PÚBLICAS · EPGA",
            "title": "Inserção da Educação Ambiental no ciclo das políticas públicas",
            "caption": "A Educação no Processo de Gestão Ambiental (Quintas) atua da formação de agenda ao controle social, qualificando conflitos e enraizando práticas sustentáveis.",
            "notes": "[15–20 min] Explicar o ciclo contínuo em 4 etapas: agenda, formulação participativa, implementação sustentável e controle social em conselhos e comitês.",
        },
    },
    4: {
        "theme_name": "Governança Integrada",
        "primary_hex": "#0E2439",
        "secondary_hex": "#1D5B79",
        "secondary_dark_hex": "#134057",
        "accent_hex": "#B88C3A",
        "soft_hex": "#EBF2F7",
        "pale_hex": "#F7FAFC",
        "table_hi_hex": "#D8E6F0",
        "illustration": ILLUS_DIR / "ponto-04-gestao-setores.jpg",
        "diagram": DIAG_DIR / "diagram-ponto-04.png",
        "diagram_insert_after": 4,
        "diagram_slide": {
            "kind": "diagram_visual",
            "section": "ARQUITETURA INSTITUCIONAL · 3 SETORES",
            "title": "Governança Multissetorial e Evolução Empresarial (Barbieri)",
            "caption": "Articulação entre Estado (SISNAMA/LC 140), Mercado (evolução de Controle → Prevenção → Estratégia) e Terceiro Setor na gestão territorial integrada.",
            "notes": "[16–21 min] Conectar o triângulo de governança aos três estágios evolutivos de Barbieri (2016), mostrando como os setores se complementam no litoral sul gaúcho.",
        },
    },
    5: {
        "theme_name": "Instrumentos, SIG & Rigor Legal",
        "primary_hex": "#1A2634",
        "secondary_hex": "#0284C7",
        "secondary_dark_hex": "#0369A1",
        "accent_hex": "#C27832",
        "soft_hex": "#EAF3FA",
        "pale_hex": "#F6FAFD",
        "table_hi_hex": "#D6E8F6",
        "illustration": ILLUS_DIR / "ponto-05-ferramentas-legais.jpg",
        "diagram": DIAG_DIR / "diagram-ponto-05.png",
        "diagram_insert_after": 4,
        "diagram_slide": {
            "kind": "diagram_visual",
            "section": "FERRAMENTAL TÉCNICO-LEGAL · PNMA & ISO",
            "title": "Licenciamento Trifásico (CONAMA 237/97) e Ciclo PDCA (ISO 14001)",
            "caption": "Convergência entre o comando-e-controle público (LP → LI → LO + EIA/RIMA) e os sistemas voluntários de melhoria contínua (NBR ISO 14001:2015).",
            "notes": "[18–23 min] Percorrer as fases LP, LI e LO e contrastá-las com o ciclo PDCA da ISO 14001:2015, destacando a diferença entre aspecto (causa) e impacto (efeito).",
        },
    },
    6: {
        "theme_name": "Mediação & Justiça Socioambiental",
        "primary_hex": "#241E38",
        "secondary_hex": "#0F6B7A",
        "secondary_dark_hex": "#0A4F5B",
        "accent_hex": "#C96A2B",
        "soft_hex": "#F1EFF7",
        "pale_hex": "#F8F7FB",
        "table_hi_hex": "#E3DFF0",
        "illustration": ILLUS_DIR / "ponto-06-conflitos-mediacao.jpg",
        "diagram": DIAG_DIR / "diagram-ponto-06.png",
        "diagram_insert_after": 4,
        "diagram_slide": {
            "kind": "diagram_visual",
            "section": "DIAGNÓSTICO E RESOLUÇÃO DE CONFLITOS",
            "title": "Tipologia dos conflitos e espectro de gestão (Negociação → Judicial)",
            "caption": "Articulação entre a tipologia de Zhouri & Laschefski (2010) e a escada de métodos de resolução, priorizando autonomia, diálogo simétrico e justiça ambiental.",
            "notes": "[17–22 min] Mostrar como classificar conflitos (distributivos, espaciais, territoriais) e escolher o instrumento adequado — da negociação e mediação até o TAC com o Ministério Público.",
        },
    },
    7: {
        "theme_name": "Ecologia de Saberes & Lagoa dos Patos",
        "primary_hex": "#102E37",
        "secondary_hex": "#0D7A72",
        "secondary_dark_hex": "#095B55",
        "accent_hex": "#C7933B",
        "soft_hex": "#E9F5F3",
        "pale_hex": "#F5FAF9",
        "table_hi_hex": "#D5ECE8",
        "illustration": ILLUS_DIR / "ponto-07-saberes-tradicionais.jpg",
        "diagram": DIAG_DIR / "diagram-ponto-07.png",
        "diagram_insert_after": 4,
        "diagram_slide": {
            "kind": "diagram_visual",
            "section": "EPISTEMOLOGIA & COGESTÃO COSTEIRA",
            "title": "Ciência Pós-Normal (Funtowicz & Ravetz) e Diálogo de Saberes",
            "caption": "Diante de altas incertezas sistêmicas e valores em disputa, a cogestão costeira exige a 'comunidade estendida de pares' unindo oceanografia e saber tradicional.",
            "notes": "[18–23 min] Explicar o diagrama da Ciência Pós-Normal e conectá-lo diretamente à cogestão pesqueira da Lagoa dos Patos (Fórum da Lagoa dos Patos e Lei nº 13.123/2015).",
        },
    },
    8: {
        "theme_name": "Sistemas Socioecológicos & Resiliência",
        "primary_hex": "#1F2925",
        "secondary_hex": "#176B6B",
        "secondary_dark_hex": "#104F4F",
        "accent_hex": "#C67B35",
        "soft_hex": "#EFECE6",
        "pale_hex": "#F8F6F2",
        "table_hi_hex": "#E1DDD4",
        "illustration": ILLUS_DIR / "ponto-08-comunidades-impactos.jpg",
        "diagram": DIAG_DIR / "diagram-ponto-08.png",
        "diagram_insert_after": 4,
        "diagram_slide": {
            "kind": "diagram_visual",
            "section": "DIAGNÓSTICO INTEGRADO · FPEIR / DPSIR",
            "title": "Modelo FPEIR (DPSIR) e Soluções Baseadas na Natureza na Zona Sul",
            "caption": "Cadeia causal Forças Motrizes → Pressões → Estado → Impactos → Respostas aplicada ao estuário, banhados, dunas, saneamento e resiliência climática.",
            "notes": "[18–23 min] Percorrer o fluxo FPEIR/DPSIR aplicado às inundações da Lagoa dos Patos e ao déficit de saneamento, destacando o papel protetor de banhados, dunas e manejo conservacionista do solo.",
        },
    },
    9: {
        "theme_name": "Transição Energética Justa",
        "primary_hex": "#0E1F38",
        "secondary_hex": "#027A94",
        "secondary_dark_hex": "#025A6E",
        "accent_hex": "#D99116",
        "soft_hex": "#E9F4FA",
        "pale_hex": "#F5F9FC",
        "table_hi_hex": "#D5EAF5",
        "illustration": ILLUS_DIR / "ponto-09-energia-transicao.jpg",
        "diagram": DIAG_DIR / "diagram-ponto-09.png",
        "diagram_insert_after": 3,
        "diagram_slide": {
            "kind": "diagram_visual",
            "section": "PANORAMA ENERGÉTICO BRASILEIRO · EPE / BEN",
            "title": "Matriz Energética Total vs. Matriz Elétrica Brasileira",
            "caption": "Enquanto a matriz elétrica alcança ~89% de fontes renováveis, a matriz energética total (~49%) ainda reflete forte dependência de combustíveis fósseis nos transportes.",
            "notes": "[12–17 min] Explicar com dados reais (EPE/BEN) a diferença entre matriz energética e elétrica e conectar aos desafios do RS: transição justa do carvão em Candiota e eólica offshore + H2V no Porto do Rio Grande.",
        },
    },
}


def get_theme(ponto_num: int) -> dict:
    raw = TOPIC_THEMES[ponto_num]
    return {
        **raw,
        "primary": _rgb(raw["primary_hex"]),
        "secondary": _rgb(raw["secondary_hex"]),
        "secondary_dark": _rgb(raw["secondary_dark_hex"]),
        "accent": _rgb(raw["accent_hex"]),
        "soft": _rgb(raw["soft_hex"]),
        "pale": _rgb(raw["pale_hex"]),
        "table_hi": _rgb(raw["table_hi_hex"]),
    }

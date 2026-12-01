#!/usr/bin/env python3
"""Gera 18 arquivos MP3 em português brasileiro (vozes neurais via edge-tts + ffmpeg)
para a Plataforma de Estudos IO/FURG (Edital nº 21/2026):
  - 9 Podcasts Comentados em dupla (Marina: pt-BR-FranciscaNeural & Lucas: pt-BR-AntonioNeural)
  - 9 Áudio-Aulas Guiadas solo (Marina: pt-BR-FranciscaNeural)

Também exporta `generatedAudio.json` com duração exata, capítulos e transcrição
sincronizada por segundo para uso no player mobile-first.
"""

import asyncio
import json
import subprocess
import tempfile
from pathlib import Path
import edge_tts

BASE_DIR = Path(__file__).resolve().parent.parent
AUDIO_OUT_DIR = BASE_DIR / "plataforma-estudos" / "public" / "assets" / "audio"
JSON_OUT_PATH = BASE_DIR / "plataforma-estudos" / "src" / "data" / "generatedAudio.json"

VOICE_MARINA = "pt-BR-FranciscaNeural"
VOICE_LUCAS = "pt-BR-AntonioNeural"

EPISODES = [
    {
        "ponto": 1,
        "podcast_title": "Extensão Universitária na Prática: do Assistencialismo ao Arco de Maguerez",
        "podcast_subtitle": "Diálogo sobre PPC IO/FURG (EGA I–IV), Paulo Freire, Forproex e territorialidade costeira",
        "aula_title": "Áudio-Aula Ponto 01 · Extensão na Formação em Gestão Ambiental",
        "aula_subtitle": "Revisão falada na ordem da aula de 45 min: diretrizes, Arco de Maguerez e estudo de caso",
        "podcast_turns": [
            ("Marina", "Abertura & Contexto", "Olá, Júlia! Bem-vinda ao primeiro episódio do nosso podcast preparatório para o Instituto de Oceanografia da FURG. Hoje o papo é sobre o Ponto um: o papel da extensão na formação do profissional de Gestão Ambiental."),
            ("Lucas", "Por que este Ponto cai tanto?", "Esse ponto é a alma do curso superior de tecnologia em Gestão Ambiental da FURG, Marina! Diferente de cursos puramente teóricos, o projeto pedagógico do IO coloca quatro disciplinas obrigatórias de Extensão em Gestão Ambiental — EGA um, dois, três e quatro — além da resolução nacional que exige dez por cento da carga horária em extensão."),
            ("Marina", "Paulo Freire & Forproex", "Exato! E logo na abertura da aula didática vale cravar a distinção clássica do livro Extensão ou Comunicação, de Paulo Freire. Extensão não é levar pacote pronto para uma comunidade passiva. É interação dialógica, com troca horizontal entre o saber acadêmico e o saber territorial."),
            ("Lucas", "As 5 diretrizes do Forproex", "Perfeito! E para a banca ver domínio conceitual, vale citar as cinco diretrizes do Forproex: interação dialógica, interdisciplinaridade e interprofissionalidade, indissociabilidade entre ensino, pesquisa e extensão, impacto na formação do estudante e impacto e transformação social."),
            ("Marina", "O trunfo do Arco de Maguerez", "E qual é a metodologia que amarra tudo isso em sala de aula? O Arco de Maguerez! São cinco etapas bem visuais para desenhar no quadro: observação da realidade, levantamento de pontos-chave, teorização, hipóteses de solução e aplicação à realidade. Ele conecta perfeitamente a trilha EGA um a EGA quatro."),
            ("Lucas", "Caso real em Rio Grande", "Trazendo para a nossa realidade aqui em Rio Grande: imagine estudantes de EGA atuando junto a catadores ou moradores do entorno dos canais e da Lagoa dos Patos. Eles saem do diagnóstico participativo de resíduos e drenagem, teorizam com a Política Nacional de Resíduos Sólidos e constroem soluções reais com a comunidade."),
            ("Marina", "Dica de ouro para a Banca", "Para brilhar diante da banca da Portaria 3876, lembre de valorizar a indissociabilidade com pesquisa e ensino, e mostre como a sua vivência prática em saneamento e ciências ambientais potencializa projetos extensionistas na Zona Sul do Rio Grande do Sul. Excelente revisão!"),
        ],
        "aula_sections": [
            ("Bloco 1 · Abertura e Marco Legal (0–10 min)", "Ponto um: o papel da extensão na formação do profissional de Gestão Ambiental. Comece situando a extensão no tripé constitucional do artigo 207 da Constituição Federal e na Resolução do Conselho Nacional de Educação número sete de 2018, que estabelece a curricularização mínima de dez por cento da carga horária em atividades extensionistas."),
            ("Bloco 2 · Fundamentos: Paulo Freire e Forproex (10–20 min)", "Contraste o modelo assistencialista e difusionista com a extensão comunicativa proposta por Paulo Freire. Apresente as cinco diretrizes da Política Nacional de Extensão Universitária do Forproex: interação dialógica, interdisciplinaridade, indissociabilidade ensino-pesquisa-extensão, impacto formativo e transformação social."),
            ("Bloco 3 · Arquitetura no PPC IO/FURG e Arco de Maguerez (20–32 min)", "Mostre como o curso de Gestão Ambiental da FURG operacionaliza isso na trilha EGA um a EGA quatro. Explique as cinco etapas do Arco de Maguerez: observação da realidade, pontos-chave, teorização, hipóteses de solução e aplicação à realidade."),
            ("Bloco 4 · Estudo de Caso e Encerramento (32–45 min)", "Conduza a oficina diagnóstica sobre resíduos e saneamento em bairros costeiros de Rio Grande. Encerre sintetizando que a extensão forma um gestor ambiental tecnicamente rigoroso, ético e comprometido com o território costeiro."),
        ],
    },
    {
        "ponto": 2,
        "podcast_title": "Educação Ambiental Crítica nos Três Setores: Muito Além do Lixo Reciclado",
        "podcast_subtitle": "PNEA (Lei 9.795/99), Macrotendências de Layrargues & Lima e atuação público, privado e 3º setor",
        "aula_title": "Áudio-Aula Ponto 02 · Educação Ambiental nos Três Setores",
        "aula_subtitle": "Revisão objetiva de PNEA, correntes da EA e aplicação no setor público, empresas e ONGs",
        "podcast_turns": [
            ("Marina", "Abertura do Episódio", "Bem-vinda ao episódio dois, Júlia! Vamos conversar sobre o Ponto dois: Educação Ambiental e sua aplicação nos setores público, privado e terceiro setor."),
            ("Lucas", "O erro mais comum em concursos", "Sabe o que diferencia uma aula mediana de uma aula nota dez nesse ponto, Marina? Não reduzir a Educação Ambiental a separar tampinha ou plantar muda! A Lei 9.795 de 1999, a PNEA, define a Educação Ambiental como processo permanente, crítico e transversal — tanto no ensino formal quanto no não formal."),
            ("Marina", "As 3 macrotendências de Layrargues e Lima", "Isso mesmo! E aqui entra uma referência que a banca de Educação Ambiental adora: Philippe Layrargues e Gustavo Lima, com as três macrotendências político-pedagógicas. A conservacionista, focada na natureza intocada e afetividade; a pragmática, voltada ao consumo sustentável e reciclagem de mercado; e a crítica, que questiona causas estruturais, desigualdades e conflitos socioambientais."),
            ("Lucas", "Como a EA funciona nos 3 setores?", "Olha que legal como isso se desdobra nos três setores: no setor público, temos políticas municipais de EA, unidades de conservação, comitês de bacia e secretarias de meio ambiente. No setor privado, a EA aparece como condicionante obrigatória do licenciamento ambiental, em programas de gestão ambiental corporativa e na capacitação de trabalhadores."),
            ("Marina", "O papel do Terceiro Setor", "E no terceiro setor — ONGs, cooperativas de catadores, colônias de pescadores e movimentos socioambientais — a Educação Ambiental atua com forte enraizamento comunitário, educação popular e controle social, muitas vezes suprindo lacunas do Estado e tensionando empresas."),
            ("Lucas", "Cuidado com o greenwashing", "Um ponto forte para levantar na sua exposição é o risco de greenwashing no setor privado: quando uma empresa usa oficinas pontuais só como marketing, sem alterar seus processos produtivos. O gestor ambiental formado no IO/FURG precisa desenhar programas com indicadores reais e participação social."),
            ("Marina", "Fechamento estratégico", "Feche mostrando o caso do licenciamento portuário e industrial em Rio Grande, articulando prefeitura, setor portuário e associações de pescadores. Essa leitura crítica e aplicada conquista a banca!"),
        ],
        "aula_sections": [
            ("Bloco 1 · Marco Legal: PNEA e Tratado de EA (0–10 min)", "Ponto dois: Educação Ambiental nos setores público, privado e terceiro setor. Inicie pelos marcos históricos de Estocolmo, Tbilisi e Rio 92, consolidados no Brasil pela Lei 9.795 de 1999 — a Política Nacional de Educação Ambiental — e pelo ProNEA."),
            ("Bloco 2 · Macrotendências de Layrargues e Lima (10–20 min)", "Diferencie claramente as três macrotendências da Educação Ambiental: conservacionista, pragmática e crítica. Destaque por que o tecnólogo em Gestão Ambiental precisa superar a visão puramente comportamentalista e incorporar justiça socioambiental."),
            ("Bloco 3 · Aplicação nos Três Setores (20–34 min)", "Compare objetivos, instrumentos, financiamento e limites da EA no setor público, no setor privado — incluindo condicionantes de licenciamento e ISO 14001 — e no terceiro setor, ressaltando redes comunitárias e controle social."),
            ("Bloco 4 · Caso Costeiro e Síntese (34–45 min)", "Aplique uma matriz comparativa a um projeto de EA no entorno do Porto do Rio Grande. Conclua destacando que a EA crítica conecta responsabilidade técnica, transparência e cidadania."),
        ],
    },
    {
        "ponto": 3,
        "podcast_title": "EA na Gestão Pública: Políticas, Participação e Solução de Conflitos",
        "podcast_subtitle": "Educação no Processo de Gestão Ambiental (Quintas), ciclo de políticas públicas e governança",
        "aula_title": "Áudio-Aula Ponto 03 · EA, Políticas Públicas e Sustentabilidade",
        "aula_subtitle": "Revisão estruturada de EPGA, conselhos participativos e mitigação de conflitos",
        "podcast_turns": [
            ("Marina", "Abertura do Ponto 03", "Chegamos ao Ponto três, Júlia! O tema conecta diretamente Educação Ambiental, políticas públicas, mitigação de conflitos socioambientais e construção da sustentabilidade."),
            ("Lucas", "O conceito-chave de José Silva Quintas", "Aqui existe um autor indispensável no Brasil e muito respeitado na FURG: José Silva Quintas, com a Educação no Processo de Gestão Ambiental, a chamada EPGA. Para Quintas, gerir o ambiente é sempre um ato político, porque decide quem ganha acesso aos recursos e quem arca com os danos."),
            ("Marina", "EA em todas as fases da política pública", "Exatamente! Muita gente acha que Educação Ambiental só entra no final, para comunicar uma lei pronta. Não! Na EPGA, a EA participa de todo o ciclo de políticas públicas: formação da agenda, formulação, tomada de decisão em conselhos e audiências, implementação e avaliação participativa."),
            ("Lucas", "Conselhos e Comitês na prática", "E quais arenas concretas o estudante precisa dominar? Conselhos municipais de meio ambiente como o COMDEMA, comitês de bacia hidrográfica previstos na Política Nacional de Recursos Hídricos, conselhos gestores de unidades de conservação e o Gerenciamento Costeiro integrado."),
            ("Marina", "Mitigando conflitos com participação qualificada", "Quando a comunidade só é chamada em audiência pública de última hora, sem entender a linguagem técnica do EIA-RIMA, o conflito explode. A Educação Ambiental crítica qualifica a participação social, traduz dados técnicos em linguagem acessível e fortalece o controle social antes que o dano ocorra."),
            ("Lucas", "Sustentabilidade multidimensional", "Também vale reforçar as dimensões da sustentabilidade de Ignacy Sachs: ecológica, social, econômica, espacial e cultural. Não há política sustentável sem equidade territorial."),
            ("Marina", "Dica final para a aula", "Traga como estudo de caso o planejamento de zonas de amortecimento ou o zoneamento costeiro da Região Sul do RS. Mostrar como a EA transforma conflito latente em pacto de governança vai deixar sua aula super consistente!"),
        ],
        "aula_sections": [
            ("Bloco 1 · Gestão Ambiental como Ato Político (0–10 min)", "Ponto três: Educação Ambiental nas políticas públicas, mitigação de conflitos e sustentabilidade. Abra com o conceito de Educação no Processo de Gestão Ambiental de José Silva Quintas, explicando a distribuição desigual de riscos e benefícios ambientais."),
            ("Bloco 2 · Ciclo de Políticas Públicas e Espaços Participativos (10–22 min)", "Mostre a atuação da EA nas cinco etapas do ciclo de políticas públicas: agenda, formulação, decisão, implementação e avaliação. Conecte aos espaços colegiados: COMDEMA, comitês de bacia, conselhos de unidades de conservação e audiências públicas."),
            ("Bloco 3 · Conflitos Socioambientais e Sustentabilidade (22–34 min)", "Explique como a EA crítica reduz assimetrias de informação em licenciamentos e fortalece as cinco dimensões da sustentabilidade segundo Ignacy Sachs, alinhadas aos Objetivos de Desenvolvimento Sustentável."),
            ("Bloco 4 · Simulação Participativa e Fechamento (34–45 min)", "Proponha uma rodada rápida simulando um conselho gestor frente a um conflito de uso costeiro. Feche reafirmando a EA como instrumento estruturante de políticas públicas democráticas."),
        ],
    },
    {
        "ponto": 4,
        "podcast_title": "Gestão Ambiental nos Três Setores: Estado, Empresas e Sociedade Civil",
        "podcast_subtitle": "SISNAMA, 3 estágios de Barbieri, ESG real vs. cosmético e cogestão territorial",
        "aula_title": "Áudio-Aula Ponto 04 · Gestão Ambiental nos Setores Público, Privado e 3º Setor",
        "aula_subtitle": "Síntese comparativa da governança ambiental multissetorial e atuação do tecnólogo",
        "podcast_turns": [
            ("Marina", "Abertura do Bloco B", "Entramos no Bloco B com o Ponto quatro! Hoje vamos destrinchar a Gestão Ambiental e sua aplicação nos setores público, privado e terceiro setor."),
            ("Lucas", "Triângulo de governança ambiental", "O segredo desse ponto é mostrar que nenhum setor dá conta da crise socioambiental sozinho. A gestão ambiental moderna funciona como um triângulo: o Estado regula, fiscaliza e planeja; o setor privado inova, previne impactos e internaliza custos; e o terceiro setor monitora, mobiliza comunidades e executa projetos de base."),
            ("Marina", "Setor Público e o SISNAMA", "No setor público, o estudante precisa dominar a Lei 6.938 de 1981 — a Política Nacional do Meio Ambiente — e a estrutura do SISNAMA, além da Lei Complementar 140 de 2011, que define as competências de licenciamento entre União, Estados e Municípios."),
            ("Lucas", "Os 3 estágios empresariais de Barbieri", "Já no setor privado, a referência clássica obrigatória é José Carlos Barbieri! Ele mostra a evolução das empresas em três abordagens: primeiro o controle da poluição — reativo, só no fim de tubo; segundo a prevenção da poluição — produção mais limpa e ecoeficiência; e terceiro a abordagem estratégica — onde a sustentabilidade guia modelos de negócio, economia circular e metas ESG auditáveis."),
            ("Marina", "Terceiro Setor e cogestão", "E no terceiro setor? Temos ONGs, institutos de conservação, cooperativas de reciclagem e associações de pescadores. Eles atuam em redes de monitoramento cidadão, restauração ecológica, advocacy e parcerias via marco regulatório das organizações da sociedade civil."),
            ("Lucas", "Conexão direta com o Porto do Rio Grande", "No estuário da Lagoa dos Patos, essa interação é diária: FEPAM e IBAMA licenciando, autoridade portuária e indústrias operando sistemas de gestão ambiental, e organizações locais acompanhando qualidade da água e impactos na pesca."),
            ("Marina", "Dica de ouro para a banca", "Feche destacando o perfil do tecnólogo em Gestão Ambiental do IO/FURG: um profissional versátil, capaz de transitar entre secretarias municipais, consultorias corporativas e projetos socioambientais com ética e base científica."),
        ],
        "aula_sections": [
            ("Bloco 1 · Conceito e Evolução da Gestão Ambiental (0–10 min)", "Ponto quatro: Gestão Ambiental nos setores público, privado e terceiro setor. Contextualize a gestão ambiental como conjunto de diretrizes, políticas e práticas voltadas à compatibilização entre atividades humanas e suporte ecológico."),
            ("Bloco 2 · Setor Público: PNMA, SISNAMA e LC 140/2011 (10–20 min)", "Apresente os órgãos do SISNAMA — CONAMA, MMA, IBAMA, ICMBio, FEPAM e secretarias municipais — e os instrumentos de comando e controle, planejamento territorial e instrumentos econômicos."),
            ("Bloco 3 · Setor Privado (Barbieri) e Terceiro Setor (20–33 min)", "Detalhe os três estágios de Barbieri — controle da poluição, prevenção e gestão estratégica com SGA e ESG — e contraste com o papel do terceiro setor em governança participativa, conservação e economia solidária."),
            ("Bloco 4 · Estudo de Caso Multissetorial e Síntese (33–45 min)", "Analise um arranjo de governança no complexo portuário-estuarino de Rio Grande. Encerre reforçando a integração dos três setores como chave para a sustentabilidade regional."),
        ],
    },
    {
        "ponto": 5,
        "podcast_title": "Ferramentas Técnicas e Legais: Licenciamento, EIA-RIMA, ISO 14001 e SIG",
        "podcast_subtitle": "Art. 9º da PNMA, licenciamento trifásico LP-LI-LO, ciclo PDCA e geotecnologias",
        "aula_title": "Áudio-Aula Ponto 05 · Ferramentas Técnicas e Legais na Gestão Ambiental",
        "aula_subtitle": "Revisão estruturada de instrumentos da PNMA, AIA, ISO 14001 e monitoramento",
        "podcast_turns": [
            ("Marina", "Abertura do Ponto 05", "Olá, Júlia! Vamos ao Ponto cinco: ferramentas técnicas e legais na gestão ambiental. Esse é um dos temas mais técnicos e aplicados de toda a prova!"),
            ("Lucas", "A caixa de ferramentas do gestor ambiental", "E justamente por ter muita sigla e norma, o segredo na aula é organizar tudo com clareza didática. Uma ótima divisão é separar instrumentos legais de comando e controle de um lado, e ferramentas técnicas voluntárias e de suporte à decisão do outro."),
            ("Marina", "Artigo 9º da PNMA e Licenciamento Trifásico", "Nos instrumentos legais, o coração está no artigo nono da Lei 6.938 de 1981: padrões de qualidade ambiental, zoneamento, Avaliação de Impacto Ambiental e o licenciamento trifásico. Vale desenhar a sequência clássica: Licença Prévia avalia viabilidade locacional e ambiental; Licença de Instalação autoriza a obra; e Licença de Operação libera o funcionamento após verificar todas as condicionantes."),
            ("Lucas", "EIA-RIMA segundo Luis Enrique Sánchez", "E quando o empreendimento tem potencial de significativa degradação ambiental — conforme a Resolução CONAMA número um de 1986 — exige-se EIA e RIMA. Citar Luis Enrique Sánchez mostra profundidade: Avaliação de Impacto Ambiental não é mero documento cartorial, mas um processo preventivo com diagnóstico, prognóstico, medidas mitigadoras e monitoramento."),
            ("Marina", "ISO 14001, Ciclo PDCA e ACV", "Do lado técnico-gerencial, brilham o Sistema de Gestão Ambiental da norma NBR ISO 14001 versão 2015 — estruturado no ciclo PDCA de planejar, fazer, checar e agir —, as auditorias ambientais, a Avaliação do Ciclo de Vida e a Produção Mais Limpa."),
            ("Lucas", "Geotecnologias e Saneamento", "E aqui você pode conectar com a sua própria formação em Saneamento Ambiental e Ciências Ambientais: monitoramento físico-químico da água, sensoriamento remoto e Sistemas de Informação Geográfica para cruzar áreas de preservação permanente com áreas de risco."),
            ("Marina", "Fechamento certeiro", "No encerramento, mostre na prática como licenciamento, SIG e ISO 14001 se complementam num empreendimento costeiro licenciado pela FEPAM no Rio Grande do Sul. A banca vai adorar essa articulação!"),
        ],
        "aula_sections": [
            ("Bloco 1 · Panorama dos Instrumentos da PNMA (0–10 min)", "Ponto cinco: ferramentas técnicas e legais na gestão ambiental. Apresente os instrumentos do artigo nono da Lei 6.938 de 1981, articulando comando e controle, planejamento territorial e instrumentos econômicos."),
            ("Bloco 2 · Licenciamento Trifásico e AIA/EIA-RIMA (10–22 min)", "Explique as etapas de Licença Prévia, Licença de Instalação e Licença de Operação, à luz da Resolução CONAMA 237 de 1997 e da Lei Complementar 140 de 2011. Detalhe a lógica preventiva da Avaliação de Impacto Ambiental segundo Sánchez."),
            ("Bloco 3 · Ferramentas Técnicas: ISO 14001, Auditoria, ACV e SIG (22–34 min)", "Demonstre o ciclo PDCA na ISO 14001:2015, o papel das auditorias de conformidade, a Avaliação do Ciclo de Vida e o uso de geoprocessamento e indicadores de monitoramento ambiental."),
            ("Bloco 4 · Aplicação Prática e Encerramento (34–45 min)", "Conduza um estudo de caso de licenciamento costeiro identificando enquadramento legal, estudo ambiental exigido e programa de monitoramento. Encerre integrando rigor legal e eficiência técnica."),
        ],
    },
    {
        "ponto": 6,
        "podcast_title": "Conflitos Socioambientais e Mediação: Transformando Tensões em Pactos",
        "podcast_subtitle": "Acselrad, Zhouri & Laschefski, injustiça ambiental, escada de resolução e TAC",
        "aula_title": "Áudio-Aula Ponto 06 · Gestão de Conflitos Socioambientais",
        "aula_subtitle": "Revisão falada sobre origem, tipologia, mapeamento de atores e mediação de conflitos",
        "podcast_turns": [
            ("Marina", "Abertura do Ponto 06", "Bem-vinda ao episódio seis, Júlia! Hoje o debate é quente e super atual: Gestão de Conflitos Socioambientais."),
            ("Lucas", "Conflito não é só falta de diálogo", "Esse é o primeiro alerta conceitual para abrir a aula com autoridade! Segundo Henri Acselrad, conflitos socioambientais não são meros mal-entendidos de comunicação: eles nascem da disputa desigual pela apropriação material e simbólica dos recursos naturais e pela exposição desproporcional de grupos vulneráveis aos riscos — o que chamamos de injustiça ambiental."),
            ("Marina", "A tipologia de Zhouri e Laschefski", "E para classificar os conflitos de forma super didática, temos Andréa Zhouri e Klemens Laschefski, que propõem três tipos: conflitos distributivos, pelo acesso desigual a água, terra ou pescado; conflitos espaciais, quando impactos como poluição ou ruído ultrapassam fronteiras; e conflitos territoriais, quando grandes projetos chocam-se com modos de vida de comunidades tradicionais."),
            ("Lucas", "Ferramentas de diagnóstico de conflitos", "Como o gestor ambiental analisa um conflito antes de intervir? Usando ferramentas visuais: mapeamento de atores sociais por poder e interesse, linha do tempo do conflito e árvore de problemas diferenciando causas estruturais, posições aparentes e interesses reais."),
            ("Marina", "A escada de resolução de conflitos", "Depois do diagnóstico, apresentamos os métodos de resolução: negociação direta, conciliação, mediação — onde um terceiro imparcial facilita a construção de acordos sem impor decisão —, arbitragem, Termos de Ajustamento de Conduta junto ao Ministério Público e, em último caso, judicialização."),
            ("Lucas", "Limites éticos da mediação", "Atenção a um ponto crítico que diferencia candidatos de alto nível: mediação só é justa quando se enfrentam assimetrias de poder e informação. Sem assessoria técnica independente e transparência de dados, o acordo vira apenas legitimação do lado mais forte."),
            ("Marina", "Caso da Zona Costeira", "Contextualize com a disputa entre dragagem portuária, pesca artesanal e conservação no Estuário da Lagoa dos Patos. Mostre como o gestor atua como ponte técnica qualificada e ética!"),
        ],
        "aula_sections": [
            ("Bloco 1 · Conceito de Conflito e Injustiça Ambiental (0–10 min)", "Ponto seis: gestão de conflitos socioambientais. Inicie com Henri Acselrad, diferenciando conflitos socioambientais de simples desacordos administrativos e apresentando os conceitos de justiça ambiental e racismo ambiental."),
            ("Bloco 2 · Tipologia de Zhouri e Laschefski (10–19 min)", "Apresente os três tipos de conflitos socioambientais: distributivos, espaciais e territoriais, ilustrando cada um com exemplos da realidade costeira e rural brasileira."),
            ("Bloco 3 · Mapeamento de Atores e Métodos de Resolução (19–33 min)", "Explique o mapeamento de atores, interesses versus posições, e a escada de resolução: negociação, mediação, conciliação, arbitragem, TAC do Ministério Público e via judicial, destacando condições éticas contra assimetrias de poder."),
            ("Bloco 4 · Dinâmica de Mediação e Síntese (33–45 min)", "Simule uma mesa de diálogo entre porto, pescadores e órgão ambiental no estuário da Lagoa dos Patos. Encerre reforçando o papel do gestor na construção de governança justa e transparente."),
        ],
    },
    {
        "ponto": 7,
        "podcast_title": "Ciência Pós-Normal e Saberes Tradicionais na Lagoa dos Patos",
        "podcast_subtitle": "Funtowicz & Ravetz, Diegues, Berkes, Diálogo de Saberes e cogestão pesqueira (Fórum da Lagoa)",
        "aula_title": "Áudio-Aula Ponto 07 · Informação Científica e Conhecimentos Tradicionais",
        "aula_subtitle": "Revisão estruturada de epistemologia ambiental, TEK, ciência cidadã e cogestão",
        "podcast_turns": [
            ("Marina", "Abertura do Bloco C", "Chegamos ao Bloco C, Júlia! O Ponto sete é apaixonante para o Instituto de Oceanografia da FURG: a integração entre informação científica e conhecimentos tradicionais na Gestão Ambiental."),
            ("Lucas", "Por que só a ciência clássica não basta?", "Aqui entra um conceito brilhante de Silvio Funtowicz e Jerome Ravetz: a Ciência Pós-Normal! Quando os fatos são incertos, há disputa de valores, os riscos são altos e as decisões são urgentes — como nas mudanças climáticas e na pesca costeira — precisamos ampliar a comunidade de pares, incluindo quem vive no território."),
            ("Marina", "Diegues, Berkes e o Conhecimento Ecológico Tradicional", "Perfeito! E junto a isso citamos Antônio Carlos Diegues e Fikret Berkes sobre o Conhecimento Ecológico Tradicional, o TEK. Ele não é folclore nem achismo: é um conjunto cumulativo de práticas, saberes e crenças sobre ecossistemas, transmitido entre gerações por observação empírica contínua."),
            ("Lucas", "Diálogo de Saberes sem hierarquia", "Enrique Leff e Boaventura de Sousa Santos reforçam a ideia de Diálogo de Saberes e Ecologia de Saberes. Integrar não significa traduzir e subordinar o conhecimento local à ciência acadêmica, nem romantizar o saber tradicional — significa reconhecer complementaridades e validar ambos com respeito ético."),
            ("Marina", "O exemplo histórico da própria FURG!", "E olha o caso mais poderoso para encantar a banca do IO/FURG: o Fórum da Lagoa dos Patos! Ali, pesquisadores da oceanografia, gestores do IBAMA e pescadores artesanais construíram regras compartilhadas de ordenamento pesqueiro, defeso do camarão-rosa e manejo da tainha, unindo dados oceanográficos e saber etnoecológico."),
            ("Lucas", "Marcos legais de proteção", "Não esqueça de citar a Convenção 169 da OIT sobre consulta livre, prévia e informada, a Política Nacional de Povos e Comunidades Tradicionais e a Lei da Biodiversidade 13.123 de 2015 sobre repartição de benefícios."),
            ("Marina", "Encerramento marcante", "Mostre ainda ferramentas práticas como mapeamento participativo, etnozoneamento e monitoramento cidadão. Esse ponto conversa diretamente com a identidade científica do Instituto de Oceanografia!"),
        ],
        "aula_sections": [
            ("Bloco 1 · Ciência Pós-Normal e Limites da Tecnocracia (0–10 min)", "Ponto sete: integração entre informação científica e conhecimentos tradicionais na gestão ambiental. Abra com a Ciência Pós-Normal de Funtowicz e Ravetz e a necessidade de comunidade ampliada de pares em problemas socioambientais complexos."),
            ("Bloco 2 · Conhecimento Ecológico Tradicional e Diálogo de Saberes (10–21 min)", "Conceitue Conhecimento Ecológico Tradicional segundo Berkes e Diegues, articulando com o Diálogo de Saberes de Enrique Leff e os marcos legais da Convenção 169 da OIT e do Decreto 6.040 de 2007."),
            ("Bloco 3 · Metodologias de Integração e Cogestão (21–33 min)", "Apresente ferramentas operacionais: cartografia social, etnoecologia, ciência cidadã e cogestão adaptativa de recursos naturais, destacando o protagonismo do Fórum da Lagoa dos Patos."),
            ("Bloco 4 · Caso Estuarino e Fechamento (33–45 min)", "Discuta o manejo integrado da pesca artesanal de camarão-rosa e tainha na Lagoa dos Patos. Conclua enfatizando que o diálogo respeitoso entre ciência e saberes tradicionais gera decisões mais legítimas e eficazes."),
        ],
    },
    {
        "ponto": 8,
        "podcast_title": "Comunidades, Impactos e Clima: Sistemas Socioecológicos na Zona Sul do RS",
        "podcast_subtitle": "Modelo FPEIR/DPSIR, Serviços Ecossistêmicos, vulnerabilidade costeira e Soluções baseadas na Natureza",
        "aula_title": "Áudio-Aula Ponto 08 · Comunidades, Atividades Econômicas e Impactos",
        "aula_subtitle": "Revisão falada de FPEIR/DPSIR, matriz produtiva costeira e adaptação climática",
        "podcast_turns": [
            ("Marina", "Abertura do Ponto 08", "Olá, Júlia! No episódio oito vamos conectar comunidades humanas, atividades econômicas e impactos ambientais, com olhar especial para a vulnerabilidade climática do Rio Grande do Sul."),
            ("Lucas", "Sistemas Socioecológicos e o modelo FPEIR", "A chave conceitual desse ponto é abandonar a separação entre natureza e sociedade. Trabalhamos com Sistemas Socioecológicos acoplados! E para organizar a análise causal de forma cristalina, usamos o modelo FPEIR — ou DPSIR em inglês: Força Motriz, Pressão, Estado, Impacto e Resposta."),
            ("Marina", "Serviços Ecossistêmicos na ponta da língua", "Exato! Quando uma atividade altera o Estado do ecossistema, ela afeta diretamente os Serviços Ecossistêmicos classificados pela Avaliação Ecossistêmica do Milênio: provisão — como água e pescado; regulação — como retenção de cheias por banhados e proteção de dunas; suporte — ciclagem de nutrientes; e culturais — identidade e lazer."),
            ("Lucas", "Mosaico produtivo da Zona Sul do RS", "Olha a riqueza territorial de Rio Grande e entorno para ilustrar na aula: rizicultura irrigada e silvicultura na planície costeira, polo portuário e naval, pesca artesanal e expansão urbana sobre dunas e banhados. Cada atividade gera empregos e renda, mas também pressões cumulativas sobre solos, recursos hídricos e biodiversidade."),
            ("Marina", "A lição das enchentes de 2024 no RS", "E impossível falar de impactos e comunidades no Rio Grande do Sul sem conectar com os eventos climáticos extremos — como as inundações históricas de maio de 2024 na bacia da Lagoa dos Patos. Ali ficou evidente que vulnerabilidade não é só natural: depende de exposição física, infraestrutura de saneamento e desigualdade social."),
            ("Lucas", "Soluções baseadas na Natureza", "Para fechar no campo das Respostas do modelo FPEIR, destaque a adaptação baseada em ecossistemas e Soluções baseadas na Natureza: restaurar banhados, preservar cordões de dunas e adotar infraestrutura verde urbana reduz danos com menor custo e múltiplos cobenefícios."),
            ("Marina", "Dica final para a Banca", "Traga a matriz FPEIR aplicada à Planície Costeira Gaúcha e conecte com saneamento e drenagem urbana. Essa visão sistêmica e territorializada eleva muito a qualidade da sua aula!"),
        ],
        "aula_sections": [
            ("Bloco 1 · Sistemas Socioecológicos e Serviços Ecossistêmicos (0–10 min)", "Ponto oito: relações entre comunidades, atividades econômicas e impactos ambientais. Apresente o conceito de sistemas socioecológicos acoplados e as quatro categorias de serviços ecossistêmicos."),
            ("Bloco 2 · Modelo Analítico FPEIR/DPSIR (10–21 min)", "Explique passo a passo a cadeia Força Motriz, Pressão, Estado, Impacto e Resposta, mostrando como ela transforma diagnósticos ambientais fragmentados em bases para tomada de decisão."),
            ("Bloco 3 · Atividades Produtivas e Eventos Extremos no RS (21–34 min)", "Analise as pressões cumulativas de agricultura, indústria, porto, pesca e urbanização na Planície Costeira e na bacia da Lagoa dos Patos, conectando vulnerabilidade socioambiental e enchentes extremas."),
            ("Bloco 4 · Soluções baseadas na Natureza e Encerramento (34–45 min)", "Construa com a turma uma matriz FPEIR propondo respostas baseadas em restauração de banhados, dunas e saneamento resiliente. Feche destacando o gestor como articulador de territórios sustentáveis."),
        ],
    },
    {
        "ponto": 9,
        "podcast_title": "Energia, Matriz Brasileira e Transição Justa: Eólica, Solar e Hidrogênio Verde",
        "podcast_subtitle": "Matriz energética vs. elétrica (EPE/BEN), impactos das fontes renováveis e horizonte offshore no RS",
        "aula_title": "Áudio-Aula Ponto 09 · Energia: Produção, Consumo e Impactos Ambientais",
        "aula_subtitle": "Revisão falada de matrizes energéticas, eficiência, impactos e transição justa",
        "podcast_turns": [
            ("Marina", "Abertura do Episódio Final", "Chegamos ao nono e último episódio, Júlia! Ponto nove: Energia — produção, consumo e impactos ambientais. Um tema estratégico, especialmente no Rio Grande do Sul."),
            ("Lucas", "A pegadinha clássica: Energética vs. Elétrica", "Logo de cara, garanta esse acerto conceitual na aula: Matriz Energética Total não é a mesma coisa que Matriz Elétrica! Segundo o Balanço Energético Nacional da EPE, a matriz energética brasileira — que inclui transportes e indústria — tem cerca de quarenta e nove por cento de fontes renováveis, muito acima da média mundial de quinze por cento. Já a matriz elétrica brasileira chega perto de oitenta e nove por cento de renováveis!"),
            ("Marina", "O impacto invisível das fontes renováveis", "E aqui vem o olhar crítico do gestor ambiental: renovável não significa impacto zero! Grandes hidrelétricas alagam ecossistemas, deslocam populações e emitem metano; parques eólicos podem gerar ruído, alteração paisagística e colisão de avifauna; usinas solares demandam mineração e gestão de resíduos de painéis no fim da vida útil; e biocombustíveis pressionam uso do solo e água."),
            ("Lucas", "Eficiência energética e lado do consumo", "Além da produção, o título do ponto pede atenção ao consumo! A energia mais limpa que existe é aquela que deixamos de desperdiçar. Vale citar eficiência energética — programas como PROCEL e etiquetagem —, geração distribuída, mobilidade sustentável e o princípio do consumo responsável."),
            ("Marina", "Rio Grande e a fronteira do Hidrogênio Verde", "Olha a conexão local matadora: o litoral do Rio Grande do Sul concentra alguns dos melhores ventos do país — como os parques de Osório, Chuí e Santa Vitória do Palmar — e o Porto do Rio Grande está no centro dos projetos de eólica offshore e hubs de Hidrogênio Verde no Brasil!"),
            ("Lucas", "Transição Energética Justa", "E qual é o papel do tecnólogo em Gestão Ambiental do IO/FURG nesse cenário? Garantir uma Transição Energética Justa: fazer Planejamento Espacial Marinho para compatibilizar turbinas offshore com rotas de pesca artesanal, corredores de aves e mamíferos marinhos, além de exigir EIA-RIMA rigoroso."),
            ("Marina", "Parabéns pela maratona dos 9 Pontos!", "Com esses nove pontos na ponta da língua, domínio de tempo e exemplos concretos do território costeiro gaúcho, você chega fortíssima para a Prova Didática. Conte com esses áudios sempre que quiser revisar!"),
        ],
        "aula_sections": [
            ("Bloco 1 · Matriz Energética vs. Matriz Elétrica (0–10 min)", "Ponto nove: energia, produção, consumo e impactos ambientais. Diferencie claramente matriz energética total — cerca de quarenta e nove por cento renovável no Brasil — e matriz elétrica — cerca de oitenta e nove por cento renovável — com dados do Balanço Energético Nacional da EPE."),
            ("Bloco 2 · Impactos Socioambientais das Fontes de Energia (10–22 min)", "Compare impactos no ciclo de vida de fontes fósseis e renováveis: emissões de gases de efeito estufa, alagamento por hidrelétricas, uso do solo por biomassa, avifauna e ruído em eólicas e descarte de painéis solares e baterias."),
            ("Bloco 3 · Consumo, Eficiência e Transição Justa (22–34 min)", "Aborde o lado da demanda com eficiência energética, PROCEL, geração distribuída e conceito de Transição Energética Justa — combatendo a pobreza energética e evitando novas zonas de sacrifício."),
            ("Bloco 4 · Eólica Offshore, Hidrogênio Verde no RS e Síntese (34–45 min)", "Discuta o caso dos projetos de eólica offshore e hidrogênio verde no litoral gaúcho e no Porto do Rio Grande, articulando Planejamento Espacial Marinho, pesca e licenciamento. Encerre integrando descarbonização e justiça socioambiental."),
        ],
    },
]


def _probe_duration(path: Path) -> float:
    out = subprocess.check_output(
        [
            "ffprobe",
            "-v",
            "error",
            "-show_entries",
            "format=duration",
            "-of",
            "default=noprint_wrappers=1:nokey=1",
            str(path),
        ],
        text=True,
    ).strip()
    return float(out)


async def _synth_segment(text: str, voice: str, out_mp3: Path, rate: str = "+4%"):
    communicate = edge_tts.Communicate(text=text, voice=voice, rate=rate)
    await communicate.save(str(out_mp3))


def _make_silence(out_mp3: Path, duration_sec: float = 0.38):
    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-loglevel",
            "error",
            "-f",
            "lavfi",
            "-i",
            "anullsrc=r=24000:cl=mono",
            "-t",
            f"{duration_sec:.2f}",
            "-c:a",
            "libmp3lame",
            "-b:a",
            "48k",
            str(out_mp3),
        ],
        check=True,
    )


def _concat_and_encode(segment_paths: list[Path], final_mp3: Path):
    with tempfile.NamedTemporaryFile("w", suffix=".txt", delete=False) as lst:
        for p in segment_paths:
            lst.write(f"file '{p.as_posix()}'\n")
        list_path = Path(lst.name)
    try:
        subprocess.run(
            [
                "ffmpeg",
                "-y",
                "-loglevel",
                "error",
                "-f",
                "concat",
                "-safe",
                "0",
                "-i",
                str(list_path),
                "-ar",
                "24000",
                "-ac",
                "1",
                "-c:a",
                "libmp3lame",
                "-b:a",
                "48k",
                str(final_mp3),
            ],
            check=True,
        )
    finally:
        list_path.unlink(missing_ok=True)


async def build_episode(ep: dict, tmp_dir: Path, pause_mp3: Path, pause_dur: float) -> list[dict]:
    ponto = ep["ponto"]
    results = []

    # 1. Podcast Comentado (2 vozes)
    pod_file = AUDIO_OUT_DIR / f"podcast-ponto-{ponto:02d}.mp3"
    pod_segs = []
    pod_transcript = []
    pod_chapters = []
    cursor = 0.0

    for idx, (speaker, chapter_label, text) in enumerate(ep["podcast_turns"]):
        voice = VOICE_MARINA if speaker == "Marina" else VOICE_LUCAS
        seg_path = tmp_dir / f"p{ponto:02d}_pod_{idx:02d}.mp3"
        await _synth_segment(text, voice, seg_path, rate="+5%")
        dur = _probe_duration(seg_path)
        start_sec = round(cursor, 2)
        end_sec = round(cursor + dur, 2)

        pod_chapters.append({"title": chapter_label, "startSec": start_sec, "speaker": speaker})
        pod_transcript.append({
            "speaker": f"Prof.ª Marina" if speaker == "Marina" else "Prof. Lucas",
            "role": "host-a" if speaker == "Marina" else "host-b",
            "chapter": chapter_label,
            "text": text,
            "startSec": start_sec,
            "endSec": end_sec,
        })
        pod_segs.append(seg_path)
        cursor += dur
        if idx < len(ep["podcast_turns"]) - 1:
            pod_segs.append(pause_mp3)
            cursor += pause_dur

    _concat_and_encode(pod_segs, pod_file)
    pod_total = round(_probe_duration(pod_file), 1)
    results.append({
        "id": f"podcast-ponto-{ponto:02d}",
        "topicId": f"ponto-{ponto:02d}",
        "pontoNumber": ponto,
        "format": "podcast",
        "title": ep["podcast_title"],
        "subtitle": ep["podcast_subtitle"],
        "hosts": "Prof.ª Marina & Prof. Lucas (Podcast Comentado)",
        "audioUrl": f"/assets/audio/{pod_file.name}",
        "durationSec": pod_total,
        "chapters": pod_chapters,
        "transcript": pod_transcript,
    })

    # 2. Áudio-Aula Guiada (solo)
    aula_file = AUDIO_OUT_DIR / f"audioaula-ponto-{ponto:02d}.mp3"
    aula_segs = []
    aula_transcript = []
    aula_chapters = []
    cursor = 0.0

    for idx, (chapter_label, text) in enumerate(ep["aula_sections"]):
        seg_path = tmp_dir / f"p{ponto:02d}_aula_{idx:02d}.mp3"
        await _synth_segment(text, VOICE_MARINA, seg_path, rate="+3%")
        dur = _probe_duration(seg_path)
        start_sec = round(cursor, 2)
        end_sec = round(cursor + dur, 2)

        aula_chapters.append({"title": chapter_label, "startSec": start_sec, "speaker": "Narração"})
        aula_transcript.append({
            "speaker": "Áudio-Aula · Roteiro",
            "role": "narrator",
            "chapter": chapter_label,
            "text": text,
            "startSec": start_sec,
            "endSec": end_sec,
        })
        aula_segs.append(seg_path)
        cursor += dur
        if idx < len(ep["aula_sections"]) - 1:
            aula_segs.append(pause_mp3)
            cursor += pause_dur

    _concat_and_encode(aula_segs, aula_file)
    aula_total = round(_probe_duration(aula_file), 1)
    results.append({
        "id": f"audioaula-ponto-{ponto:02d}",
        "topicId": f"ponto-{ponto:02d}",
        "pontoNumber": ponto,
        "format": "audioaula",
        "title": ep["aula_title"],
        "subtitle": ep["aula_subtitle"],
        "hosts": "Narração Guiada · Estrutura da Prova (45 min)",
        "audioUrl": f"/assets/audio/{aula_file.name}",
        "durationSec": aula_total,
        "chapters": aula_chapters,
        "transcript": aula_transcript,
    })

    print(
        f"  Ponto {ponto:02d} OK -> Podcast {pod_total:.0f}s ({pod_file.stat().st_size//1024} KB) | "
        f"Áudio-Aula {aula_total:.0f}s ({aula_file.stat().st_size//1024} KB)"
    )
    return results


async def main():
    AUDIO_OUT_DIR.mkdir(parents=True, exist_ok=True)
    all_tracks = []
    with tempfile.TemporaryDirectory() as tmp:
        tmp_dir = Path(tmp)
        pause_mp3 = tmp_dir / "pause.mp3"
        _make_silence(pause_mp3, 0.40)
        pause_dur = _probe_duration(pause_mp3)

        # Generate in batches of 3 episodes concurrently for speed without overloading TTS
        for i in range(0, len(EPISODES), 3):
            batch = EPISODES[i : i + 3]
            batch_res = await asyncio.gather(
                *(build_episode(ep, tmp_dir, pause_mp3, pause_dur) for ep in batch)
            )
            for tracks in batch_res:
                all_tracks.extend(tracks)

    all_tracks.sort(key=lambda x: (x["pontoNumber"], 0 if x["format"] == "podcast" else 1))
    JSON_OUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    JSON_OUT_PATH.write_text(json.dumps(all_tracks, ensure_ascii=False, indent=2), encoding="utf-8")

    total_kb = sum(f.stat().st_size for f in AUDIO_OUT_DIR.glob("*.mp3")) // 1024
    total_mins = sum(t["durationSec"] for t in all_tracks) / 60
    print(f"\nGenerated {len(all_tracks)} MP3 tracks ({total_mins:.1f} min total, {total_kb/1024:.2f} MB) -> {JSON_OUT_PATH}")


if __name__ == "__main__":
    asyncio.run(main())

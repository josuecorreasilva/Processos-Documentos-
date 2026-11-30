import type { Flashcard, QuizQuestion } from '../types';

export interface TopicExtras {
  flashcards: Flashcard[];
  quiz: QuizQuestion[];
}

export const TOPIC_EXTRAS: Record<string, TopicExtras> = {
  'ponto-01': {
    flashcards: [
      {
        id: 'p1-f1',
        tag: 'Marco Legal',
        front: 'Qual o percentual mínimo de extensão curricular exigido na graduação e quais normas regem a curricularização na FURG?',
        back: 'Mínimo de 10% da carga horária total (PNE Lei nº 13.005/2014 Meta 12.7 e Res. CNE/CES nº 7/2018). Na FURG: IN PROEXC/FURG nº 01/2022 e Res. COEPEA/FURG nº 23/2023 (PPC TGA), que instituiu EGA I a IV (210h).',
      },
      {
        id: 'p1-f2',
        tag: 'Paulo Freire',
        front: 'Qual a crítica central de Paulo Freire em "Extensão ou Comunicação?" (2013)?',
        back: 'Freire critica o termo "extensão" no sentido de transmissão vertical, assistencialista ou invasão cultural. Propõe a comunicação dialógica horizontal, em que universidade e comunidade constroem conhecimento juntas (práxis: ação–reflexão–ação).',
      },
      {
        id: 'p1-f3',
        tag: 'FORPROEX',
        front: 'Quais são as 5 Diretrizes da Política Nacional de Extensão Universitária (FORPROEX)?',
        back: '1) Interação Dialógica; 2) Interdisciplinaridade e Interprofissionalidade; 3) Indissociabilidade Ensino–Pesquisa–Extensão (Art. 207 CF/88); 4) Impacto na Formação do Estudante; 5) Impacto e Transformação Social.',
      },
      {
        id: 'p1-f4',
        tag: 'Metodologia',
        front: 'Quais são as 5 etapas do Arco de Maguerez e como elas se articulam às disciplinas EGA I–IV?',
        back: '1) Observação da realidade (EGA I); 2) Pontos-chave (EGA I/II); 3) Teorização (EGA II); 4) Hipóteses de solução / planejamento (EGA II/III); 5) Aplicação à realidade e devolução social (EGA III/IV).',
      },
      {
        id: 'p1-f5',
        tag: 'Modalidades',
        front: 'Quais são as 5 modalidades de ações de extensão definidas pela IN PROEXC/FURG nº 01/2022?',
        back: 'Programas, Projetos, Cursos e Oficinas, Eventos e Prestação de Serviços em Extensão (sempre com protagonismo estudantil e interação com a comunidade externa).',
      },
      {
        id: 'p1-f6',
        tag: 'Diagnóstico',
        front: 'Cite 4 ferramentas de Diagnóstico Participativo (Geilfus) úteis em Gestão Ambiental.',
        back: 'Caminhada transversal (transecto), mapeamento participativo / cartografia social, árvore de problemas, matriz FOFA/SWOT comunitária e calendário sazonal.',
      },
    ],
    quiz: [
      {
        id: 'p1-q1',
        question: 'No PPC de Tecnologia em Gestão Ambiental da FURG (Res. COEPEA nº 23/2023), qual metodologia estrutura a progressão das disciplinas Extensão em Gestão Ambiental I a IV?',
        options: [
          'Transferência tecnológica linear baseada em palestras expositivas.',
          'Metodologia da Problematização (Arco de Maguerez), integrando diagnóstico, teorização, hipóteses e aplicação à realidade.',
          'Auditoria ISO 14001 exclusiva em empresas portuárias.',
          'Estágio observacional sem devolução à comunidade parceira.',
        ],
        correctIndex: 1,
        explanation: 'O PPC 2023 do CST em Gestão Ambiental adota explicitamente o Arco de Maguerez (Observação → Pontos-chave → Teorização → Hipóteses de solução → Aplicação à realidade) ao longo das 210h de EGA I a IV.',
        bancaTip: 'As Profas. Ana Clara Justi e Roberta Pohren integram o NDE do curso — citar a Res. COEPEA 23/2023 e o Arco de Maguerez mostra domínio direto do PPC.',
      },
      {
        id: 'p1-q2',
        question: 'Segundo a Resolução CNE/CES nº 7/2018 e o PNE (Meta 12.7), a curricularização da extensão nos cursos de graduação deve corresponder a:',
        options: [
          'No mínimo 5% da carga horária total, apenas em eventos científicos internos.',
          'No mínimo 10% do total de créditos curriculares exigidos para a graduação.',
          'Exatamente 20% da carga horária, substituindo o Trabalho de Conclusão de Curso.',
          'Atividade optativa extracurricular sem registro no histórico escolar.',
        ],
        correctIndex: 1,
        explanation: 'A Meta 12.7 do PNE e a Res. CNE/CES nº 7/2018 fixam o mínimo de 10% da carga horária curricular total em programas e projetos de extensão voltados prioritariamente a áreas de grande pertinência social.',
      },
      {
        id: 'p1-q3',
        question: 'Qual característica distingue um projeto de extensão dialógico (Freire / FORPROEX) de uma ação assistencialista?',
        options: [
          'Dispensa fundamentação científica para privilegiar opiniões informais.',
          'Define demandas "de gabinete" na universidade antes de ouvir o território.',
          'Constrói diagnóstico, prioridades e soluções em coparticipação com a comunidade, prevendo devolução social e transformação mútua.',
          'Foca apenas na coleta de amostras para publicação de artigos sem retorno local.',
        ],
        correctIndex: 2,
        explanation: 'A interação dialógica exige pactuação horizontal das demandas, valorização dos saberes locais e devolução social dos resultados.',
      },
      {
        id: 'p1-q4',
        question: 'No sistema de avaliação das disciplinas de Extensão em Gestão Ambiental (Apto / Não-Apto), qual estratégia é mais coerente com a literatura extensionista?',
        options: [
          'Prova escrita única de múltipla escolha ao final do semestre.',
          'Avaliação processual e formativa com diário de campo/portfólio, rubrica de participação dialógica, qualidade técnica do diagnóstico e devolução comunitária.',
          'Apenas lista de presença em palestras magnas.',
          'Avaliação exclusiva pelo orientador sem participação dos estudantes ou parceiros.',
        ],
        correctIndex: 1,
        explanation: 'Avaliar extensão requer indicadores de processo, resultado e impacto formativo/socioambiental, combinando portfólio, autoavaliação e retorno comunitário.',
      },
    ],
  },

  'ponto-02': {
    flashcards: [
      {
        id: 'p2-f1',
        tag: 'Legislação',
        front: 'Quais são os princípios fundamentais da PNEA (Lei nº 9.795/1999)?',
        back: 'Enfoque humanista, holístico, democrático e participativo; concepção do meio ambiente em sua totalidade (interdependência natural, socioeconômica e cultural); pluralismo de ideias; vinculação entre ética, educação, trabalho e práticas sociais; abordagem articulada das questões locais, regionais, nacionais e globais.',
      },
      {
        id: 'p2-f2',
        tag: 'Macrotendências',
        front: 'Quais são as 3 macrotendências político-pedagógicas da EA segundo Layrargues & Lima (2014)?',
        back: '1) Conservacionista (foco afetivo/ecológico sem questionar causas sociais); 2) Pragmática (foco comportamental/individual, reciclagem e economia verde de mercado); 3) Crítica (problematiza desigualdades, relações de poder, conflitos e justiça socioambiental).',
      },
      {
        id: 'p2-f3',
        tag: 'EA na Gestão Pública',
        front: 'Qual o marco da EA no licenciamento ambiental federal e como a EA atua na gestão pública?',
        back: 'IN IBAMA nº 02/2012 (Programas de Educação Ambiental — PEA no licenciamento) + ProNEA + CIEAs/Comitês de Bacia. Possibilidades: controle social, políticas públicas. Limites: descontinuidade administrativa, falta de orçamento e burocracia.',
      },
      {
        id: 'p2-f4',
        tag: 'EA no Setor Privado',
        front: 'Quais são os principais limites e possibilidades da EA no setor privado?',
        back: 'Possibilidades: capilaridade com trabalhadores/cadeia produtiva, condicionantes de licenciamento (PEA), ISO 14001 (competência e conscientização), redução de passivos. Limites: risco de greenwashing, instrumentalização mercadológica e foco estritamente comportamental.',
      },
      {
        id: 'p2-f5',
        tag: 'Terceiro Setor',
        front: 'Qual o papel estratégico (e os limites) das ONGs, associações e coletivos na EA?',
        back: 'Possibilidades: proximidade comunitária, agilidade, advocacy, formação de lideranças e educação popular (ex.: NEMA em Rio Grande). Limites: dependência de editais/financiadores, descontinuidade de recursos e baixa escala institucional.',
      },
      {
        id: 'p2-f6',
        tag: 'Tradição FURG',
        front: 'Por que a FURG é referência nacional em Educação Ambiental Crítica?',
        back: 'Abriga um dos programas de pós-graduação pioneiros do Brasil (PPGEA/FURG) e o Núcleo de Educação e Monitoramento Ambiental (NEMA), consolidando a EA crítica e transformadora voltada à gestão ambiental pública e costeira (Loureiro; Quintas).',
      },
    ],
    quiz: [
      {
        id: 'p2-q1',
        question: 'Segundo Layrargues & Lima (2014), qual macrotendência de Educação Ambiental problematiza as raízes socioeconômicas da crise ecológica e as assimetrias de poder?',
        options: [
          'Macrotendência Conservacionista.',
          'Macrotendência Pragmática.',
          'Macrotendência Crítica (ou Emancipatória / Transformadora).',
          'Macrotendência Tecnicista Neutra.',
        ],
        correctIndex: 2,
        explanation: 'A macrotendência crítica (Loureiro, Layrargues, Quintas) recusa a culpabilização individual isolada e conecta EA à democracia, conflitos socioambientais e justiça ambiental.',
        bancaTip: 'Diferenciar EA Conservacionista, Pragmática e Crítica é praticamente obrigatório numa banca da FURG!',
      },
      {
        id: 'p2-q2',
        question: 'A Instrução Normativa IBAMA nº 02/2012 estabelece diretrizes para:',
        options: [
          'Apenas projetos escolares de hortas comunitárias no Ensino Fundamental.',
          'Programas de Educação Ambiental (PEA) como medida mitigadora e compensatória obrigatória no licenciamento ambiental federal.',
          'Certificação voluntária de carbono neutro para bancos privados.',
          'Substituição de audiências públicas por campanhas publicitárias.',
        ],
        correctIndex: 1,
        explanation: 'A IN IBAMA nº 02/2012 consolidou a EA crítica no licenciamento ambiental, garantindo participação informada dos grupos sociais vulnerabilizados pelos empreendimentos.',
      },
      {
        id: 'p2-q3',
        question: 'Qual é um risco recorrente ("limite") da Educação Ambiental no setor privado quando desconectada da participação social?',
        options: [
          'Excesso de fiscalização comunitária sobre a diretoria.',
          'Greenwashing e reducionismo comportamental (foco em gestos individuais sem alterar impactos estruturais do processo produtivo).',
          'Obrigatoriedade de eliminar a ISO 14001.',
          'Proibição legal de capacitar colaboradores terceirizados.',
        ],
        correctIndex: 1,
        explanation: 'Sem governança transparente e indicadores reais de impacto, ações empresariais de EA podem virar marketing verde (greenwashing) sem transformação dos processos produtivos.',
      },
      {
        id: 'p2-q4',
        question: 'De acordo com a Lei nº 9.795/1999 (PNEA), a Educação Ambiental na educação formal deve ser implementada:',
        options: [
          'Como disciplina isolada obrigatória exclusivamente na graduação em Biologia.',
          'De forma integrada, contínua e permanente em todos os níveis e modalidades de ensino (transversalidade), não devendo ser implantada como disciplina específica na educação básica.',
          'Somente em escolas privadas com laboratório ambiental.',
          'Apenas durante a Semana do Meio Ambiente.',
        ],
        correctIndex: 1,
        explanation: 'O Art. 10 da PNEA determina prática educativa integrada, contínua e permanente em todos os níveis e modalidades, vedando reduzi-la a disciplina específica isolada no ensino básico.',
      },
    ],
  },

  'ponto-03': {
    flashcards: [
      {
        id: 'p3-f1',
        tag: 'Quintas (2009)',
        front: 'Como José Silva Quintas define a Educação no Processo de Gestão Ambiental (EPGA)?',
        back: 'Como prática político-pedagógica que cria condições para que os diferentes grupos sociais — especialmente os mais vulneráveis — participem de forma qualificada e simétrica das decisões sobre o uso e controle dos recursos ambientais.',
      },
      {
        id: 'p3-f2',
        tag: 'Políticas Públicas',
        front: 'Em quais etapas do ciclo de políticas públicas a EA atua?',
        back: 'Em todas: 1) Formação de agenda (visibilização de problemas); 2) Formulação participativa (planos de bacia, planos municipais de saneamento/EA); 3) Implementação (mobilização/formação); 4) Controle social e avaliação (conselhos, audiências, CIEAs).',
      },
      {
        id: 'p3-f3',
        tag: 'Conflitos',
        front: 'A EA tem papel de "apagar" conflitos socioambientais ou de qualificá-los?',
        back: 'Na perspectiva crítica, o conflito não é um defeito a ser silenciado, mas expressão de interesses desiguais sobre o território. A EA qualifica o conflito, reduz assimetrias de informação e empodera atores para negociação democrática.',
      },
      {
        id: 'p3-f4',
        tag: 'Práticas Sustentáveis',
        front: 'Por que a simples "transmissão de informação" falha na difusão de práticas sustentáveis?',
        back: 'Porque mudança cultural sustentável exige simultaneamente infraestrutura adequada, incentivo/política pública, pertencimento comunitário e aprendizagem situada — não basta panfletagem moralista ("ecologia do chuveiro").',
      },
      {
        id: 'p3-f5',
        tag: 'ProNEA & ODS',
        front: 'Qual a relação entre ProNEA, Agenda 2030 (ODS 4.7) e Políticas Municipais de EA?',
        back: 'O ProNEA operacionaliza a PNEA em escala federativa; o ODS 4.7 exige educação para o desenvolvimento sustentável e cidadania global até 2030; e os Programas Municipais de EA (PMEA) territorializam essas metas com orçamento e conselhos locais.',
      },
      {
        id: 'p3-f6',
        tag: 'Caso Regional',
        front: 'Como a EA atua na gestão de conflitos no Estuário da Lagoa dos Patos (Rio Grande)?',
        back: 'No Fórum da Lagoa dos Patos e nos PEAs do Complexo Portuário do Rio Grande, mediando saberes e direitos entre pescadores artesanais, atividade portuária/dragagem e órgãos ambientais (IBAMA/FEPAM).',
      },
    ],
    quiz: [
      {
        id: 'p3-q1',
        question: 'Na abordagem da Educação no Processo de Gestão Ambiental (Quintas / IBAMA), o papel central da EA diante de conflitos socioambientais é:',
        options: [
          'Convencer a população local a aceitar passivamente grandes empreendimentos.',
          'Qualificar a participação dos grupos vulnerabilizados, reduzindo assimetrias de informação e poder na tomada de decisão pública.',
          'Substituir o Ministério Público e o licenciamento ambiental.',
          'Evitar que o conflito seja discutido em conselhos de meio ambiente.',
        ],
        correctIndex: 1,
        explanation: 'A EPGA entende que a participação só é democrática quando os sujeitos afetados compreendem os dados técnicos, seus direitos e os espaços decisórios.',
      },
      {
        id: 'p3-q2',
        question: 'Qual combinação garante difusão duradoura de práticas sustentáveis (como compostagem, coleta seletiva solidária ou uso racional da água)?',
        options: [
          'Multas punitivas sem diálogo comunitário.',
          'Campanhas sazonais isoladas em redes sociais.',
          'Articulação entre processo educativo contínuo, infraestrutura/política pública de suporte e participação coletiva.',
          'Responsabilização exclusiva do consumidor individual.',
        ],
        correctIndex: 2,
        explanation: 'Práticas sustentáveis se enraízam quando a sensibilização crítica caminha junto com condições materiais, políticas públicas e protagonismo social.',
      },
      {
        id: 'p3-q3',
        question: 'No ciclo das políticas públicas ambientais, os Conselhos Municipais de Meio Ambiente (CONDEMA) e os Comitês de Bacia Hidrográfica representam:',
        options: [
          'Espaços colegiados de governança e controle social onde a EA fortalece a cidadania deliberativa.',
          'Órgãos exclusivamente consultivos formados apenas por empresas.',
          'Tribunais judiciais de última instância.',
          'Departamentos internos de marketing municipal.',
        ],
        correctIndex: 0,
        explanation: 'Conselhos e comitês são arenas institucionais estratégicas onde a EA capacita conselheiros e comunidades para incidência real nas políticas públicas.',
      },
      {
        id: 'p3-q4',
        question: 'O ODS 4 (Meta 4.7) da Agenda 2030 da ONU dialoga diretamente com a PNEA brasileira ao propor:',
        options: [
          'Privatização das unidades de conservação.',
          'Garantir que todos os estudantes adquiram conhecimentos e habilidades necessárias para promover o desenvolvimento sustentável, direitos humanos e cidadania global.',
          'Redução do ensino de ciências ambientais na escola básica.',
          'Foco exclusivo em tecnologias digitais sem dimensão ética.',
        ],
        correctIndex: 1,
        explanation: 'A Meta 4.7 reconhece a educação para a sustentabilidade e cidadania ativa como pilar transversal da Agenda 2030.',
      },
    ],
  },

  'ponto-04': {
    flashcards: [
      {
        id: 'p4-f1',
        tag: 'Conceito',
        front: 'Como se define Gestão Ambiental de forma abrangente (Barbieri; Philippi Jr.)?',
        back: 'Conjunto de diretrizes, políticas, práticas administrativas e operacionais — públicas, privadas ou da sociedade civil — destinadas a planejar, executar, monitorar e controlar atividades humanas para minimizar impactos negativos e potencializar benefícios socioambientais.',
      },
      {
        id: 'p4-f2',
        tag: 'SISNAMA',
        front: 'Qual a estrutura básica do SISNAMA (Lei nº 6.938/1981 — PNMA)?',
        back: 'Órgão Superior (Conselho de Governo), Consultivo e Deliberativo (CONAMA), Central (MMA), Executores (IBAMA e ICMBio), Seccionais (órgãos estaduais, ex.: FEPAM/SEMA-RS) e Locais (órgãos municipais, ex.: SMMA Rio Grande).',
      },
      {
        id: 'p4-f3',
        tag: 'Setor Privado',
        front: 'Quais são os 3 níveis evolutivos da gestão ambiental empresarial segundo Barbieri (2016)?',
        back: '1) Controle da poluição (reativo / fim-de-tubo, foco em cumprir lei); 2) Prevenção da poluição (produção mais limpa, ecoeficiência, redução na fonte); 3) Abordagem estratégica (SGA ISO 14001, ACV, economia circular, governança ESG integrada ao negócio).',
      },
      {
        id: 'p4-f4',
        tag: 'Terceiro Setor',
        front: 'Qual o papel específico do Terceiro Setor nos processos de Gestão Ambiental?',
        back: 'Atuação em rede sem fins lucrativos: monitoramento independente, gestão/cogestão de projetos de restauração e conservação, advocacy em conselhos, educação comunitária, certificação participativa e controle social do Estado e do mercado.',
      },
      {
        id: 'p4-f5',
        tag: 'Governança',
        front: 'O que caracteriza a Governança Ambiental Multissetorial (arranjos híbridos)?',
        back: 'Articulação sinérgica entre Estado (regulação e política pública), Mercado (inovação, financiamento e conformidade produtiva) e Terceiro Setor/Academia (controle social, ciência e legitimidade comunitária) — como nos Comitês de Bacia e no PNGC.',
      },
      {
        id: 'p4-f6',
        tag: 'Competências',
        front: 'Qual norma define a cooperação federativa entre União, Estados e Municípios na gestão ambiental?',
        back: 'Lei Complementar nº 140/2011 (regulamenta o Art. 23 da CF/88), definindo competências de licenciamento, fiscalização e atuação supletiva/subsidiária entre os entes federativos.',
      },
    ],
    quiz: [
      {
        id: 'p4-q1',
        question: 'Na classificação de Barbieri (2016), quando uma indústria substitui matéria-prima tóxica e redesenha processos para evitar a geração de resíduos na fonte, ela opera em qual estágio?',
        options: [
          'Controle da poluição ("fim-de-tubo").',
          'Prevenção da poluição (Produção mais Limpa / P+L).',
          'Negação regulatória.',
          'Compensação externa exclusiva.',
        ],
        correctIndex: 1,
        explanation: 'A prevenção da poluição atua na causa/processo produtivo (P+L e ecoeficiência), superando a abordagem puramente reativa de tratar resíduos já gerados ("fim-de-tubo").',
      },
      {
        id: 'p4-q2',
        question: 'Na estrutura do SISNAMA (Lei nº 6.938/1981), a FEPAM/RS e a Secretaria de Meio Ambiente de Rio Grande enquadram-se, respectivamente, como:',
        options: [
          'Órgão Central e Órgão Executor.',
          'Órgão Seccional (estadual) e Órgão Local (municipal).',
          'Órgão Consultivo e Órgão Superior.',
          'Entidades do Terceiro Setor sem poder de polícia.',
        ],
        correctIndex: 1,
        explanation: 'No SISNAMA, estados atuam como órgãos seccionais (FEPAM/SEMA-RS) e municípios como órgãos locais (SMMA), com competências cooperativas detalhadas pela LC nº 140/2011.',
      },
      {
        id: 'p4-q3',
        question: 'Qual é uma fragilidade típica da gestão ambiental pública municipal no Brasil?',
        options: [
          'Excesso de autonomia legislativa para revogar a Constituição Federal.',
          'Baixa capacidade técnica/orçamentária, descontinuidade política e dificuldade de fiscalização integrada.',
          'Impossibilidade legal de criar conselhos municipais.',
          'Vedação constitucional ao licenciamento de impacto local.',
        ],
        correctIndex: 1,
        explanation: 'Muitos municípios carecem de equipes multidisciplinares concursadas, sistemas de monitoramento e continuidade entre gestões, o que reforça a importância de consórcios e governança em rede.',
      },
      {
        id: 'p4-q4',
        question: 'O que torna a articulação entre setor público, privado e terceiro setor indispensável em territórios costeiros como Rio Grande?',
        options: [
          'Permite dispensar o licenciamento ambiental de atividades portuárias.',
          'Transfere toda a responsabilidade ambiental do Estado para ONGs.',
          'Problemas socioambientais complexos (estuário, drenagem, porto, pesca, clima) ultrapassam a capacidade isolada de um único setor e exigem governança integrada.',
          'Substitui a pesquisa científica universitária.',
        ],
        correctIndex: 2,
        explanation: 'A governança ambiental integrada combina poder regulatório público, capacidade operacional/financeira privada e legitimidade/controle social da sociedade civil e universidade.',
      },
    ],
  },

  'ponto-05': {
    flashcards: [
      {
        id: 'p5-f1',
        tag: 'PNMA Art. 9º',
        front: 'Cite 6 instrumentos clássicos da Política Nacional do Meio Ambiente (Art. 9º, Lei nº 6.938/1981).',
        back: 'Padrões de qualidade ambiental; Zoneamento Ambiental (ZEE); Avaliação de Impactos Ambientais (AIA); Licenciamento Ambiental; Incentivos à produção/tecnologias limpas; Criação de espaços territoriais protegidos (UCs); SINIMA; Cadastro Técnico Federal (CTF); Penalidades disciplinares/compensatórias.',
      },
      {
        id: 'p5-f2',
        tag: 'Licenciamento',
        front: 'Quais são as 3 licenças do licenciamento trifásico (CONAMA 237/1997) e o que cada uma atesta?',
        back: 'LP (Licença Prévia): viabilidade ambiental e localização na fase de planejamento; LI (Licença de Instalação): autoriza a implantação/obra conforme planos e medidas mitigadoras; LO (Licença de Operação): autoriza funcionamento após verificação do cumprimento das condicionantes.',
      },
      {
        id: 'p5-f3',
        tag: 'EIA / RIMA',
        front: 'Qual a diferença entre EIA e RIMA (Res. CONAMA nº 01/1986)?',
        back: 'O EIA (Estudo de Impacto Ambiental) é o documento técnico-científico aprofundado, multidisciplinar e completo. O RIMA (Relatório de Impacto Ambiental) traduz as conclusões do EIA em linguagem acessível e ilustrada para a sociedade e audiências públicas.',
      },
      {
        id: 'p5-f4',
        tag: 'ISO 14001',
        front: 'Qual ciclo lógico estrutura um Sistema de Gestão Ambiental conforme a NBR ISO 14001:2015?',
        back: 'Ciclo PDCA de melhoria contínua: Plan (contexto, política, aspectos/impactos, requisitos legais, objetivos), Do (recursos, competência, controle operacional, emergências), Check (monitoramento, auditoria interna, conformidade) e Act (análise crítica e ações corretivas).',
      },
      {
        id: 'p5-f5',
        tag: 'Ferramentas Técnicas',
        front: 'Quais ferramentas técnicas de suporte se destacam no setor privado e no monitoramento territorial?',
        back: 'SIG / Geoprocessamento e Sensoriamento Remoto; Avaliação do Ciclo de Vida (ACV — ISO 14040/14044); Inventário de GEE (GHG Protocol); Produção mais Limpa (P+L); Auditoria Ambiental; Relatórios ESG (GRI / IFRS S1-S2); Matrizes de Leopold/importância.',
      },
      {
        id: 'p5-f6',
        tag: 'Leis Setoriais',
        front: 'Quais leis federais complementam a PNMA em Recursos Hídricos, Resíduos, Crimes, UCs e Zona Costeira?',
        back: 'Águas: Lei nº 9.433/1997 (PNRH); Crimes: Lei nº 9.605/1998; UCs: Lei nº 9.985/2000 (SNUC); Resíduos: Lei nº 12.305/2010 (PNRS); Vegetação: Lei nº 12.651/2012 (Código Florestal); Zona Costeira: Lei nº 7.661/1988 (PNGC).',
      },
    ],
    quiz: [
      {
        id: 'p5-q1',
        question: 'Em qual fase do licenciamento ambiental trifásico (Res. CONAMA nº 237/1997) se avalia a concepção e a viabilidade locacional do empreendimento?',
        options: [
          'Licença de Operação (LO).',
          'Licença Prévia (LP).',
          'Licença de Instalação (LI).',
          'Auditoria pós-descomissionamento.',
        ],
        correctIndex: 1,
        explanation: 'A LP é concedida na fase preliminar do planejamento, aprovando localização e concepção e atestando a viabilidade ambiental (onde ocorre EIA/RIMA e audiência pública quando há significativa degradação).',
      },
      {
        id: 'p5-q2',
        question: 'Na gestão ambiental empresarial (NBR ISO 14001:2015), a diferença correta entre "aspecto ambiental" e "impacto ambiental" é:',
        options: [
          'São sinônimos absolutos usados para multas ambientais.',
          'Aspecto é a causa (elemento das atividades/produtos que interage com o meio ambiente); Impacto é o efeito/modificação resultante no meio ambiente.',
          'Impacto ocorre antes do aspecto ambiental.',
          'Aspecto se aplica apenas ao setor público e impacto ao setor privado.',
        ],
        correctIndex: 1,
        explanation: 'Relação causa–efeito clássica da ISO 14001: ex. emissão de efluente industrial sem tratamento (aspecto) → eutrofização/contaminação do corpo hídrico (impacto).',
        bancaTip: 'Dominar causa vs. efeito (Aspecto × Impacto) e a relação EIA/RIMA + PDCA impressiona pela precisão técnica.',
      },
      {
        id: 'p5-q3',
        question: 'Qual instrumento legal brasileiro institui a responsabilidade compartilhada pelo ciclo de vida dos produtos e a logística reversa?',
        options: [
          'Lei nº 9.985/2000 (SNUC).',
          'Lei nº 12.305/2010 (Política Nacional de Resíduos Sólidos — PNRS).',
          'Lei nº 7.661/1988 (PNGC).',
          'Lei nº 9.433/1997 (PNRH).',
        ],
        correctIndex: 1,
        explanation: 'A PNRS (Lei nº 12.305/2010) consagra a ordem de prioridade (não geração → redução → reutilização → reciclagem → tratamento → disposição final ambientalmente adequada) e a logística reversa.',
      },
      {
        id: 'p5-q4',
        question: 'Como o Terceiro Setor utiliza ferramentas técnicas e legais no controle socioambiental?',
        options: [
          'Apenas por meio de ações voluntárias sem base normativa.',
          'Ação Civil Pública (Lei nº 7.347/1985), Lei de Acesso à Informação (LAI), ciência cidadã, observatórios/mapas colaborativos e certificações socioambientais independentes.',
          'Expedindo Licenças de Operação no lugar do órgão estadual.',
          'Aplicando diretamente sanções penais da Lei de Crimes Ambientais.',
        ],
        correctIndex: 1,
        explanation: 'Associações constituídas há pelo menos 1 ano podem ajuizar Ação Civil Pública, exigir transparência via LAI e produzir monitoramento independente (ex.: MapBiomas, ciência cidadã).',
      },
    ],
  },

  'ponto-06': {
    flashcards: [
      {
        id: 'p6-f1',
        tag: 'Conceito',
        front: 'Como Acselrad (2004) e Zhouri & Laschefski (2010) conceituam os conflitos socioambientais?',
        back: 'São disputas envolvendo grupos sociais com modos distintos de apropriação, uso e significação do território e dos recursos naturais, marcadas por assimetrias de poder e distribuição desigual dos riscos e benefícios (injustiça/racismo ambiental).',
      },
      {
        id: 'p6-f2',
        tag: 'Tipologia',
        front: 'Quais são os 3 tipos de conflitos ambientais segundo Zhouri & Laschefski (2010)?',
        back: '1) Distributivos (desigualdade no acesso/uso de recursos, ex.: água, pescado); 2) Espaciais (efeitos externos de atividades que atingem territórios vizinhos, ex.: poluição atmosférica/hídrica); 3) Territoriais (sobreposição de projetos de desenvolvimento sobre modos de vida tradicionais).',
      },
      {
        id: 'p6-f3',
        tag: 'Justiça Ambiental',
        front: 'O que significa Injustiça Ambiental e Racismo Ambiental?',
        back: 'Fenômeno em que os danos ambientais, riscos climáticos e externalidades poluentes recaem desproporcionalmente sobre populações de baixa renda, comunidades tradicionais, periféricas e racializadas, enquanto os lucros se concentram em outros grupos.',
      },
      {
        id: 'p6-f4',
        tag: 'Métodos (RAD)',
        front: 'Diferencie Negociação, Mediação, Conciliação e Arbitragem / Via Judicial.',
        back: 'Negociação: diálogo direto entre partes; Mediação: terceiro imparcial facilita a comunicação para solução construída pelas partes (foco em vínculo duradouro); Conciliação: terceiro pode sugerir acordos pontuais; Via Judicial/TAC: decisão heterônoma ou termo com força de título executivo (MP).',
      },
      {
        id: 'p6-f5',
        tag: 'Consulta Prévia',
        front: 'O que garante a Convenção nº 169 da OIT (Decreto nº 10.088/2019)?',
        back: 'Direito à Consulta Livre, Prévia e Informada (CLPI) a povos indígenas, quilombolas e comunidades tradicionais antes de qualquer medida legislativa ou administrativa/empreendimento que possa afetar diretamente seus territórios e modos de vida.',
      },
      {
        id: 'p6-f6',
        tag: 'Análise de Atores',
        front: 'Qual o primeiro passo técnico de um gestor ambiental ao lidar com um conflito socioambiental?',
        back: 'Mapeamento de atores (stakeholders), interesses, posições, relações de poder, histórico do território e base técnico-jurídica — distinguindo "posições" (o que dizem querer) de "interesses/necessidades" subjacentes.',
      },
    ],
    quiz: [
      {
        id: 'p6-q1',
        question: 'Um conflito entre a expansão de terminais portuários/dragagem e áreas tradicionais de pesca artesanal no Estuário da Lagoa dos Patos exemplifica, segundo Zhouri & Laschefski (2010), principalmente conflitos:',
        options: [
          'Apenas administrativos internos sem base territorial.',
          'Espaciais e territoriais (sobreposição de usos, alteração hidrossedimentar e disputa por modos de vida no território).',
          'Meramente semânticos, solucionáveis apenas com cartazes informativos.',
          'Exclusivos do setor privado sem envolvimento do poder público.',
        ],
        correctIndex: 1,
        explanation: 'A sobreposição entre infraestrutura portuária-industrial e territórios de reprodução social da pesca artesanal combina conflitos espaciais (externalidades) e territoriais (modos de apropriação).',
      },
      {
        id: 'p6-q2',
        question: 'Qual instrumento extrajudicial firmado pelo Ministério Público permite pactuar obrigações de fazer/não fazer, prazos e compensações ambientais com força de título executivo?',
        options: [
          'Nota de esclarecimento jornalística.',
          'Termo de Ajustamento de Conduta (TAC).',
          'Certificado ISO 9001.',
          'Alvará provisório de evento.',
        ],
        correctIndex: 1,
        explanation: 'O TAC (Lei da Ação Civil Pública, Art. 5º, §6º) é ferramenta central na gestão pública de conflitos socioambientais para reparação e mitigação célere.',
      },
      {
        id: 'p6-q3',
        question: 'Na mediação socioambiental, por que o reconhecimento das assimetrias de poder é condição ética indispensável?',
        options: [
          'Porque garante que o ator mais forte decida mais rápido.',
          'Porque, sem nivelar acesso à informação técnica, assessoria e voz nas mesas de diálogo, a "negociação" reproduz coerção e acordos injustos.',
          'Porque impede a participação de órgãos públicos.',
          'Porque dispensa estudos técnicos de impacto.',
        ],
        correctIndex: 1,
        explanation: 'A gestão democrática de conflitos exige equilíbrio informacional e representatividade legítima, evitando que a mediação vire legitimação de injustiças.',
      },
      {
        id: 'p6-q4',
        question: 'Qual o papel estratégico do Terceiro Setor e da Universidade na gestão de conflitos socioambientais?',
        options: [
          'Atuar como assessoria técnica independente, observatório de conflitos (ex.: Mapa de Conflitos Fiocruz), facilitador de diálogo e produtor de contralaudos científicos.',
          'Substituir o poder de polícia do IBAMA.',
          'Impedir a realização de audiências públicas.',
          'Representar exclusivamente interesses comerciais.',
        ],
        correctIndex: 0,
        explanation: 'Universidades e organizações independentes qualificam o debate com dados confiáveis, cartografia social e espaços seguros de diálogo.',
      },
    ],
  },

  'ponto-07': {
    flashcards: [
      {
        id: 'p7-f1',
        tag: 'Conhecimento Científico',
        front: 'Quais são as forças e os limites da informação científica na gestão ambiental?',
        back: 'Forças: replicabilidade, quantificação, modelagem preditiva, padronização e validade jurídica/regulatória. Limites: fragmentação disciplinar, alto custo/séries temporais curtas, incerteza em sistemas complexos e risco de tecnocracia desconectada do território.',
      },
      {
        id: 'p7-f2',
        tag: 'CT / TEK',
        front: 'O que é Conhecimento Ecológico Tradicional (TEK — Berkes, 2018) e quais suas forças e limites?',
        back: 'Corpo cumulativo de conhecimentos, práticas e crenças sobre a relação dos seres vivos com o ambiente, transmitido entre gerações (pescadores, quilombolas, indígenas, agricultores familiares). Forças: observação fina de longa duração e leitura holística local. Limites: alta especificidade espacial, vulnerabilidade à perda intergeracional e mudanças climáticas abruptas.',
      },
      {
        id: 'p7-f3',
        tag: 'Marco Legal',
        front: 'Quais marcos legais reconhecem os povos e comunidades tradicionais e o conhecimento tradicional associado no Brasil?',
        back: 'Decreto nº 6.040/2007 (PNPCT), Convenção 169 da OIT, Lei nº 13.123/2015 (Lei da Biodiversidade — acesso ao patrimônio genético e repartição de benefícios do CTA) e Lei nº 9.985/2000 (SNUC — RESEX e RDS).',
      },
      {
        id: 'p7-f4',
        tag: 'Diálogo de Saberes',
        front: 'O que propõem a Ecologia de Saberes (Santos) e a Ciência Pós-Normal (Funtowicz & Ravetz)?',
        back: 'Recusam a monocultura do saber científico: diante de altas incertezas e decisões urgentes de alto risco (como crise climática e gestão costeira), é necessário ampliar a "comunidade estendida de pares", integrando ciência e saberes tradicionais em pé de respeito.',
      },
      {
        id: 'p7-f5',
        tag: 'Cogestão',
        front: 'Cite metodologias práticas para integrar saber científico e tradicional na Gestão Ambiental.',
        back: 'Etnobiologia e etnoecologia; cartografia social combinada a SIG (SIG Participativo); monitoramento participativo / ciência cidadã; conselhos gestores de UCs (RESEX/RDS) e acordos de pesca comunitários (ex.: Fórum da Lagoa dos Patos).',
      },
      {
        id: 'p7-f6',
        tag: 'Ética',
        front: 'Quais cuidados éticos são obrigatórios ao trabalhar com conhecimento tradicional?',
        back: 'Consentimento Prévio Informado, reconhecimento de autoria/propriedade intelectual coletiva, não-apropriação/biopirataria, retorno efetivo dos dados em linguagem acessível e respeito à autodeterminação comunitária.',
      },
    ],
    quiz: [
      {
        id: 'p7-q1',
        question: 'Segundo Funtowicz & Ravetz (Ciência Pós-Normal), quando a gestão ambiental enfrenta altas incertezas sistêmicas e altos valores em disputa, a tomada de decisão deve:',
        options: [
          'Restringir-se a modelos matemáticos fechados sem participação social.',
          'Adiar qualquer medida até que exista 100% de certeza estatística.',
          'Incorporar uma "comunidade estendida de pares", dialogando com conhecimentos tradicionais, locais e partes afetadas.',
          'Abandonar o método científico em favor de decisões intuitivas.',
        ],
        correctIndex: 2,
        explanation: 'A Ciência Pós-Normal não nega a ciência, mas demonstra que problemas socioambientais complexos exigem diálogo qualificado entre cientistas e detentores de saberes locais.',
      },
      {
        id: 'p7-q2',
        question: 'No contexto da Lagoa dos Patos (RS), a integração entre o conhecimento ecológico tradicional dos pescadores artesanais (sobre salinidade, ventos e safra do camarão-rosa) e os dados oceanográficos da FURG demonstra:',
        options: [
          'Incompatibilidade irreconciliável entre empiria e academia.',
          'Complementaridade estratégica para a cogestão pesqueira (Fórum da Lagoa dos Patos e calendários de defeso).',
          'Substituição total das estações de monitoramento da FURG.',
          'Irrelevância da legislação pesqueira federal.',
        ],
        correctIndex: 1,
        explanation: 'O caso clássico do Estuário da Lagoa dos Patos (Kalikoski; Seeliger) é referência internacional de cogestão baseada no diálogo entre oceanografia e saber tradicional pesqueiro.',
        bancaTip: 'O Prof. Luiz Carlos Krug (Presidente da banca) e o IO/FURG têm forte identidade com gestão pesqueira e ecossistema estuarino — esse exemplo regional é ouro!',
      },
      {
        id: 'p7-q3',
        question: 'Qual legislação brasileira regula o acesso ao Patrimônio Genético e ao Conhecimento Tradicional Associado (CTA) e a repartição justa e equitativa de benefícios?',
        options: [
          'Lei nº 13.123/2015 (Marco Legal da Biodiversidade).',
          'Lei nº 12.305/2010 (PNRS).',
          'Resolução CONAMA nº 01/1986.',
          'Lei nº 6.938/1981 (art. 1º).',
        ],
        correctIndex: 0,
        explanation: 'A Lei nº 13.123/2015 (regulamentada pelo Decreto nº 8.772/2016 e SisGen) disciplina o acesso ao CTA, exigindo consentimento prévio informado e repartição de benefícios.',
      },
      {
        id: 'p7-q4',
        question: 'Qual armadilha deve ser evitada no diálogo entre saber científico e saber tradicional?',
        options: [
          'Tanto a hierarquização cientificista (desqualificar saberes locais) quanto a romantização acrítica (ignorar limites e mudanças rápidas que exigem análises laboratoriais/modelagem).',
          'Usar SIG participativo junto com mapas comunitários.',
          'Publicar cartilhas bilíngues ou acessíveis devolvendo os resultados à comunidade.',
          'Criar conselhos deliberativos em Reservas Extrativistas.',
        ],
        correctIndex: 0,
        explanation: 'A gestão ambiental madura reconhece os limites e potencialidades de AMBOS os saberes, buscando tradução intercultural e complementaridade rigorosa.',
      },
    ],
  },

  'ponto-08': {
    flashcards: [
      {
        id: 'p8-f1',
        tag: 'Sistemas Socioecológicos',
        front: 'O que são Sistemas Socioecológicos (Ostrom; Berkes) e por que superam a dicotomia natureza × sociedade?',
        back: 'São sistemas complexos e adaptativos em que componentes humanos (comunidades, economia, instituições) e biofísicos (solo, água, clima, biodiversidade) são interdependentes e se retroalimentam continuamente.',
      },
      {
        id: 'p8-f2',
        tag: 'DPSIR',
        front: 'O que representa o modelo analítico FPEIR / DPSIR na gestão ambiental?',
        back: 'Forças Motrizes (Drivers) → Pressões (Pressures) → Estado do ambiente (State) → Impactos socioambientais (Impacts) → Respostas de gestão/políticas públicas (Responses). Ferramenta-chave da ONU/EEA para diagnóstico integrado.',
      },
      {
        id: 'p8-f3',
        tag: 'Atividades & Impactos',
        front: 'Quais atividades humanas concentram os maiores impactos socioambientais na Zona Sul do RS?',
        back: '1) Urbanização em áreas de banhados/dunas e déficit de saneamento; 2) Atividade portuária/industrial e dragagem (Rio Grande); 3) Agropecuária intensiva/monocultivos (erosão, defensivos, drenagem de áreas úmidas); 4) Eventos climáticos extremos (inundações de 2024).',
      },
      {
        id: 'p8-f4',
        tag: 'Serviços Ecossistêmicos',
        front: 'Quais são as 4 categorias de Serviços Ecossistêmicos (Avaliação Ecossistêmica do Milênio)?',
        back: '1) Provisão (água, alimentos, pescado); 2) Regulação (regulação climática, contenção de cheias por banhados e dunas, depuração hídrica); 3) Culturais (identidade, lazer, espiritualidade); 4) Suporte (formação do solo, ciclagem de nutrientes, produção primária).',
      },
      {
        id: 'p8-f5',
        tag: 'Vulnerabilidade',
        front: 'Como o IPCC define Risco Socioambiental/Climático?',
        back: 'Risco resulta da interação entre Perigo/Ameaça (evento físico/pressão), Exposição (comunidades e bens presentes no local) e Vulnerabilidade (sensibilidade socioeconômica + baixa capacidade adaptativa).',
      },
      {
        id: 'p8-f6',
        tag: 'Soluções Baseadas na Natureza',
        front: 'Como a Gestão Ambiental pode responder aos impactos conectando comunidade, solo, água e clima?',
        back: 'Ordenamento territorial e planos diretores climáticos; saneamento básico universal (Lei 14.026/2020); Soluções Baseadas na Natureza (SbN: restauração de banhados, dunas frontais, drenagem sustentável, conservação do solo) e adaptação baseada em comunidades.',
      },
    ],
    quiz: [
      {
        id: 'p8-q1',
        question: 'Na matriz FPEIR (DPSIR), a restauração de banhados costeiros e a ampliação da rede de esgotamento sanitário em Rio Grande correspondem a qual componente?',
        options: [
          'Força Motriz (Driver).',
          'Pressão (Pressure).',
          'Resposta (Response) de gestão socioambiental.',
          'Impacto negativo irreversível.',
        ],
        correctIndex: 2,
        explanation: 'No modelo FPEIR/DPSIR, políticas públicas, obras de saneamento, SbN e instrumentos regulatórios compõem as Respostas (R) capazes de atuar sobre forças motrizes, pressões, estado ou impactos.',
      },
      {
        id: 'p8-q2',
        question: 'A supressão de dunas frontais e o aterramento de banhados para expansão urbana comprometem diretamente qual categoria de serviço ecossistêmico?',
        options: [
          'Apenas serviços de mineração.',
          'Serviços de regulação (amortecimento de ressaca, infiltração e contenção de inundações) e suporte à biodiversidade.',
          'Exclusivamente serviços financeiros.',
          'Nenhum serviço, pois a pavimentação aumenta a infiltração natural.',
        ],
        correctIndex: 1,
        explanation: 'Banhados e dunas atuam como infraestrutura natural de proteção costeira e drenagem — sua degradação amplia drasticamente a vulnerabilidade a eventos extremos como os vividos no RS em 2024.',
        bancaTip: 'Conectar conservação do solo/infiltração e saneamento (formação da Júlia!) às inundações da Lagoa dos Patos cria um diferencial acadêmico fortíssimo.',
      },
      {
        id: 'p8-q3',
        question: 'Por que eventos climáticos extremos produzem impactos desiguais entre bairros de uma mesma cidade?',
        options: [
          'Porque a chuva incide exclusivamente em bairros periféricos.',
          'Porque o risco depende não só do perigo físico, mas da exposição e da vulnerabilidade socioespacial (infraestrutura precária, saneamento ausente, moradia em áreas de risco).',
          'Porque eventos extremos são puramente naturais e sem relação com gestão territorial.',
          'Porque comunidades vulneráveis não participam da economia local.',
        ],
        correctIndex: 1,
        explanation: 'Desastres não são apenas "naturais" — são socialmente construídos pela combinação de ameaça climática + exposição + vulnerabilidade histórica.',
      },
      {
        id: 'p8-q4',
        question: 'Na gestão integrada de sistemas socioecológicos (Ostrom), qual abordagem tem maior efetividade de longo prazo?',
        options: [
          'Remoção forçada de todas as populações humanas sem diálogo.',
          'Governança policêntrica combinando ordenamento territorial, Soluções Baseadas na Natureza (SbN), saneamento e protagonismo das comunidades locais.',
          'Confiar exclusivamente em soluções de engenharia cinza isoladas.',
          'Desregulamentação total do uso do solo.',
        ],
        correctIndex: 1,
        explanation: 'A gestão adaptativa combina infraestrutura, conservação ecossistêmica (SbN) e governança participativa multinível.',
      },
    ],
  },

  'ponto-09': {
    flashcards: [
      {
        id: 'p9-f1',
        tag: 'Matriz Energética vs Elétrica',
        front: 'Qual a diferença entre Matriz Energética e Matriz Elétrica no Brasil (EPE/BEN)?',
        back: 'Matriz Energética engloba TODAS as fontes de energia (transportes, indústria, eletricidade — ~48–49% renovável no Brasil). Matriz Elétrica refere-se apenas à geração de eletricidade (~88–89% renovável no Brasil: hidrelétrica, eólica, solar e biomassa).',
      },
      {
        id: 'p9-f2',
        tag: 'Mito do Impacto Zero',
        front: 'Por que não existe fonte energética de "impacto socioambiental zero"?',
        back: 'Mesmo fontes renováveis exigem mineração de terras raras/lítio/cobre, ocupam grandes áreas (alagamentos de hidrelétricas, parques eólicos/solares), geram resíduos no fim de vida (pás eólicas, painéis fotovoltaicos) e podem causar conflitos territoriais.',
      },
      {
        id: 'p9-f3',
        tag: 'Transição Justa',
        front: 'O que é Transição Energética Justa (Just Transition)?',
        back: 'Processo de descarbonização da economia que combina substituição de combustíveis fósseis e eficiência energética com justiça social, direitos trabalhistas, acesso universal (combate à pobreza energética) e proteção a comunidades afetadas pelos novos empreendimentos.',
      },
      {
        id: 'p9-f4',
        tag: 'Consumo & Eficiência',
        front: 'Qual a hierarquia da gestão energética sustentável (do lado da demanda e da oferta)?',
        back: '1) Suficiência e redução de desperdícios; 2) Eficiência energética (ISO 50001, PROCEL, mobilidade coletiva); 3) Descentralização e renováveis de baixo impacto (geração distribuída — Lei 14.300/2022); 4) Descarbonização industrial e economia circular de equipamentos.',
      },
      {
        id: 'p9-f5',
        tag: 'Caso Regional RS',
        front: 'Quais tensões energéticas marcam a Zona Sul do RS e o Litoral Gaúcho?',
        back: 'Contraste entre a herança termelétrica a carvão (Candiota — transição justa de trabalhadores e emissões de GEE) e a rápida expansão de parques eólicos onshore/offshore e projetos de Hidrogênio Verde (H2V) no Porto do Rio Grande (impactos sobre avifauna, pesca artesanal, dunas e paisagem costeira).',
      },
      {
        id: 'p9-f6',
        tag: 'Ferramentas de Gestão',
        front: 'Quais ferramentas de Gestão Ambiental são decisivas no setor energético?',
        back: 'Avaliação Ambiental Estratégica (AAE) para planejamento de bacias e áreas offshore; AIA/EIA-RIMA rigoroso; Avaliação do Ciclo de Vida (ACV); Inventários de GEE (PNMC — Lei 12.187/2009); ISO 50001 e logística reversa de baterias, painéis e pás eólicas.',
      },
    ],
    quiz: [
      {
        id: 'p9-q1',
        question: 'Ao comparar a Matriz Energética Brasileira com a Matriz Elétrica Brasileira (dados EPE/BEN), é correto afirmar que:',
        options: [
          'Ambas são quase 90% dependentes de carvão mineral.',
          'A matriz elétrica brasileira possui altíssima participação renovável (~88%), enquanto a matriz energética total (~48% renovável) ainda tem forte peso de derivados de petróleo nos transportes.',
          'O Brasil não utiliza biomassa ou energia eólica em sua matriz.',
          'Matriz energética e matriz elétrica são exatamente o mesmo indicador.',
        ],
        correctIndex: 1,
        explanation: 'Distinguir matriz energética (todos os usos, incluindo transportes a diesel/gasolina) de matriz elétrica (geração de eletricidade) é conceito fundamental em gestão energética.',
      },
      {
        id: 'p9-q2',
        question: 'Na expansão de parques eólicos offshore e projetos de Hidrogênio Verde (H2V) no litoral do RS / Porto do Rio Grande, qual ferramenta de gestão antecipa impactos cumulativos e conflitos antes de licenciar projetos isolados?',
        options: [
          'Licenciamento autodeclaratório simplificado.',
          'Avaliação Ambiental Estratégica (AAE) e Planejamento Espacial Marinho (PEM), integrados à consulta a pescadores e estudos oceanográficos.',
          'Apenas auditoria contábil trimestral.',
          'Dispensa de estudos de avifauna e ruído subaquático.',
        ],
        correctIndex: 1,
        explanation: 'A AAE e o PEM permitem planejar a localização estratégica de projetos energéticos na zona costeira/marinha considerando efeitos sinérgicos, biodiversidade e pesca artesanal.',
        bancaTip: 'Citar eólica offshore, Hidrogênio Verde no Porto do Rio Grande e Planejamento Espacial Marinho conecta o Ponto 9 diretamente às linhas de pesquisa do IO/FURG!',
      },
      {
        id: 'p9-q3',
        question: 'Qual conceito sintetiza a exigência de que a descarbonização não produza novas desigualdades territoriais nem abandone populações sem acesso digno à energia?',
        options: [
          'Obsolescência programada.',
          'Transição Energética Justa (combinando mitigação climática, justiça socioambiental e combate à pobreza energética).',
          'Externalização de custos.',
          'Monopólio fóssil compensatório.',
        ],
        correctIndex: 1,
        explanation: 'A Transição Energética Justa articula clima, direitos humanos, requalificação laboral (ex.: regiões carboníferas como Candiota) e repartição justa de benefícios e riscos.',
      },
      {
        id: 'p9-q4',
        question: 'Qual norma internacional orienta a implantação de Sistemas de Gestão de Energia voltados à eficiência energética contínua em organizações?',
        options: [
          'ABNT NBR ISO 50001.',
          'Resolução CNE/CES nº 7/2018.',
          'Lei nº 9.985/2000.',
          'Decreto nº 6.040/2007.',
        ],
        correctIndex: 0,
        explanation: 'A ISO 50001 segue a estrutura PDCA de alto nível (compatível com a ISO 14001) para reduzir intensidade energética, custos e emissões de GEE nas organizações.',
      },
    ],
  },
};

export const EDITAL_INFO = {
  editalNumero: 'Edital nº 21/2026',
  dou: 'DOU nº 219, de 23/11/2026',
  processo: '23116.016203/2026-63',
  unidade: 'Instituto de Oceanografia (IO) — FURG · Campus Carreiros (Rio Grande/RS)',
  regime: '40 horas semanais · 1 vaga (até 5 classificados)',
  remuneracao: 'R$ 6.157,29 (VB R$ 4.478,03 + RT Mestrado R$ 1.679,26)',
  inscricoes: '30/11/2026 (9h) a 07/12/2026 (23h59)',
  isencao: '30/11/2026 (CadÚnico / Doador de Medula)',
  taxa: 'R$ 150,00 (GRU até 08/12/2026)',
  portal: 'http://progep.furg.br/bin/edital/index.php',
  contatoIO: 'docadm@furg.br · (53) 3233-6710',
  deadlineISO: '2026-12-07T23:59:00-03:00',
};

export const BANCA_EXAMINADORA = [
  {
    name: 'Prof. Dr. Luiz Carlos Krug',
    role: 'Presidente da Banca (Titular)',
    unit: 'Instituto de Oceanografia (IO/FURG)',
    focus: 'Oceanografia, Gestão Pesqueira, Ecossistemas Estuarinos e Políticas Públicas Costeiras',
    tip: 'Valoriza precisão conceitual, conexão com o Estuário da Lagoa dos Patos, gestão costeira/pesqueira e rigor institucional.',
  },
  {
    name: 'Prof.ª Dr.ª Ana Clara Alves Justi',
    role: 'Membro Titular · Coord.-Adjunta / NDE TGA',
    unit: 'Instituto de Oceanografia (IO/FURG)',
    focus: 'Gestão Ambiental, Curricularização da Extensão, Planejamento Ambiental e Metodologias Ativas',
    tip: 'Domínio do PPC 2023 (Res. COEPEA 23/2023), Arco de Maguerez em EGA I–IV e coerência didático-pedagógica do Plano de Aula.',
  },
  {
    name: 'Prof.ª Dr.ª Roberta de Souza Pohren',
    role: 'Membro Titular · NDE TGA',
    unit: 'Instituto de Oceanografia (IO/FURG)',
    focus: 'Qualidade Ambiental, Impactos Socioambientais, Monitoramento e Formação em Gestão Ambiental',
    tip: 'Conexão entre ferramentas técnicas/legais (AIA, monitoramento, saneamento, solos/águas) e realidade socioambiental de Rio Grande.',
  },
  {
    name: 'Prof. Dr. Paulo Roberto Armanini Tagliani & Prof. Dr. Ozelito Possidônio de Amarante Jr.',
    role: 'Suplentes (Portaria nº 3876/2026)',
    unit: 'Instituto de Oceanografia (IO/FURG)',
    focus: 'Gerenciamento Costeiro Integrado (GCI), Zoneamento Ecológico-Econômico e Química/Contaminação Ambiental',
    tip: 'Caso convocados, temas de ZEE, PNGC, qualidade da água/sedimentos e gestão integrada de bacias costeiras ganham ainda mais peso.',
  },
];

export interface ActionChecklistItem {
  id: string;
  phase: 'Urgente' | 'Inscrição & Títulos' | 'Prova Didática';
  title: string;
  detail: string;
  critical?: boolean;
}

export const ACTION_CHECKLIST: ActionChecklistItem[] = [
  {
    id: 'act-1',
    phase: 'Urgente',
    title: 'Confirmar por escrito aceitação da graduação (Tecnologia em Saneamento Ambiental)',
    detail: 'Enviar e-mail formal ao IO (docadm@furg.br) e PROGEP citando o item 1.2 do Edital 21/2026 e o Eixo Tecnológico "Ambiente e Saúde" (CNCST/MEC) antes de 07/12/2026.',
    critical: true,
  },
  {
    id: 'act-2',
    phase: 'Urgente',
    title: 'Avaliar pedido de isenção de taxa (somente 30/11/2026) ou emitir GRU (R$ 150,00)',
    detail: 'Inscrições em progep.furg.br/bin/edital/index.php até 07/12/2026 às 23h59; pagamento da GRU até 08/12/2026.',
  },
  {
    id: 'act-3',
    phase: 'Inscrição & Títulos',
    title: 'Montar PDF 1 — Titulação Acadêmica (máx. 50 MB)',
    detail: 'Diploma de Graduação, Diploma/Ata de Mestrado em Ciências Ambientais, comprovante de Doutoranda PPG MACSA/UFPel e históricos.',
  },
  {
    id: 'act-4',
    phase: 'Inscrição & Títulos',
    title: 'Montar PDF 2 — Experiência Docente e Profissional (máx. 50 MB)',
    detail: 'Declarações de docência, estágio docência, monitoria, atuação técnica em saneamento/gestão ambiental (sempre com data de início e fim).',
  },
  {
    id: 'act-5',
    phase: 'Inscrição & Títulos',
    title: 'Montar PDF 3 — Produção Científica e Tecnológica (máx. 50 MB)',
    detail: 'Artigos completos (primeira página + DOI/ISSN), capítulos de livro, resumos em anais e trabalhos técnicos — não enviar links isolados!',
  },
  {
    id: 'act-6',
    phase: 'Inscrição & Títulos',
    title: 'Montar PDF 4 — Extensão, Orientações, Bancas e Eventos (máx. 50 MB)',
    detail: 'Certificados de projetos de extensão, palestras, organização de eventos e cursos — verificar ordem igual à Tabela 018367.pdf.',
  },
  {
    id: 'act-7',
    phase: 'Prova Didática',
    title: 'Ensaiar todos os 9 Pontos dentro da zona verde (42–47 min)',
    detail: 'Regra eliminatória da Res. COEPEA/FURG nº 310/2025: abaixo de 25 min = nota ZERO; máximo 50 min; nota mínima 7,0.',
  },
  {
    id: 'act-8',
    phase: 'Prova Didática',
    title: 'Preparar kit físico da prova (3 vias impressas do Plano de Aula + pendrive + backup PDF)',
    detail: 'Imprimir 3 vias do DOCX do ponto sorteado para a banca + levar apresentação em .pptx e .pdf em dois pendrives e na nuvem.',
  },
];

export const EMAIL_CONSULTA_TEMPLATE = `Assunto: Consulta formal de habilitação — Edital nº 21/2026 (Processo nº 23116.016203/2026-63 — IO/FURG)

Prezada Direção / Secretaria do Instituto de Oceanografia (IO/FURG) e PROGEP/FURG,

Venho respeitosamente solicitar esclarecimento formal acerca da habilitação de titulação prevista no item 1.2 do Edital nº 21/2026 (Processo nº 23116.016203/2026-63 — Professor Substituto, área de Gestão Ambiental).

Possuo Mestrado em Ciências Ambientais (área expressamente prevista no edital), sou doutoranda em Manejo e Conservação do Solo e da Água (PPG MACSA/UFPel) e possuo graduação em Tecnologia em Saneamento Ambiental — curso superior de tecnologia pertencente ao mesmo Eixo Tecnológico "Ambiente e Saúde" do Catálogo Nacional de Cursos Superiores de Tecnologia (CNCST/MEC) que o CST em Gestão Ambiental, com ampla convergência curricular em gestão ambiental, recursos hídricos, resíduos, licenciamento e educação ambiental.

Considerando o prazo de inscrições (30/11/2026 a 07/12/2026), solicito a gentileza de confirmar por escrito se a graduação em Tecnologia em Saneamento Ambiental, combinada ao Mestrado em Ciências Ambientais, é aceita pela Comissão/PROGEP para fins de homologação da inscrição e eventual contratação no referido certame.

Agradeço desde já a atenção e coloco-me à disposição para encaminhar o histórico escolar e a ementa curricular do curso.

Atenciosamente,
Júlia Celestino Luçardo`;

export const RUBRIC_CRITERIA = [
  { key: 'planoAula' as const, label: 'Plano de Aula', max: 1.0, desc: 'Coerência entre objetivos, conteúdo, metodologia, avaliação e referências (entrega em 3 vias).' },
  { key: 'dominio' as const, label: 'Domínio do Conteúdo', max: 3.0, desc: 'Rigor teórico-legal, atualização, exemplos regionais (Rio Grande/Lagoa dos Patos) e segurança conceitual.' },
  { key: 'clareza' as const, label: 'Clareza na Exposição', max: 2.0, desc: 'Dicção, fluência, ritmo didático, postura docente e comunicação acessível sem perder rigor.' },
  { key: 'organizacao' as const, label: 'Organização e Abordagem', max: 2.0, desc: 'Sequência lógica (abertura → desenvolvimento → estudo de caso → síntese) e adequação ao nível de graduação.' },
  { key: 'recursos' as const, label: 'Uso de Recursos de Apoio', max: 1.0, desc: 'Qualidade visual dos slides (sem excesso de texto) + uso estratégico do quadro branco.' },
  { key: 'tempo' as const, label: 'Adequação ao Tempo', max: 1.0, desc: 'Execução entre 42 e 47 min (teto 50 min; abaixo de 25 min é nota zero pela Res. COEPEA 310/2025).' },
];

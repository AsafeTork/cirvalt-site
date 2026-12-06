# CIRVALT Atomic Identity

**Versão:** 1.0 · **Aplicação:** toda interface, página, mockup e peça digital CIRVALT.
**Estado:** padrão de trabalho do projeto; não representa aprovação jurídica ou registro da marca.
**Fonte visual corporativa:** [guia de identidade](../GUIA.md). **Tokens executáveis:** [tokens.css](tokens.css).

## Tese visual

CIRVALT comunica **capacidade coordenada**: quatro capacidades distintas tornam-se úteis quando convergem no ONE. A forma deve mostrar estrutura, agência e possibilidade de avanço. A identidade usa a marca original sem redesenhá-la, azul-marinho como estrutura confiável, azul oportunidade para navegação e ação, papel claro como campo de leitura e ouro apenas como acento de valor. O ONE representa integração por um produto visível; as capacidades não viram quatro marcas concorrentes.

## Regras invioláveis

1. **Marca:** usar os arquivos oficiais existentes sem reconstruir, esticar, recolorir ou acrescentar contornos. Respeitar respiro e contraste do guia.
2. **Verdade:** separar corporação, projeto acadêmico e produto. Identificar CIRVALT ONE P01 como projeto acadêmico e protótipo conceitual; não insinuar integração, operação, parceria, métrica ou benefício sem evidência.
3. **Sistema:** quatro capacidades convergem pelo eixo ONE. Navegação, conteúdo e estado devem tornar essa relação legível; não apresentar pilares como escolhas de identidade concorrentes.
4. **Hierarquia:** cada tela tem uma ação primária e uma mensagem principal. Títulos curtos, texto de apoio escaneável, conteúdo agrupado por tarefa. Rótulos secundários nunca competem com a ação.
5. **Composição:** construir numa grade coerente; usar a escala 4/8/13/21/34/55/89 px como relações, não como ornamento nem obrigação matemática. Alinhar elementos por função, manter linhas de leitura curtas e deixar espaço negativo trabalhar.
6. **Cor:** manter a distribuição aproximada 60/30/10 entre base, suporte e acento. Ouro não substitui azul como cor de ação; vermelho/verde/âmbar têm somente função semântica. Estado nunca depende apenas da cor.
7. **Tipografia:** Newsreader para expressão editorial e DM Sans para interface e leitura funcional; fallback local obrigatório. Corpo confortável, entrelinha generosa, escala sem saltos arbitrários. Não usar caixa alta longa, tracking excessivo ou texto miúdo para caber.
8. **Geometria:** controles 4 px, painéis 8 px, grandes superfícies 16 px; bordas finas e sombras somente quando indicam camada/interação. Evitar cards dentro de cards, contorno azul decorativo, gradiente genérico e ornamento sem função.
9. **Ícones:** sprite Tabler local licenciado MIT em `site/assets/icons/tabler-sprite.svg`; usar a mesma família/traço, grade 24 px, rótulo acessível e significado direto. Setas customizadas só quando fizerem parte da geometria técnica. Nenhuma seta externa genérica como decoração.
10. **Layout responsivo:** projetar mobile, tablet e desktop como composições próprias. Prevenir overflow horizontal, sobreposição e texto truncado; manter ordem de leitura e controles utilizáveis a 320 px.
11. **Rolagem:** o gesto padrão da roda/trackpad rola o documento ou seu contêiner esperado. Canvas só captura roda para zoom com Ctrl/⌘; gestos de rolagem em iframe same-origin devem chegar ao documento hospedeiro. Rolagem automática fica contida no menor contêiner possível e nunca desloca a página por efeito colateral.
12. **Interação e movimento:** estado de foco visível, teclado operável, alvo de toque mínimo 44 px. Movimento explica continuidade, orientação ou resposta; até três famílias de movimento por tela, curto, interrompível e respeitando `prefers-reduced-motion`.
13. **Acessibilidade:** WCAG 2.2 AA como piso: contraste 4.5:1 para texto normal e 3:1 para texto grande/elementos essenciais; ordem semântica, nomes acessíveis, foco, zoom e redução de movimento. Dados, controles e mensagens devem continuar claros sem cor ou animação.
14. **Estados completos:** definir vazio, erro, carregamento, sucesso, desabilitado e foco quando pertinentes. Explicar o que ocorreu e a próxima ação; sem botões sem consequência.
15. **Evidência e craft:** validar o renderizado em larguras reais, não só o CSS. Revisão deve apontar o problema, sua posição, seu efeito e a correção aplicada. Não chamar de pronto se houver overflow, texto ilegível, promessa não comprovada ou interação que falha.
16. **Texto enxuto:** cada informação aparece uma vez no contexto em que ajuda. Remover slogans em telas de tarefa, explicações repetidas, frases que só ocupam espaço e rótulos que repetem o título. O texto deve esclarecer tarefa, estado ou próxima ação; preferir palavras concretas e curtas. Não reduzir a fonte para acomodar excesso de conteúdo.
17. **Posicionamento sem colisões:** cada elemento precisa de espaço próprio e alinhamento coerente com sua função. Texto, controles e elementos gráficos não podem se sobrepor, encostar ou competir por espaço por acidente em nenhuma largura ou altura suportada. Sobreposição só é permitida quando intencional, legível e validada no renderizado; prever quebra, redimensionamento ou reorganização responsiva.
18. **Layouts recorrentes:** cabeçalho, navegação, rodapé e demais estruturas reaproveitadas usam o mesmo componente e a mesma folha de estilo canônica em todas as páginas. Dimensões, espaçamento, ordem, tipografia e estados interativos permanecem iguais. Uma variação precisa de motivo funcional documentado e regressão própria.
19. **Assinatura das páginas P01:** nas páginas do projeto, posicionar `· P01 · PROJETO ACADÊMICO` imediatamente após CIRVALT ONE no canto superior esquerdo. Usar o mesmo texto, pontuação e estilo em participação, perfil, privacidade, visualizadores e interfaces da estação; adaptar somente o contraste necessário ao fundo. O selo aparece uma única vez por página e não se repete em títulos, conteúdo ou rodapé. A página institucional da corporação mantém sua própria identidade CIRVALT.
20. **Ações com consequência:** publicar somente botões e links que levem a uma ação possível e verificável naquele estado. Quando cadastro, ranking ou conexão estiverem indisponíveis, informar o estado e ocultar controles que não possam completar ou tentar uma ação real. Não usar botões decorativos, links para a própria seção nem ações sem resposta.
21. **Transição entre abas e vistas:** quando uma aba troca o conteúdo visível, acompanhar a mudança com uma transição breve que preserve a continuidade e confirme a seleção. Atualizar o estado semântico e o foco imediatamente; manter movimento curto e discreto, usar apenas propriedades de baixo custo e respeitar `prefers-reduced-motion`. Nunca depender da animação para revelar conteúdo ou comunicar o estado.

## Padrão de aplicação

- **Institucional:** narrativa editorial com prova e contexto; sem linguagem de SaaS genérico ou slogans que poderiam pertencer a qualquer empresa.
- **Aplicações:** shell persistente e estável, navegação previsível, conteúdo orientado a tarefa, configurações por categorias quando houver várias preferências.
- **Mockups:** interfaces plausíveis e legíveis em contexto; conteúdo demonstrativo identificado; não usar moldura como substituto de UX.
- **P01:** preservar engenharia, dimensões e comportamento de construção. Todas as interfaces do projeto compartilham o selo de cabeçalho definido na regra 19. Identidade melhora apresentação e controles sem alterar geometria, fabricação ou classificação de evidência.

## Gate de revisão antes de replicar

Para cada nova tela: (a) declarar tarefa e estado principal; (b) usar tokens, sprite e layouts recorrentes compartilhados; (c) revisar hierarquia, alinhamento, densidade e repetição de texto; (d) confirmar que o selo P01 aparece uma única vez no cabeçalho, em todas as páginas do projeto; (e) percorrer teclado e foco; (f) conferir desktop, tablet e 320–390 px; (g) usar roda, trackpad e toque nos contêineres interativos; (h) confirmar transições entre abas e respeito à redução de movimento; (i) comparar com este padrão e registrar exceções justificadas. Regressões verificam conteúdo enxuto, ações que funcionam no estado exibido e consistência do shell entre rotas. Uma exceção visual precisa servir ao conteúdo e não criar uma segunda identidade.

## Skills que informaram este padrão

Esta síntese integra as especialidades aplicáveis do catálogo local: beleza universal (estilos, craft, autoria e impacto), estratégia e identidade, linguagem visual, contexto de design, paleta e tokens, sistemas e componentes, frontend craft, composição, hierarquia/gestalt, tipografia, ícones, paradigmas responsivos, navegação, motion/scroll, UX writing, usabilidade, WCAG, mockups e crítica/evidência. Skills de domínios sem relação com esta interface (por exemplo, edição de documentos, pets ou visagismo humano) não foram convertidas em regras artificiais. As skills são lentes; este arquivo contém as decisões específicas da CIRVALT e prevalece sobre receitas genéricas.

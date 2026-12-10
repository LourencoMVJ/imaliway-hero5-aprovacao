# Design system do iMali Way

## mway-backgrounds.json

Sistema visual de fundos para as secções do website: tokens de cor e opacidade, camadas (base, halos, ondas, acentos, halftone, conteúdo), regras globais, responsividade, desempenho e seis variantes: `hero_principal`, `integracao_api`, `beneficios_e_funcionalidades`, `tarifarios`, `faq` e `cta_final`.

As cores são aproximações a partir das referências visuais, não valores oficiais da marca. Se existirem tokens oficiais, devem substituí-las.

### Instrução reutilizável para agentes de IA

> Lê o ficheiro `design-system/mway-backgrounds.json` e utiliza-o como referência visual para criar ou actualizar o fundo desta secção do website iMali Way.
> Aplica a variante mais adequada, respeitando os tokens, cores, opacidades, ondas, glows, zonas livres, responsividade e restrições definidas.
> Implementa preferencialmente com CSS e SVG, sem incorporar textos, cartões, ícones, rochas ou mockups no fundo.
> Mantém a coerência com a Hero e com as restantes secções, mas não repitas exactamente o mesmo padrão.
> Prioriza legibilidade, desempenho e fidelidade à identidade visual. Não alteres o conteúdo nem a funcionalidade da secção.

### Uso previsto

Um componente reutilizável de fundo que recebe a variante e aplica o gradiente, as ondas SVG, os glows e os pontos respectivos, por exemplo `<MWayBackground variant="integracao_api" />`. Ainda não está implementado.

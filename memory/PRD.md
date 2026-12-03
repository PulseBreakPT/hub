# Leonida Companion

## Pedido e objetivo
Website full-stack GTA VI Companion em pt-PT, visual cinematográfico inspirado fielmente nas cinco screenshots privadas Rockstar/GTA VI fornecidas pelo utilizador. Projeto de fãs, sem afiliação à Rockstar Games/Take-Two. As screenshots são apenas referências; não publicar nem incorporar URLs privadas.

## Arquitetura e funcionalidades existentes
React + React Router + Tailwind + Framer Motion; FastAPI /api; MongoDB via MONGO_URL/DB_NAME. Frontend usa REACT_APP_BACKEND_URL. Sem autenticação nem pagamentos.
- Homepage, 10 categorias, fichas, notícias, mapa ilustrado com 6 regiões.
- Pesquisa global, favoritos, checklists, contadores e progresso persistidos no localStorage.
- 146 entradas seedadas no MongoDB; seed usa upserts por slug, sem drop/delete.
- Ilustrações originais centralizadas em frontend/src/lib/images.js.
- Referências privadas disponíveis em /tmp/refs/ref1.webp a ref5.webp e crops r1_0.png a r5_3.png.

## Trabalho ativo aprovado — dezembro de 2026
Pedido: «Continua a copiar o design da rockstar games gta 6, enviei as prints».
1. Comparar referências e implementação: concluído. Menu lavanda/creme, cabeçalho minimalista, painéis por contexto, cards media e artigos editoriais.
2. Refinar Chrome/Home e estilos: em curso. Testar header, menu/submenus, layout a 360/390px e desktop.
3. Refinar categorias/accordions/tracklist/artigos: em curso. Testar seleção, expandir, favoritos/checklists e links.
4. Uma captura smoke + testes de regressão frontend/backend: pendente. Sem testes completos herdados.
5. Corrigir problemas detetados e documentar resultado: pendente.

## Limites de âmbito
Não acrescentar player musical, compras, reprodução de vídeos, ESRB ou logótipo Rockstar; as referências orientam o visual, não novas funcionalidades ou afiliação. Reutilizar ilustrações atuais. Não alterar dados do utilizador nem apagar coleções. Sem refatoração genérica.

## Backlog / limites conhecidos
- Conteúdo seedado inclui números, cheats, missões e notícias atribuídos a fontes; não foi verificado novamente nesta sessão. Não anunciar validação factual completa.
- Mapa é ilustrativo, posições aproximadas; não corresponde a um mapa oficial navegável.
- Favoritos/progresso são locais, sem sincronização entre dispositivos.
- Compatibilidade alargada entre browsers e validação visual pelo utilizador continuam por confirmar.
- Sugestões futuras, não aprovadas: galeria de imagens em ecrã inteiro; favoritos agrupados em listas; modo de ocultação de spoilers.

# folego

Fôlego: app de respiração guiada e mindfulness (autoajuda). Produto genérico, indexável, derivado do mesmo motor do projeto pessoal mas com conteúdo, identidade e textos 100% próprios. Hospedado de forma 100% estática no GitHub Pages em `folego.gofas.org` (`docs/`).

## Estrutura
- `docs/`: raiz publicada pelo GitHub Pages (`CNAME` -> `folego.gofas.org`).
  - `docs/index.html` + `docs/app.js`: home. Afirmação do dia + reflexão rotativa (mindfulness, sem repetir), CTA dinâmico, barra de progresso e painel de lembretes. Fundo animado próprio (blobs de luz à deriva).
  - `docs/respire/index.html`: exercícios de respiração (3-4-5, 4-6-8, 4-7-8-3, Para dormir desbloqueável) com mandala, contagem, som binaural opcional, recompensa (XP/níveis/streak/selos) e conquistas.
  - `docs/push.js`, `docs/sw.js`, `docs/manifest.json`, `docs/robots.txt`, ícones.
- `backend/`: plano e stubs gratuitos em Cloudflare Workers + D1 (SQLite) para substituir os antigos endpoints PHP de Web Push e lembretes.
- `MIGRATION.md`: detalhes da migração estática, escolha de backend/banco e passos manuais restantes.

## Observações
- Indexável (`docs/robots.txt` allow, sem noindex) por ser produto.
- Para um domínio comercial próprio, apontar DNS (`CNAME`), ajustar `docs/CNAME`, emitir cert via Pages e trocar o `subject` do VAPID.

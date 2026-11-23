# folego

Fôlego: app de respiração guiada e mindfulness (autoajuda). Produto genérico, indexável, derivado do mesmo motor do projeto pessoal mas com conteúdo, identidade e textos 100% próprios. Hospedado em `folego.gofas.org` (gofas-dev), cert curinga `*.gofas.org`.

## Estrutura
- `index.html` + `app.js`: home. Afirmação do dia + reflexão rotativa (mindfulness, sem repetir), CTA dinâmico, barra de progresso e painel de lembretes. Fundo animado próprio (blobs de luz à deriva).
- `respire/index.html`: exercícios de respiração (3-4-5, 4-6-8, 4-7-8-3, Para dormir desbloqueável) com mandala, contagem, som binaural opcional, recompensa (XP/níveis/streak/selos) e lembretes. Conquistas (sem cartas/pessoal).
- `push.js`, `sw.js`, `subscribe.php`, `reminders.php`, `manifest.json`, ícones.

## Backend (fora do htdocs, não versionado)
- `/var/www/folego.gofas.org/secret/`: `vapid.json` (chaves próprias do folego), `push_subs.json`, `reminders.json`.
- `/var/www/folego.gofas.org/lib/`: web-push + guzzle; `send_reminders.php` (cron `/etc/cron.d/folego-reminders`), `send_all.php`.

## Observações
- Indexável (robots allow, sem noindex) por ser produto.
- Para um domínio comercial próprio, apontar DNS + emitir cert e trocar `subject` do VAPID.

# Migração do Fôlego para Site 100% Estático (GitHub Pages)

Este documento descreve a migração do site **Fôlego** (`folego.gofas.org`) de nginx + PHP para hospedagem 100% estática via **GitHub Pages** (pasta `/docs` na branch `main`), além do plano gratuito escolhido para o backend de notificações Web Push.

---

## 1. O que mudou

- **Estrutura para GitHub Pages (`/docs`)**:
  - Todos os ativos estáticos (`index.html`, `respire/index.html`, `app.js`, `push.js`, `sw.js`, `manifest.json`, `robots.txt` e ícones PNG) foram movidos para `docs/`.
  - Adicionado `docs/CNAME` com `folego.gofas.org` e `docs/.nojekyll` para desativar o processamento Jekyll no GitHub Pages.
- **Remoção dos endpoints PHP (`subscribe.php`, `reminders.php`, `ping.php`)**:
  - O GitHub Pages não executa PHP; manter `.php` na pasta publicada causaria erro 404 ou download do código-fonte. Os arquivos PHP foram removidos da raiz (preservados apenas no histórico do Git).
- **Caminhos 100% relativos (funciona em domínio próprio e em subdiretório)**:
  - `docs/index.html`: links de manifesto e ícones alterados de `/...` para relativos (`manifest.json`, `favicon-32.png`, `favicon-16.png`, `apple-touch-icon.png`) e CTA alterado para `respire/`. Adicionada `<meta name="folego-api" content="">` para configurar a URL do backend de push sem alterar código JS.
  - `docs/respire/index.html`: links de retorno alterados para `../`, ícones para `../...` e adicionado `<link rel="manifest" href="../manifest.json">`.
  - `docs/manifest.json`: `start_url` e `scope` alterados para `"./"`, e ícones para `"icon-192.png"` e `"icon-512.png"`.
  - `docs/sw.js`: registro com caminho relativo (`sw.js`), ícones relativos (`icon-192.png`), abertura da notificação resolvida via `self.registration.scope` e cache offline *network-first* para os arquivos estáticos do PWA.
  - `docs/app.js`: o ping para `/ping.php` foi substituído por chamada opcional a `${API_BASE}/ping` somente quando `<meta name="folego-api">` estiver preenchida (evitando erros 404 no modo puramente estático).
  - `docs/push.js`: registro do Service Worker desacoplado da verificação de `PushManager`; endpoints de push/lembretes (`/subscribe`, `/reminders`) passam a usar a base definida em `<meta name="folego-api">`. Enquanto vazia, o botão informa graciosamente que os lembretes estão temporariamente indisponíveis.

---

## 2. Escolha de Backend Gratuito e Banco de Dados

Como o GitHub Pages serve apenas arquivos estáticos, o envio agendado de Web Push (antigos `subscribe.php`, `reminders.php` e `send_reminders.php` + cron) exige um serviço externo.

### Backend escolhido: Cloudflare Workers (Plano Free) + Cron Triggers
**Por quê?**
- **Custo zero**: o plano Free inclui **100.000 requisições/dia** e até **5 Cron Triggers gratuitos** (ex.: `*/5 * * * *`), cobrindo tanto a API HTTP (`POST /subscribe`, `GET/POST /reminders`, `POST /ping`) quanto o agendamento dos lembretes.
- **Web Push nativo sem servidor PHP**: suporta `crypto.subtle` (Web Crypto API) para assinatura JWT VAPID (ES256/P-256) e criptografia RFC 8291 (`aes128gcm`), sem precisar manter VPS ou servidor web.
- **CORS e HTTPS nativos**: responde diretamente com HTTPS (`*.workers.dev` ou rota no domínio) e cabeçalhos CORS liberados para `https://folego.gofas.org`.

**Alternativas gratuitas descartadas:**
- *Lembretes locais apenas via Service Worker (sem backend)*: a API `Notification Triggers` (`showTrigger`) foi descontinuada no Chromium e nunca foi suportada no Safari/iOS ou Firefox; `setTimeout` no Service Worker é encerrado pelo sistema operacional quando o app fecha; `Periodic Background Sync` não funciona no iOS e não oferece disparo em horário exato. Para lembretes confiáveis em PWA (especialmente iOS e Android), Web Push via servidor/cron ainda é necessário.
- *GitHub Actions (cron)*: não oferece endpoint HTTP para receber novas assinaturas (`subscribe`/`reminders`) e possui atraso/variação de minutos na fila de execução do cron.

### Banco de dados escolhido (arquivo físico): SQLite (via Cloudflare D1 no Plano Free)
**Por quê?**
- **Portabilidade em arquivo físico (`.sqlite`)**: o Cloudflare D1 é SQLite nativo (em modo local com `wrangler` usa arquivo `.sqlite` físico no disco e permite exportar dump SQL/SQLite a qualquer momento, evitando lock-in).
- **Substituição superior aos JSONs (`push_subs.json`, `reminders.json`)**: os JSONs originais dependiam de `flock()` em disco local, que não existe em ambiente serverless e reescreve o arquivo inteiro a cada alteração. No SQLite, cada inscrição (`endpoint` como `PRIMARY KEY`) e seus horários têm integridade referencial (`ON DELETE CASCADE`), índices e transações atômicas.
- **Plano Free generoso**: 5 GB de armazenamento, 5 milhões de leituras/dia e 100.000 escritas/dia.

**Trade-offs do SQLite / Cloudflare D1:**
- *Limite de CPU do Worker Free (10 ms por invocação)*: o cron de disparo precisa processar lotes pequenos (e limpar assinaturas expiradas com HTTP 404/410) para não estourar o tempo de CPU na criptografia Web Push.
- *Modelo de escrita única*: SQLite serializa escritas simultâneas — aceitável para o baixo volume de alterações de horários, mas inadequado para cargas pesadas de escrita concorrente.
- *Migração de schema*: exige aplicar `backend/schema.sql` antes do uso (ao contrário de gravar JSON livre).
- *Por que não Cloudflare KV?* KV tem consistência eventual e não permite consultas relacionais/filtragem por horário de forma eficiente como SQL.

### Stubs incluídos no repositório
- `backend/schema.sql`: schema SQLite/D1 (`subscriptions` e `reminders`).
- `backend/wrangler.toml`: configuração stub do Worker, Cron Trigger e binding do D1.
- `backend/worker.js`: stub das rotas HTTP (`/subscribe`, `/reminders`, `/ping`) e gancho `scheduled()` para o envio Web Push.

---

## 3. Passos Manuais Restantes

1. **Visibilidade do repositório no GitHub (custo)**:
   - O GitHub Pages em **repositório privado exige plano pago** (GitHub Pro, Team ou Enterprise).
   - Para hospedar **100% gratuito**, **torne este repositório público** em *Settings → General → Danger Zone → Change repository visibility* (ou utilize uma conta com plano pago).
2. **Ativar o GitHub Pages**:
   - No GitHub, acesse *Settings → Pages*.
   - Em *Build and deployment → Source*, selecione **Deploy from a branch**.
   - Escolha a branch **`main`** e a pasta **`/docs`**, depois clique em *Save*.
3. **Configurar DNS / CNAME para `folego.gofas.org`**:
   - No painel DNS de `gofas.org`, crie/atualize o registro:
     - Tipo: `CNAME`
     - Nome/Host: `folego`
     - Destino/Valor: `<seu-usuario-ou-org>.github.io.`
   - Aguarde a propagação do DNS, confira em *Settings → Pages → Custom domain* (`folego.gofas.org`) e marque **Enforce HTTPS** assim que o certificado TLS for emitido.
4. **Atualizar o `subject` do VAPID se mudar de domínio**:
   - O `subject` das chaves VAPID (ex.: `mailto:contato@gofas.org` ou `https://folego.gofas.org`) precisa corresponder ao domínio/contato válido do serviço. Ao trocar de domínio, atualize `VAPID_SUBJECT` no backend antes de gerar/enviar notificações (alguns provedores de push como Apple/Mozilla rejeitam `sub` divergente ou inválido).
5. **Deploy opcional do backend de Push (Cloudflare Workers + D1)**:
   - Instale/autentique o Wrangler (`npx wrangler login`).
   - Dentro de `backend/`:
     1. Crie o banco: `npx wrangler d1 create folego-db` e preencha `database_id` em `backend/wrangler.toml`.
     2. Aplique o schema: `npx wrangler d1 execute folego-db --remote --file=schema.sql`.
     3. Configure os segredos reais (sem commitar no repo):
        - `npx wrangler secret put VAPID_PUBLIC_KEY`
        - `npx wrangler secret put VAPID_PRIVATE_KEY`
        - `npx wrangler secret put VAPID_SUBJECT`
     4. Implemente o envio Web Push no `scheduled()` de `backend/worker.js` e faça deploy com `npx wrangler deploy`.
     5. Copie a URL gerada do Worker para `<meta name="folego-api" content="https://...">` em `docs/index.html`.

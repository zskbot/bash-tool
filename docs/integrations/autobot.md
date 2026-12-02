# AutoBot integration

## Source and Preview

- Source repository: https://github.com/WebSandBox/autobot
- Pinned source commit: `e7933d7ad20999dfe1fead5b002b8b2d11573035` (`main` at integration time)
- Pages Preview: https://preview-autobot-staging.autobot-staging-preview.pages.dev/
- Explicit API Preview Worker: https://autobot-cloud-api-preview.websandbox-autobot-staging.workers.dev
- Source path: `integrations/sources/autobot`

The AutoBot repository is included as a pinned Git submodule. Its history, package manifest, Worker, D1 migrations, CI workflows, and license remain owned by the upstream repository. This monorepo does not copy the Worker or apply database migrations.

## Current API surface

The pinned Worker implements:

- `GET /health` and `GET /api/health` — unauthenticated health probes.
- Browser authentication/session routes and provider OAuth start/callback scaffolding.
- Authenticated connection listing/disconnect and repository list/tree/file reads.
- `POST /api/v1/ai/plan` — plan-only response; returns HTTP 503 when the Workers AI binding `AI` is absent.

Repository write operations, branch creation, file commits, approval execution, PR/MR creation, and merge are not implemented in the pinned Worker. Do not advertise these as available actions.

## Runtime and data boundaries

- Use the explicit `wrangler.preview.toml` target for Preview Worker operations. The default `wrangler.toml` points to a different legacy staging Worker/D1 database.
- The Pages Preview and API Preview are distinct services. A working Pages UI does not prove the Worker API, D1, OAuth, or AI binding is healthy.
- Keep `AUTOBOT_API_TOKEN`, `TOKEN_ENCRYPTION_KEY`, OAuth client secrets, and session/auth secrets in the Cloudflare secret store. Never commit them or expose them to browser code.
- Provider OAuth remains disabled until provider credentials and encryption configuration are present and tested.
- The Preview AI route is unavailable until an approved Workers AI binding is configured; do not enable paid resources without explicit cost approval.
- AutoBot documents migrations `0002`–`0006` as applied to its isolated Preview D1 database. Do not replay them against the legacy staging D1 database.
- Browser-authenticated state-changing calls require CSRF validation. Repository reads are tenant/workspace scoped.

## Verification checklist

1. Verify the Pages Preview loads independently.
2. Verify `GET /api/health` and `GET /health` on the explicit API Preview Worker return HTTP 200.
3. Verify unauthenticated protected endpoints reject requests with HTTP 401.
4. Verify registration/login negative cases and the Preview smoke workflow before claiming auth is healthy.
5. Confirm OAuth remains disabled until credentials are configured; do not use a successful redirect as proof that a provider connection exists.
6. Confirm the AI plan endpoint reports its unavailable state until `AI` is configured.

CI and HTTP checks must be observed on the upstream AutoBot repository or its Preview deployment. The bash-tool CI validates the catalog, .gitmodules URL, and pinned gitlink, then initializes only the AutoBot submodule in a dedicated Node.js 22 job and runs `npm run check` (Worker syntax check plus the upstream Node test suite). It does not run the credentialed HTTP smoke workflow, mutate Preview D1, configure secrets, or deploy AutoBot.

## Upstream references

- [AutoBot README](https://github.com/WebSandBox/autobot/blob/main/README.md)
- [OAuth and Ask AI architecture](https://github.com/WebSandBox/autobot/blob/main/docs/architecture/repository-oauth-and-ask-ai.md)
- [Preview Worker configuration](https://github.com/WebSandBox/autobot/blob/main/wrangler.preview.toml)
- [Preview smoke workflow](https://github.com/WebSandBox/autobot/blob/main/.github/workflows/autobot-cloud-api-smoke.yml)

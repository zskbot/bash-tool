# OKK Studio

Browser-first developer workspace combining just-bash, Markdown editing, live preview, and the bash-tool AI SDK integration.

## Local development

Run from the monorepo root:

    pnpm install
    pnpm --filter @okk/studio dev

Open http://localhost:3000.

## Validation

    pnpm --filter @okk/studio typecheck
    pnpm --filter @okk/studio build

## Security model

The browser terminal runs the just-bash interpreter in an in-memory virtual filesystem. It is not a host operating-system shell and cannot access the user's real files. Network, Python, and JavaScript execution are not enabled in this demo.

For AI-agent execution, use the root bash-tool package from a trusted server runtime. Never expose model-provider credentials in browser code.

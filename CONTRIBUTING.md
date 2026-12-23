# Contributing

Contributions to the Astro site and article tooling are welcome.

## Development

```bash
pnpm install
pnpm test:ithome
pnpm check
pnpm build
```

Keep changes focused. Update the documentation and tests when article behavior changes.

## Safety

Do not use a pull request or test fixture to perform a live iThome mutation. Automated tests must not publish, delete, overwrite, solve a CAPTCHA, bypass anti-automation controls, or send a real Telegram notification.

Never commit:

- browser cookies, profiles, or storage state;
- passwords, one-time codes, API keys, or Telegram credentials;
- screenshots, HTML dumps, or logs containing private account data;
- article payload bodies when a minimal synthetic fixture is sufficient.

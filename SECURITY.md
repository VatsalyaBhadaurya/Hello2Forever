# Security Policy

## Reporting a vulnerability

If you discover a security issue, please report it privately. Do not open a
public issue for anything sensitive.

- Email **vatbhadaurya@gmail.com** with a description and steps to reproduce.
- You can expect an acknowledgement within a few days.
- Please give us reasonable time to address the issue before any public
  disclosure.

## Supported version

The live site at [hello2forever.vatsalyaaa.me](https://hello2forever.vatsalyaaa.me),
deployed from the `main` branch, is the supported version.

## Scope and design notes

A few things are intentional, so they are not considered vulnerabilities:

- **The protected reader is deterrence-grade.** It renders the paper to canvas,
  disables selection, copy, right-click, and print, and watermarks every page
  with the viewer's identity. No web viewer can prevent a photograph of the
  screen; the watermark makes any leak traceable instead.
- **ID tokens are verified against Google's public keys** (via `jose`), so the
  server holds no service-account secret. The `/api/paper` and `/api/analyze`
  routes reject requests without a valid Firebase ID token.
- **Chat analysis is processed in memory and never stored.** The raw text is
  discarded in the same request; only the numeric result is returned.

Reports that help harden any of the above are very welcome.

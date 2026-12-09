# Kwadat Kente — Logo Kit

Source: the real Kwadat Kente logo, extracted from the business's own
WhatsApp Business profile screenshot (Dec 2026). Black square mark
(stylised K with kente-weave stripes) over the words "KWADAT KENTE".

## What is in here

| Folder / file | Use it for |
| --- | --- |
| `logo/kwadat-kente-logo-512.png` (and 1024, 2048) | Main logo, black on white — website header/footer, emails, documents |
| `logo/kwadat-kente-logo-transparent-512/1024/2048.png` | Main logo with transparent background — on photos or coloured blocks |
| `logo/kwadat-kente-logo-white-512/1024.png` | White logo, transparent background — on dark backgrounds ONLY |
| `logo/kwadat-kente-logo.png` | Original extracted logo (144x119) |
| `logo/kwadat-kente-mark-512/1024.png` | The square mark alone — avatars, small spaces, watermark |
| `icons/favicon.ico` (16/32/48) | Browser tab favicon |
| `icons/favicon-16x16.png`, `favicon-32x32.png` | Browser tab favicon (PNG) |
| `icons/apple-touch-icon.png` (180) | iOS home-screen icon |
| `icons/android-chrome-192x192.png`, `android-chrome-512x512.png` | Android / PWA icons |
| `social/og-image-1200x630.png` | Link preview image (Facebook, WhatsApp, X) |
| `social/profile-320x320.png` | Social profile picture (full logo) |
| `social/profile-mark-320x320.png` | Social profile picture (mark only — reads better small) |
| `components/Logo.tsx` | Next.js logo component — `<Logo width={180} variant="colour" />` |
| `site.webmanifest` | PWA manifest (references the Android icons) |

## Install (Next.js site)

- Copy `logo/*` to `public/logo/`, `icons/*` to `public/icons/`,
  `social/og-image-1200x630.png` to `public/og-image.png`,
  `site.webmanifest` to `public/site.webmanifest`.
- In `app/layout.tsx` add the favicon + manifest links and the OG image.
- Use `<Logo />` from `components/Logo.tsx` in the header, footer and
  admin login screen.

## Rules

- Do NOT stretch, recolour or add effects to the logo.
- Black logo goes on light backgrounds; white logo goes on dark ones.
- Keep clear space around the logo — at least the height of the mark.
- The mark alone is for small spaces (favicon, avatar). Everywhere else,
  use the full logo with the words.

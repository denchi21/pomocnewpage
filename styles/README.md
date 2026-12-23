# Stylesheet structure

Edit the focused CSS source files in this folder. Their load order is defined in `scripts/build-styles.mjs`.

To combine them into the single `styles.css` file used by the website, run this command from the project root:

```sh
node scripts/build-styles.mjs
```

`styles.css` is generated output. Manual edits to it will be overwritten the next time you build.

## Sections

1. `01-settings.css` — all theme colors (light and dark), fonts and shared defaults.
2. `02-navigation.css` — site header and navigation.
3. `03-hero.css` — hero section.
4. `04-trust-services.css` — trust highlights and services.
5. `05-about.css` — about section.
6. `06-contact.css` — contact details and form.
7. `07-footer-privacy.css` — footer and privacy page.
8. `08-responsive.css` — motion preferences, tablet and mobile layouts.

To change a color in either theme, edit the variables in `01-settings.css`. Do not add `data-theme` color rules to component files.

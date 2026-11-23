# franzmozzi.github.io

Static landing page served as-is by GitHub Pages: no build step. Everything is in `index.html`.

## Checks
- `bundle exec jekyll build` (or `serve`): the `github-pages` gem, i.e. the Jekyll and plugin versions GitHub Pages uses. Gems live in `vendor/bundle`; on a fresh clone run `bundle config set --local path vendor/bundle && bundle install` (Bundler is in `~/.local/share/gem/ruby/3.3.0/bin`). `_site/` must contain only the site files plus `assets/css/style.css`, which the default Primer theme adds (also live). `exclude` in `_config.yml` replaces Jekyll's defaults, so list every dev file there.
- `npm run lint`: html-validate (recommended preset) on `index.html`.
- `npm test`: headless Chromium (puppeteer-core, `/usr/bin/chromium`, override with `CHROME_PATH`) at 1280px and 375px: no console errors, figure loads, no horizontal scroll, title middle within 4px of the fingertip (60.32% of the figure height), title left of the figure.

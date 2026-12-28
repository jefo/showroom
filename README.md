# showroom

Шоурум интерактивного дизайна: редизайны hero-секций и продуктовых экранов.
Отдельный сайт под отдельный домен, не часть портфолио разработчика.

- `/` — лендинг-шоурум: визуальный первый экран, экспонат Cast AI сценариями, подход и контакт.
- `/works/cast-ai-hero/` — живое демо редизайна hero-виджета Cast AI.
  Поддерживает deep links: `?scenario=<id>&step=<0..3>&mode=<before|split|after>`.

## Стек

- Astro 7, статический output
- Svelte 5 для интерактива (`src/works/cast-ai-hero/`)
- Шрифты локально через `@fontsource-variable` (Unbounded, Inter Tight, JetBrains Mono)

## Локально

```bash
bun install
bun run dev
```

Сайт откроется на `http://localhost:4321/`.

```bash
bun run build
bun run preview
```

Сборка кладётся в `docs/` и коммитится: GitHub Pages отдаёт её из ветки `main`, папка `/docs`.
Пока домен не подключён, сайт живёт на `https://jefo.github.io/showroom/` (`base: "/showroom/"`).

## Домен

Когда подключится отдельный домен — поменяйте в `astro.config.mjs` `site` на него, а `base` на `"/"`,
затем пересоберите `docs/` и подключите домен в настройках GitHub Pages.

## Структура

```text
src/
├── components/                зарезервировано под будущие секции
├── data/site.ts               контакты и список сценариев
├── pages/index.astro          лендинг-шоурум
├── pages/works/cast-ai-hero.astro
├── styles/global.css          токены и база
└── works/cast-ai-hero/        Svelte-исходники экспоната
public/shots/                  скриншоты экспонатов
```

## Как добавить новый экспонат

1. Положить исходники в `src/works/<slug>/`.
2. Добавить страницу `src/pages/works/<slug>.astro`.
3. Скриншоты положить в `public/shots/`.
4. Добавить карточку в галерею и (при необходимости) новый блок в `src/pages/index.astro`.

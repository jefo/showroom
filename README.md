# showroom

Шоурум интерактивного дизайна: редизайн обзора механики для hero-секций.
Отдельный сайт под отдельный домен, не часть портфолио разработчика.

- `/` — сразу живой виджет Cast AI: 5 сценариев × 4 шага, сравнение «до / после».
- `/works/cast-ai-hero/` — то же демо отдельной страницей, только виджет.

## Стек

- Astro 7, статический output
- Svelte 5 для виджета (`src/works/cast-ai-hero/`)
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

## Деплой

Сборка кладётся в `docs/` и коммитится: GitHub Pages отдаёт её из ветки `main`, папка `/docs`.
Пока домен не подключён, сайт живёт на `https://jefo.github.io/showroom/` (`base: "/showroom/"`).

Когда подключится отдельный домен — поменяйте в `astro.config.mjs` `site` на него, а `base` на `"/"`,
затем пересоберите `docs/` и подключите домен в настройках GitHub Pages.

## Структура

```text
src/
├── data/site.ts               контакт и подписи
├── pages/index.astro          шоурум: заголовок + встроенный живой виджет
├── pages/works/cast-ai-hero.astro
├── styles/global.css          токены и база
└── works/cast-ai-hero/        Svelte-исходники виджета (сценарии, шаги, Before / After)
```

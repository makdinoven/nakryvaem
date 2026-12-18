# Сторонние материалы / Third-party notices

## Изображения / Images

Фотографии блюд (`public/img/*.webp`), иллюстрации стола (`table*.webp`) и ёлки (`fir.webp`) сгенерированы
нейросетью OpenAI по заказу автора проекта. По условиям использования OpenAI права на результат принадлежат
автору, и он распространяет их вместе с кодом на условиях лицензии MIT (см. [LICENSE](LICENSE)).
Иконки `favicon.svg`, `icon.svg` и `icon-512.png` нарисованы для проекта и распространяются по той же лицензии.

Dish photos, table and fir illustrations were generated with OpenAI image models for the project author, who
owns the output under OpenAI's terms and releases it under the MIT License together with the code.
Изображения сгенерированы ИИ: они показывают, как блюдо может выглядеть, а не конкретные рецепты.
The images are AI-generated illustrations, not photos of real dishes.

## Шрифты / Fonts

Шрифты не входят в репозиторий: страница загружает их с Google Fonts.
Fonts are not bundled; the page loads them from Google Fonts.

| Шрифт / Font | Авторы / Authors | Лицензия / License |
|---|---|---|
| [Unbounded](https://fonts.google.com/specimen/Unbounded) | The Unbounded Project Authors | [SIL Open Font License 1.1](https://openfontlicense.org) |
| [Manrope](https://fonts.google.com/specimen/Manrope) | The Manrope Project Authors | [SIL Open Font License 1.1](https://openfontlicense.org) |

Если вы не хотите обращаться к Google, удалите `<link … fonts.googleapis.com …>` из `public/index.html`:
тогда страница использует системные шрифты.
To avoid requests to Google, remove the Google Fonts `<link>` from `public/index.html`; system fonts will be used.

## Зависимости / Dependencies

Нет. Сервер использует только стандартную библиотеку Node.js. / None: the server uses only the Node.js standard library.

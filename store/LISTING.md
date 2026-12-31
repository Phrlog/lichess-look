# Chrome Web Store: всё для публикации

Тексты ниже копируются в [Developer Dashboard](https://chrome.google.com/webstore/devconsole) как есть.

## Чек-лист

1. Зарегистрировать аккаунт разработчика: разовый взнос $5, нужна верификация email. Если указываешь, что ты trader (продаёшь товары или услуги), понадобится ещё адрес.
2. Собрать архив: `./scripts/package.sh` создаёт `dist/lichess-look-<версия>.zip`.
3. В Dashboard нажать **New item** и загрузить zip.
4. **Store listing**: описание, категория, язык, иконка, скриншоты и промо-плитка (разделы ниже, картинки в `store/images/`).
5. **Privacy**: single purpose, обоснования разрешений и ответы про данные (ниже). Privacy policy URL — опубликованный `PRIVACY.md` (например, ссылка на файл в публичном GitHub-репозитории).
6. **Distribution**: Public или Unlisted (по ссылке), все регионы.
7. **Submit for review**. Обычно проверка занимает от нескольких дней до пары недель. Расширения с host permissions проверяют дольше.

## Store listing

**Category:** Make Chrome Yours → Functionality & UI (запасной вариант: Lifestyle → Games)

**Language:** English (основной), добавить Russian как второй язык листинга

### Summary
Берётся из `manifest.json` (`extDescription` в `_locales/*/messages.json`):

- EN: Lichess-style board, cburnett pieces and lichess sounds on Chess.com. Cosmetic only. Not affiliated with Chess.com or Lichess.
- RU: Доска, фигуры cburnett и звуки в стиле lichess на Chess.com. Только внешний вид. Не связано с Chess.com и Lichess.

### Description (EN)

```
Play on Chess.com with the look and sound of lichess.

• Lichess "brown" board with matching coordinates
• Classic cburnett pieces (also in the promotion picker)
• Lichess-style last-move and selected-square highlights
• Lichess move hints: dots for moves, rings for captures
• Real lichess arrows and circles, premoves in the lichess color
• Lichess "standard" sounds for moves, captures, game start/end and low time
• Choose the check sound: Chess.com's own, lichess robot, lichess sfx or a plain move

Toggle everything from the toolbar popup, or pick only what you like: board colors, pieces, arrows and sounds switch separately.

Cosmetic only: the extension adds stylesheets and swaps sound files. It does not read the board, does not analyse positions, does not inject scripts into Chess.com and does not send any data anywhere. It works with any board, piece or sound theme selected in your Chess.com settings.

Not affiliated with, endorsed or sponsored by Chess.com or Lichess.

Pieces: cburnett by Colin M.L. Burnett (GPLv2+). Board and sounds: the lila authors (AGPLv3+). Source code is distributed under AGPLv3.
```

### Description (RU)

```
Играйте на Chess.com с внешним видом и звуками lichess.

• Коричневая доска lichess и координаты в её цветах
• Классические фигуры cburnett (в том числе при превращении пешки)
• Подсветка последнего хода и выбранной клетки как на lichess
• Подсказки ходов как на lichess: точки для ходов, кольца для взятий
• Настоящие стрелки и кружки lichess, премувы в цвете lichess
• Звуки lichess «standard» для ходов, взятий, начала и конца партии, нехватки времени
• Звук шаха на выбор: родной Chess.com, lichess robot, lichess sfx или как обычный ход

Всё включается и выключается во всплывающем окне на панели. Цвета доски, фигуры, стрелки и звуки переключаются по отдельности.

Только внешний вид: расширение добавляет стили и подменяет звуковые файлы. Оно не читает доску, не анализирует позицию, не внедряет скрипты в Chess.com и никуда не отправляет данные. Работает с любой темой доски, фигур и звуков в настройках Chess.com.

Не связано с Chess.com и Lichess и не одобрено ими.

Фигуры: cburnett, Colin M.L. Burnett (GPLv2+). Доска и звуки: авторы lila (AGPLv3+). Исходный код распространяется под AGPLv3.
```

## Privacy practices

### Single purpose

```
Changes the appearance and sounds of the Chess.com board to the lichess style (board, pieces, highlights and sounds).
```

### Permission justifications

**declarativeNetRequest**
```
Redirects Chess.com sound files (move, capture, check, game start/end, low time) to lichess-style sounds bundled with the extension. Rules are static and only match sound files on chess.com and chesscomfiles.com.
```

**scripting**
```
Used only to register and unregister the extension's stylesheets (css/board.css, css/pieces.css, css/marks.css) on www.chess.com when the user turns board colors, pieces or arrows on or off in the popup. No JavaScript is injected into web pages.
```

**storage**
```
Stores the user's settings locally: on/off switches (master, board colors, pieces, arrows, sounds) and the chosen check sound.
```

**Host permissions (https://*.chess.com/*, https://*.chesscomfiles.com/*)**
```
Needed to apply the stylesheet on www.chess.com and to redirect sound files that Chess.com loads from chess.com and chesscomfiles.com. The extension does not read page content.
```

**Remote code:** No, I am not using remote code.

### Data usage

- Отметить, что расширение **не собирает** ни одну из категорий данных: Personally identifiable information, Health, Financial, Authentication, Personal communications, Location, Web history, User activity, Website content.
- Отметить все три сертификации: не продаю данные третьим лицам, не использую их для посторонних целей, не использую для кредитоспособности.

## Картинки (`store/images/`)

| Файл | Размер | Где нужен |
|---|---|---|
| `icon-128.png` | 128×128 | Store icon (обязательно) |
| `promo-small-440x280.png` | 440×280 | Small promo tile (обязательно) |
| `screenshot-*.png` | 1280×800 | Скриншоты, от 1 до 5 (минимум один обязателен) |

## Риски при ревью

- **Товарные знаки в названии.** «Chess.com» и «Lichess» — чужие знаки. Конструкция «X for Chess.com» обычно проходит как описательная, а дисклеймер «Not affiliated» уже есть в описании. Если ревью отклонит название, запасной вариант: «Brown Board & Classic Sounds for Chess.com».
- **Скриншоты** показывают интерфейс Chess.com. Это обычная практика для расширений к сайтам, но лучше обрезать до доски, без чужих логотипов и ников.

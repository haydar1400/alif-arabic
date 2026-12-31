# Проверка v1.1.1 — 31.12.2026

- `node --test tests/*.cjs`: 58/58, 0 ошибок.
- Проверены 168 записей, исходные MD5, оригинальные ID и SHA-256 обработанных MP3, включая различие Вав/Ха.
- Все шесть знаков воспроизводятся без системного голоса; сукун и шадда имеют честный письменный режим. Колесо не озвучивает ответ до раскрытия; использует те же записи.
- Полная слуховая проверка новых сочетаний носителем языка и проверка физического Android/iPhone остаются ручными.

---

# Проверка v1.1.0 — 31.12.2026

Команда: `node --test tests/*.cjs` (54/54, 0 ошибок). В том числе 46 регрессионных тестов и 8 новых.

| Область | Проверка |
|---|---|
| Карточки | 28 заметок, прежние формы и названия, открытие подробностей |
| Огласовки | 28×8 комбинаций; три варианта шадды; хамза; системный голос и отсутствие голоса |
| Колесо | 4 режима, таймер вращения, проверка, запрет двойной оценки, статистика, вес ошибок, отсутствие непосредственных повторов |
| Паровозик | 12×6, сбор 28 букв, управление и границы, 4 вагона/локомотив вместе |
| Мобильный режим | DOM-имитация автоматического разворачивания, блокировка запуска в portrait, возобновление после поворота, пауза при возврате в portrait, выход |
| Регрессия | 7 уроков, тесты, прогресс, сохранённый профиль, аудио всех 28 записей, исправление Та/То и движение поезда |

Ограничение: браузерный сценарий `tests/browser-v1.1.js` подготовлен, но в этой среде запуск Chromium невозможен: бинарный файл отсутствует. Поэтому реальные размеры и звук на Android/iPhone не объявляются проверенными. Системный арабский TTS может произносить некоторые изолированные слоги/окончания неточно; требуется прослушивание. Проверка на физическом смартфоне: открыть игру, повернуть, попробовать движение, выйти, проверить колесо и произношение сочетаний.

---

# Отчёт тестирования ALIF v1.0.2

Команда: `node --test tests/*.cjs`. Результат проверки подготовленной версии: **46/46**, отказов нет.

Добавлены три регрессионные проверки после сообщения пользователя о беззвучных карточках уроков на смартфоне: открытие урока, переворот, переходы и повторное прослушивание; оба учебных режима и независимость от настройки звука поезда; все семь уроков и отсутствие подсказок в зачётных вопросах. В v1.0.2 две исходные записи Та и То по замечанию пользователя взаимно переназначены, добавлен ещё один регрессионный тест; другие записи не изменялись.

Автоматические проверки также охватывают алфавит, формы, группы, слова, учебные тесты, повторение ошибок, хранилище, игровой процесс, 3D-эффекты, озвучку и программную симуляцию интерфейса.

## Ограничения

Это не ручная проверка звучания на реальном смартфоне. Пользователь одобрил исходный набор на слух; публичную версию 1.0.1 следует повторно проверить на телефоне. Ранее открыта публичная главная страница, каталог, карточка и запуск игры на GitHub Pages.

## Вывод командной строки

```text
✔ pointer: 3D tilt and spotlight follow the pointer, then return to neutral (3.664738ms)
✔ touch: responds while pressed; releasing or scrolling resets without blocking gestures (0.962396ms)
✔ motion preference disables effects; enabling reduced motion clears tilt (1.148264ms)
✔ train collects 28 unique letters in order, never loses or spawns food in its body (23.684229ms)
✔ train wraps at edges, permits body overlap and can play four letters (0.73084ms)
✔ adult game: 12 contextual forms, 4 unique choices, no effect on official progress (1.415422ms)
✔ saved profile migration and invalid value validation (0.573225ms)
✔ wagons face the preceding segment including wrapped edges (0.199518ms)
✔ 28 unique letters, exactly 14 of each group, six non-joining, official names/forms (1.886525ms)
✔ 10 words exactly, exact spelling and parts (0.271084ms)
✔ 7 lessons, 4 per lesson, unique 4 choices, 12 scored and six per direction (9.790724ms)
✔ nine correct does not unlock; ten does; retries are not scored (4.286265ms)
✔ delayed recurrence and three correct streak, late error remains in same session (5.17482ms)
✔ options favor confusable letters and correct index changes (18.426784ms)
✔ save / reload ongoing quiz including selected feedback; corrupted storage safe (1.247501ms)
✔ local dates, missed day, duplicate day and yesterday streak (0.224695ms)
✔ dedicated repetition works with only one difficult letter (0.464273ms)
✔ complete UI route: 7 lessons, cards, test, reload, words, group, drawing and reset (62.355864ms)
✔ incorrect answer visible, extra review appears and score preserved (3.603827ms)
✔ the sun and moon lesson cards have a full-width banner on both sides (3.200741ms)
✔ child profile persists; train collects all letters and speaks each standard Arabic letter name (15.749149ms)
✔ adult forms game UI can finish all 12 questions (4.374907ms)
✔ train sprite, steam and stable recorded Arabic names even when a native voice is installed (12.610171ms)
✔ train is manual, keeps rolling while voice is busy, queues both caught letter names, and pauses only on demand (3.704487ms)
✔ swiping on the board turns the train; keyboard and screen arrows remain available (1.99ms)
✔ no Arabic voice: embedded audio plays all 28 labels without wrong-language speech or stopping gameplay (6.868398ms)
✔ speech engine is not used even if available and faulty (4.704369ms)
✔ the offline audio queue plays sequentially even while the train keeps driving (3.320104ms)
✔ train launch button has a 3D front and real sprite-backed reverse on home and practice (1.933595ms)
✔ non-local Arabic and other system voices cannot override the recordings (2.153273ms)
✔ the 28 embedded clips are real local MP3 assets and Web Speech is not required (17.502005ms)
✔ movement sound loops only while rolling, is silenced before speech, and resumes after every queued letter (2.933617ms)
✔ offline letter playback ducks the real embedded loop including replay, mute and final completion (4.558021ms)
✔ fullscreen fallback preserves current game and supports exit with Escape or navigation (2.249767ms)
✔ native fullscreen enters and exits while keeping the same arena (1.812684ms)
✔ game field and directional keypad occupy separate side-by-side columns with viewport height sizing (1.640247ms)
✔ alphabet hover speaks all 28 Arabic names, in original and grouped views (2.45982ms)
✔ alphabet hover is debounced, handles children, ignores touch and cancels on exit or navigation (3.563517ms)
✔ alphabet card opens with Arabic pronunciation, speaks on flip and navigation, allows replay (1.65544ms)
✔ alphabet uses embedded Arabic recordings, deduplicates active hover and click, and starts the next letter without a queue (3.012475ms)
✔ alphabet speech is independent from muted train sound (4.539534ms)
✔ all 28 recorded names have original-file provenance and correct letter IDs; Sin and Shin are distinct (20.681284ms)
✔ lesson cards speak on opening, flip, arrow, jump and explicit replay without OS speech (4.616388ms)
✔ child and adult lessons use the same recordings; muted train does not mute lessons (2.447972ms)
✔ all seven lesson entry points pronounce the correct letters; scored questions do not disclose the answer (7.778817ms)
✔ Ta and To recordings are mutually reassigned after user listening feedback, without changing letter names (1.556803ms)
ℹ tests 46
ℹ suites 0
ℹ pass 46
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 347.850467
```


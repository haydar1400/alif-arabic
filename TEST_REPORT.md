# Отчёт тестирования ALIF v1.0.1

Команда: `node --test tests/*.cjs`. Результат проверки подготовленной версии: **45/45**, отказов нет.

Добавлены три регрессионные проверки после сообщения пользователя о беззвучных карточках уроков на смартфоне: открытие урока, переворот, переходы и повторное прослушивание; оба учебных режима и независимость от настройки звука поезда; все семь уроков и отсутствие подсказок в зачётных вопросах. Арабские записи не заменялись.

Автоматические проверки также охватывают алфавит, формы, группы, слова, учебные тесты, повторение ошибок, хранилище, игровой процесс, 3D-эффекты, озвучку и программную симуляцию интерфейса.

## Ограничения

Это не ручная проверка звучания на реальном смартфоне. Пользователь одобрил исходный набор на слух; публичную версию 1.0.1 следует повторно проверить на телефоне. Ранее открыта публичная главная страница, каталог, карточка и запуск игры на GitHub Pages.

## Вывод командной строки

```text
✔ pointer: 3D tilt and spotlight follow the pointer, then return to neutral (5.498933ms)
✔ touch: responds while pressed; releasing or scrolling resets without blocking gestures (2.073704ms)
✔ motion preference disables effects; enabling reduced motion clears tilt (2.140083ms)
✔ train collects 28 unique letters in order, never loses or spawns food in its body (31.481685ms)
✔ train wraps at edges, permits body overlap and can play four letters (1.169315ms)
✔ adult game: 12 contextual forms, 4 unique choices, no effect on official progress (1.115705ms)
✔ saved profile migration and invalid value validation (0.494678ms)
✔ wagons face the preceding segment including wrapped edges (0.217885ms)
✔ 28 unique letters, exactly 14 of each group, six non-joining, official names/forms (3.134366ms)
✔ 10 words exactly, exact spelling and parts (0.470282ms)
✔ 7 lessons, 4 per lesson, unique 4 choices, 12 scored and six per direction (7.666367ms)
✔ nine correct does not unlock; ten does; retries are not scored (2.364428ms)
✔ delayed recurrence and three correct streak, late error remains in same session (1.99705ms)
✔ options favor confusable letters and correct index changes (14.705728ms)
✔ save / reload ongoing quiz including selected feedback; corrupted storage safe (1.543823ms)
✔ local dates, missed day, duplicate day and yesterday streak (0.176163ms)
✔ dedicated repetition works with only one difficult letter (0.240689ms)
✔ complete UI route: 7 lessons, cards, test, reload, words, group, drawing and reset (78.389195ms)
✔ incorrect answer visible, extra review appears and score preserved (6.406407ms)
✔ the sun and moon lesson cards have a full-width banner on both sides (2.931173ms)
✔ child profile persists; train collects all letters and speaks each standard Arabic letter name (16.263712ms)
✔ adult forms game UI can finish all 12 questions (2.89594ms)
✔ train sprite, steam and stable recorded Arabic names even when a native voice is installed (12.254091ms)
✔ train is manual, keeps rolling while voice is busy, queues both caught letter names, and pauses only on demand (3.658958ms)
✔ swiping on the board turns the train; keyboard and screen arrows remain available (8.548829ms)
✔ no Arabic voice: embedded audio plays all 28 labels without wrong-language speech or stopping gameplay (14.452431ms)
✔ speech engine is not used even if available and faulty (2.509423ms)
✔ the offline audio queue plays sequentially even while the train keeps driving (3.240484ms)
✔ train launch button has a 3D front and real sprite-backed reverse on home and practice (2.651716ms)
✔ non-local Arabic and other system voices cannot override the recordings (5.196207ms)
✔ the 28 embedded clips are real local MP3 assets and Web Speech is not required (19.498638ms)
✔ movement sound loops only while rolling, is silenced before speech, and resumes after every queued letter (3.558508ms)
✔ offline letter playback ducks the real embedded loop including replay, mute and final completion (6.037151ms)
✔ fullscreen fallback preserves current game and supports exit with Escape or navigation (3.214145ms)
✔ native fullscreen enters and exits while keeping the same arena (2.121935ms)
✔ game field and directional keypad occupy separate side-by-side columns with viewport height sizing (3.000927ms)
✔ alphabet hover speaks all 28 Arabic names, in original and grouped views (2.556804ms)
✔ alphabet hover is debounced, handles children, ignores touch and cancels on exit or navigation (6.558124ms)
✔ alphabet card opens with Arabic pronunciation, speaks on flip and navigation, allows replay (2.444797ms)
✔ alphabet uses embedded Arabic recordings, deduplicates active hover and click, and starts the next letter without a queue (2.911333ms)
✔ alphabet speech is independent from muted train sound (2.41999ms)
✔ all 28 recorded names have original-file provenance and correct letter IDs; Sin and Shin are distinct (19.803087ms)
✔ lesson cards speak on opening, flip, arrow, jump and explicit replay without OS speech (1.398116ms)
✔ child and adult lessons use the same recordings; muted train does not mute lessons (1.571485ms)
✔ all seven lesson entry points pronounce the correct letters; scored questions do not disclose the answer (14.559951ms)
ℹ tests 45
ℹ suites 0
ℹ pass 45
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 449.943099
```

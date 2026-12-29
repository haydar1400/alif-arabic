# Отчёт тестирования ALIF v1.0

Команда: `node --test tests/*.cjs`. Результат финальной проверки подготовленного пакета: **42/42**, отказов нет.

Автоматические проверки охватывают алфавит, формы, группы, слова, учебные тесты, повторение ошибок, хранилище, игровой процесс, 3D-эффекты, озвучку и программную симуляцию интерфейса.

## Ограничения

Это не ручная проверка реального браузера и не экспертная фонетическая оценка. Пользователь одобрил исходный набор на слух; обработанные записи и публичное приложение следует дополнительно прослушать на устройстве. После публикации проверить мобильную вёрстку, ссылку без авторизации, управление/полный экран, звук и сохранение прогресса; провести минутный тест с другим человеком.

## Вывод командной строки

```text
✔ pointer: 3D tilt and spotlight follow the pointer, then return to neutral (3.467342ms)
✔ touch: responds while pressed; releasing or scrolling resets without blocking gestures (1.485847ms)
✔ motion preference disables effects; enabling reduced motion clears tilt (1.422532ms)
✔ train collects 28 unique letters in order, never loses or spawns food in its body (15.095258ms)
✔ train wraps at edges, permits body overlap and can play four letters (0.619945ms)
✔ adult game: 12 contextual forms, 4 unique choices, no effect on official progress (1.303704ms)
✔ saved profile migration and invalid value validation (0.581928ms)
✔ wagons face the preceding segment including wrapped edges (0.275531ms)
✔ 28 unique letters, exactly 14 of each group, six non-joining, official names/forms (1.506377ms)
✔ 10 words exactly, exact spelling and parts (0.214299ms)
✔ 7 lessons, 4 per lesson, unique 4 choices, 12 scored and six per direction (5.73859ms)
✔ nine correct does not unlock; ten does; retries are not scored (1.898062ms)
✔ delayed recurrence and three correct streak, late error remains in same session (1.555681ms)
✔ options favor confusable letters and correct index changes (8.119542ms)
✔ save / reload ongoing quiz including selected feedback; corrupted storage safe (0.903998ms)
✔ local dates, missed day, duplicate day and yesterday streak (0.369621ms)
✔ dedicated repetition works with only one difficult letter (0.306036ms)
✔ complete UI route: 7 lessons, cards, test, reload, words, group, drawing and reset (56.964281ms)
✔ incorrect answer visible, extra review appears and score preserved (4.454675ms)
✔ the sun and moon lesson cards have a full-width banner on both sides (2.326024ms)
✔ child profile persists; train collects all letters and speaks each standard Arabic letter name (11.693634ms)
✔ adult forms game UI can finish all 12 questions (2.64784ms)
✔ train sprite, steam and stable recorded Arabic names even when a native voice is installed (4.955111ms)
✔ train is manual, keeps rolling while voice is busy, queues both caught letter names, and pauses only on demand (2.323256ms)
✔ swiping on the board turns the train; keyboard and screen arrows remain available (1.623732ms)
✔ no Arabic voice: embedded audio plays all 28 labels without wrong-language speech or stopping gameplay (5.236141ms)
✔ speech engine is not used even if available and faulty (1.800976ms)
✔ the offline audio queue plays sequentially even while the train keeps driving (2.692656ms)
✔ train launch button has a 3D front and real sprite-backed reverse on home and practice (2.41319ms)
✔ non-local Arabic and other system voices cannot override the recordings (1.661549ms)
✔ the 28 embedded clips are real local MP3 assets and Web Speech is not required (4.32363ms)
✔ movement sound loops only while rolling, is silenced before speech, and resumes after every queued letter (1.689621ms)
✔ offline letter playback ducks the real embedded loop including replay, mute and final completion (1.813665ms)
✔ fullscreen fallback preserves current game and supports exit with Escape or navigation (1.912913ms)
✔ native fullscreen enters and exits while keeping the same arena (0.906703ms)
✔ game field and directional keypad occupy separate side-by-side columns with viewport height sizing (1.033912ms)
✔ alphabet hover speaks all 28 Arabic names, in original and grouped views (1.368561ms)
✔ alphabet hover is debounced, handles children, ignores touch and cancels on exit or navigation (1.247942ms)
✔ alphabet card opens with Arabic pronunciation, speaks on flip and navigation, allows replay (0.880614ms)
✔ alphabet uses embedded Arabic recordings, deduplicates active hover and click, and starts the next letter without a queue (1.095274ms)
✔ alphabet speech is independent from muted train sound (2.15156ms)
✔ all 28 recorded names have original-file provenance and correct letter IDs; Sin and Shin are distinct (4.304963ms)
ℹ tests 42
ℹ suites 0
ℹ pass 42
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 257.247211
```

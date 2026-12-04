# Адаптер LLM

#127 / X04, NFR-LLM-01, NFR-ARCH-02. Код: `backend/llm/`. Промпты: `prompts/*.yaml`.

Сценарии зовут только `llm.provider`. HTTP и воркер не импортируют GigaChat.

| Файл | Ответственность |
|---|---|
| `provider.py` | `request`, `complete`, `generate_gift_ideas`, `generate_brief_ideas`, `status` |
| `prompts.py` | YAML-шаблон и разбор JSON, в том числе из ` ```json ` |
| `limits.py` | таймауты сценариев и слот `LLM_MAX_CONCURRENT` |
| `errors.py` | `LLMError`: `ProviderUnavailable`, `InvalidResponse`; тайм-аут — `TimeoutError` |
| `gigachat_client.py` | ключ, SDK, `chat_async` |

Другой провайдер — тот же `LLMAdapter` / `Chat`, без правок анкеты и подбора.

## Что уходит в модель

Только поля сценария. Анкета: интересы, тип подарка, стиль. Подбор: профиль, условия, бюджет числом, пожелание отдельным полем. Бриф CLI: `brief`, `occasion`, `budget`. Токены, cookie, сырые реплики в лог и БД не пишем.

Ответ: JSON, можно в одном блоке ` ```json `. Пустая строка — `invalid_llm_response`.

## Точки входа

| Сценарий | HTTP | Кто зовёт модель |
|---|---|---|
| Подсказки «не дарить» | `POST /api/suggest-taboos` | API в том же запросе, `provider.request("suggest_taboos")`, 18 с |
| Подбор дарителя | `POST /api/gift-recipients/{id}/recommendations` | API только ставит очередь; воркер `generate_gift_ideas` |
| Бриф (демо CLI) | очередь `gift_brief` | воркер `generate_brief_ideas`, таймаут `min(60, remaining)` |
| Диагностика ключа | `GET /api/gigachat/status` | `provider.status`, без вызова модели |
| Жив ли процесс | `GET /health` | проверка БД |

## Лимиты

Контракт спеки подбора: вызов модели 60 с, всё задание 120 с.

| Что | Где | Значение |
|---|---|---|
| Параллельные вызовы API+воркер | `LLM_MAX_CONCURRENT`, advisory lock в PostgreSQL | по умолчанию 2 |
| Подсказки анкеты | `QUESTIONNAIRE_TIMEOUT` | 18 с |
| Вызов модели в подборе | `generate_for_job` → `min(GIFT_IDEAS_TIMEOUT, remaining)` | до 60 с |
| Срок задания подбора | `expires_at` | 120 с с постановки |
| Lease воркера | Compose `job_worker.py` | 90 с |
| Таймаут SDK GigaChat | `min(GIGACHAT_TIMEOUT, остаток операции)` | потолок env 120 с, не шире слота и задания |

Ожидание слота входит в таймаут операции. После ожидания в SDK уходит оставшееся время. Слот снимается `pg_advisory_unlock`. Лимит меняют сразу у `app` и `worker`. Тайм-аут SDK считается `TimeoutError`, не «модель недоступна».

## Если модель не ответила

| Ситуация | Анкета | Подбор |
|---|---|---|
| нет ключа / сеть | запасные подсказки, черновик на месте | воркер пробует запасные идеи; если не проходят фильтр — `provider_unavailable`, старые карточки и выбор на месте |
| тайм-аут | можно повторить шаг | то же, код `provider_timeout` |
| не JSON | запасной список | задание `invalid_llm_response`, подборка не затирается |

Живой вызов смотрите в локальном Compose. Настроен ли ключ: `GET /api/gigachat/status`.

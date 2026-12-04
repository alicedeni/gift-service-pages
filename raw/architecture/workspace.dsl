workspace "Gift Service Prototype" "C4 фактической сборки docker compose" {

    !identifiers hierarchical

    model {
        recipient = person "Получатель" "Заполняет и публикует профиль вкусов"
        giver = person "Даритель" "Ищет друга, читает профиль и запрашивает идеи"

        gigachat = softwareSystem "GigaChat" "Внешняя LLM для подсказок и идей" {
            tags "External"
        }

        presentik = softwareSystem "Gift Service «Презентик»" "Хранит предпочтения и выдаёт идеи подарков" {
            web = container "Web App" "Анкета, друзья, поиск, карточки идей" "React 18, TypeScript, Vite" {
                recipient -> this "Заполняет профиль и управляет видимостью" "HTTPS/HTTP"
                giver -> this "Ищет людей, подтверждает дружбу, запускает подбор" "HTTPS/HTTP"
            }

            api = container "API" "Сессии, профиль, дружба, постановка подбора, сохранения" "FastAPI, Python 3.12" {
                web -> this "JSON профиля, дружбы и рекомендаций" "HTTP REST, cookie-сессия"
            }

            worker = container "Worker" "Забирает задания подбора и вызывает LLM" "Python, job_worker.py"

            database = container "Database" "Пользователи, профили, дружба, очередь, подборки, выбор" "PostgreSQL 17" {
                tags "Database"
                api -> this "Читает и пишет состояние сценариев" "SQL"
                worker -> this "SKIP LOCKED, пишет результат задания" "SQL"
            }

            api -> gigachat "Подсказки ограничений анкеты" "HTTPS REST JSON"
            worker -> gigachat "Промпт профиля и условий, текст идей" "HTTPS REST JSON"
        }
    }

    views {
        systemContext presentik "SystemContext" {
            include *
            autoLayout lr
            description "Роли, система и внешняя LLM. Без Telegram в прототипе."
        }

        container presentik "Containers" {
            include *
            autoLayout tb
            description "Контейнеры из backend/compose.runtime.yaml: app (Web+API), worker, db."
        }

        styles {
            element "Person" {
                shape Person
                background #1168bd
                color #ffffff
            }
            element "Software System" {
                background #1168bd
                color #ffffff
            }
            element "Container" {
                background #438dd5
                color #ffffff
            }
            element "Database" {
                shape Cylinder
            }
            element "External" {
                background #999999
                color #ffffff
            }
        }
    }
}

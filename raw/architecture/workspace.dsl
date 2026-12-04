workspace "Презентик" "C4 фактической сборки прототипа на локальном стенде Docker Compose" {
    !impliedRelationships false

    model {
        giver = person "Даритель" "Подбирает и подтверждает подарок другу."
        recipient = person "Получатель" "Публикует интересы и предпочтения."

        presentik = softwareSystem "Презентик" "Хранит профили и помогает подобрать подарок другу." {
            web = container "Веб-клиент" "Показывает анкету, друзей, идеи и выбор." "React 18, TypeScript, Vite" "Браузер"
            api = container "API" "Проверяет сессии и доступ, ставит задания, сохраняет выбор." "FastAPI, Python 3.12"
            worker = container "Воркер подбора" "Берёт задания, проверяет и сохраняет идеи от GigaChat." "Python 3.12, job_worker.py"
            database = container "База данных" "Хранит данные пользователей, очередь, идеи и выбор." "PostgreSQL 17" "Хранилище"
        }

        gigachat = softwareSystem "GigaChat" "Генерирует подсказки анкеты и идеи подарков." "Внешняя система"

        giver -> presentik "Запускает подбор и выбирает подарок" "HTTP" {
            tags "Сценарий подбора"
        }
        recipient -> presentik "Публикует профиль" "HTTP"
        presentik -> gigachat "Запрашивает подсказки и идеи подарков" "HTTPS / JSON" {
            tags "Сценарий подбора"
        }

        giver -> web "Нажимает «Подобрать» и подтверждает подарок" "HTTP" {
            tags "Сценарий подбора"
        }
        recipient -> web "Заполняет и публикует анкету" "HTTP"
        web -> api "Передаёт анкету и условия, читает идеи, сохраняет выбор" "HTTP / REST JSON, cookie-сессия" {
            tags "Сценарий подбора"
        }
        api -> database "Читает профили, ставит задания, хранит выбор" "PostgreSQL / TCP" {
            tags "Сценарий подбора"
        }
        worker -> database "Забирает задания и сохраняет подборки" "PostgreSQL / TCP" {
            tags "Сценарий подбора"
        }
        api -> gigachat "Запрашивает подсказки для анкеты" "HTTPS / JSON"
        worker -> gigachat "Запрашивает идеи по профилю и условиям" "HTTPS / JSON" {
            tags "Сценарий подбора"
        }
    }

    views {
        systemContext presentik "SystemContext" {
            title "C4 Context — Презентик"
            description "Роли и внешняя система локального прототипа."
            include *
            autoLayout lr 235 135
        }

        container presentik "Containers" {
            title "C4 Container — Презентик"
            description "Веб-клиент в браузере, API, воркер и PostgreSQL на локальном стенде. GigaChat расположен вне системы."
            include *
            autoLayout lr 285 165
        }

        terminology {
            person "Роль"
            softwareSystem "Программная система"
            container "Контейнер"
        }

        styles {
            element "Element" {
                width 425
                height 245
                fontSize 30
                strokeWidth 3
            }
            element "Person" {
                shape Person
                background #f3efe9
                stroke #f3efe9
                color #342b28
            }
            element "Software System" {
                shape RoundedBox
                background #5c2b25
                stroke #a55345
                color #fff5ef
            }
            element "Container" {
                shape RoundedBox
                width 460
                height 300
                background #f6eeea
                stroke #b18679
                color #3d2925
            }
            element "Браузер" {
                shape WebBrowser
            }
            element "Хранилище" {
                shape Cylinder
                background #eef3ef
                stroke #6e8b7a
                color #253d31
            }
            element "Внешняя система" {
                background #edf0f3
                stroke #7d8791
                color #303741
            }
            element "Boundary:SoftwareSystem" {
                color #5c2b25
                stroke #b18679
                strokeWidth 3
            }
            relationship "Relationship" {
                fontSize 27
                width 235
                thickness 2
                color #626a73
                style dashed
            }
            relationship "Сценарий подбора" {
                thickness 4
                color #a33722
                style solid
            }
            dark {
                element "Person" {
                    background #37302c
                    stroke #37302c
                    color #fff5ef
                }
                element "Container" {
                    background #412d29
                    stroke #b18679
                    color #fff5ef
                }
                element "Хранилище" {
                    background #243930
                    stroke #829b8b
                    color #ecfaef
                }
                element "Внешняя система" {
                    background #303842
                    stroke #8894a0
                    color #f4f6f8
                }
                element "Boundary:SoftwareSystem" {
                    color #f6d8cd
                    stroke #b18679
                }
                relationship "Relationship" {
                    color #adb7c1
                }
                relationship "Сценарий подбора" {
                    color #ff9f88
                }
            }
        }
    }
}

# FORMA

Демонстрационный магазин мебели для небольших квартир в Польше. Интерфейс на польском, размеры в см, деньги в целых грошах. Заказ записывается в PostgreSQL, настоящих платежей и доставки нет. Используйте вымышленные контакты и отдельный тестовый пароль.

## Публикация

Frontend опубликован на Vercel, API работает на Render, PostgreSQL размещён в Neon. После простоя первый запрос может занять больше времени. Через 5 секунд интерфейс поясняет причину ожидания. Лимит одного запроса составляет 120 секунд. При ошибке загрузки нажмите «Spróbuj ponownie».

Для проверки регистрации и заказов используйте локальный запуск ниже. На опубликованном сайте демонстрационный заказ тоже записывается в БД и уменьшает остатки.

## Устройство

- `backend/Forma.Api` — ASP.NET Core 10, EF Core, Npgsql, Identity. Входная точка в `Program.cs`. Каталоги `Controllers`, `DTOs`, `Services`, `Models`, `Data`, `Migrations` содержат HTTP-обработчики, контракты, логику заказа, сущности, настройки БД и миграции.
- `Data/seed.json` — исходные 24 товара, 48 вариантов и данные категорий. После заполнения источником данных служит БД. Повторный запуск пропускает существующие ID и не восстанавливает списанные остатки.
- `frontend/src/main.jsx` — маршруты React Router. В `api.js` находятся HTTP-запросы и преобразование DTO, в `catalog.js` — загрузчики и форматирование. `ShopContext.jsx` сохраняет корзину и избранное локально. `Checkout.jsx` отправляет ссылку на вариант и количество, показывает расчёт сервера. `Account.jsx` содержит экраны пользователя и администратора.
- Настоящие фото находятся в `frontend/public/images`. Источники и лицензии указаны в [CREDITS](frontend/CREDITS.md).
- [Справочник API и примеры](BACKEND-API.md).

## Локальный запуск в PowerShell

Нужны .NET SDK 10, Node.js 24 с npm и PostgreSQL. Проверено с SDK 10.0.401 и PostgreSQL 19. Команда psql не требуется.

1. В pgAdmin подключитесь к своей локальной службе PostgreSQL. Через Login/Group Roles создайте отдельную роль с правом входа. Создайте пустую базу `forma_dev`, назначив эту роль владельцем. Не выдавайте приложению права суперпользователя. Для тестов используйте отдельную локальную роль с CREATEDB.
2. В первом терминале перейдите в `backend`. Образец имён переменных находится в `backend/.env.example`. Он не загружается автоматически. Введите локальную строку Npgsql скрытым вводом. Укажите в ней Host, Port, Database, Username и Password либо Passfile. Для стандартного локального экземпляра используйте localhost и порт 5432. Не вставляйте секреты в файлы репозитория.

```powershell
Set-Location backend
$env:ASPNETCORE_ENVIRONMENT = 'Development'
$env:ASPNETCORE_URLS = 'http://localhost:5137'
$env:FrontendOrigin = 'http://localhost:5173'
$env:ConnectionStrings__Forma = (Get-Credential -UserName 'Npgsql' -Message 'Wprowadź konfigurację bazy w polu hasła').GetNetworkCredential().Password
dotnet tool restore
dotnet restore
dotnet build
dotnet ef database update --project Forma.Api
dotnet run --no-launch-profile --project Forma.Api -- --seed
dotnet run --no-launch-profile --project Forma.Api
```

Запускайте команды по очереди. Сервер не применяет миграции автоматически. Ключ `--no-launch-profile` сохраняет адрес из переменной окружения. Проверьте [health](http://localhost:5137/api/health), [Swagger](http://localhost:5137/swagger) и [каталог](http://localhost:5137/api/products). Swagger доступен в Development.

3. Во втором терминале из корня проекта выполните

```powershell
Set-Location frontend
npm ci
if (!(Test-Path .env.development.local)) { Copy-Item .env.example .env.development.local }
npm run dev -- --host localhost --port 5173 --strictPort
```

Откройте [FORMA](http://localhost:5173). В `VITE_API_URL` указывается публичный адрес API с суффиксом /api без завершающего слеша. Перезапустите Vite после изменения. Никаких секретов в переменных VITE. Не смешивайте localhost и 127.0.0.1 для адресов браузера и API. CORS разрешает только FrontendOrigin, включая порт.

## Учебный администратор

Используйте только отдельную локальную базу. В терминале backend с теми же переменными выполните команду ниже, выбрав **новый** тестовый e-mail и уникальный пароль длиной от 12 символов с маленькой и большой буквой, цифрой и специальным символом. Команда создаёт новую учётную запись в транзакции. Уже зарегистрированный пользователь не получит повышение прав.

```powershell
$account = Get-Credential -Message 'Nowy administrator lokalny'
try {
  $env:AdminEmail = $account.UserName
  $env:AdminPassword = $account.GetNetworkCredential().Password
  dotnet run --no-launch-profile --project Forma.Api -- --create-admin
} finally {
  Remove-Item Env:AdminEmail, Env:AdminPassword -ErrorAction SilentlyContinue
  Remove-Variable account
}
```

Войдите на /logowanie и откройте /admin. Доступны изменение остатков и статусов. Управление карточками реализовано через API. Отмена меняет статус, автоматического возврата на склад пока нет.

## Проверки

В папке frontend выполните `npm run lint` и `npm run build`. Для сборки задайте VITE_API_URL также в окружении сборки. Локальный файл .env.development.local работает только для dev.

Тесты в `backend/Forma.Tests` требуют отдельную локальную конфигурацию Npgsql. Укажите Host=localhost или 127.0.0.1 и имя базы forma_test. Фикстура добавляет случайный суффикс и создаёт отдельную БД для прогона. Не используйте рабочую роль или рабочую БД. После прогона временные БД остаются для проверки и ручной очистки.

```powershell
$env:FORMA_TEST_DB = (Get-Credential -UserName 'Tests' -Message 'Konfiguracja testowej bazy w polu hasła').GetNetworkCredential().Password
dotnet test
dotnet ef migrations has-pending-model-changes --project Forma.Api
```

Ручной сценарий: зарегистрируйте тестовый аккаунт, войдите, задайте ширину 100 см и найдите LIN. Выберите отделку, добавьте две штуки, проверьте сумму с доставкой, оформите заказ и обновите подтверждение. В /konto должна появиться одна запись. Обычный пользователь не должен иметь доступа к /admin. При выключенном API проверьте повтор загрузки.

## Ограничения

Email аккаунта хранится в Identity, пароль хранится в виде хеша. Поля покупателя, адрес и способ оплаты из тестовой формы в API не отправляются. Гостевой заказ не привязывается к последующему входу. Корзина и избранное общие для профиля браузера, синхронизации между устройствами нет. Получение истории пока без пагинации. Устаревшие остатки сервер проверяет при оформлении.

Корневая папка Vercel — `frontend`, маршруты React Router обслуживаются через `vercel.json`. При разных доменах сайта и API блокировка сторонних cookie может помешать авторизации и отправке форм. Перед настоящей торговлей нужны подтверждение и восстановление e-mail, ограничения запросов, мониторинг и процесс обработки заказов. Проект предназначен для демонстрации.

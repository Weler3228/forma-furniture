# FORMA API

Базовый адрес локальной разработки — `http://localhost:5137/api`. Формат JSON camelCase. Все цены — целые гроши. Ошибка содержит `message` на польском и объект `errors`. Код 400 означает ошибку запроса или CSRF, 401 — требуется вход, 403 — недостаточно прав, 404 — ресурс не найден, 409 — конфликт.

## Чтение

| Метод и путь | Назначение |
|---|---|
| GET /health | Проверка подключения PostgreSQL |
| GET /products | Активные товары и активные варианты |
| GET /products/{slug} | Карточка, например /products/lin |
| GET /categories | Категории |
| GET /categories/{slug} | Например /categories/biurka |
| GET /delivery | Способы доставки, идентификаторы и цена cost |
| GET /auth/me | email и isAdmin. Для гостя email равен null |
| GET /orders/my | История авторизованного пользователя |
| GET /orders/{id} | Снимок своего заказа по GUID |

```http
GET /api/products?search=lin&category=biurka&maxWidth=100&sort=price-asc&page=1&pageSize=12
```

Список содержит items, page, pageSize, totalItems и totalPages. По умолчанию page=1, pageSize=12, максимум 100 записей на страницу. Ширина включительная. Сортировка price-asc или price-desc. При пустой выдаче items пуст, статус 200.

## Сессия и запись

Identity использует HttpOnly-cookie. Во всех запросах браузера включайте credentials: include. Перед каждой записью получите GET /csrf с теми же cookie и передайте поле token в заголовке X-CSRF. После смены сессии предыдущий токен не подходит. Не публикуйте значения cookie и токенов.

Пример из консоли локального frontend для гостевого заказа. Запуск списывает одну единицу в локальной БД. Для повтора с тем же результатом используйте тот же объект order.

```js
const base = 'http://localhost:5137/api'
async function send(path, method, data) {
  const options = { credentials: 'include' }
  const { token } = await (await fetch(base + '/csrf', options)).json()
  return fetch(base + path, {
    ...options, method,
    headers: { 'Content-Type': 'application/json', 'X-CSRF': token },
    body: JSON.stringify(data)
  })
}
const order = {
  requestId: crypto.randomUUID(),
  delivery: 'pickup',
  items: [{ productId: 'lin', variantId: 'lin-1', quantity: 1 }]
}
await send('/orders', 'POST', order)
```

POST /auth/register и POST /auth/login принимают email и password. Регистрация не открывает сессию. Ответ при уже занятом адресе такой же, как при новой регистрации. POST /auth/logout закрывает сессию.

POST /orders принимает как гостевые заказы, так и заказы пользователя. Допустимы courier, carry, pickup. Для каждого варианта передавайте одну строку с количеством от 1 до 1000. Сервер определяет цену и стоимость доставки, фиксирует снимок позиций и списывает остаток внутри транзакции. Клиентская сумма игнорируется. Для нового заказа нужен новый requestId. Снимок возвращает id, createdAt, status, delivery, deliveryCost, totalInGrosze и items.

## Роль Admin

| Метод и путь | Назначение |
|---|---|
| GET /admin/products | Все товары с вариантами, включая отключённые |
| POST /admin/products | Создание, идентификаторы назначает сервер |
| PUT /admin/products/{id} | Полная замена представления товара, пропущенные варианты отключаются |
| DELETE /admin/products/{id} | Мягкое удаление |
| PUT /admin/products/{id}/stock | Изменение количества конкретного варианта |
| GET /admin/orders | Все заказы |
| PUT /admin/orders/{id}/status | Статус заказа |

Пример тела POST /admin/products. Для PUT укажите id существующих вариантов. Их остатки меняются отдельным запросом.

```json
{
  "slug": "lin-demo",
  "name": "Biurko LIN DEMO",
  "categoryId": "biurka",
  "description": "Biurko na drewnianych kozłach.",
  "priceInGrosze": 99900,
  "widthCm": 100, "heightCm": 75, "depthCm": 55,
  "imageUrl": "/images/lin.jpg", "alt": "Biurko z krzesłem",
  "isActive": true,
  "variants": [{
    "name": "Buk", "color": "Naturalny", "material": "Buk",
    "stockQuantity": 3, "additionalPriceInGrosze": 0, "isActive": true
  }]
}
```

```js
await send('/admin/products/lin/stock', 'PUT', { variantId: 'lin-1', stockQuantity: 5 })
await send('/admin/orders/' + orderId + '/status', 'PUT', { status: 'Confirmed' })
```

Возможные статусы: New, Confirmed, InPreparation, Shipped, Completed, Cancelled. Пример использует orderId из ответа сервера, а не requestId.

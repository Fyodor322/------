# Серверная часть бара

## Установка и запуск

1. Установите зависимости:
```bash
cd server
npm install
```

2. Запустите сервер:
```bash
npm start
```

Сервер будет доступен по адресу: http://localhost:3000

## API Endpoints

- `GET /api/dishes` - получить все блюда
- `GET /api/dishes?category=cocktails` - получить блюда по категории
- `POST /api/dishes` - добавить новое блюдо
- `PUT /api/dishes/:id` - обновить блюдо
- `DELETE /api/dishes/:id` - удалить блюдо

## Структура данных

```json
{
  "id": 1,
  "name": "МОХИТО КЛАССИЧЕСКИЙ",
  "description": "Белый ром, лайм, мята, содовая",
  "price": 450,
  "category": "cocktails"
}
```

## Категории

### КУХНЯ
- `appetizers` - Закуски
- `salads` - Салаты
- `main-dishes` - Основные блюда
- `sides` - Гарниры
- `sauces` - Соусы

### БАР
- `alcoholic` - Алкогольные напитки
- `non-alcoholic` - Безалкогольные напитки
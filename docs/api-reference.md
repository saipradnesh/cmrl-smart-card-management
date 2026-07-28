# API Reference — CMRL Smart Card Management System

Base URL: `http://localhost:8080/api`

Interactive docs available at: `http://localhost:8080/api/swagger-ui.html`

---

## Smart Cards  `/v1/smart-cards`

| Method | Path | Description |
|--------|------|-------------|
| `POST` | `/` | Issue a new smart card |
| `GET` | `/` | List all cards (paginated) |
| `GET` | `/{id}` | Get card by ID |
| `GET` | `/number/{cardNumber}` | Get card by card number |
| `PUT` | `/{id}` | Update card details |
| `PATCH` | `/{id}/status?status=` | Update card status |
| `PATCH` | `/{id}/block` | Block a card |
| `PATCH` | `/{id}/unblock` | Unblock a card |

---

## Transactions  `/v1/transactions`

| Method | Path | Description |
|--------|------|-------------|
| `POST` | `/recharge` | Recharge (top-up) a card |
| `GET` | `/{id}` | Get transaction by ID |
| `GET` | `/reference/{referenceNumber}` | Get by reference number |
| `GET` | `/card/{smartCardId}` | List card transactions (paginated) |
| `GET` | `/date-range?from=&to=` | List transactions by date range |

---

## Stations  `/v1/stations`

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/` | List all stations |
| `GET` | `/{id}` | Get station by ID |
| `GET` | `/code/{stationCode}` | Get station by code |
| `GET` | `/line?line=BLUE_LINE` | List stations by metro line |

---

## Response Envelope

```json
{
  "success": true,
  "message": "Success",
  "data": { },
  "timestamp": "2024-01-15T10:30:00"
}
```

## Paginated Response

```json
{
  "success": true,
  "message": "Success",
  "data": {
    "content": [],
    "pageNumber": 0,
    "pageSize": 20,
    "totalElements": 150,
    "totalPages": 8,
    "last": false
  }
}
```

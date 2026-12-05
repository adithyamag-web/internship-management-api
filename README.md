# Internship Management REST API

A beginner-friendly REST API built with **Node.js**, **Express** and **SQLite**. It supports internship CRUD operations, input validation, and pagination.

## Features

- Create, read, update and delete internship records (CRUD)
- SQLite persistence using `better-sqlite3`
- Pagination with `page` and `limit`
- Required-field and URL validation
- Clear JSON responses and HTTP status codes
- Sample seed data and ready-to-use API request examples

## Requirements

- Node.js 18 or later
- npm (included with Node.js)

## Setup

```bash
npm install
npm run seed
npm start
```

The server runs at `http://localhost:3000`.

For development with automatic restart:

```bash
npm run dev
```

## API endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/` | Health check and endpoint overview |
| GET | `/api/internships?page=1&limit=10` | List internships with pagination |
| GET | `/api/internships/:id` | Get one internship |
| POST | `/api/internships` | Create an internship |
| PUT | `/api/internships/:id` | Update an internship |
| DELETE | `/api/internships/:id` | Delete an internship |

### Internship JSON format

All six fields are required for POST and PUT:

```json
{
  "title": "Frontend Developer Intern",
  "company": "Tech Solutions",
  "location": "Chennai",
  "type": "Remote",
  "description": "Build responsive websites.",
  "applyUrl": "https://example.com/apply"
}
```

`applyUrl` must be a valid HTTP or HTTPS URL.

### Example: list records

```bash
curl "http://localhost:3000/api/internships?page=1&limit=10"
```

Successful list response:

```json
{
  "data": [],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 0,
    "totalPages": 0
  }
}
```

### Example: create a record

```bash
curl -X POST http://localhost:3000/api/internships \
  -H "Content-Type: application/json" \
  -d "{\"title\":\"Frontend Developer Intern\",\"company\":\"Tech Solutions\",\"location\":\"Chennai\",\"type\":\"Remote\",\"description\":\"Build responsive websites.\",\"applyUrl\":\"https://example.com/apply\"}"
```

## Validation and status codes

- `200 OK` – successful read, update or delete
- `201 Created` – record created
- `400 Bad Request` – invalid ID, pagination, JSON or required fields
- `404 Not Found` – internship ID does not exist
- `500 Internal Server Error` – unexpected server error

Pagination rules: `page` must be a positive integer; `limit` must be an integer from 1 to 100.

## Database

SQLite database is created automatically at `data/internships.db` on first run. The schema is also available in `schema.sql`. Sample records are inserted by `npm run seed`; the seed command avoids duplicating records if the table is not empty.

## Project structure

```text
Internship-API/
├── data/
│   └── seed-data.json
├── examples/
│   └── requests.http
├── .gitignore
├── database.js
├── package.json
├── README.md
├── schema.sql
├── seed.js
└── server.js
```

## Testing

1. Run `npm install`.
2. Run `npm run seed`.
3. Run `npm start`.
4. Open `http://localhost:3000/` in a browser.
5. Use the requests in `examples/requests.http` with the VS Code REST Client extension, Postman, or curl.

## Notes

This project is a learning/demo API. Replace the sample `example.com` application links with real internship application URLs before production use. Do not commit `node_modules`, the generated SQLite database, or secrets.

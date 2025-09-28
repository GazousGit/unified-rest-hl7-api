## Features

- Express REST API with Pino, Helmet, RateLimit, Swagger
- Prisma ORM with PostgreSQL
- Zod schema validation for merging endpoints input

---

## Quick start

### 1. Install dependencies

```bash
npm i
```

### 2. Copy environement variables

```bash
cp .env.example .env
```

### 3. Add the postgresql docker

```bash
docker compose up -d
```

### 4. Migrate Database

```bash
npx prisma generate
npx prisma migrate
```

### 5. Sarting the api

```bash
npm run dev
```

### 6. Checking issues

```bash
npm run check
```

### 7. Clean & Reinstall

```bash
npm run clean
```

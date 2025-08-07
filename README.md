## Node + Postgres demo (Railway-ready)

### Local development

Option A: Docker Compose (recommended):

1. Start Postgres and the backend:
   ```
   docker compose up --build
   ```
2. Open `http://localhost:3000` and submit the form. Data is stored in Postgres.

Option B: Run backend directly (requires local Postgres):

1. Install deps:
   ```
   cd backend
   npm install
   ```
2. Set env in `backend/.env`:
   ```
   PORT=3000
   DATABASE_URL=postgres://postgres:postgres@localhost:5432/postgres
   PGSSL=false
   ```
3. Start:
   ```
   npm run dev
   ```
4. Open `http://localhost:3000`.

### Railway deployment

1. Push this repo to GitHub.
2. In Railway, create a new project from your repo.
3. Add a PostgreSQL database plugin. Copy its `DATABASE_URL`.
4. In your Railway service variables (for the backend):
   - `PORT=3000`
   - `DATABASE_URL=<paste from Railway Postgres>`
   - `PGSSL=true`
5. Deploy; Railway will build with the `backend/Dockerfile`. Once live, open the service URL and submit the form.


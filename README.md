# Balance Flow Server (NestJS)

Backend service for managing user balances with high consistency using PostgreSQL transactions.

## Prerequisites

- **Node.js**: v18 or higher
- **PostgreSQL**: Running instance with a database named `balance_db`

## Setup Instructions

1. **Install Dependencies**:

   ```bash
   npm install
   ```

2. **Database Configuration**:
   Update the credentials in `app.module.ts` or set the following environment variables:

   - `DB_HOST` (default: localhost)
   - `DB_PORT` (default: 5432)
   - `DB_USERNAME` (default: postgres)
   - `DB_PASSWORD` (default: password)
   - `DB_DATABASE` (default: balance_db)

3. **Run Migrations**:
   The app is configured to run migrations automatically on startup (`migrationsRun: true` in `app.module.ts`). To run them manually:

   ```bash
   npm run migration:run
   ```

4. **Start the Server**:
   ```bash
   npm run start:dev
   ```
   The server will be available at `http://localhost:3000`.

## API Endpoints

- `POST /balance/deduct`: Deduct amount from user balance.
- `GET /balance/history`: Fetch transaction history for the user.

_Note: All endpoints require a Bearer token in the Authorization header. In this demo, a dummy token is accepted by the JWT strategy._

## Architecture Notes

- **Transactions**: Uses TypeORM DataSource transactions with `pessimistic_write` locks to ensure balance updates are atomic and prevent race conditions.
- **Validation**: Uses `class-validator` to ensure transaction amounts are positive numbers.
- **Security**: Implements `passport-jwt` for authentication.

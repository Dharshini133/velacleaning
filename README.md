# Vela Cleaning – Phase 1-3 Starter

Done in this folder:
- Phase 1: Homepage (navbar, hero, services, how it works, FAQ, footer)
- Phase 2: Role selection + login (customer / owner / employee), JWT, protected routes, forgot/reset password
- Phase 3: Customer registration + 6-digit email OTP (5 min expiry, resend, 5-attempt limit)
- Basic dashboards for all 3 roles; Owner can create employees (emailed temp password)

## Run (Windows / VS Code)

### 1. Backend
    cd back
    copy .env.example .env      (then edit .env: MONGO_URI, JWT_SECRET, SMTP)
    npm install
    npm run seed:owner          (creates owner login once)
    npm run dev                 (runs on http://localhost:5000)

### 2. Frontend (new terminal)
    cd front
    npm install
    npm run dev                 (runs on http://localhost:5173)

## Test checklist
1. Open http://localhost:5173
2. Register a customer -> OTP arrives by email (if SMTP is empty, the OTP prints in the BACKEND terminal)
3. Verify OTP -> lands on customer dashboard
4. Logout -> Login as Owner (owner@velacleaning.com / Owner@12345 from .env) -> Employees -> add employee
5. Login as that employee using the emailed temporary password

## Owner sign-up
Owner sign-up is protected by a private setup code. Set `OWNER_SIGNUP_CODE` in `back/.env`, then open `http://localhost:5173/owner-signup`. Keep the code private; anyone who has it can create an owner account.

## Gmail SMTP
Google Account -> Security -> 2-Step Verification ON -> App passwords -> create one -> put it in SMTP_PASS.

Next: Phase 4 (Customer dashboard modules) onwards.

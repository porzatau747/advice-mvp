# Task Template: [Task Title]

Use this template to structure feature development, system refactoring, or bug fixes for **Advice Match & Service Hub**.

---

## 1. Context & Motivation

- **Background & Context**: Describe the issue or new feature requested.
- **Business Impact**: Identify why this change is necessary and how it affects conversion rates.

---

## 2. Proposed Changes & Impact Assessment

### Affected Components
List files that must be created, edited, or removed. Specify if the changes impact backend APIs, client UI, or database models.
- `[MODIFY]` `src/lib/...`
- `[NEW]` `src/app/...`

### Database Migrations
Does this task modify database models?
- [ ] No database changes required.
- [ ] Yes (requires updating `prisma/schema.prisma` AND `prisma/schema.postgres.prisma`).
- *Note*: Remember to run `npx prisma generate` and `npx prisma db push` (or PG equivalents) after modification.

### Architecture Invariants Checklist
Verify that changes conform to architecture invariants before implementation.
- [ ] If changing matching parameters, does it update weights inside `src/lib/matching.ts`?
- [ ] If changing endpoints, did we update authorization rules via `src/lib/admin-auth.ts`?
- [ ] Are any hardcoded file references introduced that would break cloud deployments?
- [ ] Does this introducing any client-side state dependencies that break mobile responsiveness?

---

## 3. Implementation Checklist

Detailed TODO steps:
- [ ] **Step 1: Write logic test assertions**
  - Add test assertions inside `scripts/test-logic.ts` to cover the new matching/scoring conditions.
- [ ] **Step 2: Update Core Libraries**
  - Modify `src/lib/matching.ts`, `src/lib/lead-scoring.ts`, or `src/lib/reply-generator.ts` as needed.
- [ ] **Step 3: Run Local Verifications**
  - Execute `npm run test:logic` to verify the logic tests pass successfully.
- [ ] **Step 4: Implement Front-End / API updates**
  - Modify Page UI components or Next.js route API handlers.
- [ ] **Step 5: Staging Verification**
  - Run local builds using `npm run build` and `npm run start` to verify compiler stability.

---

## 4. Verification & Testing

### Automated Checks
Commands to run:
- [ ] `npm run test:logic`
- [ ] `npm run lint`
- [ ] `npm run build`

### Manual Verification Flow
Outline the steps to test using a browser or API client (e.g., `curl` statements).
1. Step 1...
2. Step 2...

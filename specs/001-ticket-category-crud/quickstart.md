# Quickstart: CI Ticket Category Management

**Branch**: `001-ticket-category-crud` | **Date**: 2026-05-28

---

## Prerequisites

- Java 21, Maven 3.x
- Node 18+, npm
- Backend running on `http://localhost:8080`
- Frontend running on `http://localhost:5174` (or 5173)

---

## Running the Application

```bash
# Terminal 1 — Backend
mvn spring-boot:run

# Terminal 2 — Frontend
cd frontend && npm run dev
```

---

## Trying the Feature

### 1. Manage Categories

Navigate to **Categories** in the sidebar (new nav item).

- **Create**: Click "New Category", enter a name (e.g., "Security"), optional description, Save.
- **Edit**: Click the edit icon on any row, change the name/description, Save.
- **Delete**: Click the delete icon. If the category is in use, you'll see an error — remove the ticket association first.

### 2. Assign a Category to a CI Ticket

1. Open any CI Ticket (create new or edit existing).
2. In the form, find the **Category** dropdown (replaces the old free-form tags).
3. Select a category from the list, or leave it blank for "no category".
4. Save the ticket.

### 3. Verify Rename Propagation

1. Assign category "Alpha" to one or more tickets.
2. Go to the Categories page, rename "Alpha" → "Beta".
3. Open the tickets — they now display "Beta" without any manual change.

---

## API Quick Reference

```bash
# List all categories
curl http://localhost:8080/api/ticket-categories

# Create a category
curl -X POST http://localhost:8080/api/ticket-categories \
  -H "Content-Type: application/json" \
  -d '{"name":"Security","description":"Security and compliance tickets"}'

# Update a category name (rename propagates to all tickets)
curl -X PUT http://localhost:8080/api/ticket-categories/{id} \
  -H "Content-Type: application/json" \
  -d '{"name":"Security & Compliance","description":"..."}'

# Delete a category (returns 409 if in use)
curl -X DELETE http://localhost:8080/api/ticket-categories/{id}

# Create a CI ticket with a category
curl -X POST http://localhost:8080/api/ci-tickets \
  -H "Content-Type: application/json" \
  -d '{"title":"Fix auth bug","categoryId":"{category-id}","startDate":"2026-06-01","endDate":"2026-06-30","romSize":"S","componentIds":["..."]}'
```

---

## Key Files Changed

### Backend (new)
- `entity/TicketCategory.java`
- `repository/TicketCategoryRepository.java`
- `service/TicketCategoryService.java`
- `controller/TicketCategoryController.java`
- `dto/request/CreateTicketCategoryRequest.java`
- `dto/request/UpdateTicketCategoryRequest.java`
- `dto/response/TicketCategoryResponse.java`
- `mapper/TicketCategoryMapper.java`

### Backend (modified)
- `entity/CITicket.java` — replace `@ElementCollection categories` with `@ManyToOne category`
- `dto/request/CreateCITicketRequest.java` — replace `List<String> categories` with `String categoryId`
- `dto/request/UpdateCITicketRequest.java` — same
- `dto/response/CITicketResponse.java` — replace `List<String> categories` with `TicketCategoryResponse category`
- `mapper/CITicketMapper.java` — update mapping logic
- `service/CITicketService.java` — resolve category by ID on create/update
- `repository/CITicketRepository.java` — add `existsByCategoryId` query

### Frontend (new)
- `api/ticket-categories.ts`
- `pages/CategoriesPage.tsx`

### Frontend (modified)
- `types/index.ts` — add `TicketCategory` type, update `CITicketData`
- `api/ci-tickets.ts` — replace `categories?: string[]` with `categoryId?: string`
- `pages/CITicketFormPage.tsx` — replace tag input with category dropdown
- `pages/CITicketDetailPage.tsx` — replace tag display with category name display
- `pages/CITicketsPage.tsx` — display category name in ticket list
- `components/Layout.tsx` — add Categories nav link
- `main.tsx` — register `/categories` route

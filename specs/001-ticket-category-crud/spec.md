# Feature Specification: CI Ticket Category Management

**Feature Branch**: `001-ticket-category-crud`  
**Created**: 2026-05-28  
**Status**: Draft  
**Input**: User description: "CI Ticket Categories Management: Add a TicketCategory entity (ID, name, description) with full CRUD management page. Replace the free-form categories text field on CI Tickets with a dropdown that displays Category Name but stores the Category ID as a foreign key, so renames propagate automatically."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Manage Ticket Categories (Priority: P1)

An administrator navigates to a dedicated Categories management page and can create, view, edit, and delete categories. Each category has a unique name and an optional description. This page is accessible from the main navigation.

**Why this priority**: Categories must exist before CI Tickets can use them. This is the foundational story — without it, nothing else works.

**Independent Test**: Can be fully tested by navigating to the Categories page, creating a category, editing it, and deleting it — delivers a complete categories management experience independently.

**Acceptance Scenarios**:

1. **Given** the Categories page is open, **When** the user fills in a name and clicks Save, **Then** the new category appears in the list with its assigned ID and description.
2. **Given** an existing category, **When** the user edits its name and saves, **Then** the updated name is reflected in the list.
3. **Given** an existing category, **When** the user deletes it, **Then** it is removed from the categories list.
4. **Given** the user tries to save a category with no name, **When** they submit the form, **Then** a validation error is shown and the category is not saved.
5. **Given** a category name that already exists, **When** the user tries to save it, **Then** a duplicate-name error is shown.

---

### User Story 2 - Select Category on CI Ticket via Dropdown (Priority: P2)

When creating or editing a CI Ticket, the previously free-form "Categories" text field is replaced with a dropdown. The dropdown lists all available category names. Internally, the selection stores the Category ID, not the name text.

**Why this priority**: This is the core user-facing change to CI Tickets. Depends on P1 (categories must exist to populate the dropdown).

**Independent Test**: Can be fully tested by opening a CI Ticket form, selecting a category from the dropdown, saving, and verifying the ticket displays the correct category name.

**Acceptance Scenarios**:

1. **Given** at least one category exists, **When** the user opens a CI Ticket create/edit form, **Then** the Categories field shows a dropdown populated with category names.
2. **Given** the user selects a category and saves the ticket, **When** the ticket is viewed, **Then** the category name is displayed correctly.
3. **Given** no categories exist, **When** the user opens a CI Ticket form, **Then** the dropdown is empty (or shows a placeholder indicating no categories are defined).
4. **Given** a ticket already has a category, **When** the ticket is edited, **Then** the dropdown pre-selects the previously saved category.

---

### User Story 3 - Category Rename Propagates to All Tickets (Priority: P3)

When an administrator renames an existing category, all CI Tickets associated with that category immediately reflect the new name without any manual update.

**Why this priority**: This validates the key integrity guarantee of ID-based association. Requires P1 and P2 to be in place first.

**Independent Test**: Can be fully tested by assigning a category to a ticket, renaming the category, and confirming the ticket displays the updated name automatically.

**Acceptance Scenarios**:

1. **Given** one or more tickets are associated with category "Alpha", **When** the category name is changed to "Beta", **Then** all those tickets now display "Beta" without any additional action.
2. **Given** a category is renamed, **When** the Categories dropdown is opened on any ticket form, **Then** the renamed value appears in the dropdown.

---

### Edge Cases

- What happens when a category that is in use by one or more CI Tickets is deleted? The system must prevent deletion and display an informative error.
- What if the category field is left blank on a CI Ticket? The category association is null — the field is optional.
- What happens if the categories list grows very long? The dropdown remains usable via scrolling.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST provide a dedicated Categories management page accessible from the main navigation.
- **FR-002**: The Categories page MUST support creating a new category with a Name (required, unique) and Description (optional).
- **FR-003**: The Categories page MUST support editing an existing category's Name and Description.
- **FR-004**: The Categories page MUST support deleting a category that is not currently referenced by any CI Ticket.
- **FR-005**: System MUST prevent deletion of a category in use by at least one CI Ticket, and display an informative error message.
- **FR-006**: Category names MUST be unique across the system; duplicate names are rejected with a clear error.
- **FR-007**: Each category MUST have a stable internal identifier (Category ID) that never changes when Name or Description is updated.
- **FR-008**: The CI Ticket create/edit form MUST replace the free-form categories text field with a dropdown list of all available categories.
- **FR-009**: The dropdown MUST display Category Names to the user but store the Category ID as the association on the CI Ticket record.
- **FR-010**: When a category name is updated, all CI Tickets associated with that category MUST automatically reflect the new name without any manual action.
- **FR-011**: The category field on a CI Ticket MUST be optional (a ticket may have no category assigned).

### Key Entities

- **TicketCategory**: Represents a classification label for CI Tickets. Attributes: Category ID (stable unique identifier, system-assigned), Name (unique, required, user-editable), Description (optional free text, user-editable).
- **CI Ticket**: Existing entity. The free-form categories text field is replaced with an optional reference to a TicketCategory. A ticket may have zero or one category.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: An administrator can create, rename, or delete a category in under 30 seconds each action.
- **SC-002**: After renaming a category, 100% of existing CI Tickets associated with that category reflect the new name immediately — no manual ticket updates required.
- **SC-003**: The category dropdown on CI Ticket forms populates with all available categories within normal page-load time.
- **SC-004**: Attempting to delete a category in use results in a clear, informative error message 100% of the time with no data loss.
- **SC-005**: All CI Tickets created prior to this feature are preserved and continue to function correctly after migration (existing free-form category text is cleared gracefully, not lost silently).

## Assumptions

- A CI Ticket can be associated with **at most one** category (not multiple). Multi-category support is out of scope for this feature.
- The Categories management page is accessible to all users (no additional role-based access control beyond what the application currently enforces).
- Existing CI Tickets with free-form category text will have that field set to null/no-selection during migration — no automatic matching of old text to new category records.
- The dropdown on the CI Ticket form shows categories in alphabetical order by name.

## Dependencies

- CI Ticket entity and its create/edit forms must exist (already in place on branch `002-team-bandwidth-planner`).
- No external service dependencies required.

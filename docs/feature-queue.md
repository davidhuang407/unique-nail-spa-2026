# Feature queue

## First-party appointments

- Active on `main` at base `a30624cb`, with existing site edits in the working tree.
- Customers can select a service and future available time and revisit their confirmed booking via a private link.
- The authenticated owner can see past and future appointments in one list.
- A concurrent or stale request cannot reserve overlapping time. The appointment and its creation event persist together in SQLite.
- First release assumes one online appointment at a time during posted salon hours. Service duration and scheduling rules must be confirmed before live use.
- Next action: implement the shared store and customer and owner views, then run the browser QA checklist.

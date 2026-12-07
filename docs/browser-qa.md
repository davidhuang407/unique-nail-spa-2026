# Browser QA

Run the integrated app with a disposable SQLite file and a test owner password as described in the README. Use fictional customer names and contact numbers.

- Book from the public site. Verify the confirmation details and reopen the private link in a fresh session. An invalid link shows no booking.
- Open a booking in two tabs. Submit the same time from both and verify that a single appointment is made. Reload availability and check that overlapping times are gone.
- Open the owner page without signing in. Verify incorrect credentials give no access, correct credentials show the same appointment after reload, and signing out removes access.
- Inspect SQLite after booking. Confirm the appointment and one creation event exist. Restart against the same test database and confirm the customer and owner can still view the booking.

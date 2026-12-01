# Release smoke checks

Run on localhost before merging and on the production domain before sharing. Use a private window for public access checks.

1. Open the planner and use keyboard navigation to reach the trip selectors and view links. Check visible focus, the skip link, and heading focus after view changes. Verify mobile bottom navigation and the desktop sidebar.
2. Submit a blank form and a trip with the same origin and destination. Check the inline validation. Try the sample trip from KCC Mall to Fort Pilar, then reverse it. Compare alternatives and expand the leg details. Check that the schematic and demonstration labels update.
3. Estimate the sample trip for regular and student passengers. The default KCC Mall → Fort Pilar option is ₱15.00 regular and ₱12.00 student in the demo dataset. The direct tricycle option shows the regular amount for a student. Pasonanca Park → KCC Mall has an unknown fare and must show an unavailable total.
4. Save an alternate route, reload, open it from Saved, and remove it. Reopen a recent search, then clear the list and verify it stays empty on reload.
5. Search for “Magay” in Destinations. Test a matching and nonmatching category, clear filters, and set a destination from the directory. Search “magkano” and “pasaje” in the phrase guide. Copy a phrase and verify the feedback.
6. Try a trip from Yakan Weaving Village to KCC Mall and check the unsupported-trip message. Simulate a failure on `/data/routes.json` and verify the directory and phrases are still available. Restore the request and use the Retry control.
7. Check layouts at 320, 390, 768, 1024, and 1440 px. Confirm every view fits the viewport, the About trip data dialog opens and closes, and ordinary navigation produces zero browser console errors.

# Mechvac Vacuum Service Coverage Intelligence

## Run
Unzip the folder and double-click `index.html` (Chrome or Edge). Nothing to install, no API key.
Keep the `vendor` folder next to `index.html`: it holds the map, geometry and Excel libraries (MapLibre GL 4.7.1, Turf 7.1.0, SheetJS 0.18.5).
Internet is needed for the satellite imagery (Esri World Imagery) and labels (OpenFreeMap).
Esri's public imagery service has its own terms of use; check them before commercial or public use.

## Three views
- **Coverage**: one brand or a comparison, 20 km by default.
- **Empty spots**: industrial areas with no mapped location of any brand within 100 km.
- **Counter spots**: pick several brands; shows areas where none of them (or, optionally, some of them) is within 100 km.
Shortlist areas with the checkbox, then export a CSV for the visit plan. The industrial areas are in `areas.js`;
their potential rating and applications are a desk judgement, so confirm on visit.

## Colours and screen sizes
The **Colours** button has three settings: Auto follows the device's light or dark mode, Light and Dark stay fixed.
On a phone, **Filters and key** opens the filters and the colour key.

## Read the numbers correctly
- A red city means "outside mapped 20 km service-centre radius - potential opportunity". It does not prove the brand cannot serve it.
- Verified = address found on the company's or channel partner's own website. It does not confirm that service is done there. Check the "role" tag.
- "Office - service not stated" is counted as coverage. "Sales only" and "Production site" are not.
- Pending Verification = directory listing or parent-company assumption. Untick "Count pending" to exclude it.
- Pins are placed at locality level (not surveyed), so check cities near the edge of a circle.
- The list is not complete. Some dealers have no address yet and do not appear on the map.

## Back up your work
Shortlist, visit status, notes, added companies and brand edits are saved in this browser only.
Manage data > **Full backup** downloads all of them in one file. **Restore backup** brings them back or moves them to another
computer: brand data is replaced by the file, the rest is combined with what is there. Reset data downloads a backup first.

## Update data
Manage data > add / edit / delete, or Export CSV, edit in Excel, Import. Edits are saved in this browser only:
export a file to back them up or share them. To change the built-in data for everyone, edit `data.js`
and click "Reset data" in each browser.

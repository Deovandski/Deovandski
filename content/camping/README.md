# Camping/Hiking pictures

Camping/Hiking (#360). The tab's story is in `src/pages/index.astro` (`panel-camping`), with a small gallery after each part:

- `amazon/`: working with Deo's dad in the Amazon and chaperoning author Jim Woodman (PhotoGrid, date captions)
- `geol-107/`: the GEOL 107 class camping trip, Sept 2014 (PhotoGrid, date captions)
- `itasca/`: Itasca State Park, April 2017, the burning log (PhotoGrid, date captions)
- `finland/`: Finland, Minnesota, Aug 30 – Sept 1, 2025 (DayGallery, a banner per day)

Name pictures `YYYY-MM-DD-HHMMSS-<What's-in-it>.jpg` (local time taken), or `YYYY-<What's-in-it>.jpg` for a "Circa YYYY"
caption; a double dash `--` keeps a hyphen. About 2400px on the long side, metadata (EXIF, GPS) stripped, like Cooking.
A new trip needs its own folder and a line in `index.astro`.

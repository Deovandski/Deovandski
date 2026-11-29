# Camping/Hiking pictures

Camping/Hiking (#360). The tab's story is in `src/components/HomeFacets.astro` (`campTrips`): each part sits under its trip's banner, above its photos, under one banner spanning the trip's dates
("Saturday – Sunday 09/13/2014 – 09/14/2014"; "Circa 2006" when the photos only have a year):

- `amazon/`: working with Deo's dad in the Amazon and chaperoning author Jim Woodman
- `geol-107/`: the GEOL 107 class camping trip, Sept 2014
- `itasca/`: Itasca State Park, April 2017, the burning log
- `finland/`: Finland, Minnesota, Aug 30 – Sept 1, 2025

Name pictures `YYYY-MM-DD-HHMMSS-<What's-in-it>.jpg` (local time taken), or `YYYY-<What's-in-it>.jpg` for a "Circa YYYY"
caption; a double dash `--` keeps a hyphen. About 2400px on the long side, metadata (EXIF, GPS) stripped, like Cooking.
A new trip needs its own folder and a line in `src/components/HomeFacets.astro`.

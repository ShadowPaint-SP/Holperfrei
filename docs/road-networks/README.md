# How many kilometres would a German municipality buy?

18 December 2026 · 6,194 municipalities across 10 states

For a first conversation, budget **5–6 km of local roads around 500 residents** and **16 km around 2,000**. Check the [municipality lookup](municipalities.csv) first. Ask the customer for its Straßenbestandsverzeichnis and confirm which sections the collection vehicles actually cover before quoting. A municipal road inventory, a truck route and a mapped street network answer different questions.

## Sales implications

At the [proposed Pro rate](../cost%20revenue%20model.md) of €75/km/year, the median municipality near 500 residents would generate €407 annually. The proposed €2,500 setup fee equals six years of subscription revenue. Near 2,000 residents it equals two years. Near 5,000 the median annual fee reaches €2,790.

- **Test shared onboarding for smaller towns.** Approach a Verbandsgemeinde, Amt or group served by one waste operator. Five typical 500-resident towns would total roughly 27 km and €2,035/year if all local roads qualify. Confirm purchasing authority, shared routes and setup costs before promising a group price.
- **Test direct sales around 5,000–10,000 residents.** The annual subscription more readily absorbs the proposed setup fee here. This is a pricing hypothesis. The data measures neither willingness to pay nor the cost of serving a customer.
- **Ask for area early.** Horbach (AGS 07340025) and Flieth-Stegelitz both have 500 residents. They cover 5.31 and 46.92 km² respectively, with 4.3 and 19.2 local road km. A population-only price would treat them alike.

## Estimates near a target population

Each row includes ±10% of the target, endpoints included. Use the median for a typical lead and the arithmetic mean for estimating the sum across many comparable leads. The middle half spans the 25th to 75th percentiles. Pro uses the unrounded local median. The broader network includes through roads.

| Residents | Municipalities | Mean local km | Median local km | Middle 50% local km | Median broader km | Pro per year |
|---:|---:|---:|---:|---:|---:|---:|
| ~250 | 260 | 4.2 | 3.0 | 1.9–5.0 | 7.5 | €222 |
| ~500 | 399 | 7.3 | 5.4 | 3.5–9.6 | 11.6 | €407 |
| ~1,000 | 353 | 12.5 | 10.0 | 6.9–15.6 | 17.9 | €750 |
| ~2,000 | 215 | 19.0 | 16.2 | 12.1–23.3 | 29.1 | €1,218 |
| ~3,000 | 223 | 28.9 | 25.2 | 17.2–37.9 | 42.5 | €1,888 |
| ~5,000 | 160 | 40.9 | 37.2 | 30.1–48.2 | 60.4 | €2,790 |
| ~10,000 | 105 | 64.2 | 58.5 | 45.8–78.5 | 90.9 | €4,390 |
| ~20,000 | 67 | 108.1 | 96.4 | 79.3–124.5 | 147.7 | €7,233 |
| ~50,000 | 18 | 192.5 | 165.9 | 138.2–243.9 | 239.8 | €12,442 |

## How much area changes the estimate

| Municipal area | Near 500 residents, median local km (count) | Near 2,000 residents, median local km (count) |
|---|---:|---:|
| Under 10 km² | 3.9 (223) | 11.8 (61) |
| 10–25 km² | 8.4 (121) | 15.4 (81) |
| Above 25 km² | 12.3 (55) | 24.4 (73) |

For a missing municipality with 250–5,000 residents, a rough spreadsheet estimate in km is `=0.05513 * population^0.5744 * area_km2^0.4905`. We fitted ordinary least squares to log local length using log population and log area for 4,347 municipalities with positive local length. Holding out each state in turn and pooling predictions, median absolute percentage error fell from 52% with population alone to 32% with area. This tests prediction of mapped roads only.

## All municipalities by size

These bands do not overlap. The largest group by population spans very different cities. Prefer individual measurements for those leads.

| Residents | Municipalities | Mean local km | Median local km | Middle 50% local km | Median broader km | Pro per year |
|---:|---:|---:|---:|---:|---:|---:|
| 0–249 | 914 | 2.8 | 1.9 | 1.1–3.5 | 5.5 | €143 |
| 250–749 | 1,927 | 6.7 | 5.0 | 3.2–8.6 | 10.7 | €374 |
| 750–1,499 | 1,171 | 12.5 | 10.0 | 6.9–16.1 | 18.5 | €752 |
| 1,500–2,999 | 775 | 21.5 | 18.0 | 12.6–27.0 | 32.1 | €1,347 |
| 3,000–4,999 | 475 | 35.9 | 30.9 | 23.0–44.7 | 50.6 | €2,320 |
| 5,000–9,999 | 473 | 53.6 | 48.5 | 37.3–67.1 | 79.4 | €3,637 |
| 10,000–19,999 | 269 | 88.9 | 78.9 | 59.7–105.3 | 117.2 | €5,919 |
| 20,000–49,999 | 139 | 153.5 | 138.2 | 104.0–176.2 | 202.3 | €10,361 |
| 50,000–99,999 | 33 | 247.6 | 237.0 | 181.5–294.3 | 324.4 | €17,775 |
| 100,000+ | 18 | 539.6 | 461.3 | 412.1–586.9 | 640.3 | €34,601 |

## How the measurements work

[Municipality lookup](municipalities.csv) contains one row per municipality. Search by name and state or import the eight-digit AGS as text to preserve leading zeroes. A Gemeinde can contain several villages. Use the whole municipality's population and cadastral area, even if the sales contact is based in just one village.

- **Population and area.** [VG250-EW, 31 December 2025](https://daten.gdz.bkg.bund.de/produkte/vg/vg250-ew_ebenen_1231/2025/) combines BKG boundaries with Destatis population and area. We selected populated land records in the municipality layer (GF 4), excluding unincorporated areas.
- **Roads.** [Geofabrik's German extracts](https://download.geofabrik.de/europe/germany/) dated 17 December 2026, layer `gis_osm_roads_free_1`. We projected road lines to ETRS89 / UTM 32N, clipped each line to the municipal boundary and summed the lengths inside it. Each mapped line counts once regardless of travel direction. Divided roads can have two lines. Generalised borders introduce some error near boundaries.
- **Three nested measurements.** `residential_km` includes residential and living_street. `local_km` adds unclassified, which includes minor roads connecting villages. `broader_km` also includes tertiary, secondary and primary roads and their links. Never add these columns together. All exclude motorway, trunk, service roads, tracks, paths and pedestrian streets. The selection does not verify ownership, pavement, access or collection routes. Zero means no matching line.
- **Coverage.** Seven entire states (Brandenburg, Mecklenburg-Vorpommern, Rhineland-Palatinate, Saarland, Saxony, Schleswig-Holstein and Thuringia) plus the administrative regions of Detmold, Freiburg and Upper Franconia. These regions provide geographic variety and many small municipalities. Every municipality has equal weight. Rhineland-Palatinate and Schleswig-Holstein contribute many more observations than other states. These are sample summaries, not nationally weighted figures.
- **External check.** The [Rhineland-Palatinate audit, table 1](https://rechnungshof.rlp.de/fileadmin/rechnungshof/Berichte__Gutachten_RH_RLP/Gutachten_Erhaltungsplanung_Gemeindestrassennetze__2020_.pdf) reported 3,324 km for its 12 independent cities. We measured 2,917 local km and 4,230 broader km there. For Salmtal the audit reported 6 km and our local estimate is 12.3 km. For Nieder-Olm the figures are 80 and 38.6 km. Different dates and inventories limit the comparison. Applying a single correction factor would miss errors in both directions.

Road lengths derived from [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright) via Geofabrik, [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Boundaries and statistics © [BKG](https://www.bkg.bund.de) (2026) [dl-de/by-2-0](https://www.govdata.de/dl-de/by-2-0), [Datenquellen](https://sgx.geodatenzentrum.de/web_public/gdz/datenquellen/datenquellen_vg_nuts.pdf). Holperfrei filtered the regions, calculated lengths and aggregated the results.

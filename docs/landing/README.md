<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../brand/SVG/wordmark-reverse.svg">
  <img src="../../brand/SVG/wordmark-colour.svg" width="180" alt="Holperfrei">
</picture>

# Holperfrei landing page review

[Open the four interactive studies](index.html). Use the selector above the masthead to switch designs. Each study includes a lead, an explanation of the municipal benefit and a pilot invitation.

## Current state

Holperfrei is a TU Dresden student concept seeking a road department and a fleet partner. The proposal is to capture road surfaces on existing refuse routes and give planners a weekly, ranked list of findings. The commercial proposal is an annual subscription per kilometre. The proposed three-month district pilot would compare detections with inspectors’ observations. The homepage, pitch deck and calculator explain this model. The repository also contains customer research canvases, pitch feedback and cost estimates. The detector is pinned as a Git submodule and was uninitialized in the reviewed checkout. This review covers the demonstration and proposal. [Project overview](../../README.md) · [Pilot and pricing](../../site/for-cities.html) · [Pitch](../../site/pitch.html)

The static homepage already has a distinctive typographic identity, an animated Dresden route, a sample fix list, a survey-frequency graphic, a four-stage damage explorer, a truck photograph, pricing and a pilot invitation. The deeper product demo offers selectable damage details. Local photography and street geometry give the team enough material to test the story before commissioning a shoot. Detection boxes are illustrative and map findings are samples. [Homepage](../../site/index.html) · [Product demo](../../site/how-it-works.html) · [Asset credits](../../site/credits.html)

## What I would change first

1. **Show one actionable finding immediately.** A planner should be able to read a street, see the defect and understand the proposed next inspection before waiting for a route animation. The Monday study puts this directly in the hero. The other studies reach the same decision through a film frame, a damage example or a map stop. [Pitch feedback](../2minpitchfeedback.md)
2. **Make the pilot invitation usable away from the pitch.** The current path ends with an invitation to speak after the presentation or visit the faculty. Give the team a monitored contact address or an enquiry form, then link directly to it from the pilot description. The mockups link to the existing plan until the team supplies a destination. [Current contact section](../../site/about.html#contact)
3. **Separate measured facts from the proposition.** The homepage promises weekly coverage of every street, while its process section says residential streets are driven at least every other week. Promise a weekly report and show which streets were actually observed. Label example photos and data where people inspect them. Describe detector accuracy as something the pilot will measure. Reconcile the windscreen camera on the homepage with the three low-mounted cameras in the pitch before shooting installation footage. [Homepage](../../site/index.html) · [Pitch script](../idea-pitch-3min.md)
4. **Give the pricing comparison a common time horizon.** The current bars compare a one-off survey with one subscription year. Keep the proposed annual rate visible and move the worked comparison to the city page, with duration, coverage and scope explicit. [Current comparison](../../site/index.html#price-title)

## Four production directions

| Study | What the visitor does | Media to produce | Pilot question |
|---|---|---|---|
| Monday fix list | Opens a ranked street finding and reads the suggested inspection. | Replace the illustrative street/photo pairings with a reviewed, anonymised sample report. Keep the sheet readable on first paint. | Can a planner choose a next action from the report? |
| Collection-round film | Plays or pauses a three-frame storyboard. The opening still carries the headline on its own. | Shoot a short, captioned sequence of the collection vehicle, the road-facing camera’s view, then a planner opening that finding. The current stock stills stand in for those shots. Load video on request and retain the poster. | Can a fleet partner explain what changes for its driver? |
| Repair window | Switches between a crack, a crack network and a pothole to compare the inspection or repair decision. | Replace the distinct example roads with dated repeat photos of one location when available. Reserve a matched-image dissolve for that sequence. | Can the visitor explain what an earlier observation changes? |
| Neustadt route atlas | Selects three stops. A marker moves across real street geometry and the finding changes with it. | Reuse the repository’s map. Substitute an approved pilot trace and reviewed findings when available. Keep stop selection usable with the keyboard. | Can the road department identify what the sample route covers? |

**Start with Monday fix list.** It reuses the strongest material, works without playback and answers the question a city buyer brings to the page. Test it with a planner by asking which street they would inspect first and why. Use the collection-round film first for a fleet-partner audience if access to a truck and permission to film are available.

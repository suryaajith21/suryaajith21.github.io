---
title: Constellation Localization
summary: A CPU solver searches a sky mosaic for rotated 32-pixel patches, using constellation geometry to break ties between nearly identical stars.
field: Geometric vision
category: visual-localization
context: NYU Computer Vision (CS-GY 6643)
authors: [Tatsat Bhatnagar, Rishi Ajith]
tools: [Point-source detection, Template matching, Geometric registration, Scene calibration]
repository: https://github.com/suryaajith21/constellation-localization
---

## Two linked localization tasks

I inspected and preprocessed the mosaics, worked with Tatsat Bhatnagar on patch localization and evaluated the system. Each scene requires a choice among 48 constellation drawings. For each 32 × 32 patch, the solver must return its center in the 3,000 × 3,000 mosaic or report that it is absent. Some patches show stars outside the target constellation.

The pipeline detects point sources and builds a catalog of candidate stars. It searches for transformed line-drawing patterns whose nodes have consistent geometric support in the catalog. When the star-field fit is weak, the solver can instead use points from candidate patch matches to find a constellation. Orion and Corona Australis above show one outcome from each path. [Star detector](https://github.com/suryaajith21/constellation-localization/blob/main/cdet/stars.py) · [Pattern identification](https://github.com/suryaajith21/constellation-localization/blob/main/cdet/identify.py)

<figure>
  <a href="/figures/projects/showcase/stars-image-families.webp" title="Open full-size figure"><img src="/figures/projects/showcase/stars-image-families.webp" width="684" height="282" loading="lazy" alt="A labeled Taurus training mosaic, a wide-field Milky Way validation scene, and a DSS-like validation mosaic." /></a>
  <figcaption>Three actual sky inputs from Figure 1a–c. The wide-field images and DSS-like mosaics differ in background structure and how stars saturate.</figcaption>
</figure>

<figure>
  <a href="/figures/projects/showcase/stars-patches.webp" title="Open full-size figure"><img src="/figures/projects/showcase/stars-patches.webp" width="1078" height="340" loading="lazy" alt="Query patches for figure stars, other stars, and absent crops, with their source sky windows shown where a match exists." /></a>
  <figcaption>Figure 1 shows why a patch can be ambiguous. Several off-constellation and absent patches look like the bright, nearly featureless figure stars.</figcaption>
</figure>

## Joint inference

Restricting the search to the 5,000 brightest detections put a candidate within 12 pixels of only **49 of 71** known patch centers. The matcher instead scans the whole image at 36 rotations and three scales. It refines promising sites at full resolution and keeps ten distinct candidates. The training shortlists contained all 71 true sites, but the first choice was correct for only 64.

Zero-mean normalized cross-correlation tolerates brightness changes, so the matcher also checks raw pixel differences to reject shifted copies. A one-to-one assignment prevents two patches claiming the same site. If several sites look alike, proximity to a projected constellation node can break the tie. [Patch localization](https://github.com/suryaajith21/constellation-localization/blob/main/cdet/localize.py) · [Joint solver](https://github.com/suryaajith21/constellation-localization/blob/main/cdet/joint.py)

The presence model separates weak matches from patches that are absent. To adapt its threshold to a new mosaic, the code synthesizes positives and negatives, applies perturbations to mimic changes in image quality, and passes them through the same matcher. That creates a scene-specific calibration set without labeled query locations. [Presence calibration](https://github.com/suryaajith21/constellation-localization/blob/main/cdet/presence.py)

## Where geometry helps

The figure-star score gives full credit within 12 pixels of a true location and falls linearly to zero at 36 pixels. Adding geometry to the assignment raised this score from **0.933 to 1.000** across three development scenes with **116 labeled patches**. The team tuned the method on these scenes.

Geometry can also mislead. In the Taurus mosaic a neighboring Orion pattern fit the detected stars better. Capping the star-pattern score let the patch locations determine which constellation the scene depicted.

Calibration was also tested by drawing 48 present and 32 absent patches per validation sky and degradation profile. On the report’s DSS-like scene, presence F1 was **0.856** under the closer-to-validation profile and **0.807** under the wider profile. The labeled synthetic tests distinguish presence failures from naming a constellation incorrectly. On real validation submissions, the report inspected overlays without ground-truth patch locations.

The pipeline runs on CPU without pretrained weights. The repository’s strict mode reports scene errors during reproduction. [Inference entry point](https://github.com/suryaajith21/constellation-localization/blob/main/run.py)

---
title: NYC Street View Geolocation
summary: Street direction helped locate four-view panoramas. On 2,373 validation locations, adding bearing information cut mean error from 2.354 to 2.158 km.
field: Image geolocation
category: visual-localization
context: NYU Computer Vision (CS-GY 6643)
authors: [Tatsat Bhatnagar, Rishi Ajith]
tools: [StreetCLIP, DINOv3, PyTorch, Cube-map rendering, Haversine distance]
repository: https://github.com/suryaajith21/nyc-street-view-geolocation
---

## From four photographs to a location

I inspected the location grid for leakage, rendered new views, built the street-bearing features and worked on ensembling and evaluation. Tatsat Bhatnagar trained the encoders and built the geographic decoder.

Each sample contains four 90° street-level views, facing north, east, south, and west. The target is a borough and a latitude–longitude pair. The compass reference makes street direction informative, while visual appearance alone can leave several distant neighborhoods plausible.

The renderer treats the source images as the four side faces of a cube. For a new yaw and field of view, it projects each output ray onto the corresponding face and samples it with bilinear interpolation. Narrow views can center on a distant landmark at an intermediate heading, including across a source-image boundary. They reorganize the available evidence without introducing a new viewpoint. [Perspective renderer](https://github.com/suryaajith21/nyc-street-view-geolocation/blob/main/panoviews.py)

<figure>
  <a href="/figures/projects/showcase/nyc-rendered.webp" title="Open full-size figure"><img src="/figures/projects/showcase/nyc-rendered.webp" width="1096" height="282" loading="lazy" alt="Three new views of the same storefront rendered at intermediate headings, followed by yellow line-segment detections on the original east view." /></a>
  <figcaption>The same Manhattan sample re-rendered at three yaw and field-of-view settings. Black regions appear where rays leave the four available cube faces. The rightmost panel shows detected line segments. Project report, Figure 1b–c.</figcaption>
</figure>

## Estimating a geographic distribution

The project compares frozen StreetCLIP features and fine-tuned encoders, including DINOv3. Heads predict geographic cells at resolutions of **64, 512, and 2,048** learned clusters. Distance-aware soft targets give nearby cells credit during training. The ensemble projects each model’s cell distribution onto a common set of labeled reference locations, dividing a cell’s mass among its assigned references. This lets models with different cell boundaries be combined in log-probability space. [Frozen heads and decoder](https://github.com/suryaajith21/nyc-street-view-geolocation/blob/main/frozen_pipe.py) · [Ensemble implementation](https://github.com/suryaajith21/nyc-street-view-geolocation/blob/main/make_sub2.py)

The street-bearing feature uses line segments from the four images to estimate evidence for horizontal vanishing directions. A smoothed orientation signature compares a query against reference sites, with opposite bearings treated as equivalent in the 180° representation. Bearing agreement reweights the visual posterior. It is most useful as a geographic consistency check because parallel streets can occur far apart. [Bearing features](https://github.com/suryaajith21/nyc-street-view-geolocation/blob/main/vp_feats.py)

<div class="evidence-pair">
  <figure><a href="/figures/projects/showcase/nyc-bearing.png" title="Open full-size figure"><img src="/figures/projects/showcase/nyc-bearing.png" width="570" height="630" loading="lazy" alt="Street-bearing histograms with a Manhattan peak near 119 degrees and a Queens peak near 80 degrees." /></a><figcaption>The strongest street bearing is 119° in the Manhattan example and 80° in Queens. Project report, Figure 1f.</figcaption></figure>
  <figure><a href="/figures/projects/showcase/nyc-lattice.webp" title="Open full-size figure"><img src="/figures/projects/showcase/nyc-lattice.webp" width="406" height="402" loading="lazy" alt="Orange training sites and gray candidate lattice points in a three-kilometer window in Manhattan." /></a><figcaption>The 100 m lattice from Figure 1e. Gray nodes let the system predict a location between labeled training examples.</figcaption></figure>
</div>

## Decoding and validation

Choosing the most likely cell ignores how costly a mistake would be. A second cluster of likely locations across the river can move the best estimate, even when the top cell stays the same.

The decoder keeps the **400 highest-weight reference sites**, renormalizes their weights and minimizes weighted distance to them over unoccupied **100 m grid points** near labeled sites. The nearest labeled site supplies the borough. The competition defines error by haversine distance. The decoder and validation script approximate it with straight-line distances in local map coordinates.

On a borough-stratified validation fold of **2,373 locations**, the v3 ensemble reached **2.144 km mean error, 497 m median error, and 0.918 borough macro-F1**. Keeping the ensemble fixed isolates how much of the improvement came from the decoder.

| Decoder on fold 0 | Mean error | Within 150 m |
| --- | ---: | ---: |
| Center of the highest-probability cell | 2.422 km | 9.0% |
| Minimum expected distance over reference sites | 2.354 km | 13.2% |
| Add street-bearing reweighting | 2.158 km | 17.4% |
| Add free lattice nodes | **2.144 km** | 17.0% |

<div class="evidence-pair">
  <figure><a href="/figures/projects/showcase/nyc-error-cdf.webp" title="Open full-size figure"><img src="/figures/projects/showcase/nyc-error-cdf.webp" width="538" height="444" loading="lazy" alt="Cumulative validation error curves comparing the submitted decoder, cell argmax, and single StreetCLIP members." /></a><figcaption>Fold-0 distance distributions from Figure 3b. The steps at short distances reflect the 100 m lattice.</figcaption></figure>
  <figure><a href="/figures/projects/showcase/nyc-error-map.webp" title="Open full-size figure"><img src="/figures/projects/showcase/nyc-error-map.webp" width="432" height="382" loading="lazy" alt="Map of New York validation sites colored by geographic error, with high-error points spread across boroughs." /></a><figcaption>Errors at the true locations from Figure 3d. Wrong-borough predictions were 7.5% of locations and contributed 46% of the mean error.</figcaption></figure>
</div>

For the final v9 ensemble trained on all labeled locations, the project report records a **0.67164 public leaderboard score** on half of the test set. The held-out error above comes from a labeled validation fold. [Evaluation and ablation code](https://github.com/suryaajith21/nyc-street-view-geolocation/blob/main/report_ablation.py)

## What still goes wrong

The last decoder change cut mean error by 14 m but slightly reduced the share within 150 m. The long tail mattered more for the competition score. The 11% of validation locations missed by over 5 km contributed about two thirds of the total distance error. [Reproduction instructions](https://github.com/suryaajith21/nyc-street-view-geolocation#run)

---
title: Formula 1 Onboard Localization
summary: Onboard video reveals where a car is on a circuit. The system retrieves matching frames on familiar tracks and aligns motion from multiple clips to maps of unseen tracks.
field: Video localization
category: visual-localization
context: NYU Computer Vision (CS-GY 6643)
authors: [Tatsat Bhatnagar, Rishi Ajith]
tools: [DINOv2, PyTorch, FFmpeg, Telemetry, Dynamic programming]
repository: https://github.com/suryaajith21/f1-onboard-localization
featuredOrder: 2
---

## Problem and data

Given a forward-facing onboard clip, the system predicts the circuit, the fraction of the lap at the start and end, and six 2D points along the driven path. The output points are sampled between 25% and 75% of clip time in ten-percentage-point increments. The training data contain **15,240 clips across 20 circuits**. The test set has **10,440 clips**, including clips from three circuits with maps and no annotated reference footage. Clips are five to fifteen seconds long.

On a familiar circuit, a frame can match a known lap position. On a new one, a short straight could fit almost anywhere. The system routes a clip to the map-only solver when visual similarity is low and few matches agree on a trajectory. Strong links to other clips help resolve uncertain cases.

## Seen circuits

A frozen DINOv2 encoder describes the top half of each frame, avoiding the car’s nose and halo. Each frame retrieves at most one match per reference lap. The frames vote on the circuit. A learned head adds candidate positions from four-meter bins and a second search using embeddings trained to bring nearby positions on different laps together. [Frame retrieval](https://github.com/suryaajith21/f1-onboard-localization/blob/main/gpu/embed_retrieve.py)

Fitting position directly is difficult because the car brakes and accelerates. The CPU solver converts distance into the time a typical lap takes to reach that point. In this coordinate system a consistent pace traces a nearly straight line. A Hough vote finds the dominant offset and slope, then a robust polynomial fit downweights stray matches. [Seen-track fitting](https://github.com/suryaajith21/f1-onboard-localization/blob/main/scripts/seen_predict.py)

The competition split also contains shared footage. For **1,053 test clips**, the team verified overlap with a training lap by comparing pixels at the proposed offset across multiple frames. The system copied telemetry for the overlapping stretch and shifted the fitted trajectory to meet it elsewhere. This shortcut depends on the split.

## Map-only circuits

A ResNet-34 takes five full frames spanning 320 milliseconds and predicts speed and yaw rate (how fast the car turns) from telemetry supervision. Integrating those signals yields distance traveled and a relative heading profile. The solver builds chains from clips linked by visual overlap and aligns their shared timeline. A chain can span several turns, giving the map matcher more distinctive evidence than a single brief clip. [Ego-motion model](https://github.com/suryaajith21/f1-onboard-localization/blob/main/gpu/ego_common.py)

The map matcher compares heading and curvature in two-meter bins. It compresses extreme curvature values so a banked corner can still match even if the network underestimates the turn. A monotone dynamic program refines the distance mapping without letting the car move backward. The solver then aligns the midpoints of corresponding turns to correct local drift. [Map-only solver](https://github.com/suryaajith21/f1-onboard-localization/blob/main/scripts/unseen_chain.py)

A point-mass lap simulator models grip, power, braking and drag. The team fitted eight shared parameters to median speeds on 20 training circuits. On a new map, the six points use a blend of simulated and video-derived spacing, with 70% weight on simulation. The Hungarian GP sweep above shows the fit on a training track. [Lap simulator](https://github.com/suryaajith21/f1-onboard-localization/blob/main/scripts/lapsim.py)

<div class="evidence-triptych">
  <figure><a href="/figures/projects/showcase/f1-zandvoort.webp" title="Open full-size figure"><img src="/figures/projects/showcase/f1-zandvoort.webp" width="326" height="388" loading="lazy" alt="Zandvoort circuit with colored test-clip chains projected along the gray track map." /></a><figcaption>Zandvoort · 441 clips, 10 chains</figcaption></figure>
  <figure><a href="/figures/projects/showcase/f1-miami.webp" title="Open full-size figure"><img src="/figures/projects/showcase/f1-miami.webp" width="340" height="382" loading="lazy" alt="Miami circuit with test-clip chains covering parts of the gray track map." /></a><figcaption>Miami · 1,146 clips, 13 chains</figcaption></figure>
  <figure><a href="/figures/projects/showcase/f1-sao-paulo.webp" title="Open full-size figure"><img src="/figures/projects/showcase/f1-sao-paulo.webp" width="346" height="332" loading="lazy" alt="São Paulo circuit with colored test-clip chains on the plotted course." /></a><figcaption>São Paulo · 1,740 clips, 12 chains</figcaption></figure>
</div>

These are the final submission’s alignments from Figure 3 of the project report. Gray shows the circuit geometry. Each color marks the stretch covered by one chain, so multiple laps or sessions can appear on the same stretch. At Zandvoort, a banked final corner read as less yaw in the video than its map geometry implied. When the last corner could not be matched, the solver had to extrapolate from the preceding landmarks.

## Reading the evaluation

A wrong circuit earns zero. For a correct circuit, identification contributes 10% of the score, start position 25%, distance traveled 15% and path shape 50%. The scorer aligns the six points by translation, rotation and scale before measuring shape error relative to path length. A plausible shape can therefore earn credit far from the true position. Each circuit has equal weight in the final average. [Scorer](https://github.com/suryaajith21/f1-onboard-localization/blob/main/scripts/scorer.py)

| Change in the submitted system | Public | Private |
| --- | ---: | ---: |
| Frame retrieval and per-clip map matching | 0.85009 | 0.85442 |
| Map-only clip chains | 0.87383 | 0.87688 |
| Larger reference index, tuned fit, and test–test links | 0.88296 | 0.88689 |
| Learned position head and a larger index | 0.90984 | 0.91225 |
| Self-training and ego-motion trained on all circuits in the training set | 0.91052 | 0.91277 |
| Same-lap telemetry transfer | 0.91490 | 0.91683 |
| Final submission with corner landmarks and simulated spacing | **0.91952** | **0.92284** |

<figure>
  <a href="/figures/projects/showcase/f1-ablation.webp" title="Open full-size figure"><img src="/figures/projects/showcase/f1-ablation.webp" width="584" height="334" loading="lazy" alt="Public and private leaderboard scores rise together over successive submissions, from about 0.85 to about 0.92." /></a>
  <figcaption>Project report, Figure 4 left. The early step from per-clip map matching to chain consensus is visible on both leaderboard splits.</figcaption>
</figure>

These are selected competition submissions. Several changes occurred between rows. The seen-circuit route separately scored **0.937 in leave-lap-out validation**, which excludes same-lap transfer and omits the three map-only circuits. The final submission also used two manual choices about reassigning one chain to Zandvoort and matching corners on one São Paulo chain. Reproduction requires the original videos, maps, split metadata and telemetry. [Reproduction instructions](https://github.com/suryaajith21/f1-onboard-localization#run)

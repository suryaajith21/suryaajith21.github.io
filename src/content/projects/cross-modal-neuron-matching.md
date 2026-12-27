---
title: Cross-Modal Neuron Matching
summary: Matching neurons across microscopy images requires finding the overlap first. With only 30% of annotated ex-vivo cells retained, neighboring sections helped register 41 regions instead of 22.
field: Microscopy registration
category: image-and-video
context: NYU Computer Vision (CS-GY 6643)
authors: [Tatsat Bhatnagar, Rishi Ajith]
tools: [Cellpose-SAM, Affine registration, Normalized cross-correlation, SciPy]
repository: https://github.com/suryaajith21/cross-modal-neuron-matching
---

## Two images, different coordinate systems

The pipeline receives in-vivo and ex-vivo microscopy images of the same mouse brain tissue. The in-vivo field of view covers only part of the ex-vivo image. Differences in scale, orientation, contrast, and which cells can be detected make one-to-one image matching unreliable. The output includes instance masks and pairs of mask IDs where there is enough evidence for a correspondence.

Separate Cellpose-SAM models are fine-tuned for the two modalities. Each predicted mask receives an instance identifier. The matcher represents each instance with a centroid, area, and mean intensity. That representation makes the geometric problem one of aligning sparse point sets with outliers and incomplete overlap. [Segmentation training](https://github.com/suryaajith21/cross-modal-neuron-matching/blob/main/cellmatch/train.py) · [Instance features](https://github.com/suryaajith21/cross-modal-neuron-matching/blob/main/cellmatch/match.py)

<figure>
  <a href="/figures/projects/showcase/neuron-input.webp" title="Open full-size figure"><img src="/figures/projects/showcase/neuron-input.webp" width="1074" height="580" loading="lazy" alt="Microscopy preprocessing examples with native and rescaled in-vivo crops, ex-vivo masks, a blob response image, and two registered neighboring sections." /></a>
  <figcaption>Real preprocessing outputs from Figure 2 of the project report. In-vivo images are resized to a common cell diameter. Ex-vivo blob responses provide alignment evidence independent of the instance masks.</figcaption>
</figure>

## Coarse-to-fine registration

The registration code renders centroids as blurred point maps and proposes transforms over orientation and scale. Correlation produces candidate translations in the larger image. Ex-vivo blob responses provide additional image evidence where the segmentation misses a cell. Candidate transforms are rescored and refined with robust nearest-neighbor fits under constraints on the transform. This yields an affine map **x<sub>ex</sub> = A x<sub>in</sub> + t** and an estimate of the in-vivo footprint in the larger image. [Registration implementation](https://github.com/suryaajith21/cross-modal-neuron-matching/blob/main/cellmatch/register.py)

A proposed pair must be mutual nearest neighbors within **eight pixels** after alignment. Confidence combines distance, the margin over the next candidate and a preference for brighter ex-vivo cells. Pairs below 0.3 confidence are dropped. Leaving a cell unmatched avoids forcing a correspondence where only one image shows it. [Matching](https://github.com/suryaajith21/cross-modal-neuron-matching/blob/main/cellmatch/match.py)

When too few cells survive segmentation, a neighboring tissue section can provide a second route to the target. The solver composes transforms across sections and checks the proposed alignment against local blob and centroid evidence before accepting it. [Section-chain refinement](https://github.com/suryaajith21/cross-modal-neuron-matching/blob/main/cellmatch/chain.py)

<figure>
  <a href="/figures/projects/showcase/neuron-chain.webp" title="Open full-size figure"><img src="/figures/projects/showcase/neuron-chain.webp" width="1076" height="306" loading="lazy" alt="A test region aligned through two neighboring tissue sections, with the warped patch overlaid on the target and 16 proposed pairs marked." /></a>
  <figcaption>Section-chain recovery from Figure 5d–f. The direct search did not register this test region. A transform carried over two sections placed its footprint and enabled 16 submitted pairs. The overlay is a label-free inspection.</figcaption>
</figure>

## Segmentation and correspondence evaluation

In **three leave-one-mouse-out folds**, mean in-vivo panoptic quality rose from **0.657** with pretrained Cellpose-SAM to **0.73** after fine-tuning. A predicted cell counts as a match only when its intersection over union (IoU) with the annotated mask exceeds 0.75. Panoptic quality divides the summed IoU of matches by the number of matches plus half the number of missed and extra cells.

A predicted pair earns credit only if both masks match annotated cells and the annotations verify that particular pair. The overall score weights mean panoptic quality across the two modalities and pair F1 equally. A segmentation error can therefore hurt both terms. [Metric implementation](https://github.com/suryaajith21/cross-modal-neuron-matching/blob/main/cellmatch/metric.py) · [Reproduction workflow](https://github.com/suryaajith21/cross-modal-neuron-matching/blob/main/reproduce.sh)

## What the section chain recovered

The report isolates registration by starting with annotated cells on the training mice and retaining only **30% of ex-vivo cells**. The first pass accepted 22 regions. With the section chain, 41 were accepted and pooled pair F1 rose from **0.283 to 0.350**. With masks from the pretrained model, the gain was smaller, from **0.249 to 0.263**.

In the competition, adding blob evidence, a center restriction and section propagation together increased test regions with submitted pairs from **13 to 19 of 29**. The private leaderboard score rose from **0.445 to 0.499** with the same segmentation model. This comparison measures the combined change.

---
title: Computer Vision Notebooks
summary: Five experiments span image restoration, panorama stitching, model interpretation, attention and tracking a rider through occlusion.
field: Computer vision experiments
category: image-and-video
context: NYU Computer Vision (CS-GY 6643)
authors: [Rishi Ajith, Tatsat Bhatnagar]
tools: [OpenCV, PyTorch, SIFT, Grad-CAM, Vision Transformers, CoTracker3]
repository: https://github.com/suryaajith21/computer-vision-notebooks
---

I wrote the restoration notebook and collaborated with Tatsat Bhatnagar on the other four. The examples below come from saved notebook runs. The public notebooks contain the code and written observations.

## Restoration and local features

Per-channel histogram matching applies a mapping from the input cumulative intensity distribution to a reference distribution. It can restore color balance from a reference but does not preserve the way color channels vary together. The notebook also works with multiple degraded observations, compares edge detectors, and uses SIFT correspondences to find a template in a panorama. SIFT provides local features that survive some scale and viewpoint changes. [Restoration and template matching notebook](https://github.com/suryaajith21/computer-vision-notebooks/blob/main/image-restoration-and-template-matching.ipynb)

<figure>
  <a href="/figures/projects/cv-histograms.webp" title="Open full-size figure"><img src="/figures/projects/cv-histograms.webp" width="1200" height="295" loading="lazy" alt="Three plots comparing color-channel intensity distributions for the input, reference, and histogram-matched images." /></a>
  <figcaption>Notebook output from the color restoration exercise. Each plot summarizes red, green, and blue intensity distributions for one of the images.</figcaption>
</figure>

## Homographies and stitching

The geometry notebook estimates runway boundaries from image edges, replaces a planar book cover by warping a quadrilateral, and stitches six views into a panorama. A homography maps points in one image plane to another in homogeneous coordinates. For the panorama, robust fitting rejects inconsistent keypoint matches before the images are warped into a common frame. Repeated texture and parallax can still create bad matches or visible seams. A separate experiment studies segmentation guided by foreground and background clicks. [Geometry and segmentation notebook](https://github.com/suryaajith21/computer-vision-notebooks/blob/main/image-geometry-and-segmentation.ipynb)

<figure>
  <a href="/figures/projects/showcase/cv-rectification.webp" title="Open full-size figure"><img src="/figures/projects/showcase/cv-rectification.webp" width="1100" height="448" loading="lazy" alt="One slanted image of a stone alley next to its rectification in the reference coordinate system." /></a>
  <figcaption>One of the six panorama inputs before and after rectification. The warped view shares the reference geometry. The black border has no pixel support from this source frame.</figcaption>
</figure>

<figure>
  <a href="/figures/projects/showcase/cv-segmentation.webp" title="Open full-size figure"><img src="/figures/projects/showcase/cv-segmentation.webp" width="1160" height="546" loading="lazy" alt="A camouflaged lizard on bark, followed by its segmentation outline and the cutout on a checkerboard." /></a>
  <figcaption>Click-guided segmentation on a low-contrast lizard. The middle panel shows how the contour follows the body and tail, while the cutout makes missed background and boundary errors easier to inspect.</figcaption>
</figure>

## CNN interpretation and motion

Feature maps from early and late layers of ResNet50 and DenseNet121 show different kinds of spatial structure. Grad-CAM weights feature channels by spatially averaged gradients for a chosen output, yielding a coarse heatmap of evidence for that output. The notebook compares layers and architectures, then moves from still images to vehicle motion, person tracking, and animal tracking. [CNN and motion notebook](https://github.com/suryaajith21/computer-vision-notebooks/blob/main/cnn-interpretability-and-motion-tracking.ipynb)

<figure>
  <a href="/figures/projects/showcase/cv-gradcam.webp" title="Open full-size figure"><img src="/figures/projects/showcase/cv-gradcam.webp" width="1060" height="377" loading="lazy" alt="Tiger image, ResNet50 Grad-CAM overlay for the tiger class, and the raw coarse heatmap." /></a>
  <figcaption>ResNet50’s last-layer Grad-CAM for “tiger.” The heatmap concentrates around the head and front body. The raw map is only 7 × 7, which limits how precisely the overlay can localize a feature.</figcaption>
</figure>

<figure>
  <a href="/figures/projects/showcase/cv-traffic.webp" title="Open full-size figure"><img src="/figures/projects/showcase/cv-traffic.webp" width="1160" height="694" loading="lazy" alt="Four time samples of a highway video with car detections, tracking IDs, and optical-flow motion labels." /></a>
  <figcaption>Tracked vehicles at four points in a highway clip. Motion labels are image-plane estimates in pixels per second. Two cars at different depths can have similar image motion at different physical speeds.</figcaption>
</figure>

## Transformers for images

A masked autoencoder reconstructs missing image patches using a ViT encoder and a lighter decoder. The denoising experiment uses local patch similarity to weight nearby observations, then plots attention weights to inspect which pixels contribute. A reference-localization exercise uses pretrained ViT features to compare an object with candidate regions in another scene. The examples test three different uses of patch representations: reconstruction, filtering, and matching. [Vision Transformer notebook](https://github.com/suryaajith21/computer-vision-notebooks/blob/main/vision-transformer-image-analysis.ipynb)

<figure>
  <a href="/figures/projects/showcase/cv-mae.webp" title="Open full-size figure"><img src="/figures/projects/showcase/cv-mae.webp" width="1160" height="1215" loading="lazy" alt="Three rows of masked-autoencoder results showing a corrupted input, a binary missing-patch mask, and the reconstructed image." /></a>
  <figcaption>Reconstructing bicycles, a bird in foliage and a street scene. The supplied mask hides 98 of 196 patches. The encoder sees only the visible half. The decoder fills the gaps, recovering the bicycle wheels more clearly than the small street signs.</figcaption>
</figure>

<figure>
  <a href="/figures/projects/showcase/cv-attention.webp" title="Open full-size figure"><img src="/figures/projects/showcase/cv-attention.webp" width="1160" height="1186" loading="lazy" alt="Patch-attention heatmaps for a coffee cup, a cat, and an astronaut with a selected query window marked on each image." /></a>
  <figcaption>Saved patch-attention maps. Each row shows a selected pixel neighborhood and the weights assigned to nearby patches by the denoising filter.</figcaption>
</figure>

<figure>
  <a href="/figures/projects/showcase/cv-vit-match.webp" title="Open full-size figure"><img src="/figures/projects/showcase/cv-vit-match.webp" width="1160" height="245" loading="lazy" alt="Reference mug, candidate objects in the target image, class-token attention, and a patch-similarity map with the mug region highlighted." /></a>
  <figcaption>Reference localization for a striped mug. The class-token attention and the reference-conditioned patch similarity provide different signals. The latter concentrates strongly on the matching mug.</figcaption>
</figure>

## Depth and point tracking

Vanishing-point depth uses the perspective geometry of a selected plane. Depth Anything V2 predicts a relative depth field from the image, which gives a signal off the plane too. The tracking comparison initializes the same object in each clip and contrasts pyramidal Lucas–Kanade, with a forward–backward consistency check, against CoTracker3’s offline point predictions. [Depth and tracking notebook](https://github.com/suryaajith21/computer-vision-notebooks/blob/main/monocular-depth-and-point-tracking.ipynb)

<figure>
  <a href="/figures/projects/showcase/cv-depth.webp" title="Open full-size figure"><img src="/figures/projects/showcase/cv-depth.webp" width="1160" height="813" loading="lazy" alt="Four scenes comparing original views and vanishing-point annotations with planar geometric depth and Depth Anything V2 predictions." /></a>
  <figcaption>Depth on four notebook scenes. The planar method produces a strong global gradient. The learned model also separates foreground objects, such as the person and the truck, from their backgrounds.</figcaption>
</figure>

<figure>
  <a href="/figures/projects/showcase/cv-track.webp" title="Open full-size figure"><img src="/figures/projects/showcase/cv-track.webp" width="1160" height="245" loading="lazy" alt="Filmstrip from the same video comparing Lucas–Kanade point tracks above with CoTracker3 point tracks below." /></a>
  <figcaption>The cyclist passes behind a tree. Lucas–Kanade tracks points from one frame to the next (top). CoTracker3 uses the whole clip (bottom).</figcaption>
</figure>

On the 80-frame rider clip, Lucas–Kanade retained enough trusted points on **51 frames**. When fewer than five survived, the box continued at a decaying velocity until the tracker found new corners. Its longest loss ran from frames 59 to 71 as the rider passed behind a tree. It recovered on frame 72.

CoTracker3 reported the rider visible on **70 frames**. It processes the full clip and can use later frames to infer where a hidden point went. The counts reflect each tracker’s visibility rule, so they do not measure position accuracy against ground truth.

The notebooks list authorship individually. Running them again requires the input images and clips documented in the repository, and some experiments download pretrained weights. [Input and setup notes](https://github.com/suryaajith21/computer-vision-notebooks#run)

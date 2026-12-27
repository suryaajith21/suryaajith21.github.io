---
title: Penalty Kick Direction Prediction
summary: Pose and video models predicted 74.1% of kick directions correctly in source-grouped validation, but caught only 4 of 181 shots down the middle.
field: Video classification
category: image-and-video
context: NYU Computer Vision (CS-GY 6643)
authors: [Tatsat Bhatnagar, Rishi Ajith]
tools: [Player detection, Pose estimation, Transformers, VideoMAE, Logistic stacking]
repository: https://github.com/suryaajith21/penalty-kick-direction
---

## Predicting before contact

The input is a broadcast clip cut just before the kicker strikes the ball. The two targets are kick direction and goalkeeper movement, each described in three directions from the kicker’s perspective. Apparent left and right can change with the camera angle. Zoom, a moving camera, and other people in the frame make raw image motion a noisy cue.

I worked on frame sampling, player detection, role assignment and camera motion, then evaluated the experiments and visualized the errors. The preprocessing pipeline samples by timestamp to handle different frame rates. A YOLO pose detector trained to distinguish the two players votes with a LightGBM model that uses box geometry and distance to the ball. Tracking the selected boxes keeps the crops centered on the right players. [Preprocessing stages](https://github.com/suryaajith21/penalty-kick-direction/blob/main/reproduce.sh)

A panning camera can make a stationary goalkeeper appear to move. SIFT matches on the background anchor each frame to the last one. RANSAC rejects inconsistent matches while fitting the perspective transform. The line from the kicker to the goalkeeper then defines a common direction across camera angles.

<figure>
  <a href="/figures/projects/showcase/kick-stabilization.png" title="Open full-size figure"><img src="/figures/projects/showcase/kick-stabilization.png" width="670" height="510" loading="lazy" alt="Horizontal keeper position over time with camera motion retained and with camera pan removed." /></a>
  <figcaption>A keeper-track example from Figure 2e. A SIFT and RANSAC homography maps background points to the last frame, changing the motion attributed to the goalkeeper.</figcaption>
</figure>

## Combining kinematics and video

The tabular branch trains boosted trees on features derived from body geometry, joint motion, and player tracks. A pose-sequence Transformer sees ordered observations, including keypoint locations and confidence, role-box geometry, and relative displacement. It uses masks for missing observations. Mirroring the canonical horizontal coordinates also swaps left and right labels. These branches give the system a direct representation of posture and approach. [Kinematic features](https://github.com/suryaajith21/penalty-kick-direction/blob/main/pk/features_kin.py) · [Pose-sequence model](https://github.com/suryaajith21/penalty-kick-direction/blob/main/pk/seqmodel.py)

The video branch fine-tunes VideoMAE on tracked RGB crops, including a lower-body view of the kicker. Each fold’s teacher ensemble supplied pseudo-labels for unlabeled test clips when confidence reached 0.7. The teacher had never seen the held-out fold. This makes the experiment specific to a setting where unlabeled test videos are available during training. [Video training](https://github.com/suryaajith21/penalty-kick-direction/blob/main/scripts/run_m4.py)

For each target, a logistic regression combines the log probabilities from the individual models with the supplied kicking-foot and gender metadata. It learns from out-of-fold predictions so that a model cannot contribute a training-set prediction for a clip it trained on. [Stack and export](https://github.com/suryaajith21/penalty-kick-direction/blob/main/scripts/make_final.py)

## Source-grouped evaluation

The five validation folds keep all clips from a source video together. Splitting the **1,300 labeled clips** at random could put the same camera angle, players and pitch on both sides of the split. The selected stack achieved **74.1% kick-direction accuracy** and **92.7% goalkeeper-direction accuracy** on out-of-fold predictions. The same folds informed model selection, so these numbers describe the selected system on that validation protocol.

The competition export had an additional step. The team identified nine test clips that duplicated labeled footage and copied their labels. That step applies only to the submission. [Duplicate handling](https://github.com/suryaajith21/penalty-kick-direction/blob/main/scripts/apply_dups.py)

<figure>
  <a href="/figures/projects/showcase/kick-confusion.webp" title="Open full-size figure"><img src="/figures/projects/showcase/kick-confusion.webp" width="668" height="320" loading="lazy" alt="Out-of-fold confusion matrices. The kick model seldom predicts the middle class. Goalkeeper predictions are strongest for left and right movement." /></a>
  <figcaption>Counts and row percentages for the out-of-fold stack. Project report, Figure 4d–e.</figcaption>
</figure>

The stack predicted a central kick only nine times in 1,300 clips, correctly identifying **4 of 181** central kicks. It also struggled when the goalkeeper stayed in the middle, getting **9 of 63** right. The overall accuracies largely reflect performance on left and right. [Scoring and stacking code](https://github.com/suryaajith21/penalty-kick-direction/blob/main/pk/models.py)

## What improved the video model

The plant foot lands just before contact. Sampling by timestamp preserved that moment across frame rates. Changing the kicker crop, sampling times, last-frame cutoff and test-time views together raised the public leaderboard score by about **0.014**, with little change on the validation folds. The report attributes the difference to low frame rates and tight framing in the test clips.

<figure>
  <a href="/figures/projects/showcase/kick-members.webp" title="Open full-size figure"><img src="/figures/projects/showcase/kick-members.webp" width="720" height="326" loading="lazy" alt="Out-of-fold kick accuracy by member. Pose models cluster around 0.66 and the later VideoMAE runs approach the final stacked model." /></a>
  <figcaption>Individual kick-direction models in the same grouped folds. Project report, Figure 4a. Pose features remained complementary after the video models overtook them.</figcaption>
</figure>

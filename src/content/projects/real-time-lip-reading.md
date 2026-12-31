---
title: Real-Time Lip Reading with LipNet
summary: A TensorFlow model reads 75 silent video frames at a time. Two GRID clips show how greedy decoding gets one sentence right and drops a letter in the other.
field: Visual speech recognition
category: image-and-video
section: research
period: { start: '2023-06', end: '2023-12' }
context: Data Analytics Internship · National University of Singapore
tools: [TensorFlow, tf.data, OpenCV, 3D convolution, BiLSTM, CTC]
repository: https://github.com/suryaajith21/Lip-Reading
---

## Turning clips into sequences

I built this LipNet implementation during a data analytics internship and later updated it for TensorFlow 2. The model transcribes a sentence from changes in the mouth region over time. Similar mouth shapes can correspond to different sounds, so surrounding frames help resolve ambiguity.

The GRID loader reads one speaker’s clips from `s1`, resizes each frame to 360 × 288, converts it to grayscale and takes a fixed 46 × 140 mouth crop. It pads or trims the sequence to 75 frames and standardizes intensities within the clip. The transcript loader removes `sil` but keeps the short-pause marker `sp` as text. Word timestamps never enter the loss. [Dataset loader](https://github.com/suryaajith21/Lip-Reading/blob/master/src/dataset.py)

## Learning the alignment

Three 3D convolutions with 32, 64 and 96 channels capture short changes in mouth shape. Pooling shrinks the spatial dimensions. Two bidirectional LSTMs with 128 units per direction read the flattened features in both temporal directions. A softmax assigns probabilities to the character classes and a blank at each step. [Model definition](https://github.com/suryaajith21/Lip-Reading/blob/master/src/model.py) · [Original LipNet paper](https://arxiv.org/abs/1611.01599)

Connectionist temporal classification (CTC) sums the probabilities of frame-level paths that collapse to the same transcript. For each path, adjacent repetitions collapse first and blanks are then removed. A blank can separate repeated letters that should remain in the text. Training minimizes the negative log of the total probability of valid paths, avoiding the need for frame-by-frame character labels.

The model pads the time axis by one step at each end before each convolution. That turns 75 input frames into **81 output steps**. The released evaluation and webcam scripts pass a length of 75 to the greedy decoder. Both examples above give the same text when decoded over all 81 steps.

The README reports **under 1% validation character error rate** on GRID. The training script reads the full `s1` directory, and the evaluation script samples ten clips from that directory. This check cannot establish the reported validation rate or performance on unseen speakers. [Training script](https://github.com/suryaajith21/Lip-Reading/blob/master/src/train.py) · [Evaluation script](https://github.com/suryaajith21/Lip-Reading/blob/master/src/evaluate.py)

## What the checkpoint decoded

The released checkpoint transcribes `bbaf4p` exactly. In `swwv9a` the reference reads “set white with sp **v** nine again.” The checkpoint jumps from `sp` to `nine`, omitting the letter. An earlier notebook prediction for the same reference substitutes **s** for **v**. The two runs illustrate different errors on a short token. [Training notebook](https://github.com/suryaajith21/Lip-Reading/blob/master/LipFlow-Copy1%20%281%29.ipynb)

## Running on a webcam

The OpenCV demo detects a face with a Haar cascade, estimates a mouth crop from the lower portion of the face box, and resizes it to the training crop dimensions. It buffers the latest 75 detected mouth frames and reruns inference every ten captured frames once the buffer is full. Greedy CTC decoding collapses the predictions and the app overlays the current text on the feed.

The bidirectional network waits for a complete window. This makes the demo a rolling transcription of recent video, with the first result delayed until the buffer fills. The webcam path also replaces GRID’s fixed framing with an approximate face-based crop, so the training and demo inputs have different alignment conditions. [Webcam implementation](https://github.com/suryaajith21/Lip-Reading/blob/master/src/realtime.py)

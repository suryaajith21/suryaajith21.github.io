---
title: Real-Time Lip Reading with LipNet
summary: An end-to-end video-to-text model with 3D convolution, bidirectional LSTMs, and live inference through OpenCV.
field: Computer vision
start: '2023-06'
end: '2023-12'
context: Data Analytics Internship · National University of Singapore
tools: [TensorFlow, tf.data, OpenCV, CTC]
featuredOrder: 3
---

## Video-to-text model

During my internship at the National University of Singapore, I built a LipNet pipeline that used 3D convolutional layers to learn spatial features and bidirectional LSTMs to model their temporal sequence. Connectionist temporal classification (CTC) let the model learn to transcribe video without frame-level alignment.

## Validation and live inference

I optimized training with parallel data loading in `tf.data` and custom preprocessing. The model achieved **under 1% character error rate on the GRID Corpus validation set**.

For live inference, I used OpenCV and a sliding window to buffer frames for transcription.

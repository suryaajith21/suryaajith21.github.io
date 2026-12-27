---
title: Scaling Laws for Symbolic Music Generation
summary: A fixed-budget comparison of five Transformers and LSTM baselines for symbolic music modeling, followed by evaluation of a larger model.
field: Sequence modeling
start: '2025-08'
end: '2025-12'
tools: [ABC notation, Transformers, LSTMs, BPE, music21]
repository: https://github.com/suryaajith21/Symbolic-Music-Scaling-Project
featuredOrder: 2
---

## Dataset and comparison

I processed more than 176,000 files from the Lakh MIDI Dataset into ABC notation, with a 97.8% conversion rate. I compared five Transformer models, from 0.8 million to 113 million parameters, against LSTM baselines under a fixed budget of 100 million training tokens.

The observed scaling trend followed a power law with an exponent of approximately 0.08. The crossover between the Transformer and LSTM models occurred at approximately five million parameters.

## Larger model and evaluation

I developed a 206-million-parameter model using byte-pair encoding and gzip filtering. I trimmed silence and added explicit end-of-song delimiters to improve coherence.

The larger model reached a **test perplexity of 1.93** and **68% syntactic validity** in an evaluation using music21.

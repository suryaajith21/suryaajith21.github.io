---
title: Scaling Laws for Symbolic Music Generation
summary: With a budget of 100 million characters per run, LSTMs led at the smallest size. Transformers pulled ahead around five million parameters on symbolic music.
field: Sequence modeling
category: retrieval-and-sequences
period: { start: '2025-08', end: '2025-12' }
context: NYU Deep Learning (CS-GY 6923)
tools: [PyTorch, ABC notation, Transformers, LSTMs, Byte-pair encoding, music21]
repository: https://github.com/suryaajith21/Symbolic-Music-Scaling-Project
featuredOrder: 3
---

## From MIDI to next-token prediction

How much does a larger model improve next-token prediction when the training budget stays fixed? I tested this on music written as text. MIDI stores timed performance events. ABC notation represents pitch, duration, voices and measures with characters, so both architectures can learn from the same sequence.

I processed more than 176,000 Lakh MIDI files with a 97.8% conversion rate. The Phase 1 script shuffles files into nominal 98/1/1 splits before cleaning. It removes titles, composer fields, and comments, keeps structural headers, discards short entries, and builds a character vocabulary from the training text. A training example is a window of 256 characters paired with the same sequence shifted by one character. [Preprocessing script](https://github.com/suryaajith21/Symbolic-Music-Scaling-Project/blob/main/src/process_data.py)

## Comparing architecture and size

The Transformer uses learned token and position embeddings, causal self-attention, residual blocks, and a tied input/output embedding matrix. The recurrent baseline uses a two-layer LSTM whose hidden state carries information forward. Both predict the next character with cross-entropy. The model families span approximately 0.8–113.5 million and 1.1–100.2 million parameters, respectively.

I trained five models per family for **6,103 optimizer steps** each, with 64 windows of 256 characters per step. The budget counts token exposures, including overlapping windows. Larger models still require more computation per token. AdamW used a learning rate of 0.0003 for Transformers and 0.001 for LSTMs.

The notebook averages loss over the first **201 validation batches** in order. Consecutive windows shift by one character, so the 12,864 windows cover only about 13,100 characters. I fitted **L(N) = A × N<sup>−α</sup>** to these losses on log–log axes, where N is the parameter count. [Scaling notebook and saved outputs](https://github.com/suryaajith21/Symbolic-Music-Scaling-Project/blob/main/notebooks/Music_Scaling.ipynb)

A larger exponent means loss fell faster as the model grew. The Transformer fit gave **α = 0.0828**, compared with **0.0313** for the LSTM. The crossover near five million parameters is approximate and specific to these training settings and this validation slice. [Kaplan et al., scaling-law background](https://arxiv.org/abs/2001.08361)

| Transformer | Parameters | Validation cross-entropy |
| --- | ---: | ---: |
| Tiny | 0.8M | 0.6528 |
| Small | 4.8M | 0.4793 |
| Medium | 21.4M | 0.4510 |
| Large | 50.5M | 0.4365 |
| XL | 113.5M | 0.4250 |

<figure>
  <a href="/figures/projects/showcase/music-transformer.webp" title="Open full-size figure"><img src="/figures/projects/showcase/music-transformer.webp" width="885" height="557" loading="lazy" alt="Transformer-only scaling plot with five labeled model sizes from Tiny through XL and a fitted power law." /></a>
  <figcaption>The saved Transformer-only fit. Tiny to Small accounts for the largest drop in validation loss. The remaining three increases in size continue the trend with smaller absolute gains.</figcaption>
</figure>

## Training the larger model

The second phase addressed generation issues seen in the character runs. A gzip-to-raw size ratio below 0.24 screened out abnormally compressible files. Leading rest-heavy text was trimmed, and an explicit end-of-song token marked boundaries. A 4,096-token byte-pair tokenizer merges frequent character sequences, while a 1,024-token window gives the model more context than the original 256-character window.

The 206.64-million-parameter model used 16 layers and 16 attention heads. It trained for 11,000 steps. Test perplexity is the exponential of next-token loss in the BPE vocabulary, so its unit differs from character-level perplexity. This phase changed model size, tokenization, filtering, context, and training budget together. [Training notebook](https://github.com/suryaajith21/Symbolic-Music-Scaling-Project/blob/main/notebooks/TRAIN_BEST_MODEL.ipynb)

<figure>
  <a href="/figures/projects/showcase/music-best-training.webp" title="Open full-size figure"><img src="/figures/projects/showcase/music-best-training.webp" width="1134" height="560" loading="lazy" alt="Validation cross-entropy for the larger BPE Transformer drops from about two at step 200 and levels near 0.66 late in training." /></a>
  <figcaption>Replotted from 33 validation measurements in the saved Phase 2 training log. The logged value at step 10,800 was 0.6554 nats per BPE token.</figcaption>
</figure>

## Evaluating generated notation

The larger model reached **1.9336 test perplexity** on complete 1,024-token windows. In a separate generation test, the notebook sampled 500 continuations of 256 tokens each. Of those, **340** parsed as ABC with music21 and **294** exported to MIDI. The remaining 46 parseable samples failed at export. Neither test measures musical coherence. [Evaluation notebook](https://github.com/suryaajith21/Symbolic-Music-Scaling-Project/blob/main/notebooks/Perplexity.ipynb)

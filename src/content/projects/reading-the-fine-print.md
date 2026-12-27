---
title: Reading the Fine Print
summary: A decision model reranked clinical trials at about one fifth the judging cost of a language model, with similar ranking quality on 50 held-out synthetic cases.
field: Clinical trial retrieval
category: retrieval-and-sequences
context: NYU Generative AI Engineering
authors: [Tatsat Bhatnagar, Kalp Patel, Rishi Ajith]
tools: [BM25, MedCPT, Reciprocal rank fusion, TypeSafe Jev]
repository: https://github.com/suryaajith21/reading-the-fine-print
featuredOrder: 1
---

## Retrieving candidates

A search can find a trial for the right disease and still miss a requirement like prior treatment. Our team tested two ways to rerank the search results. Should a model check every rule separately or read the full trial and give one verdict? We compared Luna, a language model, with TypeSafe Jev, a decision model that returns probabilities without an explanation.

BM25 matches stemmed terms. MedCPT embeds the query and trial descriptions with separate encoders. For each condition extracted from a synthetic patient note, both systems return a ranked list. Reciprocal rank fusion rewards trials near the top of multiple lists. A condition’s weight is the reciprocal of its position in the list, giving earlier diagnoses more influence.

Using condition lists in place of raw notes raised TREC 2022 nDCG@10 from **0.385 to 0.598** before judging. Each judge then saw the same 20 candidates per topic. [Retrieval implementation](https://github.com/suryaajith21/reading-the-fine-print/blob/main/src/retrieve.py)

## When the search misses

In synthetic TREC topic 202217, the condition extractor emphasized cataract. The benchmark’s eligible trials included broader studies of low vision, night driving, and glaucoma screening. **None of the 24 eligible trials reached the top 20**, so reranking could not recover one. The first eligible trial was 34th in the condition-based fused run. BM25 over the full note had an eligible trial at rank seven.

<figure>
  <a href="/figures/projects/showcase/trial-miss.webp" title="Open full-size figure"><img src="/figures/projects/showcase/trial-miss.webp" width="960" height="540" loading="lazy" alt="Project presentation showing a synthetic low-vision patient note, extracted cataract conditions, and the reranked trials, none with an eligible TREC label." /></a>
  <figcaption>Failure case from the team’s recorded presentation. Search recall limits what the eligibility judge can accomplish.</figcaption>
</figure>

## Judging eligibility

The rule-level path splits the registry text into individual inclusion and exclusion criteria. The judges label each criterion and can distinguish a failure from insufficient information. The trial score starts with the fraction of inclusion rules met, then subtracts one if any inclusion rule fails and another if any exclusion applies. An error on a single criterion can therefore change the rank substantially.

The whole-trial path sends the patient note, title, target conditions, summary, and both criteria blocks together. Luna returns a structured verdict and a numerical score that breaks ties within the verdict class. TypeSafe Jev answers a constrained three-way question and returns probabilities for eligible, excluded, and irrelevant. The reranker uses expected graded gain, **2 × P(eligible) + P(excluded)**, so a relevant but excluded trial can still outrank an unrelated one. The team also tested selective escalation from Jev to Luna using confidence thresholds chosen on development topics. [Judges](https://github.com/suryaajith21/reading-the-fine-print/blob/main/src/judges.py) · [Ranking and thresholds](https://github.com/suryaajith21/reading-the-fine-print/blob/main/src/final_eval.py)

## Held-out benchmark

We developed the system on TREC 2021 and evaluated it on **50 held-out TREC 2022 topics**. Normalized discounted cumulative gain (nDCG@10) rewards placing eligible trials high in the top ten, with partial credit for relevant trials that exclude the patient. Of the 1,000 candidate pairs, 99 lacked a pooled judgment and counted as irrelevant. Costs cover judging 20 candidates per topic.

| System | nDCG@10 | Judging cost |
| --- | ---: | ---: |
| Hybrid search | 0.598 | — |
| Luna rule judge | 0.718 | $0.00983 |
| Jev rule judge | 0.700 | $0.00242 |
| Luna whole-trial judge | 0.746 | $0.00389 |
| Jev whole-trial judge | 0.740 | $0.00085 |

Both models ranked trials higher at lower cost when they read the whole trial. The mean sum of request durations per topic was 47.9 seconds for Luna and 2.3 for Jev. Jev’s score was 0.006 lower. The paired 95% bootstrap interval for the difference (−0.022 to +0.010) includes zero, so the experiment does not establish a winner on ranking quality. [Aggregate results](https://github.com/suryaajith21/reading-the-fine-print/blob/main/benchmark/trec-2022-summary.json)

The report also tested sending low-confidence Jev decisions to Luna. At a confidence threshold of 0.3, nDCG@10 reached 0.742, just 0.002 above Jev alone. The cheaper path still has a practical limitation. Jev gives a rank without a written reason for a coordinator to review.

<figure>
  <a href="/figures/projects/showcase/trial-cost-quality.webp" title="Open full-size figure"><img src="/figures/projects/showcase/trial-cost-quality.webp" width="1100" height="501" loading="lazy" alt="Comparison of held-out ranking quality and paid judging cost across rule-level, whole-trial, and selective escalation variants." /></a>
  <figcaption>Original cost–quality figure from the project archive. Vertical intervals show uncertainty across the held-out TREC 2022 topics.</figcaption>
</figure>

## Criterion accuracy

In the project report’s clinician-labeled criterion experiment, the held-out half covered **473 rules across 27 synthetic patients**. Jev with defined answer choices matched the exact clinician label on **74.2%** of criteria, compared with **73.6%** for Luna’s first prompt. Jev made 18 incorrect rejections and missed five rejections. Luna made 23 incorrect rejections and missed four. These criterion-level errors can compound when a failed rule is enough to move a trial down the ranking. [Criterion evaluation code](https://github.com/suryaajith21/reading-the-fine-print/blob/main/src/rules_holdout.py)

## Replaying the experiment

The example above recomputes the ranking from saved probabilities for one public synthetic topic. The repository also has a Python replay and instructions for regenerating the full benchmark from public data with hosted model credentials. Fresh calls can differ from the recorded run. [Benchmark setup](https://github.com/suryaajith21/reading-the-fine-print/blob/main/REPRODUCING.md) · [TrialGPT benchmark source](https://github.com/ncbi-nlp/TrialGPT)

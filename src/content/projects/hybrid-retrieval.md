---
title: Hybrid Retrieval and Knowledge Graph RAG
summary: A self-hosted PDF search and answering service with FastAPI and MCP interfaces. On 20 questions, context recall averaged 0.738 but fell to 0.375 on four multihop questions.
field: Information retrieval
category: retrieval-and-sequences
period: { start: '2025-12', end: '2026-04' }
tools: [BM25, ChromaDB, NetworkX, Ollama, FastAPI, MCP]
repository: https://github.com/suryaajith21/local-rag-mlops
featuredOrder: 2
---

## Indexing technical PDFs

I built a retrieval-augmented generation (RAG) service for technical papers. The first version returned the three closest passages by embedding similarity. It could miss an exact technical term or return three passages from one paper when the question required two.

Ingestion uses pdfplumber to retain page and layout information, including tables where ruling lines are detectable. A template chunker uses overlapping text spans. An optional semantic chunker groups adjacent text using embedding similarity. The same chunks feed a ChromaDB index of MiniLM embeddings and a BM25 index. Source and page travel with each chunk so the generator can cite its evidence. [Ingestion pipeline](https://github.com/suryaajith21/local-rag-mlops/blob/main/src/ingestion/pipeline.py)

## From question to evidence

The router distinguishes direct questions, multihop questions, and queries it marks as needing outside information. The direct path searches once. The multihop path splits a comparison into up to three subquestions, retrieves for each, deduplicates the combined passages, and sorts them by reranker score. When the configurable web fallback is enabled, the web route sends the query to DuckDuckGo and uses the returned snippets. [Query orchestration](https://github.com/suryaajith21/local-rag-mlops/blob/main/src/query/__init__.py)

For local search, hypothetical document embeddings (HyDE) let the model draft a possible answer and search for passages with similar embeddings. BM25 still searches for the user’s original terms. Only retrieved passages go into the answer context.

Reciprocal rank fusion combines the sparse and dense lists. A passage contributes **1 / (60 + rank)** in each list where it appears, so a strong rank in either channel can surface it without comparing BM25 and vector similarity scores directly. The MiniLM cross-encoder jointly scores the query and each shortlisted passage. This limits the more expensive pairwise inference to 20 candidates before selecting up to five passages for generation. [Retrieval implementation](https://github.com/suryaajith21/local-rag-mlops/blob/main/src/retrieval/hybrid.py)

## Looking up evidence by entity

During ingestion, a language model extracts entities and typed relationships into a NetworkX graph. The saved index contains **335 nodes and 375 directed edges**. At query time, the retriever extracts entity names and looks for case-insensitive substrings in node names. A search for “BERT” can therefore also match “RoBERTa.”

The lookup returns up to three distinct passages attached directly to matched nodes, prioritizing body text and frequently mentioned entities. The cross-encoder scores those passages against the original question. After deduplication, they compete with the other results for five slots. The stored relationships illustrate the index structure. The query path does no edge traversal. [Entity lookup](https://github.com/suryaajith21/local-rag-mlops/blob/main/src/graph/engine.py) · [Retrieval settings](https://github.com/suryaajith21/local-rag-mlops/blob/main/src/config.py)

Llama 3.2 runs in Ollama and generates an answer with references to numbered passages. The API returns the route, cited sources, chunk count, and graph additions, making it possible to inspect the evidence mix for a query. [Graph retriever](https://github.com/suryaajith21/local-rag-mlops/blob/main/src/graph/retriever.py) · [FastAPI application](https://github.com/suryaajith21/local-rag-mlops/blob/main/src/api/server.py)

## Evaluation and deployment

The four-PDF evaluation used **20 questions** and Mistral as an independent Ragas judge. The earlier baseline used fewer questions and graded its own outputs, so its scores offer limited evidence for a before-and-after comparison.

| Metric | All 20 | Four multihop questions |
| --- | ---: | ---: |
| Faithfulness | 0.909 | 0.750 |
| Answer relevancy | 0.634 | 0.386 |
| Context precision | 0.850 | 0.750 |
| Context recall | 0.738 | 0.375 |

The system declined to answer both out-of-corpus questions. Each refusal scored zero for answer relevancy. Even excluding them, relevancy averaged **0.705**, below the **0.75** acceptance threshold. The other three metrics passed. [Evaluation summary](https://github.com/suryaajith21/local-rag-mlops/blob/main/evaluation/v2/summary.json)

The multihop route ranks each passage against its own subquestion before merging the lists. A high score on one part can crowd out the other part. A useful follow-up would compare the current ranking with reserving one passage per subquestion under the same five-passage limit.

<figure>
  <a href="/figures/projects/showcase/rag-context.webp" title="Open full-size figure"><img src="/figures/projects/showcase/rag-context.webp" width="1134" height="567" loading="lazy" alt="Grouped bars for context precision and recall by question category. Multihop recall is 0.375, substantially below its precision and below direct and entity recall." /></a>
  <figcaption>Saved category means from the 20-question V2 evaluation. Each category has a different sample count. The multihop gap shows that retrieved evidence can be mostly relevant while still omitting a needed passage.</figcaption>
</figure>

The FastAPI service exposes query, ingestion, health, and index statistics. A separate MCP server provides query, ingest, and statistics tools for assistant clients. Docker Compose runs the API and Ollama as separate services and mounts documents and indexes so they persist across container restarts. The GitHub Actions workflow runs an evaluation job and saves its results. [Compose configuration](https://github.com/suryaajith21/local-rag-mlops/blob/main/docker-compose.yml) · [Evaluation workflow](https://github.com/suryaajith21/local-rag-mlops/blob/main/.github/workflows/eval_pipeline.yml)

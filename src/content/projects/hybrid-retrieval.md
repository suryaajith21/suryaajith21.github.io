---
title: Hybrid Retrieval and Knowledge Graph RAG
summary: A multi-stage retrieval engine that combines sparse and dense search, reranking, and an entity graph, with a FastAPI and MCP interface.
field: Information retrieval
start: '2025-12'
end: '2026-04'
tools: [BM25, CrossEncoder, NetworkX, FastAPI, MCP, Docker Compose]
repository: https://github.com/suryaajith21/local-rag-mlops
featuredOrder: 1
---

## Retrieval and routing

I built a retrieval pipeline that runs BM25 and dense vector search, merges their rankings with reciprocal rank fusion, and reranks the merged candidates using the `ms-marco-MiniLM` CrossEncoder.

I also built a query router with HyDE expansion and separate paths for direct, multihop, and web queries. The system includes a NetworkX knowledge graph with 335 nodes and 375 edges extracted using an LLM.

## Evaluation and delivery

On a set of 20 questions, the pipeline achieved **0.85 context precision** and **0.74 context recall**.

The pipeline is available through a FastAPI REST API and an MCP server, with Docker Compose for deployment.

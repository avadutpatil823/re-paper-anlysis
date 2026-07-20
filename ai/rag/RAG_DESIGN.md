# RAG Design

## Collections

Use one ChromaDB collection per environment:

```text
research_paper_chunks_local
```

Each vector document stores metadata:

```json
{
  "paperId": 1,
  "userId": 1,
  "chunkId": 10,
  "pageNumber": 4,
  "chunkIndex": 12,
  "title": "Paper title"
}
```

Filtering is mandatory:

- Paper chat filters by `userId` and `paperId`.
- Semantic search filters by `userId`.
- Multi-paper comparison filters by `userId` and selected paper IDs.

## Chunking Strategy

- Extract text with page numbers using Apache PDFBox.
- Split into chunks of about 800 to 1,200 tokens.
- Use overlap of about 120 to 180 tokens.
- Preserve page number and section title when available.
- Persist chunks in MySQL before indexing vectors.

## Chat Response Contract

Every RAG answer should include:

- `answer`
- `pageNumber`
- `sourceParagraph`
- `confidenceScore`
- `citation`
- `retrievedChunkIds`

Confidence is an application-level score derived from retrieval similarity, source agreement, and whether the answer is directly supported by retrieved text.


"""Load GloVe 100d vectors and build an embedding matrix aligned to a vocabulary."""
import os
import numpy as np
import torch


def load_glove(glove_path: str, dim: int = 100):
    """Parse a GloVe txt file into {word: np.ndarray}."""
    vectors = {}
    with open(glove_path, "r", encoding="utf-8") as f:
        for line in f:
            parts = line.rstrip().split(" ")
            if len(parts) != dim + 1:
                continue
            word = parts[0]
            vec = np.asarray(parts[1:], dtype=np.float32)
            vectors[word] = vec
    return vectors


def build_embedding_matrix(itos, glove_path: str, dim: int = 100, pad_idx: int = 0):
    """Return a (vocab, dim) float tensor. Missing words are initialized uniform(-0.1, 0.1)."""
    if not os.path.exists(glove_path):
        print(f"[embeddings] GloVe file not found at {glove_path}; "
              f"falling back to random init.")
        matrix = np.random.uniform(-0.1, 0.1, size=(len(itos), dim)).astype(np.float32)
        matrix[pad_idx] = 0.0
        return torch.from_numpy(matrix)

    glove = load_glove(glove_path, dim)
    matrix = np.random.uniform(-0.1, 0.1, size=(len(itos), dim)).astype(np.float32)
    hits = 0
    for i, w in enumerate(itos):
        if w in glove:
            matrix[i] = glove[w]
            hits += 1
    matrix[pad_idx] = 0.0
    print(f"[embeddings] GloVe coverage: {hits}/{len(itos)} "
          f"({100.0 * hits / len(itos):.1f}%)")
    return torch.from_numpy(matrix)

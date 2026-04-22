"""Baseline and self-attention BiLSTM models for Yelp Review Full classification."""
import torch
import torch.nn as nn
import torch.nn.functional as F


class BiLSTMClassifier(nn.Module):
    """Baseline: Embedding -> BiLSTM -> concat(last fwd, last bwd) -> FC."""

    def __init__(self, vocab_size, embed_dim=100, hidden_size=128,
                 num_classes=5, dropout=0.5, pad_idx=0,
                 pretrained_embeddings=None, freeze_embeddings=False):
        super().__init__()
        self.embedding = nn.Embedding(vocab_size, embed_dim, padding_idx=pad_idx)
        if pretrained_embeddings is not None:
            self.embedding.weight.data.copy_(pretrained_embeddings)
            self.embedding.weight.requires_grad = not freeze_embeddings

        self.lstm = nn.LSTM(embed_dim, hidden_size, num_layers=1,
                            bidirectional=True, batch_first=True)
        self.dropout = nn.Dropout(dropout)
        self.fc = nn.Linear(hidden_size * 2, num_classes)

    def forward(self, x, lengths=None):
        emb = self.embedding(x)  # (B, L, E)
        out, (h, _) = self.lstm(emb)  # h: (2, B, H)
        # concat final forward and backward hidden states
        feat = torch.cat([h[0], h[1]], dim=1)  # (B, 2H)
        feat = self.dropout(feat)
        return self.fc(feat)


class SelfAttention(nn.Module):
    """Additive self-attention over BiLSTM outputs with mask support."""

    def __init__(self, hidden_dim, attn_dim=64):
        super().__init__()
        self.W = nn.Linear(hidden_dim, attn_dim)
        self.v = nn.Linear(attn_dim, 1, bias=False)

    def forward(self, H, mask=None):
        # H: (B, L, 2h). Returns context (B, 2h), weights (B, L)
        scores = self.v(torch.tanh(self.W(H))).squeeze(-1)  # (B, L)
        if mask is not None:
            # Use large negative constant instead of -inf to avoid NaN
            # when softmax receives -inf for all positions in a row.
            scores = scores.masked_fill(~mask, -1e9)
        weights = F.softmax(scores, dim=1)
        context = torch.bmm(weights.unsqueeze(1), H).squeeze(1)  # (B, 2h)
        return context, weights


class BiLSTMAttnClassifier(nn.Module):
    """Improved: Embedding -> BiLSTM -> Self-Attention -> FC."""

    def __init__(self, vocab_size, embed_dim=100, hidden_size=128, attn_dim=64,
                 num_classes=5, dropout=0.5, pad_idx=0,
                 pretrained_embeddings=None, freeze_embeddings=False):
        super().__init__()
        self.pad_idx = pad_idx
        self.embedding = nn.Embedding(vocab_size, embed_dim, padding_idx=pad_idx)
        if pretrained_embeddings is not None:
            self.embedding.weight.data.copy_(pretrained_embeddings)
            self.embedding.weight.requires_grad = not freeze_embeddings

        self.lstm = nn.LSTM(embed_dim, hidden_size, num_layers=1,
                            bidirectional=True, batch_first=True)
        self.attn = SelfAttention(hidden_size * 2, attn_dim)
        self.dropout = nn.Dropout(dropout)
        self.fc = nn.Linear(hidden_size * 2, num_classes)

    def forward(self, x, lengths=None):
        mask = x != self.pad_idx  # (B, L)
        emb = self.embedding(x)
        out, _ = self.lstm(emb)           # (B, L, 2H)
        ctx, _ = self.attn(out, mask)     # (B, 2H)
        ctx = self.dropout(ctx)
        return self.fc(ctx)

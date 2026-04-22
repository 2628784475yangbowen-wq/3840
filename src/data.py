"""Yelp Review Full dataset loading, tokenization, vocab, and DataLoader construction.

Yelp Review Full: 5-star review classification.
- 650,000 train / 50,000 test samples
- 5 classes (0=1 star, 1=2 star, ..., 4=5 star), perfectly balanced
- Average review length ~130 tokens, so many examples require long-sequence handling

We subsample the training set to keep runtime reasonable on a single GPU.
"""
import re
from collections import Counter
import torch
from torch.utils.data import Dataset, DataLoader
from datasets import load_dataset

PAD, UNK = "<pad>", "<unk>"
PAD_IDX, UNK_IDX = 0, 1

_token_re = re.compile(r"[A-Za-z']+|\d+")


def tokenize(text: str):
    return _token_re.findall(text.lower())


def build_vocab(texts, min_freq=2, max_size=50000):
    counter = Counter()
    for t in texts:
        counter.update(tokenize(t))
    itos = [PAD, UNK]
    for w, c in counter.most_common(max_size):
        if c < min_freq:
            break
        itos.append(w)
    stoi = {w: i for i, w in enumerate(itos)}
    return stoi, itos


def encode(text, stoi, max_len=150):
    ids = [stoi.get(tok, UNK_IDX) for tok in tokenize(text)][:max_len]
    length = len(ids)
    if length < max_len:
        ids += [PAD_IDX] * (max_len - length)
    return ids, max(length, 1)


class YelpDataset(Dataset):
    def __init__(self, hf_split, stoi, max_len=150):
        self.texts = hf_split["text"]
        self.labels = hf_split["label"]
        self.stoi = stoi
        self.max_len = max_len

    def __len__(self):
        return len(self.labels)

    def __getitem__(self, idx):
        ids, length = encode(self.texts[idx], self.stoi, self.max_len)
        return (torch.tensor(ids, dtype=torch.long),
                torch.tensor(length, dtype=torch.long),
                torch.tensor(self.labels[idx], dtype=torch.long))


def get_dataloaders(batch_size=64, max_len=150, val_ratio=0.1, seed=42,
                    num_workers=0, train_subset=50000, test_subset=10000):
    """Return train/val/test loaders.

    train_subset: number of training samples to use (from shuffled full train).
    test_subset: number of test samples. None means use the full 50k.
    """
    ds = load_dataset("yelp_review_full")
    train_full = ds["train"].shuffle(seed=seed)
    test_full = ds["test"].shuffle(seed=seed)

    if train_subset is not None and train_subset < len(train_full):
        train_full = train_full.select(range(train_subset))
    if test_subset is not None and test_subset < len(test_full):
        test_full = test_full.select(range(test_subset))

    split = train_full.train_test_split(test_size=val_ratio, seed=seed)
    train, val = split["train"], split["test"]

    stoi, itos = build_vocab(train["text"])

    train_ds = YelpDataset(train, stoi, max_len)
    val_ds = YelpDataset(val, stoi, max_len)
    test_ds = YelpDataset(test_full, stoi, max_len)

    train_loader = DataLoader(train_ds, batch_size=batch_size, shuffle=True, num_workers=num_workers)
    val_loader = DataLoader(val_ds, batch_size=batch_size, shuffle=False, num_workers=num_workers)
    test_loader = DataLoader(test_ds, batch_size=batch_size, shuffle=False, num_workers=num_workers)

    print(f"[data] train={len(train_ds):,}  val={len(val_ds):,}  test={len(test_ds):,}  "
          f"vocab={len(itos):,}  max_len={max_len}")
    return train_loader, val_loader, test_loader, stoi, itos

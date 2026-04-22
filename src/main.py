"""Entry point: baseline BiLSTM, BiLSTM+Attention, hyperparameter tuning, ablation."""
import argparse
import json
import os
import random
import numpy as np
import torch

from data import get_dataloaders
from embeddings import build_embedding_matrix
from models import BiLSTMClassifier, BiLSTMAttnClassifier
from train import train_model, evaluate


def set_seed(seed=42):
    random.seed(seed)
    np.random.seed(seed)
    torch.manual_seed(seed)
    torch.cuda.manual_seed_all(seed)


def build_model(kind, vocab_size, hidden_size, dropout, emb_matrix):
    if kind == "baseline":
        return BiLSTMClassifier(vocab_size, embed_dim=100,
                                hidden_size=hidden_size, dropout=dropout,
                                pretrained_embeddings=emb_matrix)
    return BiLSTMAttnClassifier(vocab_size, embed_dim=100,
                                hidden_size=hidden_size, dropout=dropout,
                                pretrained_embeddings=emb_matrix)


def run_experiment(name, kind, stoi, train_loader, val_loader, test_loader,
                   emb_matrix, device, *, epochs, lr, hidden_size, dropout,
                   scheduler_kind="none"):
    print(f"\n===== {name} =====")
    set_seed(42)
    model = build_model(kind, len(stoi), hidden_size, dropout, emb_matrix)
    res = train_model(model, train_loader, val_loader, device,
                      epochs=epochs, lr=lr, scheduler_kind=scheduler_kind,
                      log_prefix=f"[{name}] ")
    test_acc, _ = evaluate(model, test_loader, device)
    print(f"[{name}] best_val_acc={res['best_val_acc']:.4f} test_acc={test_acc:.4f}")
    return {
        "name": name, "kind": kind, "lr": lr, "hidden_size": hidden_size,
        "dropout": dropout, "scheduler": scheduler_kind, "epochs": epochs,
        "best_val_acc": res["best_val_acc"], "test_acc": test_acc,
        "history": res["history"],
    }


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--glove", default="glove.6B.100d.txt",
                        help="Path to GloVe 100d file (optional).")
    parser.add_argument("--epochs", type=int, default=3)
    parser.add_argument("--batch_size", type=int, default=64)
    parser.add_argument("--max_len", type=int, default=150)
    parser.add_argument("--train_subset", type=int, default=50000)
    parser.add_argument("--test_subset", type=int, default=10000)
    parser.add_argument("--out", default="results.json")
    parser.add_argument("--mode", default="all",
                        choices=["all", "baseline", "improved", "tune", "ablation"])
    args = parser.parse_args()

    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    print(f"Device: {device}")

    print("Loading data...")
    train_loader, val_loader, test_loader, stoi, itos = get_dataloaders(
        batch_size=args.batch_size, max_len=args.max_len,
        train_subset=args.train_subset, test_subset=args.test_subset)
    print(f"Vocab size: {len(itos)}")

    emb_matrix = build_embedding_matrix(itos, args.glove, dim=100)

    results = []

    if args.mode in ("all", "baseline"):
        results.append(run_experiment(
            "baseline_bilstm", "baseline", stoi, train_loader, val_loader, test_loader,
            emb_matrix, device, epochs=args.epochs, lr=1e-3, hidden_size=128, dropout=0.5))

    if args.mode in ("all", "tune"):
        # Hyperparameter tuning: learning rate x hidden size grid
        for lr in (1e-3, 5e-4):
            for hs in (64, 128, 256):
                if lr == 1e-3 and hs == 128:
                    continue  # already run as baseline
                results.append(run_experiment(
                    f"tune_lr{lr}_h{hs}", "baseline", stoi,
                    train_loader, val_loader, test_loader, emb_matrix, device,
                    epochs=args.epochs, lr=lr, hidden_size=hs, dropout=0.5))

    if args.mode in ("all", "improved"):
        results.append(run_experiment(
            "improved_bilstm_attn", "attn", stoi, train_loader, val_loader, test_loader,
            emb_matrix, device, epochs=args.epochs, lr=1e-3, hidden_size=128, dropout=0.5))

    if args.mode in ("all", "ablation"):
        # Ablation: scheduler on/off, dropout variation
        results.append(run_experiment(
            "ablation_attn_cosine", "attn", stoi, train_loader, val_loader, test_loader,
            emb_matrix, device, epochs=args.epochs, lr=1e-3, hidden_size=128,
            dropout=0.5, scheduler_kind="cosine"))
        results.append(run_experiment(
            "ablation_attn_dropout03", "attn", stoi, train_loader, val_loader, test_loader,
            emb_matrix, device, epochs=args.epochs, lr=1e-3, hidden_size=128, dropout=0.3))
        results.append(run_experiment(
            "ablation_attn_dropout07", "attn", stoi, train_loader, val_loader, test_loader,
            emb_matrix, device, epochs=args.epochs, lr=1e-3, hidden_size=128, dropout=0.7))

    with open(args.out, "w", encoding="utf-8") as f:
        json.dump(results, f, indent=2)
    print(f"\nSaved {len(results)} experiments to {args.out}")

    # Summary
    print("\n==== Summary ====")
    print(f"{'Experiment':<32} {'val_acc':>8} {'test_acc':>9}")
    for r in results:
        print(f"{r['name']:<32} {r['best_val_acc']:>8.4f} {r['test_acc']:>9.4f}")


if __name__ == "__main__":
    main()

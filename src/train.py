"""Training and evaluation utilities."""
import time
import torch
import torch.nn as nn
from tqdm import tqdm


@torch.no_grad()
def evaluate(model, loader, device, criterion=None):
    model.eval()
    total, correct, loss_sum = 0, 0, 0.0
    for x, lengths, y in loader:
        x, y = x.to(device), y.to(device)
        logits = model(x, lengths)
        if criterion is not None:
            loss_sum += criterion(logits, y).item() * y.size(0)
        pred = logits.argmax(dim=1)
        correct += (pred == y).sum().item()
        total += y.size(0)
    acc = correct / total
    avg_loss = loss_sum / total if criterion is not None else 0.0
    return acc, avg_loss


def train_model(model, train_loader, val_loader, device,
                epochs=5, lr=1e-3, weight_decay=0.0,
                scheduler_kind: str = "none", log_prefix=""):
    """Train a model. Returns dict with history and best val acc."""
    model.to(device)
    criterion = nn.CrossEntropyLoss()
    optimizer = torch.optim.Adam(model.parameters(), lr=lr, weight_decay=weight_decay)

    scheduler = None
    if scheduler_kind == "step":
        scheduler = torch.optim.lr_scheduler.StepLR(optimizer, step_size=1, gamma=0.5)
    elif scheduler_kind == "cosine":
        scheduler = torch.optim.lr_scheduler.CosineAnnealingLR(optimizer, T_max=epochs)

    history = {"train_loss": [], "val_loss": [], "val_acc": []}
    best_acc = 0.0
    best_state = None

    for epoch in range(1, epochs + 1):
        model.train()
        running = 0.0
        n = 0
        t0 = time.time()
        pbar = tqdm(train_loader, desc=f"{log_prefix}Epoch {epoch}/{epochs}", leave=False)
        for x, lengths, y in pbar:
            x, y = x.to(device), y.to(device)
            optimizer.zero_grad()
            logits = model(x, lengths)
            loss = criterion(logits, y)
            loss.backward()
            torch.nn.utils.clip_grad_norm_(model.parameters(), 5.0)
            optimizer.step()
            running += loss.item() * y.size(0)
            n += y.size(0)
            pbar.set_postfix(loss=f"{running/n:.4f}")

        if scheduler is not None:
            scheduler.step()

        train_loss = running / n
        val_acc, val_loss = evaluate(model, val_loader, device, criterion)
        history["train_loss"].append(train_loss)
        history["val_loss"].append(val_loss)
        history["val_acc"].append(val_acc)
        print(f"{log_prefix}Epoch {epoch}: train_loss={train_loss:.4f} "
              f"val_loss={val_loss:.4f} val_acc={val_acc:.4f} "
              f"({time.time()-t0:.1f}s)")

        if val_acc > best_acc:
            best_acc = val_acc
            best_state = {k: v.detach().cpu().clone() for k, v in model.state_dict().items()}

    if best_state is not None:
        model.load_state_dict(best_state)

    return {"history": history, "best_val_acc": best_acc}

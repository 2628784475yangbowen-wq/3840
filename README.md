# CPS 3840 Final Project - Yelp Review Full Classification

Deep learning project for fine-grained sentiment analysis on the Yelp Review
Full corpus. The task is 5-class text classification: given a Yelp review, the
model predicts the review rating from 1 star to 5 stars.

The original proposal used AG News, but the project was switched to Yelp Review
Full because AG News was too simple for this model comparison. Its texts are
short, so the baseline BiLSTM and the attention-based model trained with very
similar results, making the architectural difference hard to analyze. Yelp
reviews are longer and more nuanced, which makes the self-attention improvement
more meaningful.

## Structure

```text
src/
  data.py         # Yelp Review Full loading, tokenizer, vocab, DataLoaders
  embeddings.py   # GloVe 100d loader + embedding matrix
  models.py       # BiLSTMClassifier baseline and BiLSTMAttnClassifier improved model
  train.py        # training loop, validation, checkpoint restore, evaluation
  main.py         # experiment entry point: baseline / tuning / improved / ablation
```

Report-generation files:

```text
make_report.js              # generates midterm_report.docx
make_teammate_bowen.js      # generates Bowen teammate report
make_teammate_hanyi.js      # generates Hanyi teammate report
make_teammate_weihao.js     # generates Weihao teammate report
midterm.ipynb               # notebook version of the midterm analysis
```

## Setup

```bash
pip install -r requirements.txt
```

Download GloVe 100d if you want pretrained embeddings. If the file is missing,
the code falls back to random initialization.

```text
https://nlp.stanford.edu/data/glove.6B.zip
# extract glove.6B.100d.txt into the project root, or pass --glove <path>
```

## Run

All experiments:

```bash
cd src
python main.py --glove ../glove.6B.100d.txt --epochs 5
```

Run a subset:

```bash
python main.py --mode baseline
python main.py --mode improved
python main.py --mode tune
python main.py --mode ablation
```

Results are saved to `results.json` and printed as a summary table.

## Experiment Plan

- **Task 1: Dataset analysis.** `data.py` loads `yelp_review_full` from Hugging
  Face, builds a vocabulary from the training split, tokenizes reviews, pads or
  truncates each example to `max_len=150`, and creates train/validation/test
  DataLoaders.
- **Task 2: Baseline model.** `BiLSTMClassifier` uses a 100-dimensional
  embedding layer, a bidirectional LSTM, dropout, and a fully connected output
  layer for 5 classes. Hyperparameter tuning covers learning rate
  `{1e-3, 5e-4}` and hidden size `{64, 128, 256}`.
- **Task 3: Architectural improvement.** `BiLSTMAttnClassifier` adds additive
  self-attention over the BiLSTM outputs before classification, allowing the
  model to focus on sentiment-bearing words and phrases across long reviews.
- **Task 4: Ablation study.** `--mode ablation` runs the attention model with a
  cosine learning-rate schedule and dropout values `{0.3, 0.5, 0.7}`.

## Current Results

The latest Yelp Review Full run is stored in `src/results.json`. The current
trend is that self-attention improves over the BiLSTM baseline:

- Default BiLSTM test accuracy: about 52.8%
- Best tuned BiLSTM test accuracy: about 53.8%
- BiLSTM + self-attention test accuracy: about 55.2%
- Best preliminary ablation, attention with dropout 0.3: about 55.9%

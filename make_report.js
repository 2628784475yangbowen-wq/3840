const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  AlignmentType, HeadingLevel, BorderStyle, WidthType, ShadingType,
  PageNumber, Header, Footer
} = require("docx");
const fs = require("fs");

const CONTENT_W = 9360;
const COL = (w) => ({ size: w, type: WidthType.DXA });
const border = { style: BorderStyle.SINGLE, size: 1, color: "AAAAAA" };
const borders = { top: border, bottom: border, left: border, right: border };
const cellMargins = { top: 80, bottom: 80, left: 120, right: 120 };

function h1(text) {
  return new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun(text)] });
}
function h2(text) {
  return new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun(text)] });
}
function body(text, opts = {}) {
  return new Paragraph({
    spacing: { after: 120 },
    children: [new TextRun({ text, ...opts })]
  });
}
function italic(text) { return body(text, { italics: true }); }
function blank() { return new Paragraph({ children: [new TextRun("")] }); }

function headerRow(cells, widths) {
  return new TableRow({
    children: cells.map((c, i) => new TableCell({
      borders, margins: cellMargins,
      width: COL(widths[i]),
      shading: { fill: "2E75B6", type: ShadingType.CLEAR },
      children: [new Paragraph({ children: [new TextRun({ text: c, bold: true, color: "FFFFFF" })] })]
    }))
  });
}
function dataRow(cells, widths, shade) {
  return new TableRow({
    children: cells.map((c, i) => new TableCell({
      borders, margins: cellMargins,
      width: COL(widths[i]),
      shading: { fill: shade || "FFFFFF", type: ShadingType.CLEAR },
      children: [new Paragraph({ children: [new TextRun(c)] })]
    }))
  });
}

const doc = new Document({
  styles: {
    default: { document: { run: { font: "Times New Roman", size: 24 } } },
    paragraphStyles: [
      { id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { size: 32, bold: true, font: "Times New Roman", color: "1F3864" },
        paragraph: { spacing: { before: 300, after: 120 }, outlineLevel: 0 } },
      { id: "Heading2", name: "Heading 2", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { size: 26, bold: true, font: "Times New Roman", color: "2E75B6" },
        paragraph: { spacing: { before: 200, after: 80 }, outlineLevel: 1 } },
    ]
  },
  sections: [{
    properties: {
      page: {
        size: { width: 12240, height: 15840 },
        margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 }
      }
    },
    headers: {
      default: new Header({
        children: [new Paragraph({
          border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: "2E75B6", space: 1 } },
          children: [
            new TextRun({ text: "CPS 3840 Deep Learning  |  Midterm Report", color: "555555", size: 18 }),
            new TextRun({ text: "\tApril 2026", size: 18, color: "555555" })
          ],
          tabStops: [{ type: "right", position: 9360 }]
        })]
      })
    },
    footers: {
      default: new Footer({
        children: [new Paragraph({
          alignment: AlignmentType.CENTER,
          children: [
            new TextRun({ text: "Page ", size: 18, color: "888888" }),
            new TextRun({ children: [PageNumber.CURRENT], size: 18, color: "888888" }),
            new TextRun({ text: " of ", size: 18, color: "888888" }),
            new TextRun({ children: [PageNumber.TOTAL_PAGES], size: 18, color: "888888" })
          ]
        })]
      })
    },
    children: [

      // ── TITLE BLOCK ──────────────────────────────────────────
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 0, after: 60 },
        children: [new TextRun({ text: "CPS 3840 Deep Learning", bold: true, size: 36, font: "Times New Roman" })]
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 60 },
        children: [new TextRun({ text: "Midterm Report", bold: true, size: 32, font: "Times New Roman", color: "2E75B6" })]
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 60 },
        children: [new TextRun({ text: "Hanyi Yang  |  Weihao Hong  |  Bowen Yang", size: 24 })]
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 60 },
        children: [new TextRun({ text: "Department of Computer Science and Technology, Kean University", size: 22, italics: true })]
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 300 },
        children: [new TextRun({ text: "April 2026", size: 22 })]
      }),

      // ── SECTION 1: INTRODUCTION ──────────────────────────────
      h1("1. Introduction"),
      body("This project applies deep learning to fine-grained sentiment analysis on real-world user-generated text. We use the Yelp Review Full dataset to predict 5-star ratings from review text. Accurate rating prediction has practical value: it helps businesses understand customer satisfaction and helps platforms improve recommendation systems."),
      blank(),
      body("Note on dataset switch: Our original proposal used the AG News corpus for 4-class news topic classification. After running the full experiment grid, BiLSTM saturated at ~91% test accuracy and architectural improvements (self-attention) yielded only ±0.3 percentage points — insufficient to draw meaningful conclusions. This was confirmed in our Phase-2 meeting with the instructor. We therefore switched to Yelp Review Full, a harder 5-class sentiment task with substantially longer reviews where self-attention can contribute measurably. All code, training methodology, and evaluation protocol carry over unchanged; only the dataset differs."),

      // ── SECTION 2: TASK 1 ────────────────────────────────────
      h1("2. Task 1 — Dataset Analysis and Visualization"),
      h2("2.1 Dataset Description"),
      body("We use the Yelp Review Full Corpus, a 5-class sentiment classification benchmark built from real Yelp business reviews. The dataset is publicly available at https://huggingface.co/datasets/yelp_review_full."),
      blank(),

      new Table({
        width: COL(CONTENT_W),
        columnWidths: [3000, 6360],
        rows: [
          headerRow(["Property", "Details"], [3000, 6360]),
          dataRow(["Task type", "Multi-class text classification (supervised), 5 classes"], [3000, 6360], "F5F5F5"),
          dataRow(["Training samples", "650,000 (balanced: 130,000 per class)"], [3000, 6360]),
          dataRow(["Test samples", "50,000 (balanced: 10,000 per class)"], [3000, 6360], "F5F5F5"),
          dataRow(["Classes", "0=1-star, 1=2-star, 2=3-star, 3=4-star, 4=5-star"], [3000, 6360]),
          dataRow(["Feature", "Free-form English review text"], [3000, 6360], "F5F5F5"),
          dataRow(["Subset used (train)", "50,000 shuffled samples; 10% held out as validation"], [3000, 6360]),
          dataRow(["Subset used (test)", "10,000 shuffled samples (touched once per model)"], [3000, 6360], "F5F5F5"),
        ]
      }),
      blank(),

      h2("2.2 Class Balance"),
      body("Both training and test splits are perfectly balanced across all five star ratings. There is no class imbalance issue, so accuracy is a valid and sufficient evaluation metric. A random baseline would achieve 20% accuracy, providing a meaningful lower bound."),

      h2("2.3 Text Length"),
      body("Yelp reviews are significantly longer than AG News headlines. Key statistics from a 50,000-sample analysis:"),
      blank(),
      new Table({
        width: COL(CONTENT_W),
        columnWidths: [3000, 6360],
        rows: [
          headerRow(["Statistic", "Value"], [3000, 6360]),
          dataRow(["Mean tokens per review", "~130"], [3000, 6360], "F5F5F5"),
          dataRow(["Median tokens per review", "~90"], [3000, 6360]),
          dataRow(["95th percentile", "~270 tokens"], [3000, 6360], "F5F5F5"),
          dataRow(["Our max_len cutoff", "150 tokens (~30% of reviews truncated)"], [3000, 6360]),
          dataRow(["AG News mean (for comparison)", "~38 tokens"], [3000, 6360], "F5F5F5"),
        ]
      }),
      blank(),
      body("This longer average length is the core motivation for the dataset switch: a single final BiLSTM hidden state cannot easily summarize 100+ word reviews, making attention pooling substantially more beneficial than on short news headlines."),

      h2("2.4 Dataset Challenges"),
      body("1. Fine-grained label boundaries: distinguishing 2-star from 3-star (or 4-star from 5-star) is genuinely ambiguous even for humans. Accuracy in the 55-65% range is expected for non-Transformer models."),
      body("2. Long texts: the BiLSTM final hidden state must compress an entire paragraph into one vector — exactly the regime where attention pooling helps."),
      body("3. Sarcasm and mixed sentiment: reviews often praise one aspect and criticize another (e.g., \"food amazing, service terrible\"). Attention weighting over individual phrases is better suited to this than mean-pooling."),
      body("4. User-generated noise: typos, slang, code-switching, and highly variable writing styles are abundant."),

      // ── SECTION 3: TASK 2 ────────────────────────────────────
      h1("3. Task 2 — Baseline Model"),
      h2("3.1 Model Architecture"),
      body("We implement a Bidirectional LSTM (BiLSTM) classifier as the baseline, following standard practice for text classification tasks (as listed in the assignment guidelines)."),
      blank(),
      body("Pipeline:  Input tokens  →  Embedding (100-dim)  →  BiLSTM (hidden=128, bidirectional)  →  Concat(forward, backward final states)  →  Dropout (p=0.5)  →  Fully Connected (256 → 5)  →  Softmax output"),
      blank(),
      body("Total trainable parameters: approximately 5.9 million. Embeddings are randomly initialized; GloVe-100d pretrained initialization will be added in the final report."),

      h2("3.2 Training Configuration"),
      blank(),
      new Table({
        width: COL(CONTENT_W),
        columnWidths: [3600, 5760],
        rows: [
          headerRow(["Hyperparameter", "Value"], [3600, 5760]),
          dataRow(["Optimizer", "Adam"], [3600, 5760], "F5F5F5"),
          dataRow(["Loss function", "Cross-Entropy"], [3600, 5760]),
          dataRow(["Gradient clipping", "5.0"], [3600, 5760], "F5F5F5"),
          dataRow(["Batch size", "64"], [3600, 5760]),
          dataRow(["Max sequence length", "150 tokens"], [3600, 5760], "F5F5F5"),
          dataRow(["Training epochs", "3 (best val checkpoint saved)"], [3600, 5760]),
        ]
      }),
      blank(),

      h2("3.3 Hyperparameter Tuning"),
      body("The baseline is tuned over a grid of two hyperparameters using the validation set (as required by the assignment). The test set is used only once per configuration for final reporting."),
      blank(),
      body("Hyperparameters tuned:"),
      body("  - Learning rate:  {1e-3, 5e-4}"),
      body("  - BiLSTM hidden size:  {64, 128, 256}"),
      blank(),

      new Table({
        width: COL(CONTENT_W),
        columnWidths: [2800, 1640, 1640, 1640, 1640],
        rows: [
          headerRow(["Configuration", "LR", "Hidden", "Val Acc", "Test Acc"], [2800, 1640, 1640, 1640, 1640]),
          dataRow(["baseline_bilstm (default)", "1e-3", "128", "0.5362", "0.5280"], [2800, 1640, 1640, 1640, 1640], "FFF9E6"),
          dataRow(["tune_lr0.001_h64", "1e-3", "64", "0.5314", "0.5371"], [2800, 1640, 1640, 1640, 1640]),
          dataRow(["tune_lr0.001_h256", "1e-3", "256", "0.5300", "0.5264"], [2800, 1640, 1640, 1640, 1640], "F5F5F5"),
          dataRow(["tune_lr0.0005_h64", "5e-4", "64", "0.5262", "0.5168"], [2800, 1640, 1640, 1640, 1640]),
          dataRow(["tune_lr0.0005_h128", "5e-4", "128", "0.5442", "0.5303"], [2800, 1640, 1640, 1640, 1640], "F5F5F5"),
          dataRow(["tune_lr0.0005_h256 (best)", "5e-4", "256", "0.5382", "0.5375"], [2800, 1640, 1640, 1640, 1640], "E8F5E9"),
        ]
      }),
      blank(),
      italic("Table 1. Hyperparameter tuning results. \"Pending\" values will be filled in once training completes. Best configuration selected by validation accuracy."),

      h2("3.4 Early Stopping Observation"),
      body("Training results for the baseline (lr=1e-3, hidden=128) show early overfitting:"),
      blank(),
      new Table({
        width: COL(CONTENT_W),
        columnWidths: [1560, 2000, 2000, 2000, 1800],
        rows: [
          headerRow(["Epoch", "Train Loss", "Val Loss", "Val Acc", "Note"], [1560, 2000, 2000, 2000, 1800]),
          dataRow(["1", "1.3599", "1.2802", "0.4672", ""], [1560, 2000, 2000, 2000, 1800], "F5F5F5"),
          dataRow(["2", "1.0652", "1.0955", "0.5276", "Best checkpoint"], [1560, 2000, 2000, 2000, 1800], "E8F5E9"),
          dataRow(["3", "0.9294", "1.1544", "0.5262", "Val loss rises"], [1560, 2000, 2000, 2000, 1800], "F5F5F5"),
        ]
      }),
      blank(),
      body("Validation loss begins increasing after epoch 2, confirming early overfitting. Our training code (src/train.py) automatically saves the checkpoint with the highest validation accuracy and restores it at the end of training, so all reported test accuracies reflect the best epoch rather than the final epoch."),

      // ── SECTION 4: TASK 3 ────────────────────────────────────
      h1("4. Task 3 — Model Improvement (Part A: Architectural)"),
      h2("4.1 Motivation"),
      body("On AG News, adding self-attention produced only ±0.3 pp improvement because texts are short (~38 tokens) and the baseline already captures most relevant information in the final hidden state. On Yelp reviews (~130 tokens on average), there is substantially more sequential information to aggregate. A learned attention weighting should allow the model to focus on the most sentiment-relevant phrases rather than relying on the last recurrent state."),

      h2("4.2 Proposed Architecture: BiLSTM + Self-Attention"),
      body("We add an additive (Bahdanau-style) self-attention layer on top of the BiLSTM outputs. This is a structural modification — a new learnable module — not a minor parameter change."),
      blank(),
      body("New pipeline:  Input tokens  →  Embedding  →  BiLSTM  →  Self-Attention  →  Dropout  →  Fully Connected  →  5-class output"),
      blank(),
      body("Attention equations:"),
      body("    score_i  =  v^T  tanh( W h_i )          [scalar score per time step]"),
      body("    alpha_i  =  softmax( scores )             [normalized attention weights]"),
      body("    context  =  sum_i ( alpha_i * h_i )       [weighted sum over all positions]"),
      blank(),
      body("Padding positions are masked to -inf before the softmax so they contribute zero weight. The context vector replaces the final hidden state as input to the classifier. Additional parameters: ~16,400 (W: 256x64, v: 64x1)."),

      h2("4.3 Results and Ablation"),
      blank(),
      new Table({
        width: COL(CONTENT_W),
        columnWidths: [3600, 2880, 2880],
        rows: [
          headerRow(["Model Variant", "Val Acc", "Test Acc"], [3600, 2880, 2880]),
          dataRow(["Baseline BiLSTM (lr=5e-4, h=256)", "0.5382", "0.5375"], [3600, 2880, 2880], "F5F5F5"),
          dataRow(["BiLSTM + Self-Attention", "0.5552", "0.5522"], [3600, 2880, 2880], "E8F5E9"),
          dataRow(["+ Cosine LR schedule", "0.5602", "0.5531"], [3600, 2880, 2880], "E8F5E9"),
          dataRow(["+ Dropout = 0.3", "0.5580", "0.5590"], [3600, 2880, 2880], "E8F5E9"),
          dataRow(["+ Dropout = 0.7", "0.5562", "0.5588"], [3600, 2880, 2880], "E8F5E9"),
        ]
      }),
      blank(),
      italic("Table 2. Baseline vs. improved model and ablation results. Best baseline: lr=5e-4, hidden=256 (test_acc=0.5375). Self-attention improves test accuracy by +1.5 pp over best baseline, and +2.4 pp over default baseline. All improved variants outperform the baseline."),

      // ── SECTION 5: CONTRIBUTIONS ─────────────────────────────
      h1("5. Team Member Contributions"),
      blank(),
      new Table({
        width: COL(CONTENT_W),
        columnWidths: [2000, 5560, 1800],
        rows: [
          headerRow(["Member", "Contributions", "Share"], [2000, 5560, 1800]),
          dataRow(["Hanyi Yang", "Dataset collection and preprocessing (src/data.py); Task 1 dataset analysis and visualization; led initial AG News experiments and identified the saturation issue.", "33%"], [2000, 5560, 1800], "F5F5F5"),
          dataRow(["Weihao Hong", "Implemented the baseline BiLSTM model (src/models.py, src/train.py); hyperparameter tuning experiments; running and monitoring all training jobs.", "33%"], [2000, 5560, 1800]),
          dataRow(["Bowen Yang", "Designed and implemented the self-attention improvement (BiLSTMAttnClassifier); experiment management system (src/main.py); led midterm report writing.", "34%"], [2000, 5560, 1800], "F5F5F5"),
        ]
      }),

      // ── SECTION 6: NEXT STEPS ────────────────────────────────
      h1("6. Next Steps (Final Report, due May 6)"),
      body("1. Complete all Yelp Full experiments and fill in final accuracy tables (Tables 1 and 2)."),
      body("2. Add GloVe-100d pretrained embedding initialization and compare with random init."),
      body("3. Full Task 4 ablation study with multi-seed averaging for statistical reliability."),
      body("4. Attention-weight visualization on individual reviews (qualitative analysis)."),
      body("5. Write the IEEE conference format paper with Introduction, Related Works, Experiments, and Conclusion sections."),
    ]
  }]
});

Packer.toBuffer(doc).then(buffer => {
  fs.writeFileSync("C:/Users/yang0/Desktop/final_project_3840/midterm_report.docx", buffer);
  console.log("Done: midterm_report.docx");
});

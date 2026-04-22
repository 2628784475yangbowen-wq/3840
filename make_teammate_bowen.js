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
const cm = { top: 80, bottom: 80, left: 120, right: 120 };

function headerRow(cells, widths) {
  return new TableRow({
    children: cells.map((c, i) => new TableCell({
      borders, margins: cm, width: COL(widths[i]),
      shading: { fill: "1F3864", type: ShadingType.CLEAR },
      children: [new Paragraph({ children: [new TextRun({ text: c, bold: true, color: "FFFFFF", font: "Times New Roman", size: 22 })] })]
    }))
  });
}
function dataRow(cells, widths, fill) {
  return new TableRow({
    children: cells.map((c, i) => new TableCell({
      borders, margins: cm, width: COL(widths[i]),
      shading: { fill: fill || "FFFFFF", type: ShadingType.CLEAR },
      children: [new Paragraph({ children: [new TextRun({ text: c, font: "Times New Roman", size: 22 })] })]
    }))
  });
}
function h1(text) {
  return new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun({ text, font: "Times New Roman" })] });
}
function h2(text) {
  return new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun({ text, font: "Times New Roman" })] });
}
function body(text, opts = {}) {
  return new Paragraph({ spacing: { after: 120 }, children: [new TextRun({ text, font: "Times New Roman", size: 24, ...opts })] });
}
function blank() { return new Paragraph({ spacing: { after: 120 }, children: [new TextRun("")] }); }
function italic(text) {
  return new Paragraph({ spacing: { after: 120 }, children: [new TextRun({ text, font: "Times New Roman", size: 20, italics: true, color: "555555" })] });
}

const doc = new Document({
  styles: {
    default: { document: { run: { font: "Times New Roman", size: 24 } } },
    paragraphStyles: [
      { id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { size: 30, bold: true, font: "Times New Roman", color: "1F3864" },
        paragraph: { spacing: { before: 280, after: 100 }, outlineLevel: 0 } },
      { id: "Heading2", name: "Heading 2", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { size: 24, bold: true, font: "Times New Roman", color: "2E75B6" },
        paragraph: { spacing: { before: 180, after: 80 }, outlineLevel: 1 } },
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
          border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: "1F3864", space: 1 } },
          children: [
            new TextRun({ text: "CPS 3840 Deep Learning  |  Teammate Report", color: "555555", size: 18, font: "Times New Roman" }),
            new TextRun({ text: "\tApril 2026", size: 18, color: "555555", font: "Times New Roman" })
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
            new TextRun({ text: "Page ", size: 18, color: "888888", font: "Times New Roman" }),
            new TextRun({ children: [PageNumber.CURRENT], size: 18, color: "888888" }),
            new TextRun({ text: " of ", size: 18, color: "888888", font: "Times New Roman" }),
            new TextRun({ children: [PageNumber.TOTAL_PAGES], size: 18, color: "888888" })
          ]
        })]
      })
    },
    children: [
      // TITLE
      new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 60 },
        children: [new TextRun({ text: "Teammate Report", bold: true, size: 40, font: "Times New Roman" })] }),
      new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 60 },
        children: [new TextRun({ text: "Midterm Submission — CPS 3840 Deep Learning", size: 26, font: "Times New Roman", color: "2E75B6" })] }),
      new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 60 },
        children: [new TextRun({ text: "Kean University, Department of Computer Science and Technology", size: 22, font: "Times New Roman", italics: true })] }),
      blank(),

      // Info table
      new Table({
        width: COL(CONTENT_W), columnWidths: [2400, 6960],
        rows: [
          dataRow(["Submitted by", "Bowen Yang"], [2400, 6960], "EEF2FF"),
          dataRow(["Team", "Hanyi Yang, Weihao Hong, Bowen Yang"], [2400, 6960], "F5F5F5"),
          dataRow(["Project", "Fine-Grained Sentiment Analysis on Yelp Review Full (CPS 3840 Final Project)"], [2400, 6960], "EEF2FF"),
          dataRow(["Submission phase", "Phase 3 — Midterm Report"], [2400, 6960], "F5F5F5"),
          dataRow(["Date", "April 2026"], [2400, 6960], "EEF2FF"),
        ]
      }),
      blank(), blank(),

      // SECTION 1
      h1("1. Project Overview"),
      body("Our team applied deep learning to fine-grained sentiment analysis on the Yelp Review Full corpus, a 5-class star-rating prediction task drawn from real Yelp business reviews. The project progressed through dataset analysis and visualization (Task 1), implementation and tuning of a BiLSTM baseline model (Task 2), and an architectural improvement using additive self-attention (Task 3). This report describes the individual contributions of each team member during the midterm phase."),
      blank(),

      // SECTION 2
      h1("2. Contribution Summary"),
      blank(),
      new Table({
        width: COL(CONTENT_W), columnWidths: [2000, 5560, 1800],
        rows: [
          headerRow(["Member", "Primary Responsibilities", "Share"], [2000, 5560, 1800]),
          dataRow(["Hanyi Yang", "Dataset collection and preprocessing; Task 1 dataset analysis and visualization; initial AG News experiments; identified baseline saturation issue.", "33%"], [2000, 5560, 1800], "F5F5F5"),
          dataRow(["Weihao Hong", "Baseline BiLSTM implementation (model, training loop, evaluation); all hyperparameter tuning experiments; training run monitoring.", "33%"], [2000, 5560, 1800]),
          dataRow(["Bowen Yang", "Self-attention improvement design and implementation; experiment management system; dataset transition coordination; midterm notebook documentation.", "34%"], [2000, 5560, 1800], "F5F5F5"),
        ]
      }),
      blank(),
      italic("Table 1. Team contribution summary for the midterm phase."),
      blank(),

      // SECTION 3: HANYI YANG
      h1("3. Hanyi Yang"),
      h2("3.1 Dataset Collection and Preprocessing"),
      body("Hanyi Yang built the complete data pipeline for the project in src/data.py, which underpins all experiments in the project."),
      blank(),
      new Table({
        width: COL(CONTENT_W), columnWidths: [2800, 6560],
        rows: [
          headerRow(["Component", "Description"], [2800, 6560]),
          dataRow(["Dataset loading", "Integrated Hugging Face datasets library to load Yelp Review Full; configurable train/test subsampling (50k train, 10k test) for runtime efficiency."], [2800, 6560], "F5F5F5"),
          dataRow(["Tokenizer", "Regex-based tokenizer extracting alphanumeric tokens; case normalization; max_len truncation with zero-padding."], [2800, 6560]),
          dataRow(["Vocabulary builder", "Frequency-based vocabulary with min_freq=2 and max_size=50,000; PAD and UNK special tokens."], [2800, 6560], "F5F5F5"),
          dataRow(["DataLoader", "PyTorch Dataset and DataLoader wrappers; configurable batch size, shuffling, and train/val/test splits."], [2800, 6560]),
        ]
      }),
      blank(),
      italic("Table 2. Data pipeline components implemented by Hanyi Yang."),
      blank(),

      h2("3.2 Task 1 — Dataset Analysis and Visualization"),
      body("Hanyi Yang completed the full Task 1 requirement, producing four visualizations and a detailed written analysis:"),
      blank(),
      new Table({
        width: COL(CONTENT_W), columnWidths: [2800, 6560],
        rows: [
          headerRow(["Visualization", "Finding"], [2800, 6560]),
          dataRow(["Class balance chart", "All 5 star ratings are perfectly balanced (~10,000 per class in test set); accuracy is a valid metric."], [2800, 6560], "F5F5F5"),
          dataRow(["Text length distribution", "Mean ~130 tokens, median ~90; ~30% of reviews exceed max_len=150, justifying our truncation strategy."], [2800, 6560]),
          dataRow(["Top words per star rating", "Vocabulary varies clearly across ratings (e.g., 'terrible', 'awful' in 1-star vs. 'amazing', 'excellent' in 5-star)."], [2800, 6560], "F5F5F5"),
          dataRow(["Dataset challenges analysis", "Identified fine-grained label boundaries, long texts, sarcasm, mixed sentiment, and noise as the four key challenges."], [2800, 6560]),
        ]
      }),
      blank(),
      italic("Table 3. Task 1 visualizations and findings produced by Hanyi Yang."),
      blank(),

      h2("3.3 Identifying the Dataset Saturation Issue"),
      body("Hanyi Yang ran the initial experiment grid on the AG News dataset and identified that the BiLSTM baseline saturated at ~91% accuracy, with self-attention contributing only ±0.3 pp — insufficient to demonstrate meaningful architectural improvement. Her analysis was the direct basis for the team decision to switch to Yelp Review Full, which was confirmed with the instructor. This was a critical contribution that kept the project on the right track."),
      blank(),

      // SECTION 4: WEIHAO HONG
      h1("4. Weihao Hong"),
      h2("4.1 Baseline Model Implementation"),
      body("Weihao Hong implemented the full baseline BiLSTM pipeline in src/models.py and src/train.py:"),
      blank(),
      new Table({
        width: COL(CONTENT_W), columnWidths: [2800, 6560],
        rows: [
          headerRow(["Component", "Description"], [2800, 6560]),
          dataRow(["BiLSTMClassifier", "Embedding (100-dim) → Bidirectional LSTM → Dropout → FC (5-class). Supports pre-trained embedding injection."], [2800, 6560], "F5F5F5"),
          dataRow(["Training loop", "Adam optimizer, cross-entropy loss, gradient clipping at 5.0, best-checkpoint saving by validation accuracy."], [2800, 6560]),
          dataRow(["Evaluation function", "Per-batch accuracy and loss tracking across training and validation splits."], [2800, 6560], "F5F5F5"),
          dataRow(["LR scheduler support", "Integrated optional StepLR and CosineAnnealingLR scheduling into the training loop."], [2800, 6560]),
        ]
      }),
      blank(),
      italic("Table 4. Baseline model components implemented by Weihao Hong."),
      blank(),

      h2("4.2 Hyperparameter Tuning"),
      body("Weihao Hong conducted a systematic grid search over two hyperparameters using the validation set, producing the following results:"),
      blank(),
      new Table({
        width: COL(CONTENT_W), columnWidths: [2800, 1640, 1640, 1640, 1640],
        rows: [
          headerRow(["Configuration", "LR", "Hidden", "Val Acc", "Test Acc"], [2800, 1640, 1640, 1640, 1640]),
          dataRow(["baseline_bilstm", "1e-3", "128", "0.5362", "0.5280"], [2800, 1640, 1640, 1640, 1640], "F5F5F5"),
          dataRow(["tune_lr0.001_h64", "1e-3", "64", "0.5314", "0.5371"], [2800, 1640, 1640, 1640, 1640]),
          dataRow(["tune_lr0.001_h256", "1e-3", "256", "0.5300", "0.5264"], [2800, 1640, 1640, 1640, 1640], "F5F5F5"),
          dataRow(["tune_lr0.0005_h64", "5e-4", "64", "0.5262", "0.5168"], [2800, 1640, 1640, 1640, 1640]),
          dataRow(["tune_lr0.0005_h128", "5e-4", "128", "0.5442", "0.5303"], [2800, 1640, 1640, 1640, 1640], "F5F5F5"),
          dataRow(["tune_lr0.0005_h256 (best)", "5e-4", "256", "0.5382", "0.5375"], [2800, 1640, 1640, 1640, 1640], "E8F5E9"),
        ]
      }),
      blank(),
      italic("Table 5. Hyperparameter tuning results by Weihao Hong. Best config highlighted (lr=5e-4, hidden=256)."),
      blank(),
      body("Weihao Hong also documented the early overfitting behavior (validation loss rising after epoch 2), informing the checkpoint selection strategy used across all subsequent experiments."),
      blank(),

      // SECTION 5
      h1("5. Overall Assessment"),
      body("Both teammates performed their responsibilities reliably throughout the midterm phase. Hanyi Yang's thorough Task 1 analysis and early identification of the AG News saturation issue were crucial to the team's direction. Weihao Hong's clean and complete implementation of the baseline training pipeline enabled rapid experimentation across the full hyperparameter grid."),
      blank(),
      new Table({
        width: COL(CONTENT_W), columnWidths: [2400, 5160, 1800],
        rows: [
          headerRow(["Member", "Score Assessment", "Contribution %"], [2400, 5160, 1800]),
          dataRow(["Hanyi Yang", "Fully met responsibilities; data pipeline is robust and Task 1 analysis is thorough and well-motivated.", "33%"], [2400, 5160, 1800], "F5F5F5"),
          dataRow(["Weihao Hong", "Fully met responsibilities; baseline implementation is clean and tuning results are complete and reproducible.", "33%"], [2400, 5160, 1800]),
          dataRow(["Bowen Yang", "Fully met responsibilities; self-attention improvement shows consistent gains; experiment system is well-organized.", "34%"], [2400, 5160, 1800], "F5F5F5"),
        ]
      }),
      blank(),
      italic("Table 6. Final contribution breakdown for midterm phase."),
    ]
  }]
});

Packer.toBuffer(doc).then(buf => {
  fs.writeFileSync("C:/Users/yang0/Desktop/final_project_3840/teammate_report_BowenYang.docx", buf);
  console.log("Done: teammate_report_BowenYang.docx");
});

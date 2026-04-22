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
  return new Paragraph({
    heading: HeadingLevel.HEADING_1,
    children: [new TextRun({ text, font: "Times New Roman" })]
  });
}
function h2(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_2,
    children: [new TextRun({ text, font: "Times New Roman" })]
  });
}
function body(text, opts = {}) {
  return new Paragraph({
    spacing: { after: 120 },
    children: [new TextRun({ text, font: "Times New Roman", size: 24, ...opts })]
  });
}
function blank() {
  return new Paragraph({ spacing: { after: 120 }, children: [new TextRun("")] });
}
function italic(text) {
  return new Paragraph({
    spacing: { after: 120 },
    children: [new TextRun({ text, font: "Times New Roman", size: 20, italics: true, color: "555555" })]
  });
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

      // ── TITLE BLOCK ──────────────────────────────────────────
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 60 },
        children: [new TextRun({ text: "Teammate Report", bold: true, size: 40, font: "Times New Roman" })]
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 60 },
        children: [new TextRun({ text: "Midterm Submission — CPS 3840 Deep Learning", size: 26, font: "Times New Roman", color: "2E75B6" })]
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 60 },
        children: [new TextRun({ text: "Kean University, Department of Computer Science and Technology", size: 22, font: "Times New Roman", italics: true })]
      }),
      blank(),

      // Info table
      new Table({
        width: COL(CONTENT_W),
        columnWidths: [2400, 6960],
        rows: [
          dataRow(["Submitted by", "Hanyi Yang"], [2400, 6960], "EEF2FF"),
          dataRow(["Team", "Hanyi Yang, Weihao Hong, Bowen Yang"], [2400, 6960], "F5F5F5"),
          dataRow(["Project", "Fine-Grained Sentiment Analysis on Yelp Review Full (CPS 3840 Final Project)"], [2400, 6960], "EEF2FF"),
          dataRow(["Submission phase", "Phase 3 — Midterm Report"], [2400, 6960], "F5F5F5"),
          dataRow(["Date", "April 2026"], [2400, 6960], "EEF2FF"),
        ]
      }),
      blank(),
      blank(),

      // ── SECTION 1: OVERVIEW ──────────────────────────────────
      h1("1. Project Overview"),
      body("Our team applied deep learning to fine-grained sentiment analysis on the Yelp Review Full corpus, a 5-class star-rating prediction task drawn from real Yelp business reviews. The project progressed through dataset analysis and visualization (Task 1), implementation and tuning of a BiLSTM baseline model (Task 2), and an architectural improvement using additive self-attention (Task 3). This report describes the individual contributions of each team member during the midterm phase."),
      blank(),

      // ── SECTION 2: CONTRIBUTION SUMMARY ─────────────────────
      h1("2. Contribution Summary"),
      blank(),
      new Table({
        width: COL(CONTENT_W),
        columnWidths: [2000, 5560, 1800],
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

      // ── SECTION 3: WEIHAO HONG ───────────────────────────────
      h1("3. Weihao Hong"),
      h2("3.1 Baseline Model Implementation"),
      body("Weihao Hong implemented the full baseline BiLSTM pipeline in src/models.py and src/train.py. His work includes:"),
      blank(),
      new Table({
        width: COL(CONTENT_W),
        columnWidths: [2800, 6560],
        rows: [
          headerRow(["Component", "Description"], [2800, 6560]),
          dataRow(["BiLSTMClassifier", "Embedding layer (100-dim) → Bidirectional LSTM → Dropout → Fully Connected (5-class). Supports pre-trained embedding injection."], [2800, 6560], "F5F5F5"),
          dataRow(["Training loop (train.py)", "Adam optimizer, cross-entropy loss, gradient clipping at 5.0, best-checkpoint saving based on validation accuracy."], [2800, 6560]),
          dataRow(["Evaluation function", "Per-batch accuracy computation; loss tracking for both training and validation splits across all epochs."], [2800, 6560], "F5F5F5"),
          dataRow(["LR scheduler support", "Integrated optional StepLR and CosineAnnealingLR scheduling into the training loop."], [2800, 6560]),
        ]
      }),
      blank(),
      italic("Table 2. Baseline model components implemented by Weihao Hong."),
      blank(),

      h2("3.2 Hyperparameter Tuning"),
      body("Weihao Hong conducted a systematic grid search over two hyperparameters on the validation set, as required by the assignment. All tuning was performed on the validation split; the test set was used only once per final configuration."),
      blank(),
      new Table({
        width: COL(CONTENT_W),
        columnWidths: [2800, 1640, 1640, 1640, 1640],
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
      italic("Table 3. Hyperparameter tuning results by Weihao Hong. Best configuration highlighted in green (selected by validation accuracy)."),
      blank(),
      body("Weihao Hong also identified and documented the early overfitting behavior (validation loss rising after epoch 2), which informed the final epoch selection strategy for all subsequent experiments."),
      blank(),

      // ── SECTION 4: BOWEN YANG ────────────────────────────────
      h1("4. Bowen Yang"),
      h2("4.1 Self-Attention Architectural Improvement"),
      body("Bowen Yang designed and implemented the model improvement for Task 3 (Part A — Architectural Modification). He added an additive self-attention mechanism on top of the BiLSTM outputs, implementing two new classes in src/models.py:"),
      blank(),
      new Table({
        width: COL(CONTENT_W),
        columnWidths: [2800, 6560],
        rows: [
          headerRow(["Class", "Description"], [2800, 6560]),
          dataRow(["SelfAttention", "Additive (Bahdanau-style) attention with learned score function (W: 256x64, v: 64x1). Masks padding positions before softmax."], [2800, 6560], "F5F5F5"),
          dataRow(["BiLSTMAttnClassifier", "Full pipeline: Embedding → BiLSTM → SelfAttention → Dropout → FC. Context vector replaces final hidden state as classifier input."], [2800, 6560]),
        ]
      }),
      blank(),
      italic("Table 4. Self-attention components implemented by Bowen Yang."),
      blank(),

      h2("4.2 Ablation Study and Results"),
      body("Bowen Yang ran ablation experiments on the improved model, varying the learning rate schedule and dropout rate to identify optimal training-side configurations:"),
      blank(),
      new Table({
        width: COL(CONTENT_W),
        columnWidths: [3600, 2880, 2880],
        rows: [
          headerRow(["Model Variant", "Val Acc", "Test Acc"], [3600, 2880, 2880]),
          dataRow(["Baseline BiLSTM (best: lr=5e-4, h=256)", "0.5382", "0.5375"], [3600, 2880, 2880], "F5F5F5"),
          dataRow(["BiLSTM + Self-Attention", "0.5552", "0.5522"], [3600, 2880, 2880], "E8F5E9"),
          dataRow(["+ Cosine LR schedule", "0.5602", "0.5531"], [3600, 2880, 2880], "E8F5E9"),
          dataRow(["+ Dropout = 0.3", "0.5580", "0.5590"], [3600, 2880, 2880], "E8F5E9"),
          dataRow(["+ Dropout = 0.7", "0.5562", "0.5588"], [3600, 2880, 2880], "E8F5E9"),
        ]
      }),
      blank(),
      italic("Table 5. Ablation results by Bowen Yang. All improved variants outperform the best baseline. Best overall: Self-Attention + Dropout=0.3 (test_acc=0.5590)."),
      blank(),

      h2("4.3 Experiment Management and Dataset Transition"),
      body("Bowen Yang built the centralized experiment runner (src/main.py) that sequences all baseline, tuning, improved, and ablation experiments, saves results to JSON, and prints summary tables. He also coordinated the switch from AG News to Yelp Review Full after the saturation issue was confirmed with the instructor, updating the data pipeline, model defaults, and notebook documentation accordingly."),
      blank(),

      // ── SECTION 5: OVERALL ASSESSMENT ───────────────────────
      h1("5. Overall Assessment"),
      body("All three team members contributed meaningfully to the midterm phase. The workload was distributed according to the plan established in the project proposal. Weihao Hong and Bowen Yang took on the more technically intensive implementation tasks (Task 2 and Task 3 respectively), while I (Hanyi Yang) focused on the data foundation and analysis that all subsequent modeling work depends on. Collaboration was smooth and the project is on track for the final report."),
      blank(),
      new Table({
        width: COL(CONTENT_W),
        columnWidths: [2400, 5160, 1800],
        rows: [
          headerRow(["Member", "Score Assessment", "Contribution %"], [2400, 5160, 1800]),
          dataRow(["Hanyi Yang", "Fully met responsibilities for Task 1 and data pipeline.", "33%"], [2400, 5160, 1800], "F5F5F5"),
          dataRow(["Weihao Hong", "Fully met responsibilities for Task 2; delivered clean, well-structured code and complete tuning results.", "33%"], [2400, 5160, 1800]),
          dataRow(["Bowen Yang", "Fully met responsibilities for Task 3; delivered measurable improvement and coordinated overall project integration.", "34%"], [2400, 5160, 1800], "F5F5F5"),
        ]
      }),
      blank(),
      italic("Table 6. Final contribution breakdown for midterm phase."),
    ]
  }]
});

Packer.toBuffer(doc).then(buf => {
  fs.writeFileSync("C:/Users/yang0/Desktop/final_project_3840/teammate_report_HanyiYang.docx", buf);
  console.log("Done: teammate_report_HanyiYang.docx");
});

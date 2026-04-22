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
          dataRow(["Submitted by", "Weihao Hong"], [2400, 6960], "EEF2FF"),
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
      body("Hanyi Yang was responsible for constructing the entire data pipeline for the project, implemented in src/data.py. Her work forms the foundation that all modeling experiments depend on."),
      blank(),
      new Table({
        width: COL(CONTENT_W), columnWidths: [2800, 6560],
        rows: [
          headerRow(["Component", "Description"], [2800, 6560]),
          dataRow(["Dataset loading", "Integrated Hugging Face datasets library to load Yelp Review Full; implemented configurable train/test subsampling for runtime efficiency."], [2800, 6560], "F5F5F5"),
          dataRow(["Tokenizer", "Regex-based tokenizer extracting alphanumeric tokens; case normalization; configurable max_len truncation with zero-padding."], [2800, 6560]),
          dataRow(["Vocabulary builder", "Frequency-based vocabulary construction with min_freq=2 and max_size=50,000; special PAD and UNK tokens."], [2800, 6560], "F5F5F5"),
          dataRow(["DataLoader", "PyTorch Dataset and DataLoader wrappers with configurable batch size, shuffling, and train/val/test splits."], [2800, 6560]),
        ]
      }),
      blank(),
      italic("Table 2. Data pipeline components implemented by Hanyi Yang."),
      blank(),

      h2("3.2 Task 1 — Dataset Analysis and Visualization"),
      body("Hanyi Yang completed the full Task 1 requirement, producing four visualizations and a written analysis of the Yelp Review Full dataset:"),
      blank(),
      new Table({
        width: COL(CONTENT_W), columnWidths: [2800, 6560],
        rows: [
          headerRow(["Visualization", "Finding"], [2800, 6560]),
          dataRow(["Class balance chart", "All 5 star ratings are perfectly balanced (~10,000 samples each in test set); no class imbalance issue."], [2800, 6560], "F5F5F5"),
          dataRow(["Text length distribution", "Mean ~130 tokens, median ~90, 95th percentile ~270; ~30% of reviews exceed max_len=150."], [2800, 6560]),
          dataRow(["Top words per star rating", "Clear vocabulary differences across ratings (e.g., 'worst', 'terrible' dominate 1-star; 'amazing', 'perfect' dominate 5-star)."], [2800, 6560], "F5F5F5"),
          dataRow(["Dataset challenges analysis", "Identified fine-grained boundaries, long texts, sarcasm, mixed sentiment, and user-generated noise as key challenges."], [2800, 6560]),
        ]
      }),
      blank(),
      italic("Table 3. Task 1 visualizations and findings by Hanyi Yang."),
      blank(),

      h2("3.3 Dataset Switch Contribution"),
      body("Hanyi Yang ran the initial experiment grid on the original AG News dataset and was the first to identify that the BiLSTM baseline saturated at ~91% accuracy, with self-attention providing only ±0.3 pp improvement. This observation directly motivated the team decision to switch to Yelp Review Full, which was confirmed with the instructor in the Phase-2 meeting. Without this early diagnosis, the team would have submitted results that did not demonstrate meaningful architectural improvement."),
      blank(),

      // SECTION 4: BOWEN YANG
      h1("4. Bowen Yang"),
      h2("4.1 Self-Attention Architectural Improvement"),
      body("Bowen Yang designed and implemented the Task 3 model improvement, adding a Bahdanau-style self-attention mechanism on top of the BiLSTM outputs in src/models.py:"),
      blank(),
      new Table({
        width: COL(CONTENT_W), columnWidths: [2800, 6560],
        rows: [
          headerRow(["Class", "Description"], [2800, 6560]),
          dataRow(["SelfAttention", "Additive attention with learned W (256x64) and v (64x1). Masks padding positions before softmax. Produces weighted context vector over all time steps."], [2800, 6560], "F5F5F5"),
          dataRow(["BiLSTMAttnClassifier", "Full pipeline: Embedding → BiLSTM → SelfAttention → Dropout → FC. Context vector replaces final hidden state as classifier input."], [2800, 6560]),
        ]
      }),
      blank(),
      italic("Table 4. Self-attention components implemented by Bowen Yang."),
      blank(),

      h2("4.2 Ablation Study Results"),
      blank(),
      new Table({
        width: COL(CONTENT_W), columnWidths: [3600, 2880, 2880],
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
      italic("Table 5. Ablation results by Bowen Yang. All improved variants exceed the best baseline. Best: Self-Attention + Dropout=0.3 (test_acc=0.5590, +2.2 pp over best baseline)."),
      blank(),

      h2("4.3 Experiment Management System"),
      body("Bowen Yang built src/main.py, the centralized experiment runner that sequences all 10 experiments (baseline, 5 tuning runs, improved model, 3 ablation variants), saves complete results to JSON, and prints formatted summary tables. He also updated the data pipeline, model defaults, and notebook documentation when the dataset was switched from AG News to Yelp Review Full."),
      blank(),

      // SECTION 5
      h1("5. Overall Assessment"),
      body("Both teammates fulfilled their responsibilities fully during the midterm phase. Hanyi Yang's data pipeline and Task 1 analysis provided the foundation for all experiments. Bowen Yang's self-attention implementation produced a clear and meaningful improvement over the baseline, validating the architectural design choice on the Yelp dataset."),
      blank(),
      new Table({
        width: COL(CONTENT_W), columnWidths: [2400, 5160, 1800],
        rows: [
          headerRow(["Member", "Score Assessment", "Contribution %"], [2400, 5160, 1800]),
          dataRow(["Hanyi Yang", "Fully met responsibilities; data pipeline and Task 1 visualization are thorough and well-executed.", "33%"], [2400, 5160, 1800], "F5F5F5"),
          dataRow(["Weihao Hong", "Fully met responsibilities; delivered complete tuning grid with clean results.", "33%"], [2400, 5160, 1800]),
          dataRow(["Bowen Yang", "Fully met responsibilities; self-attention improvement shows consistent gains across all ablation variants.", "34%"], [2400, 5160, 1800], "F5F5F5"),
        ]
      }),
      blank(),
      italic("Table 6. Final contribution breakdown for midterm phase."),
    ]
  }]
});

Packer.toBuffer(doc).then(buf => {
  fs.writeFileSync("C:/Users/yang0/Desktop/final_project_3840/teammate_report_WeihaoHong.docx", buf);
  console.log("Done: teammate_report_WeihaoHong.docx");
});

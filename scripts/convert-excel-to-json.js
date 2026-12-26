
const XLSX = require("xlsx");
const fs = require("fs");
const path = require("path");

// Excel 文件和 JSON 文件的位置
const inputPath = path.join(__dirname, "../data/vocabulary.xlsx");
const outputPath = path.join(__dirname, "../data/vocabulary.json");

// 检查 Excel 文件是否存在
if (!fs.existsSync(inputPath)) {
  console.error("找不到 Excel 文件，请检查 data/vocabulary.xlsx 是否存在。");
  process.exit(1);
}

// 读取 Excel
const workbook = XLSX.readFile(inputPath);
const sheetName = workbook.SheetNames[0];
const worksheet = workbook.Sheets[sheetName];

// 将工作表转换为二维数组
const rows = XLSX.utils.sheet_to_json(worksheet, {
  header: 1,
  defval: null,
  raw: true,
});

// 第一行是表头
const headers = rows[0].map((item) =>
  item === null ? "" : String(item).trim()
);

// 检查必要字段
const requiredHeaders = [
  "课时号",
  "阿语单词",
  "中文释义",
  "阿语释义",
  "阿语例句",
  "例句中文",
  "复数",
  "根字母",
  "词根",
];

for (const header of requiredHeaders) {
  if (!headers.includes(header)) {
    console.error(`Excel 缺少必要字段：${header}`);
    process.exit(1);
  }
}

// 过去时和现在时的变位字段
const pastColumns = [
  "过去هما",
  "过去هم",
  "过去هي",
  "过去هما(ن)",
  "过去هن",
  "过去أنتَ",
  "过去أنتما",
  "过去أنتم",
  "过去أنتِ",
  "过去أنتما(ن)",
  "过去أنتن",
  "过去أنا",
  "过去نحن",
];

const presentColumns = [
  "现在هو",
  "现在هما",
  "现在هم",
  "现在هي",
  "现在هما(ن)",
  "现在هن",
  "现在أنتَ",
  "现在أنتما",
  "现在أنتم",
  "现在أنتِ",
  "现在أنتما(ن)",
  "现在أنتن",
  "现在أنا",
  "现在نحن",
];

// 清理单元格外围空格，不修改阿拉伯语内部内容
function cleanValue(value) {
  if (typeof value === "string") {
    const result = value.trim();
    return result === "" ? null : result;
  }

  return value;
}

// 根据表头找到对应列
const columnIndex = new Map(
  headers.map((header, index) => [header, index])
);

function getValue(row, header) {
  const index = columnIndex.get(header);

  if (index === undefined) {
    return null;
  }

  return cleanValue(row[index]);
}

// 转换词条
const vocabulary = [];

for (let i = 1; i < rows.length; i++) {
  const row = rows[i];

  // 跳过完全空白的行
  if (row.every((value) => cleanValue(value) === null)) {
    continue;
  }

  // 保留 Excel 中的全部原始字段
  const raw = {};

  headers.forEach((header, index) => {
    if (header !== "") {
      raw[header] = cleanValue(row[index]);
    }
  });

  // 整理过去时变位
  const past = {};

  for (const header of pastColumns) {
    const value = getValue(row, header);

    if (value !== null) {
      past[header.replace("过去", "")] = value;
    }
  }

  // 整理现在时变位
  const present = {};

  for (const header of presentColumns) {
    const value = getValue(row, header);

    if (value !== null) {
      present[header.replace("现在", "")] = value;
    }
  }

  // 非动词没有变位时，verbForms 为 null
  const hasVerbForms =
    Object.keys(past).length > 0 ||
    Object.keys(present).length > 0;

  const entry = {
    // 使用 Excel 行号作为 ID，避免重复单词产生相同 ID
    id: i + 1,

    lesson: getValue(row, "课时号"),
    word: getValue(row, "阿语单词"),
    meaning: getValue(row, "中文释义"),

    arabicDefinition: getValue(row, "阿语释义"),
    example: getValue(row, "阿语例句"),
    exampleTranslation: getValue(row, "例句中文"),

    plural: getValue(row, "复数"),
    rootLetters: getValue(row, "根字母"),
    root: getValue(row, "词根"),

    // Excel 暂无词性字段，先留空
    type: null,

    verbForms: hasVerbForms
      ? {
          past,
          present,
        }
      : null,

    // 完整保留 Excel 的全部原始字段
    raw,
  };

  vocabulary.push(entry);
}

// 写入 JSON 文件
fs.writeFileSync(
  outputPath,
  JSON.stringify(vocabulary, null, 2),
  "utf8"
);

// 统计重复单词
const wordCounts = new Map();

for (const item of vocabulary) {
  if (item.word) {
    wordCounts.set(
      item.word,
      (wordCounts.get(item.word) || 0) + 1
    );
  }
}

const duplicateCount = [...wordCounts.values()].reduce(
  (total, count) => total + Math.max(0, count - 1),
  0
);

console.log("Excel 转 JSON 完成！");
console.log("--------------------------");
console.log(`工作表：${sheetName}`);
console.log(`词条数量：${vocabulary.length}`);
console.log(`字段数量：${headers.length}`);
console.log(`重复词条数量：${duplicateCount}`);
console.log(`输出文件：${outputPath}`);
console.log("--------------------------");

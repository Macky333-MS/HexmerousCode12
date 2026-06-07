const STORAGE_KEY = "twelvePartCircleCodeVersion1";

const VALID_COLORS = [
  "red",
  "green",
  "blue",
  "white",
  "black",
  "yellow",
  "orange",
  "cyan",
  "purple",
  "magenta",
  "brown",
  "gray"
];

let currentName = "";
let currentKana = "";
let selected = [];
let editingShape = null;
let paintColor = "red";

let savedCodes = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");

const choices = document.getElementById("choices");
const result = document.getElementById("result");
const savedList = document.getElementById("savedList");
const statusText = document.getElementById("status");
const editArea = document.getElementById("editArea");
const backupText = document.getElementById("backupText");

savedCodes = savedCodes.filter(isValidSavedCode);

function isValidSavedCode(item) {
  return item &&
    typeof item.name === "string" &&
    typeof item.kana === "string" &&
    Array.isArray(item.code) &&
    item.code.length === 6 &&
    item.code.every(isValidShape);
}

function isValidShape(shape) {
  return shape &&
    typeof shape.type === "string" &&
    shape.type === "twelve" &&
    Array.isArray(shape.colors) &&
    shape.colors.length === 12 &&
    shape.colors.every(color => VALID_COLORS.includes(color));
}

function saveLocal() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(savedCodes));
}

function startCode() {
  currentName = document.getElementById("codeName").value.trim();
  currentKana = document.getElementById("codeKana").value.trim();

  if (!currentName || !currentKana) {
    alert("コード名とよみを入力してください");
    return;
  }

  selected = [];
  editingShape = null;
  result.innerHTML = "";
  editArea.innerHTML = "";

  statusText.textContent = `「${currentName}」：6個の円を作ってください。`;
}

function selectPaintColor(color) {
  paintColor = color;

  VALID_COLORS.forEach(c => {
    const button = document.getElementById(c + "Button");
    if (button) button.classList.remove("selectedColor");
  });

  const selectedButton = document.getElementById(color + "Button");
  if (selectedButton) selectedButton.classList.add("selectedColor");
}

function startEditingShape() {
  if (!currentName || !currentKana) {
    alert("先に開始してください");
    return;
  }

  if (selected.length >= 6) {
    alert("6個すべて完成しています。保存してください。");
    return;
  }

  editingShape = {
    type: "twelve",
    colors: ["", "", "", "", "", "", "", "", "", "", "", ""]
  };

  renderEditingShape();
}

function clearEditingShape() {
  if (!editingShape) {
    alert("先に円を選んでください");
    return;
  }

  editingShape.colors = ["", "", "", "", "", "", "", "", "", "", "", ""];
  renderEditingShape();
}

function paintArea(index) {
  if (!editingShape) return;

  editingShape.colors[index] = paintColor;
  renderEditingShape();
}

function addPaintedShape() {
  if (!currentName || !currentKana) {
    alert("先に開始してください");
    return;
  }

  if (!editingShape) {
    alert("先に円を選んでください");
    return;
  }

  if (editingShape.colors.some(color => !color)) {
    alert("すべての面を塗ってください");
    return;
  }

  if (selected.length >= 6) {
    alert("6個すべて完成しています。保存してください。");
    return;
  }

  selected.push(JSON.parse(JSON.stringify(editingShape)));
  result.appendChild(makeSmallShape(editingShape));

  editingShape = null;
  editArea.innerHTML = "";

  if (selected.length === 6) {
    statusText.textContent = `「${currentName}」は完成です。保存してください。`;
  } else {
    statusText.textContent = `「${currentName}」：あと${6 - selected.length}個作ってください。`;
  }
}

function saveCode() {
  if (!currentName || !currentKana) {
    alert("先に開始してください");
    return;
  }

  if (selected.length !== 6) {
    alert("6個完成させてください");
    return;
  }

  savedCodes.push({
    name: currentName,
    kana: currentKana,
    code: JSON.parse(JSON.stringify(selected))
  });

  savedCodes.sort((a, b) => a.kana.localeCompare(b.kana, "ja"));

  saveLocal();
  renderSaved();
  resetCurrent();

  document.getElementById("codeName").value = "";
  document.getElementById("codeKana").value = "";
}

function resetCurrent() {
  currentName = "";
  currentKana = "";
  selected = [];
  editingShape = null;
  result.innerHTML = "";
  editArea.innerHTML = "";

  statusText.textContent = "コード名・よみを決めて開始してください。円は必ず6個です。";
}

function renderSaved() {
  savedList.innerHTML = "";

  savedCodes = savedCodes.filter(isValidSavedCode);
  saveLocal();

  savedCodes.forEach((item, index) => {
    const card = document.createElement("div");
    card.className = "card";

    const title = document.createElement("h3");

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "selectBox";
    checkbox.dataset.index = index;

    const label = document.createElement("span");
    label.textContent = `${item.name}（${item.kana}）`;

    title.appendChild(checkbox);
    title.appendChild(label);
    card.appendChild(title);

    card.appendChild(makeHexagonSvg(item.code));

    savedList.appendChild(card);
  });
}

function makeHexagonSvg(code) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 460 440");
  svg.classList.add("savedHexagonSvg");

  const positions = [
    { x: 230, y: 55 },
    { x: 358, y: 130 },
    { x: 358, y: 285 },
    { x: 230, y: 360 },
    { x: 102, y: 285 },
    { x: 102, y: 130 }
  ];

  for (let i = 0; i < 6; i++) {
    const g = document.createElementNS("http://www.w3.org/2000/svg", "g");
    g.setAttribute("transform", `translate(${positions[i].x - 60}, ${positions[i].y - 65})`);
    g.innerHTML = getShapeSvgInner(code[i], false);
    svg.appendChild(g);
  }

  return svg;
}

function getCheckedIndexes() {
  const checked = document.querySelectorAll(".selectBox:checked");
  return Array.from(checked).map(box => Number(box.dataset.index));
}

function deleteSelectedCodes() {
  const indexes = getCheckedIndexes();

  if (indexes.length === 0) {
    alert("削除するコードを選択してください");
    return;
  }

  if (!confirm(`${indexes.length}件削除しますか？`)) return;

  savedCodes = savedCodes.filter((item, index) => !indexes.includes(index));

  saveLocal();
  renderSaved();
}

function printAllCodes() {
  if (savedCodes.length === 0) {
    alert("印刷するコードがありません");
    return;
  }

  document.body.classList.remove("print-selected");

  document.querySelectorAll(".card").forEach(card => {
    card.classList.remove("printTarget");
  });

  window.print();
}

function printSelectedCodes() {
  const checked = document.querySelectorAll(".selectBox:checked");

  if (checked.length === 0) {
    alert("印刷するコードを選択してください");
    return;
  }

  document.body.classList.add("print-selected");

  document.querySelectorAll(".card").forEach(card => {
    card.classList.remove("printTarget");
  });

  checked.forEach(box => {
    const card = box.closest(".card");
    if (card) card.classList.add("printTarget");
  });

  window.print();
}

window.onafterprint = function() {
  document.body.classList.remove("print-selected");

  document.querySelectorAll(".card").forEach(card => {
    card.classList.remove("printTarget");
  });
};

function makeBackupText() {
  const data = {
    appName: "十二分割円コード作成",
    version: 1,
    type: "twelveSplitCircleTwelveColorsSixItemsHexagon",
    savedCodes: savedCodes
  };

  backupText.value = JSON.stringify(data, null, 2);
  backupText.focus();
  backupText.select();

  alert("バックアップ文字を作りました");
}

function copyBackupText() {
  if (!backupText.value.trim()) {
    makeBackupText();
  }

  backupText.focus();
  backupText.select();

  try {
    document.execCommand("copy");
    alert("コピーしました");
  } catch (e) {
    alert("手動コピーしてください");
  }
}

function restoreFromBackupText() {
  const text = backupText.value.trim();

  if (!text) {
    alert("バックアップ文字を貼り付けてください");
    return;
  }

  try {
    const data = JSON.parse(text);

    let importedCodes = [];

    if (Array.isArray(data)) {
      importedCodes = data;
    } else if (data.savedCodes && Array.isArray(data.savedCodes)) {
      importedCodes = data.savedCodes;
    } else {
      alert("正しいバックアップではありません");
      return;
    }

    importedCodes.forEach(item => {
      if (isValidSavedCode(item)) {
        savedCodes.push({
          name: item.name,
          kana: item.kana,
          code: JSON.parse(JSON.stringify(item.code))
        });
      }
    });

    savedCodes.sort((a, b) => a.kana.localeCompare(b.kana, "ja"));

    saveLocal();
    renderSaved();

    alert("バックアップを読み込みました");
  } catch (e) {
    alert("読み込みできませんでした");
  }
}

function colorValue(color) {
  if (VALID_COLORS.includes(color)) return color;
  return "white";
}

function makeChoiceShape() {
  const shape = {
    type: "twelve",
    colors: ["", "", "", "", "", "", "", "", "", "", "", ""]
  };

  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 120 130");
  svg.classList.add("shape");
  svg.innerHTML = getShapeSvgInner(shape, false);
  svg.onclick = function() {
    startEditingShape();
  };

  return svg;
}

function makeSmallShape(shape) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 120 130");
  svg.classList.add("shape");
  svg.innerHTML = getShapeSvgInner(shape, false);
  return svg;
}

function renderEditingShape() {
  editArea.innerHTML = "";

  if (!editingShape) return;

  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 120 130");
  svg.classList.add("editShape");
  svg.innerHTML = getShapeSvgInner(editingShape, true);

  editArea.appendChild(svg);
}

function makePaintable(index, editable) {
  if (!editable) return "";
  return `onclick="event.stopPropagation(); paintArea(${index});" style="cursor:pointer;"`;
}

function polarToPoint(cx, cy, r, angleDeg) {
  const angleRad = (angleDeg - 90) * Math.PI / 180;
  return {
    x: cx + r * Math.cos(angleRad),
    y: cy + r * Math.sin(angleRad)
  };
}

function getShapeSvgInner(shape, editable) {
  let html = "";
  const cx = 60;
  const cy = 65;
  const r = 42;

  for (let i = 0; i < 12; i++) {
    const startAngle = i * 30;
    const endAngle = (i + 1) * 30;

    const p1 = polarToPoint(cx, cy, r, startAngle);
    const p2 = polarToPoint(cx, cy, r, endAngle);

    html += `
      <path d="M${cx} ${cy} L${p1.x.toFixed(2)} ${p1.y.toFixed(2)} A${r} ${r} 0 0 1 ${p2.x.toFixed(2)} ${p2.y.toFixed(2)} Z"
        fill="${colorValue(shape.colors[i])}" stroke="black" stroke-width="3"
        ${makePaintable(i, editable)}
      />
    `;
  }

  html += `
    <circle cx="60" cy="65" r="42"
      fill="none" stroke="black" stroke-width="4"
      pointer-events="none"
    />
  `;

  return html;
}

function makeAllChoices() {
  choices.innerHTML = "";
  choices.appendChild(makeChoiceShape());
}

makeAllChoices();
renderSaved();

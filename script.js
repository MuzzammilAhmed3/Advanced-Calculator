const currentDisplay = document.getElementById("currentDisplay");
const previousDisplay = document.getElementById("previousDisplay");

const historyPanel = document.getElementById("historyPanel");
const historyList = document.getElementById("historyList");

let currentValue = "0";
let previousValue = null;
let operator = null;
let shouldReset = false;

// Load Saved Data
let history = JSON.parse(localStorage.getItem("calcHistory")) || [];

// Display
const updateDisplay = () => {
  currentDisplay.textContent = currentValue;

  if (previousValue !== null && operator) {
    previousDisplay.textContent = `${previousValue} ${getSymbol(operator)}`;
  } else {
    previousDisplay.textContent = "";
  }
};

const getSymbol = (opt) => {
  return (
    {
      "+": "+",
      "-": "-",
      "*": "x",
      "/": "/",
    }[opt] || opt
  );
};

// Number Buttons
const addNumber = (number) => {
  if (currentValue === "Error") {
    clearAll();
  }

  if (shouldReset) {
    currentValue = number;
    shouldReset = false;
  } else if (currentValue === "0") {
    currentValue = number;
  } else if (currentValue.length < 12) {
    currentValue += number;
  }

  updateDisplay();
};

// Decimal
const addDecimal = () => {
  if (currentValue === "Error") {
    clearAll();
  }

  if (shouldReset) {
    currentValue = "0";
    shouldReset = false;
  }

  if (!currentValue.includes(".")) {
    currentValue += ".";
  }

  updateDisplay();
};

// Clear All
const clearAll = () => {
  currentValue = "0";
  previousValue = null;
  operator = null;
  shouldReset = false;

  updateDisplay();
};

// Backspace / Clear Last Digit
const clear = () => {
  if (currentValue === "Error" || shouldReset) {
    clearAll();
    return;
  }

  currentValue = currentValue.slice(0, -1);

  if (currentValue === "" || currentValue === "-") {
    currentValue = "0";
  }

  updateDisplay();
};

// Percentage
const percentage = () => {
  if (currentValue === "Error") return;

  const num = Number(currentValue);
  if (Number.isNaN(num)) return;

  currentValue = String(Number((num / 100).toPrecision(12)));
  shouldReset = false;

  updateDisplay();
};

// Select Operator
const selectOperator = (opt) => {
  if (currentValue === "Error") return;

  if (operator && !shouldReset) {
    calculate();
    if (currentValue === "Error") return;
  }

  previousValue = Number(currentValue);
  operator = opt;
  shouldReset = true;

  updateDisplay();
};

// Calculate
const calculate = () => {
  if (operator === null && previousValue === null) return;

  const first = previousValue;
  const second = Number(currentValue);

  let result;

  switch (operator) {
    case "+":
      result = first + second;
      break;

    case "-":
      result = first - second;
      break;

    case "*":
      result = first * second;
      break;

    case "/":
      if (second === 0) {
        currentValue = "Error";
        previousValue = null;
        operator = null;
        shouldReset = false;

        updateDisplay();
        return;
      }

      result = first / second;
      break;
  }

  // Prevent Floating Point Display Issues
  result = Number(result.toFixed(12));

  const expression = `${first} ${getSymbol(operator)} ${second}`;
  saveHistory(expression, result);

  currentValue = String(result);

  previousValue = null;
  operator = null;
  shouldReset = true;

  updateDisplay();
};

// Saved History
const saveHistory = (expression, result) => {
  const item = {
    expression,
    result,
    time: new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    }),
    date: new Date().toLocaleDateString(),
  };

  history.unshift(item);

  localStorage.setItem("calcHistory", JSON.stringify(history));

  renderHistory();
};

// Show History
const renderHistory = () => {
  historyList.innerHTML = history.length ? "" : `<p class="empty-history">No calculations yet</p>`;

  history.forEach((item) => {
    historyList.innerHTML += `<div class="history-item" data-result="${item.result}">
            <div>
              <div class="history-expression">${item.expression}</div>
              <div class="history-time">${item.time} · ${item.date}</div>
            </div>

            <div class="history-result">${item.result}</div>
          </div>`;
  });
};

historyList.addEventListener("click", (event) => {
  const item = event.target.closest(".history-item");

  if (!item) return;

  currentValue = item.dataset.result;
  previousValue = null;
  operator = null;
  shouldReset = true;

  updateDisplay();

  if (window.innerWidth <= 980) {
    historyPanel.classList.remove("show");
  }
});

// Clear Histroy
document.getElementById("clearHistory").addEventListener("click", () => {
  history = [];

  localStorage.removeItem("calcHistory");

  renderHistory();
});

// History Toggle
document.getElementById("historyToggle").addEventListener("click", () => {
  historyPanel.classList.add("show");
});

document.getElementById("closeHistory").addEventListener("click", () => {
  historyPanel.classList.remove("show");
});

// Theme Toggle
const themeToggle = document.getElementById("themeToggle");

// Load Saved Theme
const applyTheme = (theme) => {
  const isLight = theme === "light";

  if (isLight) {
    document.body.classList.add("light");
    themeToggle.innerHTML = `<i class="fa-regular fa-moon"></i>`;
  } else {
    document.body.classList.remove("light");
    themeToggle.innerHTML = `<i class="fa-solid fa-moon"></i>`;
  }
};

const savedTheme = localStorage.getItem("calcTheme");
if (savedTheme) {
  applyTheme(savedTheme);
}

themeToggle.addEventListener("click", () => {
  const isCurrentlyLight = document.body.classList.contains("light");
  const newTheme = isCurrentlyLight ? "dark" : "light";

  applyTheme(newTheme);
  localStorage.setItem("calcTheme", newTheme);

  console.log(localStorage.getItem("calcTheme"));
});

// Button Events
document.querySelectorAll("[data-number]").forEach((button) => {
  button.addEventListener("click", () => {
    addNumber(button.dataset.number);
  });
});

document.querySelectorAll("[data-operator]").forEach((button) => {
  button.addEventListener("click", () => {
    selectOperator(button.dataset.operator);
  });
});

document.querySelectorAll("[data-action]").forEach((button) => {
  button.addEventListener("click", () => {
    const action = button.dataset.action;

    switch (action) {
      case "clearAll":
        clearAll();
        break;

      case "clear":
        clear();
        break;

      case "percent":
        percentage();
        break;

      case "calculate":
        calculate();
        break;

      case "decimal":
        addDecimal();
        break;
    }
  });
});

updateDisplay();
renderHistory();

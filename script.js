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
console.log(history);

// Display
const updateDisplay = () => {
  currentDisplay.textContent = currentValue;

  if (previousValue !== null && operator) {
    previousDisplay.textContent = `${currentValue} ${getSymbol(operator)}`;
  } else {
    previousDisplay.textContent = "";
  }
};

const getSymbol = (opt) => {
  console.log(opt);
};

// Number Buttons
const addNumber = (number) => {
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

const selectOperator = (opt) => {
  console.log(opt);
};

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

    console.log(action);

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

// Theme Toggle
const themeToggle = document.getElementById("themeToggle");

// Load Saved Theme
themeToggle.addEventListener("click", () => {
  document.body.classList.toggle("light");

  const isLight = document.body.classList.contains("light");
  console.log(isLight);

  themeToggle.textContent = isLight ? "LT" : "DT";
  localStorage.setItem("calcTheme", isLight ? "light" : "dark");
});

updateDisplay();

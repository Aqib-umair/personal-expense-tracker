// =========================================================
// 1. CONSTANTS & DOM ELEMENT REFERENCES
// =========================================================
const STORAGE_KEY = "personal_expenses";
const CATEGORIES = ["Food", "Travel", "Shopping", "Bills", "Education", "Other"];

// Form & input elements
const expenseForm = document.getElementById("expense-form");
const titleInput = document.getElementById("expense-title");
const amountInput = document.getElementById("expense-amount");
const categoryInput = document.getElementById("expense-category");
const dateInput = document.getElementById("expense-date");
const formError = document.getElementById("form-error");

// Filter & action elements
const searchInput = document.querySelector("#search-input");
const filterCategory = document.querySelector("#filter-category");
const clearAllBtn = document.getElementById("clear-all-btn");

// Display containers
const kpiTotalSpent = document.getElementById("kpi-total-spent");
const kpiTotalCount = document.getElementById("kpi-total-count");
const kpiTopCategory = document.getElementById("kpi-top-category");
const expenseList = document.getElementById("expense-list");
const emptyState = document.getElementById("empty-state");
const breakdownContainer = document.getElementById("category-breakdown");

// Application state array
let expenses = [];

// =========================================================
// 2. HELPER FUNCTIONS (DATE, CURRENCY & STORAGE)
// =========================================================

// Returns today's local date in YYYY-MM-DD format for <input type="date">
const getTodayDate = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

// Formats a number into Indian Rupee format (e.g., ₹1,250)
const formatINR = (amount) => {
  return "₹" + Number(amount).toLocaleString("en-IN", {
    maximumFractionDigits: 2
  });
};

// Saves the current expenses array to browser localStorage
const saveExpenses = () => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
};

// Loads expenses from localStorage or seeds 5 realistic Indian demo expenses on first visit
const loadExpenses = () => {
  const savedData = localStorage.getItem(STORAGE_KEY);

  // If key does not exist at all, pre-seed demo data for first-time visitors
  if (savedData === null) {
    const today = getTodayDate();
    expenses = [
      { id: 1, title: "Monthly Metro & Bus Pass", amount: 850, category: "Travel", date: today },
      { id: 2, title: "College Canteen Lunch", amount: 120, category: "Food", date: today },
      { id: 3, title: "JavaScript Reference Book", amount: 499, category: "Education", date: today },
      { id: 4, title: "Prepaid Mobile Recharge", amount: 299, category: "Bills", date: today },
      { id: 5, title: "Filter Coffee & Snacks", amount: 65, category: "Food", date: today }
    ];
    saveExpenses();
    return;
  }

  try {
    const parsed = JSON.parse(savedData);
    expenses = Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    expenses = [];
  }
};

// =========================================================
// 3. FILTERING & CALCULATION LOGIC
// =========================================================

// Filters expenses by search keyword and selected category
const getFilteredExpenses = () => {
  const searchTerm = searchInput.value.trim().toLowerCase();
  const selectedCategory = filterCategory.value;

  return expenses.filter((expense) => {
    const matchesTitle = expense.title.toLowerCase().includes(searchTerm);
    const matchesCategory =
      selectedCategory === "All" || expense.category === selectedCategory;
    return matchesTitle && matchesCategory;
  });
};

// Updates the 3 KPI summary cards based on the visible expenses
const updateKPIs = (visibleExpenses) => {
  // 1. Total Spent using .reduce()
  const totalSpent = visibleExpenses.reduce(
    (sum, item) => sum + Number(item.amount),
    0
  );
  kpiTotalSpent.textContent = formatINR(totalSpent);

  // 2. Total Transactions count
  kpiTotalCount.textContent = visibleExpenses.length;

  // 3. Top Spending Category
  if (visibleExpenses.length === 0) {
    kpiTopCategory.textContent = "None";
    return;
  }

  const categoryTotals = visibleExpenses.reduce((totals, item) => {
    totals[item.category] = (totals[item.category] || 0) + Number(item.amount);
    return totals;
  }, {});

  let topCat = "None";
  let highestAmount = 0;

  Object.keys(categoryTotals).forEach((cat) => {
    if (categoryTotals[cat] > highestAmount) {
      highestAmount = categoryTotals[cat];
      topCat = cat;
    }
  });

  kpiTopCategory.textContent = `${topCat} (${formatINR(highestAmount)})`;
};

// =========================================================
// 4. DOM RENDERING FUNCTIONS
// =========================================================

// Renders the transaction list items into the DOM
const renderExpenseList = (visibleExpenses) => {
  expenseList.innerHTML = "";

  if (visibleExpenses.length === 0) {
    emptyState.hidden = false;
    return;
  }

  emptyState.hidden = true;

  visibleExpenses.forEach((expense) => {
    const listItem = document.createElement("li");
    listItem.className = "expense-item";

    // Left side: title, category pill, and date
    const infoDiv = document.createElement("div");
    infoDiv.className = "expense-info";

    const titleEl = document.createElement("span");
    titleEl.className = "expense-title";
    titleEl.textContent = expense.title;

    const metaDiv = document.createElement("div");
    metaDiv.className = "expense-meta";

    const pillEl = document.createElement("span");
    pillEl.className = `category-pill cat-${expense.category.toLowerCase()}`;
    pillEl.textContent = expense.category;

    const dateEl = document.createElement("span");
    dateEl.textContent = expense.date;

    metaDiv.appendChild(pillEl);
    metaDiv.appendChild(dateEl);
    infoDiv.appendChild(titleEl);
    infoDiv.appendChild(metaDiv);

    // Right side: formatted ₹ amount and delete button
    const actionsDiv = document.createElement("div");
    actionsDiv.className = "expense-actions";

    const amountEl = document.createElement("span");
    amountEl.className = "expense-amount";
    amountEl.textContent = formatINR(expense.amount);

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "btn-delete";
    deleteBtn.textContent = "Delete";
    deleteBtn.addEventListener("click", () => deleteExpense(expense.id));

    actionsDiv.appendChild(amountEl);
    actionsDiv.appendChild(deleteBtn);

    listItem.appendChild(infoDiv);
    listItem.appendChild(actionsDiv);
    expenseList.appendChild(listItem);
  });
};

// Renders category-wise progress bars using pure CSS widths
const renderCategoryBreakdown = () => {
  breakdownContainer.innerHTML = "";

  const grandTotal = expenses.reduce((sum, item) => sum + Number(item.amount), 0);

  if (grandTotal === 0) {
    const emptyMsg = document.createElement("p");
    emptyMsg.className = "breakdown-empty";
    emptyMsg.textContent = "Add expenses to see your category breakdown.";
    breakdownContainer.appendChild(emptyMsg);
    return;
  }

  CATEGORIES.forEach((category) => {
    const categoryTotal = expenses
      .filter((item) => item.category === category)
      .reduce((sum, item) => sum + Number(item.amount), 0);

    // Skip categories with ₹0 spend to keep the breakdown clean
    if (categoryTotal === 0) return;

    const percentage = Math.round((categoryTotal / grandTotal) * 100);

    const itemDiv = document.createElement("div");
    itemDiv.className = "breakdown-item";

    const metaDiv = document.createElement("div");
    metaDiv.className = "breakdown-meta";

    const nameSpan = document.createElement("span");
    nameSpan.className = "breakdown-name";
    nameSpan.textContent = category;

    const amountSpan = document.createElement("span");
    amountSpan.className = "breakdown-amount";
    amountSpan.textContent = `${formatINR(categoryTotal)} (${percentage}%)`;

    metaDiv.appendChild(nameSpan);
    metaDiv.appendChild(amountSpan);

    const trackDiv = document.createElement("div");
    trackDiv.className = "progress-track";

    const fillDiv = document.createElement("div");
    fillDiv.className = `progress-fill fill-${category.toLowerCase()}`;
    fillDiv.style.width = `${percentage}%`;

    trackDiv.appendChild(fillDiv);
    itemDiv.appendChild(metaDiv);
    itemDiv.appendChild(trackDiv);
    breakdownContainer.appendChild(itemDiv);
  });
};

// Master render function to refresh KPIs, list, and breakdown together
const renderDashboard = () => {
  const visibleExpenses = getFilteredExpenses();
  updateKPIs(visibleExpenses);
  renderExpenseList(visibleExpenses);
  renderCategoryBreakdown();
};

// =========================================================
// 5. EVENT HANDLERS (ADD, DELETE, FILTER, CLEAR ALL)
// =========================================================

// Handles Add Expense form submission
const handleAddExpense = (event) => {
  event.preventDefault(); // Prevent page reload

  const title = titleInput.value.trim();
  const amount = parseFloat(amountInput.value);
  const category = categoryInput.value;
  const date = dateInput.value || getTodayDate();

  // Validate title and positive amount
  if (title === "") {
    formError.textContent = "Please enter a valid expense title.";
    titleInput.focus();
    return;
  }

  if (Number.isNaN(amount) || amount <= 0) {
    formError.textContent = "Please enter a positive amount greater than ₹0.";
    amountInput.focus();
    return;
  }

  // Clear any previous error
  formError.textContent = "";

  // Create new expense object and add to the front of the list
  const newExpense = {
    id: Date.now(),
    title,
    amount,
    category,
    date
  };

  expenses.unshift(newExpense);
  saveExpenses();
  renderDashboard();

  // Reset form fields and restore today's date
  expenseForm.reset();
  dateInput.value = getTodayDate();
  titleInput.focus();
};

// Deletes a single expense by its unique id
const deleteExpense = (id) => {
  expenses = expenses.filter((item) => item.id !== id);
  saveExpenses();
  renderDashboard();
};

// Clears all expenses after user confirmation
const handleClearAll = () => {
  if (expenses.length === 0) return;

  const confirmed = confirm("Are you sure you want to delete all expenses?");
  if (!confirmed) return;

  expenses = [];
  saveExpenses();
  renderDashboard();
};

// =========================================================
// 6. INITIALIZATION
// =========================================================
const init = () => {
  dateInput.value = getTodayDate();
  loadExpenses();
  renderDashboard();

  // Attach event listeners
  expenseForm.addEventListener("submit", handleAddExpense);
  searchInput.addEventListener("input", renderDashboard);
  filterCategory.addEventListener("change", renderDashboard);
  clearAllBtn.addEventListener("click", handleClearAll);
};

init();

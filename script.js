let balance = Number(localStorage.getItem("balance")) || 100000;

let portfolio = JSON.parse(localStorage.getItem("portfolio")) || {};

let history = JSON.parse(localStorage.getItem("history")) || [];

const stocks = [
  { name: "TCS", price: 3500 },
  { name: "Infosys", price: 1450 },
  { name: "Reliance", price: 2900 },
  { name: "HDFC Bank", price: 1650 },
  { name: "ICICI Bank", price: 1200 },
  { name: "Wipro", price: 520 },
  { name: "Adani Ports", price: 1380 },
  { name: "Tata Motors", price: 890 },
];

const stockList = document.getElementById("stockList");
const balanceEl = document.getElementById("balance");
const portfolioValueEl = document.getElementById("portfolioValue");
const profitLossEl = document.getElementById("profitLoss");
const portfolioEl = document.getElementById("portfolio");
const historyEl = document.getElementById("history");
const searchInput = document.getElementById("searchInput");
const themeToggle = document.getElementById("themeToggle");

function saveData() {
  localStorage.setItem("balance", balance);
  localStorage.setItem("portfolio", JSON.stringify(portfolio));
  localStorage.setItem("history", JSON.stringify(history));
}

function renderStocks(filter = "") {

  stockList.innerHTML = "";

  stocks
    .filter(stock =>
      stock.name.toLowerCase().includes(filter.toLowerCase())
    )
    .forEach(stock => {

      const movement = Math.random() > 0.5 ? "green" : "red";

      const card = document.createElement("div");

      card.className = "stock-card";

      card.innerHTML = `
        <h3>${stock.name}</h3>

        <div class="stock-price ${movement}">
          ₹${stock.price.toFixed(2)}
        </div>

        <div class="stock-actions">
          <button class="buy-btn">Buy</button>
          <button class="sell-btn">Sell</button>
        </div>
      `;

      card
        .querySelector(".buy-btn")
        .addEventListener("click", () => buyStock(stock.name));

      card
        .querySelector(".sell-btn")
        .addEventListener("click", () => sellStock(stock.name));

      stockList.appendChild(card);
    });
}

function buyStock(stockName) {

  const stock = stocks.find(s => s.name === stockName);

  const quantity = Number(
    prompt(`Enter quantity to buy ${stockName}`)
  );

  if (!quantity || quantity <= 0) return;

  const total = quantity * stock.price;

  if (total > balance) {
    alert("Insufficient balance");
    return;
  }

  balance -= total;

  if (!portfolio[stockName]) {

    portfolio[stockName] = {
      quantity: 0,
      avgPrice: stock.price,
    };
  }

  const existing = portfolio[stockName];

  existing.avgPrice =
    (
      existing.avgPrice * existing.quantity +
      stock.price * quantity
    ) /
    (existing.quantity + quantity);

  existing.quantity += quantity;

  history.unshift(
    `Bought ${quantity} shares of ${stockName} at ₹${stock.price.toFixed(2)}`
  );

  updateUI();
}

function sellStock(stockName) {

  if (!portfolio[stockName]) {
    alert("No shares owned");
    return;
  }

  const stock = stocks.find(s => s.name === stockName);

  const quantity = Number(
    prompt(`Enter quantity to sell ${stockName}`)
  );

  if (!quantity || quantity <= 0) return;

  if (quantity > portfolio[stockName].quantity) {
    alert("Not enough shares");
    return;
  }

  portfolio[stockName].quantity -= quantity;

  balance += quantity * stock.price;

  history.unshift(
    `Sold ${quantity} shares of ${stockName} at ₹${stock.price.toFixed(2)}`
  );

  if (portfolio[stockName].quantity === 0) {
    delete portfolio[stockName];
  }

  updateUI();
}

function renderPortfolio() {

  portfolioEl.innerHTML = "";

  let totalValue = 0;
  let totalPL = 0;

  for (let stockName in portfolio) {

    const owned = portfolio[stockName];

    const stock = stocks.find(
      s => s.name === stockName
    );

    const currentValue =
      owned.quantity * stock.price;

    const invested =
      owned.quantity * owned.avgPrice;

    const profitLoss =
      currentValue - invested;

    totalValue += currentValue;
    totalPL += profitLoss;

    const div = document.createElement("div");

    div.className = "portfolio-item";

    div.innerHTML = `
      <h3>${stockName}</h3>

      <p>Quantity: ${owned.quantity}</p>

      <p>Average Price: ₹${owned.avgPrice.toFixed(2)}</p>

      <p>Current Value: ₹${currentValue.toFixed(2)}</p>

      <p class="${profitLoss >= 0 ? "green" : "red"}">
        P/L: ₹${profitLoss.toFixed(2)}
      </p>
    `;

    portfolioEl.appendChild(div);
  }

  portfolioValueEl.textContent =
    `₹${totalValue.toFixed(2)}`;

  profitLossEl.textContent =
    `₹${totalPL.toFixed(2)}`;

  profitLossEl.className =
    totalPL >= 0 ? "green" : "red";
}

function renderHistory() {

  historyEl.innerHTML = "";

  history.slice(0, 10).forEach(item => {

    const li = document.createElement("li");

    li.textContent = item;

    historyEl.appendChild(li);
  });
}

function updateBalance() {
  balanceEl.textContent =
    `₹${balance.toFixed(2)}`;
}

function updateUI() {
  updateBalance();
  renderPortfolio();
  renderHistory();
  saveData();
}

function fakeLiveMarket() {

  stocks.forEach(stock => {

    const movement =
      (Math.random() * 80 - 40);

    stock.price += movement;

    if (stock.price < 100) {
      stock.price = 100;
    }
  });

  renderStocks(searchInput.value);

  renderPortfolio();

  updateChart();
}

searchInput.addEventListener("input", e => {
  renderStocks(e.target.value);
});

const chart = new Chart(
  document.getElementById("marketChart"),
  {
    type: "line",

    data: {
      labels: stocks.map(
        stock => stock.name
      ),

      datasets: [
        {
          label: "Market Prices",

          data: stocks.map(
            stock => stock.price
          ),

          borderWidth: 3,

          tension: 0.4,
        },
      ],
    },

    options: {
      responsive: true,
    },
  }
);

function updateChart() {

  chart.data.datasets[0].data =
    stocks.map(stock => stock.price);

  chart.update();
}

themeToggle.addEventListener("click", () => {
  document.body.classList.toggle("light");
});

renderStocks();

updateUI();

setInterval(fakeLiveMarket, 3000);
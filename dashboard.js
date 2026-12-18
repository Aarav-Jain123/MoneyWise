
"use strict";

function initialiseDashboard() {
    const $ = (id) => document.getElementById(id);

    const elements = {
        balance: $("total-balance"),
        income: $("total-income"),
        expense: $("total-expense"),
        weekly: $("weekly-chart"),
        category: $("category-chart"),
        categoryTotal: $("category-total"),
        categoryLegend: $("category-legend"),
        goals: $("goal-progress-list")
    };

    const missing = Object.entries(elements)
        .filter(([, element]) => !element)
        .map(([name]) => name);

    if (missing.length) {
        console.error("MoneyWise dashboard: missing elements:", missing);
        return;
    }

    const moneyFormat = new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0
    });

    const formatMoney = amount => moneyFormat.format(amount);

    const categoryNames = {
        "pocket-money": "Pocket Money",
        "food-and-snacks": "Food & Snacks",
        "travel": "Travel",
        "books": "Books",
        "entertainment": "Entertainment",
        "other": "Other"
    };

    const colors = [
        "#8874e8",
        "#55c69a",
        "#f28d79",
        "#f3c45f",
        "#65a9e8",
        "#d88fca"
    ];

    function readRecords(prefix) {
        const records = [];

        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);

            if (!key || !key.startsWith(prefix)) continue;

            try {
                const record = JSON.parse(localStorage.getItem(key));

                if (record && typeof record === "object") {
                    records.push({ id: key, ...record });
                }
            } catch (error) {
                console.error("Invalid saved record:", key, error);
            }
        }

        return records;
    }

    function formatDateKey(date) {
        return [
            date.getFullYear(),
            String(date.getMonth() + 1).padStart(2, "0"),
            String(date.getDate()).padStart(2, "0")
        ].join("-");
    }

    function getTransactions() {
        const today = formatDateKey(new Date());

        return readRecords("transaction_").filter(transaction =>
            Number.isFinite(Number(transaction.amount)) &&
            Number(transaction.amount) >= 0 &&
            (!transaction.date || transaction.date <= today)
        );
    }

    function getGoals() {
        return readRecords("goal_").filter(goal =>
            Number.isFinite(Number(goal.amount)) &&
            Number(goal.amount) > 0
        );
    }

    // Normalise direction so both "IN" and "in" are supported.
    function getDirection(transaction) {
        return String(transaction.money || "").trim().toLowerCase();
    }

    function calculateTotals(transactions) {
        let income = 0;
        let expense = 0;

        for (const transaction of transactions) {
            const amount = Number(transaction.amount);
            const direction = getDirection(transaction);

            if (direction === "in") {
                income += amount;
            } else if (direction === "out") {
                expense += amount;
            }
        }

        return {
            income,
            expense,
            balance: income - expense
        };
    }

    function renderCards(transactions) {
        const totals = calculateTotals(transactions);

        elements.balance.textContent = formatMoney(totals.balance);
        elements.income.textContent = formatMoney(totals.income);
        elements.expense.textContent = formatMoney(totals.expense);

        elements.balance.style.color =
            totals.balance < 0 ? "#d75e54" : "#292442";
    }

    function getLastSevenDays() {
        const days = [];
        const today = new Date();

        today.setHours(0, 0, 0, 0);

        for (let i = 6; i >= 0; i--) {
            const date = new Date(today);
            date.setDate(today.getDate() - i);

            days.push({
                key: formatDateKey(date),
                label: date.toLocaleDateString("en-IN", {
                    weekday: "short"
                }),
                income: 0,
                expense: 0
            });
        }

        return days;
    }

    function renderWeeklyChart(transactions) {
        const days = getLastSevenDays();
        const dayLookup = new Map(days.map(day => [day.key, day]));

        for (const transaction of transactions) {
            const day = dayLookup.get(transaction.date);
            if (!day) continue;

            const amount = Number(transaction.amount);
            const direction = getDirection(transaction);

            if (direction === "in") day.income += amount;
            if (direction === "out") day.expense += amount;
        }

        const maximum = Math.max(
            1,
            ...days.map(day => Math.max(day.income, day.expense))
        );

        const width = 520;
        const chartTop = 12;
        const chartBottom = 145;
        const chartHeight = chartBottom - chartTop;
        const groupWidth = width / 7;
        const barWidth = 12;

        let bars = "";
        let labels = "";

        days.forEach((day, index) => {
            const center = groupWidth * index + groupWidth / 2;

            const incomeHeight = day.income / maximum * chartHeight;
            const expenseHeight = day.expense / maximum * chartHeight;

            bars += `
                <rect x="${center - barWidth - 2}"
                    y="${chartBottom - incomeHeight}"
                    width="${barWidth}" height="${incomeHeight}"
                    rx="5" fill="#55c69a">
                    <title>${day.label}: received ${formatMoney(day.income)}</title>
                </rect>
                <rect x="${center + 2}"
                    y="${chartBottom - expenseHeight}"
                    width="${barWidth}" height="${expenseHeight}"
                    rx="5" fill="#f28d79">
                    <title>${day.label}: spent ${formatMoney(day.expense)}</title>
                </rect>
            `;

            labels += `
                <text x="${center}" y="171"
                    text-anchor="middle" font-size="11"
                    fill="#9994aa">${day.label}</text>
            `;
        });

        const grid = [0, 1, 2].map(index => {
            const y = chartTop + index * chartHeight / 2;
            return `<line x1="0" y1="${y}" x2="${width}" y2="${y}"
                stroke="#f0edf6" stroke-dasharray="4 5"/>`;
        }).join("");

        elements.weekly.innerHTML = `
            <svg viewBox="0 0 ${width} 185"
                role="img"
                aria-label="Money received and spent during the last seven days">
                ${grid}
                ${bars}
                ${labels}
            </svg>
        `;
    }

    function renderCategoryChart(transactions) {
        const totals = {};

        for (const transaction of transactions) {
            if (getDirection(transaction) !== "out") continue;

            const category = transaction.category || "other";
            totals[category] = (totals[category] || 0) +
                Number(transaction.amount);
        }

        const categories = Object.entries(totals)
            .filter(([, amount]) => amount > 0)
            .sort((a, b) => b[1] - a[1]);

        const totalSpent = categories.reduce(
            (sum, [, amount]) => sum + amount, 0
        );

        elements.categoryTotal.textContent = formatMoney(totalSpent);
        elements.categoryLegend.replaceChildren();

        if (totalSpent === 0) {
            elements.category.style.background =
                "conic-gradient(#eae7f2 0deg 360deg)";

            const message = document.createElement("p");
            message.className = "empty-chart";
            message.textContent = "No spending recorded yet.";
            elements.categoryLegend.appendChild(message);
            return;
        }

        let angle = 0;
        const gradient = [];

        categories.forEach(([category, amount], index) => {
            const nextAngle = angle + amount / totalSpent * 360;
            const color = colors[index % colors.length];

            gradient.push(`${color} ${angle}deg ${nextAngle}deg`);
            angle = nextAngle;

            const item = document.createElement("div");
            item.className = "category-legend-item";

            const swatch = document.createElement("span");
            swatch.className = "category-swatch";
            swatch.style.background = color;

            const name = document.createElement("span");
            name.textContent = categoryNames[category] || category;

            const percentage = document.createElement("strong");
            percentage.textContent =
                `${Math.round(amount / totalSpent * 100)}%`;

            item.append(swatch, name, percentage);
            elements.categoryLegend.appendChild(item);
        });

        elements.category.style.background =
            `conic-gradient(${gradient.join(", ")})`;
    }

    // One horizontal progress chart for every saved goal.
    function renderGoalCharts(transactions, goals) {
        elements.goals.replaceChildren();

        if (goals.length === 0) {
            const message = document.createElement("p");
            message.className = "empty-chart";
            message.textContent = "Add a saving goal to see its progress chart.";
            elements.goals.appendChild(message);
            return;
        }

        const balance = calculateTotals(transactions).balance;
        const availableBalance = Math.max(0, balance);

        goals.forEach((goal, index) => {
            const target = Number(goal.amount);
            const percentage = Math.min(
                100,
                availableBalance / target * 100
            );

            const card = document.createElement("article");
            card.className = "goal-progress-item";

            const heading = document.createElement("div");
            heading.className = "goal-progress-top";

            const title = document.createElement("strong");
            title.textContent = `Goal ${index + 1}`;

            const percent = document.createElement("strong");
            percent.textContent = `${Math.round(percentage)}%`;

            heading.append(title, percent);

            const description = document.createElement("p");
            description.className = "goal-progress-caption";
            description.textContent =
                `${formatMoney(availableBalance)} of ${formatMoney(target)}`;

            const chart = document.createElement("div");
            chart.className = "goal-progress-track";
            chart.setAttribute("role", "progressbar");
            chart.setAttribute("aria-label", `Goal ${index + 1} progress`);
            chart.setAttribute("aria-valuemin", "0");
            chart.setAttribute("aria-valuemax", "100");
            chart.setAttribute("aria-valuenow", String(Math.round(percentage)));
            chart.setAttribute(
                "aria-valuetext",
                `${formatMoney(availableBalance)} of ${formatMoney(target)}`
            );

            const progress = document.createElement("div");
            progress.className = "goal-progress-fill";
            progress.style.width = `${percentage}%`;
            progress.style.background = colors[index % colors.length];
            chart.appendChild(progress);

            const deadline = document.createElement("p");
            deadline.className = "goal-progress-caption";
            deadline.textContent = goal.date
                ? `Deadline: ${goal.date}`
                : "No deadline set";

            card.append(heading, description, chart, deadline);
            elements.goals.appendChild(card);
        });
    }

    function refreshDashboard() {
        const transactions = getTransactions();
        const goals = getGoals();

        renderCards(transactions);
        renderWeeklyChart(transactions);
        renderCategoryChart(transactions);
        renderGoalCharts(transactions, goals);
    }

    // Refresh when your existing transaction list changes.
    const transactionList = $("transactions-list");

    if (transactionList) {
        new MutationObserver(refreshDashboard).observe(transactionList, {
            childList: true,
            subtree: true
        });
    }

    // Refresh when your existing goal handler changes the goal list.
    const goalList = $("goal-alert");

    if (goalList) {
        new MutationObserver(refreshDashboard).observe(goalList, {
            childList: true,
            subtree: true
        });
    }

    window.addEventListener("storage", refreshDashboard);

    refreshDashboard();
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initialiseDashboard);
} else {
    initialiseDashboard();
}

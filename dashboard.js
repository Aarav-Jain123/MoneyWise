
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
        goals: $("goal-progress-list"),
        budgetMonth: $("budget-month-label"),
        budgetForm: $("budget-form"),
        budgetInput: $("monthly-budget-amount"),
        clearBudget: $("clear-budget"),
        budgetProgress: $("monthly-budget-progress"),
        budgetProgressFill: $("monthly-budget-progress-fill"),
        budgetSummary: $("budget-summary"),
        budgetPercentage: $("budget-percentage"),
        budgetMessage: $("budget-status-message"),
        noSpendCount: $("no-spend-count"),
        noSpendMessage: $("no-spend-message"),
        coachInsights: $("coach-insights"),
        overallSavingsTotal: $("overall-savings-total"),
        nextSavingsMilestone: $("next-savings-milestone"),
        overallSavingsMilestones: $("overall-savings-milestones")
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
    const monthlyBudgetKey = "moneywise:monthly-budget";
    const savingsMilestonesKey = "moneywise:savings-milestones";
    const savingsMilestoneAmounts = [100, 500, 1000, 2500, 5000, 10000];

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

    function isValidDateKey(value) {
        const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value || "");
        if (!match) return false;

        const [, year, month, day] = match.map(Number);
        const date = new Date(Date.UTC(year, month - 1, day));
        return date.getUTCFullYear() === year &&
            date.getUTCMonth() === month - 1 &&
            date.getUTCDate() === day;
    }

    function getMonthKey(date) {
        return formatDateKey(date).slice(0, 7);
    }

    function getMonthlySpending(transactions, monthKey) {
        const categories = {};

        for (const transaction of transactions) {
            if (
                !transaction.date?.startsWith(monthKey) ||
                getDirection(transaction) !== "out"
            ) {
                continue;
            }

            const category = transaction.category || "other";
            categories[category] = (categories[category] || 0) +
                Number(transaction.amount);
        }

        return {
            total: Object.values(categories).reduce((sum, amount) => sum + amount, 0),
            categories
        };
    }

    function getMonthlyBudget() {
        const savedBudget = localStorage.getItem(monthlyBudgetKey);
        if (savedBudget === null) return null;

        const budget = Number(savedBudget);
        if (!Number.isFinite(budget) || budget <= 0) {
            console.error("Saved monthly budget is invalid.");
            return null;
        }

        return budget;
    }

    function getNoSpendStreak(transactions, today = new Date()) {
        const transactionDates = transactions
            .map(transaction => transaction.date)
            .filter(isValidDateKey)
            .sort();

        if (transactionDates.length === 0) {
            return { days: 0, spentToday: false, hasHistory: false };
        }

        const todayKey = formatDateKey(today);
        const firstTrackedDay = transactionDates[0];
        if (firstTrackedDay > todayKey) {
            return { days: 0, spentToday: false, hasHistory: false };
        }

        const spendingDates = new Set(
            transactions
                .filter(transaction =>
                    getDirection(transaction) === "out" &&
                    isValidDateKey(transaction.date)
                )
                .map(transaction => transaction.date)
        );

        let cursor = new Date(today.getFullYear(), today.getMonth(), today.getDate());
        let days = 0;

        while (formatDateKey(cursor) >= firstTrackedDay) {
            const dateKey = formatDateKey(cursor);
            if (spendingDates.has(dateKey)) break;

            days += 1;
            cursor.setDate(cursor.getDate() - 1);
        }

        return {
            days,
            spentToday: spendingDates.has(todayKey),
            hasHistory: true
        };
    }

    function renderMonthlyBudget(monthlySpending, budget, monthKey) {
        const monthLabel = new Date(
            Number(monthKey.slice(0, 4)),
            Number(monthKey.slice(5, 7)) - 1,
            1
        ).toLocaleDateString("en-IN", {
            month: "long",
            year: "numeric"
        });

        elements.budgetMonth.textContent = `Spending in ${monthLabel}`;
        if (document.activeElement !== elements.budgetInput) {
            elements.budgetInput.value = budget === null ? "" : String(budget);
        }
        elements.clearBudget.hidden = budget === null;

        if (budget === null) {
            elements.budgetSummary.textContent =
                "Set a budget to track monthly spending.";
            elements.budgetPercentage.textContent = "";
            elements.budgetMessage.textContent =
                `Your spending for ${monthLabel} will appear here.`;
            elements.budgetProgress.setAttribute("aria-valuenow", "0");
            elements.budgetProgress.setAttribute("aria-valuetext", "No budget set");
            elements.budgetProgress.setAttribute("aria-disabled", "true");
            elements.budgetProgressFill.style.width = "0%";
            elements.budgetProgressFill.style.background = "";
            return;
        }

        const percentage = Math.min(100, monthlySpending.total / budget * 100);
        const isOverBudget = monthlySpending.total > budget;
        const difference = Math.abs(budget - monthlySpending.total);
        const roundedPercentage = Math.round(monthlySpending.total / budget * 100);

        elements.budgetSummary.textContent =
            `Spent ${formatMoney(monthlySpending.total)} of ${formatMoney(budget)}`;
        elements.budgetPercentage.textContent = `${roundedPercentage}%`;
        elements.budgetMessage.textContent = isOverBudget
            ? `Over budget by ${formatMoney(difference)}.`
            : `${formatMoney(difference)} left for this month.`;
        elements.budgetProgress.setAttribute(
            "aria-valuenow",
            String(Math.round(percentage))
        );
        elements.budgetProgress.setAttribute(
            "aria-valuetext",
            `${formatMoney(monthlySpending.total)} spent of ${formatMoney(budget)}`
        );
        elements.budgetProgress.setAttribute("aria-disabled", "false");
        elements.budgetProgressFill.style.width = `${percentage}%`;
        elements.budgetProgressFill.style.background =
            isOverBudget ? "#f28d79" : "";
    }

    function renderNoSpendStreak(transactions) {
        const streak = getNoSpendStreak(transactions);
        const dayLabel = streak.days === 1 ? "day" : "days";

        elements.noSpendCount.textContent = `${streak.days} ${dayLabel}`;

        if (!streak.hasHistory) {
            elements.noSpendMessage.textContent =
                "Log a transaction to start tracking your no-spend streak.";
        } else if (streak.spentToday) {
            elements.noSpendMessage.textContent =
                "An expense today ended the current streak. Start a new one with a no-spend day.";
        } else if (streak.days > 0) {
            elements.noSpendMessage.textContent =
                "Nice work—keep planning purchases to protect your streak.";
        } else {
            elements.noSpendMessage.textContent =
                "A no-spend day starts a new streak.";
        }
    }

    function getDaysUntilDate(dateKey, today = new Date()) {
        if (!isValidDateKey(dateKey)) return null;

        const [year, month, day] = dateKey.split("-").map(Number);
        const deadline = Date.UTC(year, month - 1, day);
        const currentDay = Date.UTC(
            today.getFullYear(),
            today.getMonth(),
            today.getDate()
        );

        return Math.ceil((deadline - currentDay) / (24 * 60 * 60 * 1000));
    }

    function createCoachTip(icon, message) {
        const tip = document.createElement("article");
        tip.className = "coach-tip";

        const tipIcon = document.createElement("span");
        tipIcon.className = "coach-tip-icon";
        tipIcon.setAttribute("aria-hidden", "true");
        tipIcon.textContent = icon;

        const text = document.createElement("p");
        text.textContent = message;

        tip.append(tipIcon, text);
        return tip;
    }

    function getEarnedSavingsMilestones(savings) {
        const stored = localStorage.getItem(savingsMilestonesKey);
        let earned = [];

        if (stored !== null) {
            try {
                const saved = JSON.parse(stored);
                if (Array.isArray(saved)) {
                    earned = saved.filter(value =>
                        savingsMilestoneAmounts.includes(value)
                    );
                } else {
                    console.error("Saved overall savings milestones are invalid.");
                }
            } catch (error) {
                console.error("Unable to read overall savings milestones.", error);
            }
        }

        const updated = [...new Set([
            ...earned,
            ...savingsMilestoneAmounts.filter(threshold => savings >= threshold)
        ])].sort((a, b) => a - b);

        if (
            updated.length !== earned.length ||
            updated.some((value, index) => value !== earned[index])
        ) {
            localStorage.setItem(savingsMilestonesKey, JSON.stringify(updated));
        }

        return new Set(updated);
    }

    function renderOverallSavings(transactions) {
        const savings = Math.max(0, calculateTotals(transactions).balance);
        const earnedMilestones = getEarnedSavingsMilestones(savings);

        elements.overallSavingsTotal.textContent =
            `${formatMoney(savings)} saved`;

        const nextMilestone = savingsMilestoneAmounts.find(
            amount => amount > savings
        );
        elements.nextSavingsMilestone.textContent = nextMilestone
            ? `${formatMoney(nextMilestone - savings)} to your next milestone (${formatMoney(nextMilestone)}).`
            : "You have reached every savings milestone. Keep building your balance!";

        elements.overallSavingsMilestones.replaceChildren();

        for (const amount of savingsMilestoneAmounts) {
            const earned = earnedMilestones.has(amount);
            const badge = document.createElement("span");
            badge.className = earned
                ? "milestone-badge earned"
                : "milestone-badge";
            badge.textContent =
                `${earned ? "🏅" : "🔒"} ${formatMoney(amount)}`;
            badge.setAttribute(
                "aria-label",
                `${formatMoney(amount)} overall savings milestone ${earned ? "earned" : "locked"}`
            );
            elements.overallSavingsMilestones.appendChild(badge);
        }
    }

    function renderMoneyCoach(
        transactions,
        goals,
        budget,
        monthlySpending
    ) {
        const tips = [];
        const categoryEntries = Object.entries(monthlySpending.categories)
            .sort((a, b) => b[1] - a[1]);
        const topCategory = categoryEntries[0];

        if (budget === null) {
            tips.push([
                "🧭",
                "Set a monthly budget to give your spending a clear limit and get more tailored suggestions."
            ]);
        } else {
            const remaining = budget - monthlySpending.total;
            const today = new Date();
            const daysRemaining =
                new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate() -
                today.getDate() + 1;

            if (remaining < 0) {
                const categoryAdvice = topCategory
                    ? ` Review planned ${categoryNames[topCategory[0]] || topCategory[0]} purchases first.`
                    : "";
                tips.push([
                    "🪙",
                    `You are ${formatMoney(Math.abs(remaining))} over this month's budget.${categoryAdvice} Consider postponing one non-essential purchase.`
                ]);
            } else if (monthlySpending.total / budget >= 0.8) {
                tips.push([
                    "📅",
                    `You have ${formatMoney(remaining)} left for this month. Staying within budget means averaging about ${formatMoney(remaining / daysRemaining)} per day for the remaining ${daysRemaining} days.`
                ]);
            } else {
                tips.push([
                    "✅",
                    `You have used ${Math.round(monthlySpending.total / budget * 100)}% of your monthly budget, with ${formatMoney(remaining)} left. Keep checking planned purchases against that buffer.`
                ]);
            }
        }

        if (topCategory && tips.length < 3) {
            const categoryName =
                categoryNames[topCategory[0]] || topCategory[0];
            tips.push([
                "🔎",
                `${categoryName} is your biggest spending category this month at ${formatMoney(topCategory[1])}. Planning one lower-cost option could leave more room for your goals.`
            ]);
        }

        if (goals.length && tips.length < 3) {
            const balance = Math.max(0, calculateTotals(transactions).balance);
            const goal = goals
                .map((item, index) => ({
                    ...item,
                    index,
                    remaining: Math.max(0, Number(item.amount) - balance)
                }))
                .sort((a, b) => a.remaining - b.remaining)[0];
            const daysUntilGoal = getDaysUntilDate(goal.date);

            if (goal.remaining === 0) {
                tips.push([
                    "🏅",
                    `Your current available balance is enough for Goal ${goal.index + 1}. Consider keeping that amount set aside so it stays available for the goal.`
                ]);
            } else if (daysUntilGoal > 0) {
                tips.push([
                    "🎯",
                    `You are ${formatMoney(goal.remaining)} away from Goal ${goal.index + 1}. Setting aside about ${formatMoney(goal.remaining / daysUntilGoal)} per day would cover the gap by its deadline.`
                ]);
            } else {
                tips.push([
                    "🎯",
                    `You are ${formatMoney(goal.remaining)} away from Goal ${goal.index + 1}. Consider a smaller weekly saving target that fits your current budget.`
                ]);
            }
        }

        const streak = getNoSpendStreak(transactions);
        if (streak.days >= 3 && tips.length < 3) {
            tips.push([
                "🔥",
                `You have a ${streak.days}-day no-spend streak. Keep it going by planning your next purchase before spending.`
            ]);
        }

        if (tips.length === 0) {
            const previousMonth = new Date();
            previousMonth.setDate(1);
            previousMonth.setMonth(previousMonth.getMonth() - 1);
            const previousSpending = getMonthlySpending(
                transactions,
                getMonthKey(previousMonth)
            );

            tips.push([
                "🌱",
                previousSpending.total > monthlySpending.total
                    ? `You spent ${formatMoney(previousSpending.total - monthlySpending.total)} less than last month so far. Keep the habits that helped you make that progress.`
                    : `Start by recording income and spending. Once you have a little history, your coach can suggest practical next steps.`
            ]);
        }

        elements.coachInsights.replaceChildren(
            ...tips.map(([icon, message]) => createCoachTip(icon, message))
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
            totals.balance < 0 ? "var(--coral-dark)" : "var(--ink)";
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
                "conic-gradient(var(--chart-empty) 0deg 360deg)";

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
        const monthKey = getMonthKey(new Date());
        const monthlySpending = getMonthlySpending(transactions, monthKey);
        const budget = getMonthlyBudget();

        renderCards(transactions);
        renderWeeklyChart(transactions);
        renderCategoryChart(transactions);
        renderGoalCharts(transactions, goals);
        renderMonthlyBudget(monthlySpending, budget, monthKey);
        renderNoSpendStreak(transactions);
        renderMoneyCoach(transactions, goals, budget, monthlySpending);
        renderOverallSavings(transactions);
    }

    elements.budgetForm.addEventListener("submit", event => {
        event.preventDefault();

        const budget = Number(elements.budgetInput.value);
        if (!Number.isFinite(budget) || budget <= 0) {
            console.error("Monthly budget must be a positive number.");
            return;
        }

        localStorage.setItem(monthlyBudgetKey, String(budget));
        refreshDashboard();
    });

    elements.clearBudget.addEventListener("click", () => {
        localStorage.removeItem(monthlyBudgetKey);
        refreshDashboard();
    });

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

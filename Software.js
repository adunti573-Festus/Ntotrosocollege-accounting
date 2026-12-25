let transactions = JSON.parse(
    localStorage.getItem("collegeTransactions") || "[]"
);

const form = document.getElementById("transactionForm");

function saveData() {
    localStorage.setItem(
        "collegeTransactions",
        JSON.stringify(transactions)
    );
}

function updateDashboard() {
    let income = 0;
    let expenses = 0;

    transactions.forEach(item => {
        if (item.type === "income") {
            income += item.amount;
        } else {
            expenses += item.amount;
        }
    });

    document.getElementById("incomeTotal").textContent =
        "GHS " + income.toFixed(2);

    document.getElementById("expenseTotal").textContent =
        "GHS " + expenses.toFixed(2);

    document.getElementById("balance").textContent =
        "GHS " + (income - expenses).toFixed(2);
}

function displayTransactions() {
    const list = document.getElementById("transactionList");
    const search = document.getElementById("search").value.toLowerCase();

    list.innerHTML = "";

    transactions
        .filter(item =>
            [item.category, item.student, item.type]
                .join(" ")
                .toLowerCase()
                .includes(search)
        )
        .forEach(item => {
            const row = document.createElement("tr");

            [
                item.date,
                item.type.toUpperCase(),
                item.category,
                item.student || "-",
                "GHS " + item.amount.toFixed(2)
            ].forEach((value, index) => {
                const cell = document.createElement("td");
                cell.textContent = value;

                if (index === 1) {
                    cell.className = item.type;
                }

                row.appendChild(cell);
            });

            list.appendChild(row);
        });
}

form.addEventListener("submit", function(event) {
    event.preventDefault();

    const amount = Number(
        document.getElementById("amount").value
    );

    if (!Number.isFinite(amount) || amount <= 0) {
        alert("Enter a valid amount.");
        return;
    }

    const transaction = {
        date: new Date().toLocaleDateString(),
        type: document.getElementById("type").value,
        category: document.getElementById("category").value.trim(),
        student: document.getElementById("student").value.trim(),
        description: document.getElementById("description").value.trim(),
        amount: amount
    };

    if (!transaction.category) {
        alert("Enter a category.");
        return;
    }

    transactions.push(transaction);

    saveData();
    updateDashboard();
    displayTransactions();

    form.reset();

    alert("Transaction saved successfully!");
});

document.getElementById("search").addEventListener(
    "input", displayTransactions
);

function exportCSV() {
    const headings = [
        "Date", "Type", "Category",
        "Student", "Description", "Amount"
    ];

    const rows = transactions.map(item => [
        item.date,
        item.type,
        item.category,
        item.student,
        item.description,
        item.amount
    ]);

    const csv = [headings, ...rows]
        .map(row => row.map(value =>
            '"' + String(value).replace(/"/g, '""') + '"'
        ).join(","))
        .join("\n");

    const blob = new Blob([csv], {
        type: "text/csv;charset=utf-8;"
    });

    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "college_transactions.csv";
    link.click();

    URL.revokeObjectURL(link.href);
}

updateDashboard();
displayTransactions();
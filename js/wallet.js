
document.addEventListener("DOMContentLoaded", function () {

    // ==========================================
    // 1. WALLET ELEMENTS
    // ==========================================

    const balanceElement =
        document.getElementById("wallet-balance");

    const earningsElement =
        document.getElementById("total-earnings");

    const pendingElement =
        document.getElementById("pending-rewards");

    const withdrawalsElement =
        document.getElementById("total-withdrawals");

    const transactionsElement =
        document.getElementById("wallet-transactions");


    // Format money

    function formatMoney(amount) {
        return "KSh " + Number(amount).toFixed(2);
    }


    // Display an error

    function showWalletError(message) {

        balanceElement.textContent = "Unavailable";
        earningsElement.textContent = "Unavailable";
        pendingElement.textContent = "Unavailable";
        withdrawalsElement.textContent = "Unavailable";

        transactionsElement.textContent = message;

    }


    // ==========================================
    // 2. LOAD MEMBER WALLET
    // ==========================================

    async function loadWallet() {

        try {

            const { data: userData, error: userError } =
                await supabaseClient.auth.getUser();

            if (userError || !userData.user) {

                showWalletError(
                    "Please log in to view your wallet."
                );

                return;
            }

            const userId = userData.user.id;


            // GET WALLET BALANCE

            const { data: wallet, error: walletError } =
                await supabaseClient
                    .from("wallets")
                    .select("balance")
                    .eq("user_id", userId)
                    .maybeSingle();

            if (walletError) {
                throw walletError;
            }

            balanceElement.textContent = formatMoney(
                wallet ? wallet.balance : 0
            );


            // ==================================
            // 3. LOAD TRANSACTIONS
            // ==================================

            const { data: transactions, error: transactionError } =
                await supabaseClient
                    .from("wallet_transactions")
                    .select("*")
                    .eq("user_id", userId)
                    .order("created_at", { ascending: false });

            if (transactionError) {
                throw transactionError;
            }

            let totalEarnings = 0;
            let totalWithdrawals = 0;

            (transactions || []).forEach(function (transaction) {

                if (transaction.transaction_type === "task_reward") {
                    totalEarnings += Number(transaction.amount);
                }

                if (transaction.transaction_type === "withdrawal") {
                    totalWithdrawals += Number(transaction.amount);
                }

            });

            earningsElement.textContent =
                formatMoney(totalEarnings);

            withdrawalsElement.textContent =
                formatMoney(totalWithdrawals);


            // ==================================
            // 4. CALCULATE PENDING REWARDS
            // ==================================

            const { data: pendingSubmissions, error: pendingError } =
                await supabaseClient
                    .from("task_submissions")
                    .select("task_id, tasks(reward_amount)")
                    .eq("user_id", userId)
                    .eq("status", "pending");

            if (pendingError) {
                throw pendingError;
            }

            let pendingRewards = 0;

            (pendingSubmissions || []).forEach(function (submission) {

                if (submission.tasks) {
                    pendingRewards += Number(
                        submission.tasks.reward_amount || 0
                    );
                }

            });

            pendingElement.textContent =
                formatMoney(pendingRewards);


            // ==================================
            // 5. DISPLAY TRANSACTION HISTORY
            // ==================================

            transactionsElement.replaceChildren();

            if (!transactions || transactions.length === 0) {

                transactionsElement.textContent =
                    "No transactions yet.";

                return;
            }

            transactions.forEach(function (transaction) {

                const card = document.createElement("div");
                card.className = "wallet-transaction";

                const details = document.createElement("div");

                const title = document.createElement("h3");

                title.textContent =
                    transaction.transaction_type
                        .replaceAll("_", " ")
                        .replace(/\b\w/g, function (letter) {
                            return letter.toUpperCase();
                        });

                const description = document.createElement("p");

                description.textContent =
                    transaction.description;

                const date = document.createElement("small");

                date.textContent = new Date(
                    transaction.created_at
                ).toLocaleString("en-KE");

                details.appendChild(title);
                details.appendChild(description);
                details.appendChild(date);

                const amount = document.createElement("strong");

                const isWithdrawal =
                    transaction.transaction_type === "withdrawal";

                amount.textContent =
                    (isWithdrawal ? "- " : "+ ") +
                    formatMoney(transaction.amount);

                amount.className = isWithdrawal
                    ? "transaction-negative"
                    : "transaction-positive";

                card.appendChild(details);
                card.appendChild(amount);

                transactionsElement.appendChild(card);

            });

        } catch (error) {

            console.error("Wallet loading error:", error);

            showWalletError(
                "Unable to load wallet information. Please refresh."
            );

        }

    }


    // ==========================================
    // 6. START WALLET
    // ==========================================

    loadWallet();

});

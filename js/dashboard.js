
document.addEventListener("DOMContentLoaded", function () {

    // ==========================================
    // 1. DASHBOARD ELEMENTS
    // ==========================================

    const balanceElement =
        document.getElementById("dashboard-balance");

    const earningsElement =
        document.getElementById("dashboard-earnings");

    const completedElement =
        document.getElementById("dashboard-completed");

    const referralsElement =
        document.getElementById("dashboard-referrals");


    function formatMoney(amount) {
        return "KSh " + Number(amount).toFixed(2);
    }


    // ==========================================
    // 2. LOAD DASHBOARD INFORMATION
    // ==========================================

    async function loadDashboardStats() {

        try {

            const { data: userData, error: userError } =
                await supabaseClient.auth.getUser();

            if (userError || !userData.user) {
                throw new Error("Please log in to view your dashboard.");
            }

            const userId = userData.user.id;


            // GET AVAILABLE BALANCE

            const { data: wallet, error: walletError } =
                await supabaseClient
                    .from("wallets")
                    .select("balance")
                    .eq("user_id", userId)
                    .maybeSingle();

            if (walletError) throw walletError;

            balanceElement.textContent = formatMoney(
                wallet ? wallet.balance : 0
            );


            // GET LIFETIME EARNINGS

            const { data: transactions, error: transactionError } =
                await supabaseClient
                    .from("wallet_transactions")
                    .select("amount")
                    .eq("user_id", userId)
                    .eq("transaction_type", "task_reward");

            if (transactionError) throw transactionError;

            let totalEarnings = 0;

            (transactions || []).forEach(function (transaction) {
                totalEarnings += Number(transaction.amount);
            });

            earningsElement.textContent =
                formatMoney(totalEarnings);


            // COUNT APPROVED TASKS

            const { count, error: completedError } =
                await supabaseClient
                    .from("task_submissions")
                    .select("id", { count: "exact", head: true })
                    .eq("user_id", userId)
                    .eq("status", "approved");

            if (completedError) throw completedError;

            completedElement.textContent = count || 0;


            // COUNT REFERRALS

            const { count: referralCount, error: referralError } =
                await supabaseClient
                    .from("referrals")
                    .select("id", { count: "exact", head: true })
                    .eq("referrer_id", userId);

            if (referralError) throw referralError;

            referralsElement.textContent = referralCount || 0;


        } catch (error) {

            console.error("Dashboard loading error:", error);

            balanceElement.textContent = "Unavailable";
            earningsElement.textContent = "Unavailable";
            completedElement.textContent = "Unavailable";
            referralsElement.textContent = "Unavailable";

        }

    }


    // ==========================================
    // 3. START DASHBOARD
    // ==========================================

    loadDashboardStats();

});

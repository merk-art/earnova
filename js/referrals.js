
document.addEventListener("DOMContentLoaded", async function () {

    const referralInput = document.getElementById("referral-code");
    const referralCount = document.getElementById("referral-count");
    const referralMessage = document.getElementById("referral-message");

    try {

        // Get the logged-in member
        const { data: userData, error: userError } =
            await supabaseClient.auth.getUser();

        if (userError || !userData.user) {
            throw new Error("Please log in to view your referrals.");
        }

        const userId = userData.user.id;

        // Get the member's referral code
        const { data: profile, error: profileError } =
            await supabaseClient
                .from("profiles")
                .select("referral_code")
                .eq("id", userId)
                .single();

        if (profileError) {
            throw profileError;
        }

        const referralCode = profile.referral_code;

        referralInput.value = referralCode;

        // Generate the personal referral link
        const referralURL = new URL(
            "register.html",
            window.location.href
        );

        referralURL.searchParams.set("ref", referralCode);

        // Display the referral link
        const linkDisplay = document.createElement("input");
        linkDisplay.type = "text";
        linkDisplay.readOnly = true;
        linkDisplay.value = referralURL.href;
        linkDisplay.style.width = "100%";

        referralInput.parentElement.insertAdjacentElement(
            "afterend",
            linkDisplay
        );

        // Get referrals belonging to this member
        const { data: referrals, error: referralError } =
            await supabaseClient
                .from("referrals")
                .select("id, status, created_at")
                .eq("referrer_id", userId)
                .order("created_at", { ascending: false });

        if (referralError) {
            throw referralError;
        }

        // Display total referrals
        referralCount.textContent = referrals.length;

        // Display referral activity
        referralMessage.textContent = "";

        if (referrals.length === 0) {

            referralMessage.textContent = "No referral activity yet.";

        } else {

            referrals.forEach(function (referral) {

                const activity = document.createElement("p");

                const date = new Date(
                    referral.created_at
                ).toLocaleDateString();

                activity.textContent =
                    "Referral registered on " + date +
                    " — Status: " + referral.status;

                referralMessage.appendChild(activity);

            });

        }

        // Copy referral link
        const copyButton = document.createElement("button");
        copyButton.type = "button";
        copyButton.textContent = "Copy Referral Link";

        linkDisplay.insertAdjacentElement(
            "afterend",
            copyButton
        );

        copyButton.addEventListener("click", async function () {

            try {
                await navigator.clipboard.writeText(referralURL.href);
                alert("Referral link copied successfully!");

            } catch (error) {
                alert("Please copy the referral link manually.");
            }

        });

    } catch (error) {

        console.error("Referral loading error:", error);

        referralMessage.textContent =
            "Unable to load referral information. Please refresh.";

    }

});

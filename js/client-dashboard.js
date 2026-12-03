
// EARNOVA - CLIENT DASHBOARD

// Get dashboard elements
const welcomeMessage = document.getElementById("client-welcome");
const businessName = document.getElementById("business-name");
const logoutButton = document.getElementById("logout-button");
const newRequestButton = document.getElementById("new-request-button");

// Load client information
async function loadClientDashboard() {

    // Check logged-in user
    const { data: { user }, error: userError } =
        await supabaseClient.auth.getUser();

    if (userError || !user) {
        window.location.href = "login.html";
        return;
    }

    // Get business profile
    const { data: profile, error } = await supabaseClient
        .from("client_profiles")
        .select("*")
        .eq("user_id", user.id)
        .single();

    if (error || !profile) {
        welcomeMessage.textContent =
            "Please register your business profile first.";

        businessName.textContent = "Not registered";

        window.location.href = "client-register.html";
        return;
    }

    // Display business information
    welcomeMessage.textContent =
        "Welcome, " + profile.contact_name + "!";

    businessName.textContent = profile.business_name;

    // Task requests will be connected in the next development step
    document.getElementById("total-requests").textContent = "0";
    document.getElementById("approved-tasks").textContent = "0";

    newRequestButton.disabled = true;
    newRequestButton.textContent = "Task Request Form Coming Next";
}

// Logout functionality
logoutButton.addEventListener("click", async function () {

    const { error } = await supabaseClient.auth.signOut();

    if (error) {
        alert("Logout failed: " + error.message);
        return;
    }

    window.location.href = "login.html";
});

// Start dashboard
loadClientDashboard();

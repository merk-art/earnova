
// EARNOVA - CLIENT REGISTRATION

const form = document.getElementById("client-register-form");
const message = document.getElementById("client-message");

form.addEventListener("submit", async function (event) {
    event.preventDefault();

    message.textContent = "Registering your business...";

    // Check the logged-in user
    const { data: { user }, error: userError } =
        await supabaseClient.auth.getUser();

    if (userError || !user) {
        message.textContent = "Please log in to your Earnova account first.";
        return;
    }

    // Collect business details
    const businessDetails = {
        user_id: user.id,
        business_name: document.getElementById("business-name").value.trim(),
        contact_name: document.getElementById("contact-name").value.trim(),
        business_email: document.getElementById("business-email").value.trim(),
        business_phone: document.getElementById("business-phone").value.trim(),
        business_description: document.getElementById("business-description").value.trim()
    };

    // Save details in Supabase
    const { error } = await supabaseClient
        .from("client_profiles")
        .insert([businessDetails]);

    if (error) {
        console.error(error);
        message.textContent = error.code === "23505"
            ? "You already have a client profile."
            : "Registration failed: " + error.message;
        return;
    }

    message.textContent = "Registration successful! Redirecting...";

form.reset();

// Redirect to client dashboard after 2 seconds
setTimeout(function () {
    window.location.href = "client-dashboard.html";
}, 2000);

});

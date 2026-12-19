
// EARNOVA - CLIENT ACCOUNT REGISTRATION

const form = document.getElementById("client-register-form");
const message = document.getElementById("client-message");

form.addEventListener("submit", async function (event) {
    event.preventDefault();

    const submitButton = form.querySelector('button[type="submit"]');

    // Collect account details
    const email = document.getElementById("account-email").value.trim();
    const password = document.getElementById("account-password").value;
    const confirmPassword = document.getElementById("confirm-password").value;

    // Collect business details
    const businessName = document.getElementById("business-name").value.trim();
    const contactName = document.getElementById("contact-name").value.trim();
    const businessEmail = document.getElementById("business-email").value.trim();
    const businessPhone = document.getElementById("business-phone").value.trim();
    const businessDescription =
        document.getElementById("business-description").value.trim();

    // Validate passwords
    if (password !== confirmPassword) {
        message.textContent = "Your passwords do not match.";
        return;
    }

    if (password.length < 8) {
        message.textContent = "Password must contain at least 8 characters.";
        return;
    }

    if (!businessName || !contactName) {
        message.textContent = "Please complete your business details.";
        return;
    }

    submitButton.disabled = true;
    submitButton.textContent = "Creating Account...";
    message.textContent = "Please wait...";

    try {

        // Create the client authentication account
        const { data, error } = await supabaseClient.auth.signUp({

            email: email,
            password: password,

            options: {
                emailRedirectTo: "https://merk-art.github.io/earnova/",

                data: {
                    full_name: contactName,
                    phone: businessPhone,
                    account_role: "client",
                    business_name: businessName,
                    business_email: businessEmail,
                    business_phone: businessPhone,
                    business_description: businessDescription
                }
            }

        });

        if (error) {
            throw error;
        }

        message.textContent = "Client account created successfully!";

        form.reset();

        if (data.session) {

            message.textContent =
                "Registration successful! Redirecting to your dashboard...";

            setTimeout(function () {
                window.location.href = "client-dashboard.html";
            }, 2000);

        } else {

            message.textContent =
                "Registration successful! Please check your email to verify your account, then log in.";

            setTimeout(function () {
                window.location.href = "login.html";
            }, 4000);

        }

    } catch (error) {

        console.error("Client registration error:", error);

        message.textContent =
            "Registration failed: " + error.message;

    } finally {

        submitButton.disabled = false;
        submitButton.textContent = "Create Client Account";

    }
});

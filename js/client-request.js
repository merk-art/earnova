
// EARNOVA - CLIENT TASK REQUESTS

const requestForm = document.getElementById("client-request-form");
const requestMessage = document.getElementById("request-message");

requestForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const submitButton = requestForm.querySelector('button[type="submit"]');

    submitButton.disabled = true;
    submitButton.textContent = "Submitting...";
    requestMessage.textContent = "";

    try {
        // Check logged-in user
        const { data: { user }, error: userError } =
            await supabaseClient.auth.getUser();

        if (userError || !user) {
            window.location.href = "login.html";
            return;
        }

        // Collect task details
        const taskRequest = {
            client_id: user.id,
            title: document.getElementById("task-title").value.trim(),
            description: document.getElementById("task-description").value.trim(),
            category: document.getElementById("task-category").value,
            proposed_budget: Number(document.getElementById("task-budget").value),
            requested_deadline:
                document.getElementById("task-deadline").value || null
        };

        // Save request in Supabase
        const { data, error } = await supabaseClient
            .from("client_task_requests")
            .insert([taskRequest])
            .select("id")
            .single();

        if (error) {
            throw error;
        }

        requestMessage.textContent =
            "Success! Your task request #" + data.id +
            " has been submitted for review.";

        requestForm.reset();

    } catch (error) {
        console.error("Task request error:", error);

        requestMessage.textContent =
            "Submission failed: " + error.message;

    } finally {
        submitButton.disabled = false;
        submitButton.textContent = "Submit Task Request";
    }
});

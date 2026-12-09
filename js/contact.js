document.getElementById("contact-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const name = document.getElementById("c-name").value;
    const email = document.getElementById("c-email").value;
    const message = document.getElementById("c-message").value;
    const btn = e.target.querySelector("button");

    btn.textContent = "Sending...";
    btn.disabled = true;

    const { error } = await supabaseClient.functions.invoke("send-contact-email", {
        body: { name, email, message }
    });

    if (error) {
        alert("Something went wrong, please try again.");
        btn.textContent = "Send message";
        btn.disabled = false;
    } else {
        alert("Message sent! Check your email for confirmation ✅");
        e.target.reset();
        btn.textContent = "Send message";
        btn.disabled = false;
    }
});
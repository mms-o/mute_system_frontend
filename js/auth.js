const form = document.getElementById("loginForm");

form.addEventListener("submit", async function(e) {
    e.preventDefault();
    loadingBox(1)

    const username = document.getElementById("username").value;
    const password = document.getElementById("password").value;

    const response = await fetch("https://mutesystembackend-production.up.railway.app/auth/login", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ username, password })
    });

    const data = await response.json();

    if (response.ok) {
        localStorage.setItem("token", data.token);
        localStorage.setItem("pages",data.pages);
        localStorage.setItem("tables", JSON.stringify(data.tables));
        localStorage.setItem("columns", JSON.stringify(data.columns));
        localStorage.setItem("rows", JSON.stringify(data.rows));
        localStorage.setItem("summaries", JSON.stringify(data.summaries));
        window.location.href = "dashboard.html";
    } else {
        document.getElementById("errorMessage").innerText = data.error;
        loadingBox(0)
    }
});

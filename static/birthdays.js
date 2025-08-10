document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("birthday-form");
    const messageEl = document.getElementById("message");
    const listEl = document.getElementById("birthday-list");
    const submitBtn = form.querySelector('button[type="submit"]');
    const nameInput = form.querySelector('input[name="name"]');
    const dayInput = form.querySelector('input[name="day"]');
    const monthInput = form.querySelector('input[name="month"]');

    function setMessage(text, type) {
        messageEl.textContent = text || "";
        messageEl.className = type ? `msg ${type}` : "msg";
    }

    function makeRow({ id, name, month, day }) {
        const tr = document.createElement("tr");
        tr.dataset.id = id;
        tr.innerHTML = `
      <td></td><td></td><td></td>
      <td><button class="delete-btn" data-id="${id}">Delete</button></td>
    `;
        tr.children[0].textContent = name;
        tr.children[1].textContent = month;
        tr.children[2].textContent = day;
        return tr;
    }

    function appendRow(birthday) {
        listEl.appendChild(makeRow(birthday));
    }

    listEl.addEventListener("click", async (e) => {
        const btn = e.target.closest(".delete-btn");
        if (!btn) return;

        const row = btn.closest("tr");
        const id = btn.dataset.id;
        if (!id) return;

        btn.disabled = true;
        try {
            const res = await fetch(`/api/birthdays/${id}`, {
                method: "DELETE",
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok || !data.success) {
                setMessage(data.message || "Delete failed.", "error");
                btn.disabled = false;
                return;
            }
            row.remove();
            setMessage("Deleted.", "success");
        } catch {
            setMessage("Network error. Try again.", "error");
            btn.disabled = false;
        }
    });

    form.addEventListener("submit", async (e) => {
        e.preventDefault();
        setMessage("");

        const name = (nameInput.value || "").trim();
        const day = dayInput.value;
        const month = monthInput.value;

        if (!name) return setMessage("Name not provided.", "error");
        if (day === "" || month === "")
            return setMessage("Day and month are required.", "error");

        submitBtn.disabled = true;

        try {
            const res = await fetch("/api/birthdays", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name, day, month }),
            });
            const data = await res.json().catch(() => ({}));

            if (!res.ok || !data.success) {
                setMessage(data.message || "Something went wrong.", "error");
                submitBtn.disabled = false;
                return;
            }

            appendRow(data.birthday);
            setMessage("Birthday added.", "success");
            form.reset();
            nameInput.focus();
        } catch {
            setMessage("Network error. Try again.", "error");
        } finally {
            submitBtn.disabled = false;
        }
    });
});

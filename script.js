    const KEY = "todo-app-v1";
    let todos = [];
    let filter = "all";

    const $ = id => document.getElementById(id);
    const list = $("list"), input = $("input"), empty = $("empty");

    function load() {
      try { todos = JSON.parse(localStorage.getItem(KEY)) || []; } catch { todos = []; }
    }
    function save() {
      try { localStorage.setItem(KEY, JSON.stringify(todos)); } catch {}
    }
    function esc(s) { return String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }

    function render() {
      const visible = todos.filter(t =>
        filter === "all" ? true : filter === "done" ? t.done : !t.done);

      list.innerHTML = visible.map(t => `
        <li data-id="${t.id}" class="${t.done ? "done" : ""}">
          <div class="check">${t.done ? "✓" : ""}</div>
          <div class="text">${esc(t.text)}</div>
          <button class="del" title="Delete">✕</button>
        </li>`).join("");

      empty.style.display = visible.length ? "none" : "block";

      const total = todos.length, doneCount = todos.filter(t => t.done).length;
      const pct = total ? Math.round(doneCount / total * 100) : 0;
      $("bar").style.width = pct + "%";
      $("stat").textContent = total ? `${doneCount} of ${total} completed (${pct}%)` : "No tasks yet";
      $("left").textContent = `${total - doneCount} items left`;
    }

    $("form").addEventListener("submit", e => {
      e.preventDefault();
      const text = input.value.trim();
      if (!text) { input.focus(); return; }
      todos.unshift({ id: Date.now().toString(), text, done: false });
      input.value = "";
      save(); render();
    });

    list.addEventListener("click", e => {
      const li = e.target.closest("li");
      if (!li) return;
      const id = li.dataset.id;
      const todo = todos.find(t => t.id === id);
      if (e.target.closest(".del")) {
        li.classList.add("removing");
        setTimeout(() => { todos = todos.filter(t => t.id !== id); save(); render(); }, 330);
        return;
      }
      if (e.target.closest(".check, .text")) {
        todo.done = !todo.done;
        save(); render();
      }
    });

    document.querySelectorAll(".filter").forEach(btn => btn.addEventListener("click", () => {
      filter = btn.dataset.f;
      document.querySelectorAll(".filter").forEach(b => b.classList.toggle("active", b === btn));
      render();
    }));

    $("clear").addEventListener("click", () => {
      todos = todos.filter(t => !t.done);
      save(); render();
    });

    $("date").textContent = new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" });

    load(); render();
  

const $ = (id) => document.getElementById(id);
const date = (t) => new Date(t).toLocaleString("fr-FR", { timeZone: "Africa/Algiers" });

async function api(url, options) {
  const res = await fetch(url, options);
  const data = await res.json();
  if (!res.ok) throw new Error(data.error);
  return data;
}

function fillTable(id, readings, withDelete) {
  const rows = readings.map((r) => {
    const tr = document.createElement("tr");
    [date(r.timestamp), `${r.temperature} °C`, `${r.humidity} %`].forEach((text) => {
      tr.insertCell().textContent = text;
    });
    if (withDelete) {
      const btn = document.createElement("button");
      btn.textContent = "Supprimer";
      btn.className = "delete";
      btn.onclick = async () => {
        try {
          await api(`/api/readings/${r._id}`, { method: "DELETE" });
          await refresh();
        } catch (err) {
          $("status").textContent = "Erreur : " + err.message;
        }
      };
      tr.insertCell().appendChild(btn);
    }
    return tr;
  });
  $(id).replaceChildren(...rows);
}

async function refresh() {
  try {
    const [last24, all] = await Promise.all([api("/api/readings/last24"), api("/api/readings")]);
    fillTable("last24", last24, false);
    fillTable("all", all, true);
    if (all.length === 0) {
      $("temp").textContent = $("hum").textContent = "--";
      $("time").textContent = "Aucune mesure. Cliquez sur Fetch Now.";
      return;
    }
    const current = await api("/api/readings/current");
    $("temp").textContent = `${current.temperature} °C`;
    $("hum").textContent = `${current.humidity} %`;
    $("time").textContent = "Mesuré le " + date(current.timestamp);
  } catch (err) {
    $("status").textContent = "Erreur : " + err.message;
  }
}

$("fetchBtn").onclick = async () => {
  $("fetchBtn").disabled = true;
  $("status").textContent = "Collecte en cours…";
  try {
    await api("/api/readings/fetch-now", { method: "POST" });
    $("status").textContent = "Nouvelle mesure enregistrée.";
    await refresh();
  } catch (err) {
    $("status").textContent = "Erreur : " + err.message;
  }
  $("fetchBtn").disabled = false;
};

refresh();
setInterval(refresh, 5 * 60 * 1000);

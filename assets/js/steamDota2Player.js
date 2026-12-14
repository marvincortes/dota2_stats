
async function loadDotaPlayers() {
    try {
        const response = await fetch(`${API_URL}/api/dota/current-players`);

        const data = await response.json();

        document.getElementById("currentPlayers").textContent =
            data.current_players !== null
                ? data.current_players.toLocaleString()
                : "Unavailable";

    } catch (error) {
        console.error(error);
    }
}

loadDotaPlayers();

setInterval(loadDotaPlayers, 120000);
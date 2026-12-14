async function loadStatisticsDota() {
    try {
        const response = await fetch(`${API_URL}/api/dota/yearly-stats-2015-2025`);

        if (!response.ok) {
            throw new Error("Failed to load Dota stats");
        }

        const data = await response.json();

        // -----------------------------------------
        // Yearly stats
        // -----------------------------------------

        const yearlyStats =
            document.getElementById("stats-yearly");

        yearlyStats.innerHTML = "";

        Object.entries(data.yearly_stats_2015_2025)
        .sort(([yearA], [yearB]) => Number(yearB) - Number(yearA))
        .forEach(([year, stat]) => {

                const row = document.createElement("div");

                row.className =
                    "flex items-center justify-between gap-3 " +
                    "border border-gray-100 bg-gray-300 " +
                    "rounded-lg p-4";

                row.innerHTML = `
                    <div class="min-w-0">
                        <p class="font-bold text-gray-900 text-lg">
                            ${year}
                        </p>

                        <p class="text-xs text-gray-500">
                            ${Number(stat.matches).toLocaleString()}
                            ${Number(stat.matches) === 1
                                ? "match"
                                : "matches"}
                        </p>
                    </div>

                    <div class="text-right shrink-0">

                        <p class="text-lg font-semibold text-black">
                            ${Number(stat.win_rate).toFixed(2)}%
                        </p>

                        <p class="text-xs font-semibold">
                            <span class="text-green-600">
                               ${Number(stat.wins).toLocaleString()}
                            </span>

                            <span class="text-gray-400">
                                -
                            </span>

                            <span class="text-red-600">
                                ${Number(stat.losses).toLocaleString()}
                            </span>
                        </p>

                    </div>
                `;

                yearlyStats.appendChild(row);
            }
        );

    } catch (error) {
        console.error(
            "Error loading Dota yearly stats:",
            error
        );
    }
}

loadStatisticsDota();
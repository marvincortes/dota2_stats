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


async function getOpenDota2026Stats(accountId) {

    const CACHE_KEY = `dota_2026_stats_${accountId}`;
    const CACHE_DURATION = 10 * 60 * 1000; // 10 minutes

    // -----------------------------------------
    // 1. Check Local Storage Cache
    // -----------------------------------------

    try {

        const cached = JSON.parse(
            localStorage.getItem(CACHE_KEY)
        );

        if (
            cached &&
            cached.data &&
            Date.now() - cached.timestamp < CACHE_DURATION
        ) {

           

            return cached.data;
        }

    } catch (error) {

        console.warn("Invalid Dota cache:", error);

        localStorage.removeItem(CACHE_KEY);
    }


    // -----------------------------------------
    // 2. OpenDota API
    // -----------------------------------------

    const API_URL =
        `https://api.opendota.com/api/players/${accountId}/matches`;

    const START_2026 = Math.floor(
        new Date("2026-01-01T00:00:00Z").getTime() / 1000
    );

    const END_2026 = Math.floor(
        new Date("2027-01-01T00:00:00Z").getTime() / 1000
    );

    const LIMIT = 100;

    let offset = 0;
    let allMatches = [];


    // -----------------------------------------
    // 3. Fetch Match History
    // -----------------------------------------

    while (true) {

        const url = new URL(API_URL);

        url.searchParams.set("limit", LIMIT);
        url.searchParams.set("offset", offset);

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error(`OpenDota API Error: ${response.status}`);
        }

        const matches = await response.json();

        if (!matches.length) break;

        const yearMatches = matches.filter(match =>
            match.start_time >= START_2026 &&
            match.start_time < END_2026
        );

        allMatches.push(...yearMatches);

        const oldestMatch = matches.reduce(
            (oldest, match) =>
                match.start_time < oldest.start_time
                    ? match
                    : oldest
        );

        if (
            oldestMatch.start_time < START_2026 ||
            matches.length < LIMIT
        ) {
            break;
        }

        offset += LIMIT;
    }


    // -----------------------------------------
    // 4. Separate Ranked / Unranked
    // -----------------------------------------

    const rankedMatches = allMatches.filter(
        match => match.lobby_type === 7
    );

    const unrankedMatches = allMatches.filter(
        match => match.lobby_type === 0
    );


    // -----------------------------------------
    // 5. Calculate Statistics
    // -----------------------------------------

    function calculateStats(matches) {

        let wins = 0;
        let losses = 0;

        matches.forEach(match => {

            const isRadiant = match.player_slot < 128;
            const won = isRadiant === match.radiant_win;

            if (won) {
                wins++;
            } else {
                losses++;
            }

        });

        const total = matches.length;

        return {
            total,
            wins,
            losses,
            win_rate: total
                ? Number((wins / total * 100).toFixed(2))
                : 0
        };
    }
    // -----------------------------------------
    // 6. Get Last Match Played
    // -----------------------------------------

    const lastMatch = allMatches.length
        ? allMatches.reduce((latest, match) =>
            match.start_time > latest.start_time
                ? match
                : latest
        )
        : null;

    const lastMatchPlayed = lastMatch
        ? {
            match_id: lastMatch.match_id,
            start_time: lastMatch.start_time,
            date: new Date(
                lastMatch.start_time * 1000
            ).toISOString()
        }
        : null;


    // -----------------------------------------
    // 7. Prepare Statistics
    // -----------------------------------------

    const data = {

    year: 2026,

    total_matches: allMatches.length,

    all: calculateStats(allMatches),

    ranked: calculateStats(rankedMatches),

    unranked: calculateStats(unrankedMatches),

    last_match: lastMatchPlayed,

    matches: allMatches

};


    // -----------------------------------------
    // 7. Save Cache
    // -----------------------------------------

    try {

        localStorage.setItem(
            CACHE_KEY,
            JSON.stringify({
                timestamp: Date.now(),
                data: data
            })
        );

        

    } catch (error) {

        console.warn("Unable to save Dota cache:", error);
    }


    return data;
}

async function load2026Stats() {

    try {

        const data = await getOpenDota2026Stats("230333850");

        // -----------------------------------------
        // Ranked Statistics
        // -----------------------------------------

        document.getElementById("rankMatches").textContent =
            data.ranked.total.toLocaleString();

        document.getElementById("rankWins").textContent =
            data.ranked.wins.toLocaleString();

        document.getElementById("rankLosses").textContent =
            data.ranked.losses.toLocaleString();

        document.getElementById("rankWinRate").textContent =
            data.ranked.win_rate.toFixed(2);


        // -----------------------------------------
        // Unranked Statistics
        // -----------------------------------------

        document.getElementById("unrankMatches").textContent =
            data.unranked.total.toLocaleString();

        document.getElementById("unrankWins").textContent =
            data.unranked.wins.toLocaleString();

        document.getElementById("unrankLosses").textContent =
            data.unranked.losses.toLocaleString();

        document.getElementById("unrankWinRate").textContent =
            data.unranked.win_rate.toFixed(2);


        // -----------------------------------------
        // All 2026 Matches
        // -----------------------------------------

        const container =
            document.querySelector(".dota-yearly-stats");

        if (container) {

            const item = {
                year: data.year,
                matches: data.all.total,
                win_rate: data.all.win_rate,
                wins: data.all.wins,
                losses: data.all.losses
            };

            container.innerHTML = `

                <div class="flex items-center justify-between gap-3
                            border border-gray-100
                            bg-gray-100 rounded-lg p-4">

                    <!-- Year / Matches -->
                    <div class="min-w-0">

                        <p class="font-bold text-gray-900 text-lg">
                            ${item.year}
                        </p>

                        <p class="text-xs text-gray-500">
                            ${item.matches.toLocaleString()}
                            ${item.matches === 1 ? "match" : "matches"}
                        </p>

                    </div>

                    <!-- Win Rate / W-L -->
                    <div class="text-right shrink-0">

                        <p class="text-lg font-semibold text-black">
                            ${item.win_rate.toFixed(2)}%
                        </p>

                        <p class="text-xs font-semibold">

                            <span class="text-green-600">
                                wins - ${item.wins.toLocaleString()}
                            </span>

                            <span class="text-gray-400"> - </span>

                            <span class="text-red-600">
                                losses - ${item.losses.toLocaleString()}
                            </span>

                        </p>

                    </div>

                </div>

            `;
        }

    

    } catch (error) {

        console.error(
            "Error loading 2026 OpenDota statistics:",
            error
        );

    }
}

load2026Stats();


async function calculateAllYearMatches(accountId) {

    try {

        // -----------------------------------------
        // 1. Get Historical Data from Worker
        // -----------------------------------------

        const response = await fetch(
            `${API_URL}/api/dota/ten-year-matches`
        );

        if (!response.ok) {
            throw new Error("Failed to fetch historical statistics.");
        }

        const historicalData = await response.json();

        const historical = historicalData["2015_2025"];

        // -----------------------------------------
        // 2. Get 2026 Data from Frontend Function
        // -----------------------------------------

        const current2026 = await getOpenDota2026Stats(accountId);

        // -----------------------------------------
        // 3. Get 2026 All Match Statistics
        // -----------------------------------------

        const matches2026 = current2026.all.total;
        const wins2026 = current2026.all.wins;
        const losses2026 = current2026.all.losses;

        // -----------------------------------------
        // 4. Calculate Combined Statistics
        // -----------------------------------------

        const totalMatches = historical.matches + matches2026;
        const totalWins = historical.wins + wins2026;
        const totalLosses = historical.losses + losses2026;

        const winRate = totalMatches > 0
            ? (totalWins / totalMatches) * 100
            : 0;

        // -----------------------------------------
        // 5. Return Result
        // -----------------------------------------

        return {

            period: "2015-2026",

            matches: totalMatches,
            wins: totalWins,
            losses: totalLosses,
            win_rate: Number(winRate.toFixed(2)),

            historical: historical,

            current2026: current2026.all,

            first_match: historical.first_match,
            last_match: current2026.last_match

        };

    } catch (error) {

        console.error("All Year Statistics Error:", error);

        return null;
    }
}


async function loadAllYearStats() {

    const accountId = "230333850";

    try {

        const data = await calculateAllYearMatches(accountId);

        if (!data) return;

        // -----------------------------------------
        // 1. Total Matches
        // -----------------------------------------

        document.getElementById("total-matches").textContent =
            `${data.matches.toLocaleString()} Matches`;

        // -----------------------------------------
        // 2. Win Rate
        // -----------------------------------------

        document.getElementById("win-rate-value").textContent =
            `${data.win_rate.toFixed(2)}%`;

        document.getElementById("total-wins").textContent =
            `Wins: ${data.wins.toLocaleString()}`;

        document.getElementById("total-losses").textContent =
            `Losses: ${data.losses.toLocaleString()}`;

        // -----------------------------------------
        // 3. Win Rate Progress Bar
        // -----------------------------------------

        const winRateBar =
            document.getElementById("win-rate-bar");

        winRateBar.style.width = `${data.win_rate}%`;

        // -----------------------------------------
        // 4. First / Last Match
        // -----------------------------------------

        const firstMatch = data.first_match;

        document.getElementById("first-match").textContent =
            firstMatch
                ? `First Match — ${new Date(
                    firstMatch.date + "T00:00:00"
                ).toLocaleDateString("en-US", {
                    timeZone: "Asia/Manila",
                    month: "short",
                    day: "numeric",
                    year: "numeric"
                })}`
                : "First Match: —";

        const lastMatch = data.last_match;

        if (lastMatch) {

            const date = new Date(lastMatch.start_time * 1000);

            const formattedDate = date.toLocaleDateString("en-US", {
                timeZone: "Asia/Manila",
                month: "short",
                day: "numeric",
                year: "numeric"
            });

            document.getElementById("last-match").textContent =
                `Last Match — ${formattedDate}`;

        } else {

            document.getElementById("last-match").textContent =
                "Last Match: —";

        }

    } catch (error) {

        console.error(
            "Error loading lifetime statistics:",
            error
        );

    }
}

loadAllYearStats();


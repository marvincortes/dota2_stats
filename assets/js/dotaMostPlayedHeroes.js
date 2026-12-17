//Historical
async function getHistoricalTopHeroes() {

    const response = await fetch(
        `${API_URL}/api/dota/historical-played-heroes`
    );

    if (!response.ok) {
        throw new Error("Failed to fetch historical hero data.");
    }

    return await response.json();
}

//Opendota 2026 most played
async function getOpenDotaTopHeroes2026() {

    const CACHE_KEY = "dota_top_heroes_2026";
    const CACHE_TIMEOUT = 30 * 60 * 1000; // 30 minutes

    // ----------------------------------------
    // Check localStorage cache
    // ----------------------------------------

    const cachedData = localStorage.getItem(CACHE_KEY);

    if (cachedData) {
        try {
            const cached = JSON.parse(cachedData);

            if (
                cached.timestamp &&
                Date.now() - cached.timestamp < CACHE_TIMEOUT
            ) {
                return cached.data;
            }
        } catch (error) {
            localStorage.removeItem(CACHE_KEY);
        }
    }

    const ACCOUNT_ID = "230333850";

    const MATCHES_URL =
        `https://api.opendota.com/api/players/${ACCOUNT_ID}/matches`;

    const HERO_STATS_URL =
        "https://api.opendota.com/api/heroStats";

    const headers = {
        "User-Agent": "DotaStatsFrontend/1.0"
    };

    // ----------------------------------------
    // Hero names / metadata
    // ----------------------------------------

    let heroInfo = {};

    try {

        const response = await fetch(HERO_STATS_URL, {
            headers
        });

        if (!response.ok) {
            throw new Error(
                `OpenDota heroStats error: ${response.status}`
            );
        }

        const heroData = await response.json();

        heroInfo = Object.fromEntries(
            heroData.map(hero => [
                hero.id,
                {
                    name: hero.localized_name,
                    internal_name: hero.name.replace(
                        "npc_dota_hero_",
                        ""
                    )
                }
            ])
        );

    } catch (error) {

        throw new Error(
            `Failed to fetch hero metadata: ${error.message}`
        );
    }

    // ----------------------------------------
    // Get 2026+ matches
    // ----------------------------------------

    const allMatches = [];

    const limit = 100;
    let offset = 0;

    while (true) {

        const url = new URL(MATCHES_URL);

        url.searchParams.set("limit", String(limit));
        url.searchParams.set("offset", String(offset));

        let matches;

        try {

            const response = await fetch(url, { headers });

            if (!response.ok) {
                throw new Error(
                    `OpenDota matches error: ${response.status}`
                );
            }

            matches = await response.json();

        } catch (error) {

            throw new Error(
                `OpenDota matches request failed: ${error.message}`
            );
        }

        if (!matches.length) break;

        let reachedBefore2026 = false;

        for (const match of matches) {

            if (!match.start_time) continue;

            const matchDate = new Date(
                match.start_time * 1000
            );

            // Only 2026 and future
            if (matchDate.getUTCFullYear() >= 2026) {
                allMatches.push(match);
            } else {
                reachedBefore2026 = true;
                break;
            }
        }

        // OpenDota returns matches newest first.
        if (reachedBefore2026 || matches.length < limit) {
            break;
        }

        offset += limit;
    }

    // ----------------------------------------
    // Calculate hero statistics
    // ----------------------------------------

    const heroStats = {};

    for (const match of allMatches) {

        const heroId = match.hero_id;

        if (!heroId) continue;

        if (!heroStats[heroId]) {
            heroStats[heroId] = {
                matches: 0,
                wins: 0,
                losses: 0
            };
        }

        heroStats[heroId].matches++;

        const playerSlot = match.player_slot ?? 0;
        const radiantWin = match.radiant_win;

        if (radiantWin === null || radiantWin === undefined) {
            continue;
        }

        const isRadiant = playerSlot < 128;

        const won = isRadiant
            ? radiantWin
            : !radiantWin;

        if (won) {
            heroStats[heroId].wins++;
        } else {
            heroStats[heroId].losses++;
        }
    }

    // ----------------------------------------
    // Build result
    // ----------------------------------------

    const result = [];

    for (const [heroId, stats] of Object.entries(heroStats)) {

        const matches = stats.matches;
        const wins = stats.wins;
        const losses = stats.losses;

        const info = heroInfo[heroId] || {};

        const internalName = info.internal_name || "";

        const heroName = info.name || `Hero ${heroId}`;

        const image =
            "https://cdn.cloudflare.steamstatic.com/" +
            "apps/dota2/images/dota_react/heroes/" +
            `${internalName}.png`;

        const winRate = matches > 0
            ? Number(((wins / matches) * 100).toFixed(2))
            : 0;

        result.push({
            hero_id: Number(heroId),
            hero_name: heroName,
            internal_name: internalName,
            image,
            matches,
            wins,
            losses,
            win_rate: winRate
        });
    }

    // ----------------------------------------
    // Top 30 for 2026+
    // ----------------------------------------

    result.sort((a, b) => b.matches - a.matches);

    const top30 = result.slice(0, 30);

    // ----------------------------------------
    // Save localStorage cache
    // ----------------------------------------

    localStorage.setItem(
        CACHE_KEY,
        JSON.stringify({
            timestamp: Date.now(),
            data: top30
        })
    );

    return top30;
}

//MetaData
async function getHeroMetadata() {

    const CACHE_KEY = "dota_hero_metadata";
    const CACHE_DURATION = 24 * 60 * 60 * 1000; // 24 hours

    // Check localStorage
    const cached = localStorage.getItem(CACHE_KEY);

    if (cached) {
        const data = JSON.parse(cached);

        if (Date.now() - data.timestamp < CACHE_DURATION) {
            return data.heroes;
        }
    }

    // Fetch OpenDota hero metadata
    const response = await fetch(
        "https://api.opendota.com/api/heroStats"
    );

    if (!response.ok) {
        throw new Error(
            `OpenDota heroStats error: ${response.status}`
        );
    }

    const heroes = await response.json();

    const metadata = heroes.map(hero => ({
        hero_id: hero.id,
        hero_name: hero.localized_name,
        internal_name: hero.name.replace("npc_dota_hero_", ""),
        image: `https://cdn.cloudflare.steamstatic.com/apps/dota2/images/dota_react/heroes/${hero.name.replace("npc_dota_hero_", "")}.png`
    }));

    // Save to localStorage
    localStorage.setItem(CACHE_KEY, JSON.stringify({
        timestamp: Date.now(),
        heroes: metadata
    }));

    return metadata;
}

//Merge
function mergeDotaTopHeroes(
    historicalHeroes,
    currentHeroes,
    heroMetadata
) {

    const combined = {};

    // ----------------------------------------
    // Create hero metadata map
    // ----------------------------------------

    const heroInfo = Object.fromEntries(
        heroMetadata.map(hero => [
            Number(hero.hero_id),
            hero
        ])
    );

    // ----------------------------------------
    // Historical 2015–2025
    // ----------------------------------------

    for (const hero of historicalHeroes) {

        const heroId = Number(hero.hero_id);

        combined[heroId] = {
            hero_id: heroId,
            hero_name: hero.hero_name,
            matches: Number(hero.matches) || 0,
            wins: Number(hero.wins) || 0,
            losses: Number(hero.losses) || 0
        };
    }

    // ----------------------------------------
    // OpenDota 2026+
    // ----------------------------------------

    for (const hero of currentHeroes) {

        const heroId = Number(hero.hero_id);

        if (!combined[heroId]) {

            combined[heroId] = {
                hero_id: heroId,
                hero_name: hero.hero_name,
                matches: 0,
                wins: 0,
                losses: 0
            };
        }

        combined[heroId].matches += Number(hero.matches) || 0;
        combined[heroId].wins += Number(hero.wins) || 0;
        combined[heroId].losses += Number(hero.losses) || 0;
    }

    // ----------------------------------------
    // Calculate combined win rate
    // + Add hero image
    // ----------------------------------------

    for (const hero of Object.values(combined)) {

        const info = heroInfo[hero.hero_id] || {};

        hero.win_rate = hero.matches > 0
            ? Number(
                ((hero.wins / hero.matches) * 100).toFixed(2)
            )
            : 0;

        hero.image = info.image || "";

        hero.internal_name = info.internal_name || "";

        // Use metadata name if available
        hero.hero_name = info.hero_name || hero.hero_name;
    }

    // ----------------------------------------
    // Sort by total matches
    // ----------------------------------------

    const top30 = Object.values(combined)
        .sort((a, b) => b.matches - a.matches)
        .slice(0, 30);

    return top30;
}



async function loadTopPlayedHeroes() {

    const loading = document.getElementById("dota-heroes-loading");
    const error = document.getElementById("dota-heroes-error");

    try {

        loading.classList.remove("hidden");
        error.classList.add("hidden");

        // 1. Historical STRATZ data from Worker
        const historicalHeroes =
            await getHistoricalTopHeroes();

        // 2. OpenDota 2026+ statistics
        const currentHeroes =
            await getOpenDotaTopHeroes2026();

        // 3. Hero metadata
        const heroMetadata =
            await getHeroMetadata();

        // 4. Merge historical + 2026 data
        const topHeroes = mergeDotaTopHeroes(
            historicalHeroes,
            currentHeroes,
            heroMetadata
        );

        // 5. Display top 30
        await displayTopPlayedHeroes(topHeroes);

    } catch (err) {

        console.error("Dota heroes error:", err);

        loading.classList.add("hidden");

        error.textContent = "Unable to load heroes.";
        error.classList.remove("hidden");

    }
}




// async function loadTopPlayedHeroes() {

//     const container = document.getElementById(
//         "dota-top-played-heroes"
//     );

//     const loading = document.getElementById(
//         "dota-heroes-loading"
//     );

//     const error = document.getElementById(
//         "dota-heroes-error"
//     );

//     const tbody = document.getElementById(
//         "hero-table-body"
//     );

//     try {

//         // -----------------------------------------
//         // Fetch Worker API
//         // -----------------------------------------

//         const response = await fetch(
//             `${API_URL}/api/dota/most-played-heroes`
//         );

//         if (!response.ok) {
//             throw new Error(
//                 `HTTP error: ${response.status}`
//             );
//         }

//         const data = await response.json();

//         // Support either direct array or object response
//         const heroes = Array.isArray(data)
//             ? data
//             : data.top_heroes;

//         if (!Array.isArray(heroes) || heroes.length === 0) {
//             throw new Error(
//                 "Unable to load heroes."
//             );
//         }

//         // -----------------------------------------
//         // Sort by total matches
//         // -----------------------------------------

//         const sortedHeroes = [...heroes].sort(
//             (a, b) => Number(b.matches) - Number(a.matches)
//         );

//         container.innerHTML = "";
//         tbody.innerHTML = "";

//         // -----------------------------------------
//         // 1. Top 5 Hero Cards
//         // -----------------------------------------

//         sortedHeroes.slice(0, 5).forEach((hero, index) => {

//             const matches = Number(hero.matches) || 0;
//             const wins = Number(hero.wins) || 0;
//             const losses = Number(hero.losses) || 0;

//             const winrate = matches > 0
//                 ? (wins / matches) * 100
//                 : 0;

//             container.innerHTML += `
//                 <div
//                     class="bg-white border border-gray-200
//                            rounded-xl p-2
//                            shadow-sm hover:shadow-md
//                            transition"
//                 >

//                     <!-- Rank -->
//                     <div
//                         class="flex items-center
//                                justify-between mb-3"
//                     >

//                         <span
//                             class="text-sm font-bold
//                                    text-gray-900"
//                         >
//                             #${index + 1}
//                         </span>

//                         <span class="text-xs text-gray-900">
//                             ${matches.toLocaleString()}
//                             matches
//                         </span>

//                     </div>

//                     <!-- Hero -->
//                     <div class="flex items-center gap-3">

//                         <div
//                             class="w-14 h-14 rounded-lg
//                                    overflow-hidden bg-gray-800
//                                    flex-shrink-0"
//                         >

//                             <img
//                                 src="${hero.image}"
//                                 alt="${hero.hero_name}"
//                                 class="w-full h-full object-cover"
//                                 loading="lazy"
//                             >

//                         </div>

//                         <div class="min-w-0">

//                             <h3
//                                 class="font-bold text-gray-900
//                                        break-words"
//                             >
//                                 ${hero.hero_name}
//                             </h3>

//                             <p class="text-xs text-gray-500">
//                                 ${matches.toLocaleString()}
//                                 games
//                             </p>

//                         </div>

//                     </div>

//                     <!-- Stats -->
//                     <div class="mt-4">

//                         <div
//                             class="flex items-center
//                                    justify-between text-sm"
//                         >

//                             <span class="text-gray-500">
//                                 Win Rate
//                             </span>

//                             <span
//                                 class="font-bold ${
//                                     winrate >= 50
//                                         ? "text-green-600"
//                                         : "text-red-600"
//                                 }"
//                             >
//                                 ${winrate.toFixed(2)}%
//                             </span>

//                         </div>

//                         <!-- Progress -->
//                         <div
//                             class="mt-2 h-2 bg-gray-200
//                                    rounded-full overflow-hidden"
//                         >

//                             <div
//                                 class="h-full rounded-full ${
//                                     winrate >= 50
//                                         ? "bg-green-500"
//                                         : "bg-red-600"
//                                 }"
//                                 style="width: ${Math.min(
//                                     winrate,
//                                     100
//                                 )}%"
//                             ></div>

//                         </div>

//                     </div>

//                     <!-- W / L -->
//                     <div
//                         class="mt-4 flex justify-between
//                                text-xs"
//                     >

//                         <span class="text-green-600">
//                             ${wins.toLocaleString()}
//                             Wins
//                         </span>

//                         <span class="text-red-500">
//                             ${losses.toLocaleString()}
//                             Losses
//                         </span>

//                     </div>

//                 </div>
//             `;

//         });

//         // -----------------------------------------
//         // 2. Heroes #6 - #30 Table
//         // -----------------------------------------

//         sortedHeroes.slice(5, 30).forEach((hero, index) => {

//             const matches = Number(hero.matches) || 0;
//             const wins = Number(hero.wins) || 0;
//             const losses = Number(hero.losses) || 0;

//             const winrate = matches > 0
//                 ? (wins / matches) * 100
//                 : 0;

//             tbody.innerHTML += `
//                 <tr>

//                     <td class="px-6 py-3 sticky left-0
//                                z-20 bg-slate-950">

//                         <div class="flex items-center gap-3">

//                             <span
//                                 class="text-gray-400 font-bold
//                                        w-4 shrink-0"
//                             >
//                                 #${index + 6}
//                             </span>

//                             <img
//                                 src="${hero.image}"
//                                 alt="${hero.hero_name}"
//                                 class="w-10 h-10 rounded-lg
//                                        object-cover shrink-0"
//                                 loading="lazy"
//                             >

//                             <span
//                                 class="font-semibold text-gray-400
//                                        break-words"
//                             >
//                                 ${hero.hero_name}
//                             </span>

//                         </div>

//                     </td>

//                     <td class="px-4 py-3 whitespace-nowrap text-gray-400">
//                         ${matches.toLocaleString()}
//                     </td>

//                     <td class="px-4 py-3 text-green-600">
//                         ${wins.toLocaleString()}
//                     </td>

//                     <td class="px-4 py-3 text-red-500">
//                         ${losses.toLocaleString()}
//                     </td>

//                     <td class="px-4 py-3 font-bold ${
//                         winrate >= 50
//                             ? "text-green-600"
//                             : "text-red-600"
//                     }">
//                         ${winrate.toFixed(2)}%
//                     </td>

//                 </tr>
//             `;

//         });

//         // -----------------------------------------
//         // Display
//         // -----------------------------------------

//         loading.classList.add("hidden");
//         error.classList.add("hidden");

//         container.classList.remove("hidden");

//     } catch (err) {

//         console.error(
//             "Dota heroes error:",
//             err
//         );

//         loading.classList.add("hidden");

//         error.textContent = "Unable to load heroes.";
//         error.classList.remove("hidden");

//     }

// }


// -----------------------------------------
// Initialize
// -----------------------------------------




async function displayTopPlayedHeroes(heroes) {

    const loading = document.getElementById("dota-heroes-loading");
    const error = document.getElementById("dota-heroes-error");
    const container = document.getElementById("dota-top-played-heroes");
    const tbody = document.getElementById("hero-table-body");

    try {

        // -----------------------------------------
        // Validate data
        // -----------------------------------------

        if (!Array.isArray(heroes) || heroes.length === 0) {
            throw new Error("Unable to load heroes.");
        }

        // -----------------------------------------
        // Sort by total matches
        // -----------------------------------------

        const sortedHeroes = [...heroes].sort(
            (a, b) => Number(b.matches) - Number(a.matches)
        );

        container.innerHTML = "";
        tbody.innerHTML = "";

        // -----------------------------------------
        // 1. Top 5 Hero Cards
        // ----------------------------------------

        sortedHeroes.slice(0, 5).forEach((hero, index) => {

            const matches = Number(hero.matches) || 0;
            const wins = Number(hero.wins) || 0;
            const losses = Number(hero.losses) || 0;

            const winrate = matches > 0
                ? (wins / matches) * 100
                : 0;

            container.innerHTML += `
                <div
                    class="bg-white border border-gray-200
                           rounded-xl p-2
                           shadow-sm hover:shadow-md
                           transition"
                >

                    <!-- Rank -->
                    <div class="flex items-center justify-between mb-3">

                        <span class="text-sm font-bold text-gray-900">
                            #${index + 1}
                        </span>

                        <span class="text-xs text-gray-900">
                            ${matches.toLocaleString()} matches
                        </span>

                    </div>

                    <!-- Hero -->
                    <div class="flex items-center gap-3">

                        <div
                            class="w-14 h-14 rounded-lg
                                   overflow-hidden bg-gray-800
                                   flex-shrink-0"
                        >
                            <img
                                src="${hero.image || ""}"
                                alt="${hero.hero_name}"
                                class="w-full h-full object-cover"
                                loading="lazy"
                            >
                        </div>

                        <div class="min-w-0">

                            <h3 class="font-bold text-gray-900 break-words">
                                ${hero.hero_name}
                            </h3>

                            <p class="text-xs text-gray-500">
                                ${matches.toLocaleString()} games
                            </p>

                        </div>

                    </div>

                    <!-- Stats -->
                    <div class="mt-4">

                        <div class="flex items-center justify-between text-sm">

                            <span class="text-gray-500">
                                Win Rate
                            </span>

                            <span class="font-bold ${
                                winrate >= 50
                                    ? "text-green-600"
                                    : "text-red-600"
                            }">
                                ${winrate.toFixed(2)}%
                            </span>

                        </div>

                        <!-- Progress -->
                        <div class="mt-2 h-2 bg-gray-200 rounded-full overflow-hidden">

                            <div
                                class="h-full rounded-full ${
                                    winrate >= 50
                                        ? "bg-green-500"
                                        : "bg-red-600"
                                }"
                                style="width: ${Math.min(winrate, 100)}%"
                            ></div>

                        </div>

                    </div>

                    <!-- W / L -->
                    <div class="mt-4 flex justify-between text-xs">

                        <span class="text-green-600">
                            ${wins.toLocaleString()} Wins
                        </span>

                        <span class="text-red-500">
                            ${losses.toLocaleString()} Losses
                        </span>

                    </div>

                </div>
            `;

        });

        // -----------------------------------------
        // 2. Heroes #6 - #30 Table
        // -----------------------------------------

        sortedHeroes.slice(5, 30).forEach((hero, index) => {

            const matches = Number(hero.matches) || 0;
            const wins = Number(hero.wins) || 0;
            const losses = Number(hero.losses) || 0;

            const winrate = matches > 0
                ? (wins / matches) * 100
                : 0;

            tbody.innerHTML += `
                <tr>

                    <td class="px-6 py-3 sticky left-0
                               z-20 bg-slate-950">

                        <div class="flex items-center gap-3">

                            <span class="text-gray-400 font-bold w-4 shrink-0">
                                #${index + 6}
                            </span>

                            <img
                                src="${hero.image || ""}"
                                alt="${hero.hero_name}"
                                class="w-10 h-10 rounded-lg
                                       object-cover shrink-0"
                                loading="lazy"
                            >

                            <span class="font-semibold text-gray-400 break-words">
                                ${hero.hero_name}
                            </span>

                        </div>

                    </td>

                    <td class="px-4 py-3 whitespace-nowrap text-gray-400">
                        ${matches.toLocaleString()}
                    </td>

                    <td class="px-4 py-3 text-green-600">
                        ${wins.toLocaleString()}
                    </td>

                    <td class="px-4 py-3 text-red-500">
                        ${losses.toLocaleString()}
                    </td>

                    <td class="px-4 py-3 font-bold ${
                        winrate >= 50
                            ? "text-green-600"
                            : "text-red-600"
                    }">
                        ${winrate.toFixed(2)}%
                    </td>

                </tr>
            `;

        });

        // -----------------------------------------
        // Display
        // -----------------------------------------

        loading.classList.add("hidden");
        error.classList.add("hidden");

        container.classList.remove("hidden");

    } catch (err) {

        console.error("Dota heroes display error:", err);

        loading.classList.add("hidden");

        error.textContent = "Unable to load heroes.";
        error.classList.remove("hidden");

    }
}


// -----------------------------------------
// Load when page is ready
// -----------------------------------------

document.addEventListener("DOMContentLoaded", () => {
    loadTopPlayedHeroes();
});
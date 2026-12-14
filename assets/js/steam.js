const API_URL = "https://dota2-api.cortesmarvinpage.workers.dev";

async function loadSteam() {
    const container = document.querySelector(".steam-games-container");

    try {
        const response = await fetch(`${API_URL}/api/steam/games`);

        if (!response.ok) {
            throw new Error("Steam API request failed");
        }

        const data = await response.json();

        if (!data.success) {
            throw new Error(data.message);
        }

        const ownedGames = data.owned_games || [];
        const recentlyPlayed = data.recently_played || [];

        
        const recentlyPlayedIds = new Set(
            recentlyPlayed.map(game => game.appid)
        );

        
        const otherGames = ownedGames.filter(
            game => !recentlyPlayedIds.has(game.appid)
        );

    container.innerHTML = `
        <div class="bg-white rounded-2xl shadow-lg border p-6">

            <!-- Profile -->
            <div class="flex flex-wrap items-center justify-between gap-4 mb-6">

                
                <div class="flex items-center gap-4">

                    <img
                        src="${data.profile.avatar}"
                        alt="${data.profile.personaname}"
                        class="w-16 h-16 rounded-full"
                    >

                    <div>
                        <h2 class="text-xl font-bold">
                            ${data.profile.personaname}
                        </h2>

                        <a
                            href="${data.profile.profileurl}"
                            target="_blank"
                            rel="noopener noreferrer"
                            class="text-sm text-blue-600 hover:underline"
                        >
                            View Steam Profile
                        </a>
                    </div>

                </div>

                
                <div class="items-center">

                    <p class="text-sm text-gray-500 ">
                        Account Created
                    </p>

                    <p class="text-sm font-semibold text-gray-700">
                        ${new Date(data.profile.timecreated * 1000).toLocaleDateString(
                            "en-US",
                            {
                                year: "numeric",
                                month: "short",
                                day: "numeric"
                            }
                        )}
                    </p>

                    <p class="text-sm text-green-600 font-semibold">
                        ${Math.floor(
                            (Date.now() - data.profile.timecreated * 1000)
                            / (1000 * 60 * 60 * 24 * 365.2425)
                        )} years
                    </p>

                </div>

            </div>


            <!-- Stats -->
            <div class="grid grid-cols-2 gap-4 mb-8">

                <!-- Games -->
                <div class="group rounded-2xl border border-gray-200 bg-white p-5
                            shadow-sm hover:shadow-md hover:-translate-y-0.5
                            transition-all duration-200">

                    <div class="flex items-center gap-3 mb-3">
                        <div class="flex items-center justify-center
                                    w-10 h-10 rounded-xl
                                    bg-green-100 text-green-600">
                            🎮
                        </div>

                        <p class="text-sm font-medium text-gray-500">
                            Recent Games
                        </p>
                    </div>

                    <p class="text-2xl sm:text-3xl font-bold text-gray-900 text-center">
                        ${data.games_count}
                    </p>

                    <p class="text-xs text-gray-400 mt-1">
                        Games in library
                    </p>

                </div>


                <!-- Playtime -->
                <div class="group rounded-2xl border border-gray-200 bg-white p-5
                            shadow-sm hover:shadow-md hover:-translate-y-0.5
                            transition-all duration-200">

                    <div class="flex items-center gap-3 mb-3">
                        <div class="flex items-center justify-center
                                    w-10 h-10 rounded-xl
                                    bg-blue-100 text-blue-600">
                            ⏱️
                        </div>

                        <p class="text-sm font-medium text-gray-500">
                            Total Playtime
                        </p>
                    </div>

                    <p class="text-2xl sm:text-3xl font-bold text-gray-900 whitespace-nowrap text-center">
                        ${data.total_playtime_hours.toLocaleString()}
                        <span class="inline-block text-sm sm:text-xs font-medium text-gray-500">
                            hrs
                        </span>
                    </p>

                    <p class="text-xs text-gray-400 mt-1 sm:text-xs">
                     Lifetime playtime
                    </p>

                </div>

            </div>


            <!-- Recently Played -->
            <h3 class="text-xl font-bold mb-4">
                🎮 Recently Played
            </h3>

            <div class="space-y-3">

                ${
                    recentlyPlayed.length
                    ? recentlyPlayed.slice(0, 6).map(game => {

                        const hours = Math.floor(
                            (game.playtime_forever || 0) / 60
                        );

                        const image = `https://cdn.cloudflare.steamstatic.com/steam/apps/${game.appid}/header.jpg`;

                        return `
                            <div class="flex flex-col sm:flex-row
                            gap-3 sm:gap-4
                            p-3 sm:p-4
                            rounded-xl
                            bg-gray-50
                            hover:bg-gray-100
                            transition">

                                <img
                        src="${image}"
                        alt="${game.name}"
                        class="w-full h-22
                            sm:w-24 sm:h-14
                            md:w-24 md:h-14
                            rounded-lg
                            object-cover"
                    >

                            <div class="flex-1 min-w-0">

                        <p class="font-semibold
                                text-sm sm:text-base
                                truncate">
                            ${game.name.replace(": ", ":<br>")}
                        </p>

                        <p class="text-xs sm:text-sm text-gray-500">
                            ⏱️ ${hours.toLocaleString()} hrs on record
                        </p>

                    </div>

                            </div>
                        `;
                    }).join("")
                    : `
                        <p class="text-gray-500">
                            No recently played games.
                        </p>
                    `
                }

            </div>


            <!-- Other Games -->
            <h3 class="text-xl font-bold mb-4 mt-4">
                📚 Other Games 
            </h3>

            <div class="space-y-3">

                ${otherGames.map(game => {

                    const hours = Math.floor(
                        (game.playtime_forever || 0) / 60
                    );

                    const image =
                        `https://cdn.cloudflare.steamstatic.com/steam/apps/${game.appid}/header.jpg`;

                    return `
                        <div class="flex flex-col sm:flex-row
                                    gap-3 sm:gap-4
                                    p-3 sm:p-4
                                    rounded-xl
                                    bg-gray-50
                                    hover:bg-gray-100
                                    transition">

                            <!-- Game Image -->
                            <img
                                src="${image}"
                                alt="${game.name}"
                                class="w-full h-22
                                    sm:w-24 sm:h-14
                                    md:w-24 md:h-14
                                    rounded-lg
                                    object-cover"
                            >

                            <!-- Game Info -->
                            <div class="flex-1 min-w-0">

                                <p class="font-semibold
                                        text-sm sm:text-base
                                        ">
                                    ${game.name.replace(": ", ":<br>")}
                                </p>

                                <p class="text-xs sm:text-sm text-gray-500">
                                    ⏱️ ${hours.toLocaleString()} hrs on record
                                </p>

                            </div>

                        </div>
                    `;

                }).join("")}

            </div>

        </div>
    `;



    } catch (error) {
        console.error("Steam Error:", error);

        container.textContent = "Unable to load Steam profile.";
    }
}


loadSteam();


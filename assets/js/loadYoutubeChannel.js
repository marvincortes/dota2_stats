
async function loadYoutubeChannel() {


    const response = await fetch(`${API_URL}/api/youtube/channel`);
    const data = await response.json();

    if (!data.success) return;

    document.getElementById("ytImage").src = data.thumbnail;
    document.getElementById("ytTitle").textContent = data.title;
    document.getElementById("ytDescription").textContent = data.description;

    document.getElementById("ytSubscribers").textContent =
        data.subscribers.toLocaleString();

    document.getElementById("ytViews").textContent =
        data.views.toLocaleString();

    document.getElementById("ytVideos").textContent =
        data.videos.toLocaleString();
}

loadYoutubeChannel();
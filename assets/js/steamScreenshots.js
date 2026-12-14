
async function loadDota2Screenshots() {
    const container = document.getElementById("dota2-screenshot-gallery");

    try {
        const response = await fetch(`${API_URL}/api/dota/screenshots`);

        if (!response.ok) {
            throw new Error(`API error: ${response.status}`);
        }

        const data = await response.json();

        if (!data.success || !data.image_list?.length) {
            container.innerHTML = `
                <p class="text-gray-400 text-center py-8">
                    No screenshots available.
                </p>
            `;
            return;
        }

        const steamScreenshotLink = document.getElementById("steam-screenshot-dota2");

        if (steamScreenshotLink) {
            steamScreenshotLink.innerHTML = `
                <a href="${data.steam_screenshot_dota2}"
                   target="_blank"
                   rel="noopener noreferrer"
                   class="text-sm text-gray-400 hover:text-gray-300 font-medium transition inline-flex items-center gap-2">
                    View All →
                    <i class="fa-solid fa-arrow-right text-xs"></i>
                </a>
            `;
        }

        container.innerHTML = data.image_list.map(image => `
            <img
                src="${image.url}"
                data-share-page="${image.share_page || image.screenshot_page || ''}"
                alt="Dota 2 Screenshot ${image.image_id}"
                loading="lazy"
                class="gallery-img w-full aspect-square object-cover rounded-xl shadow cursor-pointer hover:scale-105 transition"
            >
        `).join("");

        // Open modal when clicking an image
        const modalImage = document.getElementById("imageModal");
        const modalImgs = document.getElementById("modalImage");
        const modalImageLink = document.getElementById("modalImageLink");

        container.querySelectorAll(".gallery-img").forEach(img => {
            img.addEventListener("click", () => {
                modalImage.classList.remove("hidden");
                modalImage.classList.add("flex");
                modalImgs.src = img.src;
                modalImageLink.href = img.dataset.sharePage || "#";
            });
        });

    } catch (error) {
        console.error("Screenshot loading error:", error);

        container.innerHTML = `
            <p class="text-gray-400 text-center py-8">
                Unable to load screenshots.
            </p>
        `;
    }
}

// Close modal
function closeModal() {
    const modalImage = document.getElementById("imageModal");
    const modalImgs = document.getElementById("modalImage");

    modalImage.classList.add("hidden");
    modalImage.classList.remove("flex");
    modalImgs.src = "";
}

// Close when clicking outside the image
document.getElementById("imageModal").addEventListener("click", (e) => {
    if (e.target.id === "imageModal") {
        closeModal();
    }
});

// Close with Escape key
document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
        closeModal();
    }
});

document.addEventListener("DOMContentLoaded", loadDota2Screenshots);

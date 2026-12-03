function renderImages() {
    const imageRef = document.getElementById("image-container");
    for (let i = 0; i < imageNames.length; i++) {
        imageRef.innerHTML += `<img id="${i}" class="imageConditions"
                                src="./assets/img/${imageNames[i]}" alt="Open photo: ${imageNames[i]}"
                                tabindex="0" aria-haspopup="dialog"
                                onclick="openImage(${i})"
                                onkeydown="handleImageKeydown(event, ${i})">`;

    }
}
function renderPokemonCard(index) {
    return `<div class="showDetails" data-id="card" role="button">
                <div class="showCharacters">
                    <p>#${index + 1}</p>
                    <h5>${myCharNames[index]}</h5>
                </div>
                <div class="showImage ${myTypesJSON[index].type1}">
                    <img data-id="card-image" src="${myImagesJSON[index]}" onclick="openImage(${index})">
                </div>
                <div class="showType">
                    <img src="${myTypesJSON[index].typeImage1.sprites['generation-viii']['sword-shield'].symbol_icon}" alt="${myTypesJSON[index].type1}">
                    <img src="${myTypesJSON[index].typeImage2}" alt="${myTypesJSON[index].type2}">

                </div>
            </div>`;
}


function renderDialog(index, contentId) {
    const dialogPosition = visiblePokemonIndices.indexOf(index) + 1;
    return `<dialog data-id = "dialog" id="imageDialog${index}" tabindex="-1" aria-label="${myCharNames[index]} details" aria-labelledby="dialogTitle" aria-describedby="dialogueDescription">
                <header>
                    <div class="dialog-header">
                        <h3 id="dialogTitle" data-id = "overlay-pokemon-name">${myCharNames[index]}
                        </h3>
                        <button data-id= "close-dialog-button" type="button" aria-label="Close dialog" class="close-button" onclick="closeDialog(${index})">
                            X
                        </button>     
                    </div>
                </header>
                <section>
                    <div class="dialog-content" id="dialogueDescription">
                        <img data-id = "dialog-image" class="imageInDialog" src="${myImagesJSON[index]}">
                    </div>
                    <div>
                        <ul class="dialog-tabs">
                            <li><a href="#main" onclick="switchContent('main')">Main</a>
                            </li>
                            <li><a href="#stats" onclick="switchContent('stats'); showStats(${index})">Stats</a></li>
                            <li><a href="#evolution" onclick="switchContent('evolution'); showEvolutionChain(${index})">Evolution Chain</a></li>
                        </ul>       
                    </div>
                    <div class="mainContent" id="main" style="display: ${contentId === 'main' ? 'block' : 'none'};">
                        <p> Height: ${parseFloat((myTypesJSON[index].height) * 0.1).toFixed(1)} meters </p>
                        <p> Weight: ${parseFloat((myTypesJSON[index].weight) * 0.1).toFixed(1)} kg </p>
                        <p> Type: ${myTypesJSON[index].type1} </p>
                    </div>
                    <div class="statsContent" id="stats" style="display: ${contentId === 'stats' ? 'block' : 'none'};">
                        <canvas id = "statsChart"></canvas>
                    </div>
                    <div class="evolutionContent" id="evolution" style="display: ${contentId === 'evolution' ? 'block' : 'none'};">
                        <p> Evolution content goes here </p>
                    </div>       
                </section>
                <footer>
                    <div class="dialog-footer">
                        <button data-id="prev-button" type="button" aria-label="Previous picture" class="footer-button-back" onclick="previousImage(${index})"></button>
                            <p> ${dialogPosition} / ${visiblePokemonIndices.length}</p>
                        <button data-id="next-button" type="button" aria-label="Next picture" class="footer-button-next" onclick="nextImage(${index})"></button>
                    </div>
                </footer>
            </dialog>`;
}

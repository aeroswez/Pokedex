let myCharactersJSON = [];
let myImagesJSON = [];
let myCharNames = [];
let myHeightJSON = [];
let myWeightJSON = [];
let myTypesJSON = {};
let myStatsJSON = {};
let limitCount = 20;
let offsetCount = 0;
let activeContent = 'main';
let visiblePokemonIndices = [];


async function getPokeApi() {
    await getPokeApiOffestLimit(offsetCount, limitCount);
}


async function getPokeApiOffestLimit(offsetCount, limitCount) {
    let pokeApiResponse = await fetch(`https://pokeapi.co/api/v2/pokemon?limit=${limitCount}&offset=${offsetCount}`);
    myCharactersJSON = await pokeApiResponse.json();
    await getPokeImages(offsetCount);
    await getPokeHeightWeight(offsetCount);
    await getPokeStats(offsetCount);
    renderPokeCharacters(offsetCount);
}


async function loadMorePokeMon() {
    let buttonRef = document.getElementById("loadMoreButton");
    let overlayRef = document.getElementById("loadingOverlay");
    buttonRef.disabled = true;
    overlayRef.style.display = "flex";
    offsetCount += limitCount;
    await getPokeApiOffestLimit(offsetCount, limitCount);
    overlayRef.style.display = "none";
    buttonRef.disabled = false;
    buttonRef.scrollIntoView({ behavior: "instant", block: "center" });
}


async function getPokeImages(offsetCount) {
    let pokeImagesApiResponse = myCharactersJSON.results.map(callPokemonApi);
    let allDataResolved = await Promise.all(pokeImagesApiResponse);
    for (let i = 0; i < allDataResolved.length; i++) {
        if (allDataResolved[i].sprites.versions['generation-vii']['lets-go-pikachu-lets-go-eevee'].front_default == null) {
            myImagesJSON.push(allDataResolved[i].sprites.front_default);
        } else {
            myImagesJSON.push(allDataResolved[i].sprites.versions['generation-vii']['lets-go-pikachu-lets-go-eevee'].front_default);
        }
    }
}


async function callPokemonApi(singledata) {
    let response = await fetch(singledata.url);
    return await response.json();
}


async function getPokeHeightWeight(offsetCount) {
    const pokemonData = await Promise.all(myCharactersJSON.results.map(callPokemonApi));
    for (let index = 0; index < pokemonData.length; index++) {
        const pokemonIndex = offsetCount + index;
        const { height, weight, types } = pokemonData[index];
        const [firstType, secondType] = types;
        const secondTypeData = secondType ? await getPokeTypeImage(secondType.type.url) : null;
        myTypesJSON[pokemonIndex] = {
            height, weight,
            type1: firstType.type.name,
            url1: firstType.type.url,
            typeImage1: await getPokeTypeImage(firstType.type.url),
            type2: secondType?.type.name ?? "",
            url2: secondType?.type.url ?? "",
            typeImage2: secondTypeData?.sprites?.['generation-viii']?.['sword-shield']?.symbol_icon ?? ""
        };
    }
}


async function getPokeTypeImage(typeUrl) {
    let pokeTypeApiResponse = await fetch(typeUrl);
    let pokeTypeImage = await pokeTypeApiResponse.json();
    return pokeTypeImage;
}


async function getPokeStats(offsetCount) {
    let pokeStatsApiResponse = myCharactersJSON.results.map(callPokemonApi);
    let pokeStats = await Promise.all(pokeStatsApiResponse);
    for (let index = 0; index < pokeStats.length; index++) {
        myStatsJSON[offsetCount + index] = pokeStats[index].stats;
    }
}


function renderPokeCharacters(offsetCount) {
    let containerRef = document.getElementById("characterContainer");
    const errorContainer = document.getElementById("errorContainer");
    errorContainer.style.display = "none";
    for (let index = 0; index < myCharactersJSON.results.length; index++) {
        const pokemonIndex = offsetCount + index;
        myCharNames[pokemonIndex] = myCharactersJSON.results[index].name;
        visiblePokemonIndices.push(pokemonIndex);
        containerRef.innerHTML += renderPokemonCard(pokemonIndex);
    }
}


function openImage(index, contentId = 'main') {
    activeContent = contentId;
    const dialogRef = document.getElementById("dialogContainer");
    dialogRef.innerHTML = renderDialog(index, contentId);
    const dialogElement = document.getElementById(`imageDialog${index}`);
    dialogElement.classList.add("image-dialog");
    keyListenersDialog(dialogElement, index);
    dialogElement.showModal();

    if (contentId === 'stats') {
        showStats(index);
    } else if (contentId === 'evolution') {
        showEvolutionChain(index);
    }
}


function keyListenersDialog(dialogElement, index) {
    dialogElement.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
            event.preventDefault();
            closeDialog(index);
        }
    });
    dialogElement.addEventListener("click", (event) => {
        if (event.target === dialogElement) {
            closeDialog(index);
        }
    });
}


function closeDialog(index) {
    const dialogRef = document.getElementById(`imageDialog${index}`);
    dialogRef.close();
}


function previousImage(index) {
    const contentId = activeContent;
    const dialogRef = document.getElementById(`imageDialog${index}`);
    dialogRef.close();
    const currentPosition = visiblePokemonIndices.indexOf(index);
    const previousPosition = (currentPosition - 1 + visiblePokemonIndices.length) % visiblePokemonIndices.length;
    const previousIndex = visiblePokemonIndices[previousPosition];
    openImage(previousIndex, contentId);
}


function nextImage(index) {
    const contentId = activeContent;
    const dialogRef = document.getElementById(`imageDialog${index}`);
    dialogRef.close();
    const currentPosition = visiblePokemonIndices.indexOf(index);
    const nextPosition = (currentPosition + 1) % visiblePokemonIndices.length;
    const nextIndex = visiblePokemonIndices[nextPosition];
    openImage(nextIndex, contentId);
}


function switchContent(contentId) {
    activeContent = contentId;
    const mainContent = document.getElementById('main');
    const statsContent = document.getElementById('stats');
    const evolutionContent = document.getElementById('evolution');
    mainContent.style.display = 'none';
    statsContent.style.display = 'none';
    evolutionContent.style.display = 'none';
    const content = document.getElementById(contentId);
    if (content) {
        content.style.display = 'block';
    }
}


function showStats(index) {
    const chartDisplayPlace = document.getElementById('statsChart');
    let labels = [];
    let data = [];
    for (let numberOfStats = 0; numberOfStats < myStatsJSON[index].length; numberOfStats++) {
        labels.push(myStatsJSON[index][numberOfStats].stat.name.replaceAll('-', ' '));
        data.push(myStatsJSON[index][numberOfStats].base_stat);
    }
    renderChart(chartDisplayPlace, labels, data);
}


function renderChart(displayPlace, labels, data) {
    new Chart(displayPlace, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Base Stats',
                axis: 'y',
                data: data,
                borderWidth: 1
            }]
        },
        options: {
            indexAxis: 'y',
            scales: {
                y: {
                    ticks: {
                        autoSkip: false
                    }
                }
            }
        }
    });
}


function searchPokemon() {
    const searchTerm = document.getElementById('inputField').value.trim().toLowerCase();
    const containerRef = document.getElementById("characterContainer");
    const loadMoreRef = document.getElementById("loadMore");
    const errorContainer = document.getElementById("errorContainer");
    errorContainer.style.display = "none";
    document.body.classList.remove("error-page");
    let pokemonFound = false;
    if (searchTerm.length > 0 && searchTerm.length < 3) {
        return alert('Please enter at least 3 characters to search.');
    }

    containerRef.innerHTML = '';
    visiblePokemonIndices = [];
    errorPageAndNoSearch(searchTerm, loadMoreRef, errorContainer,containerRef)
}
  

function errorPageAndNoSearch(searchTerm, loadMoreRef, errorContainer,containerRef,pokemonFound){
      if (searchTerm === '') {
        return noSearchResults(searchTerm, loadMoreRef, errorContainer, containerRef);
    }
    loadMoreRef.style.display = 'none';
    pokemonFound = renderSearchResults(searchTerm, containerRef);
    if (!pokemonFound) {
        noPokemonFound(errorContainer);
    }
}


function noSearchResults(searchTerm, loadMoreRef, errorContainer, containerRef) {
    if (searchTerm === '') {
        loadMoreRef.style.display = '';
        errorContainer.style.display = "none";
        for (let i = 0; i < myCharNames.length; i++) {
            visiblePokemonIndices.push(i);
            containerRef.innerHTML += renderPokemonCard(i);
        }
        return;
    }
    loadMoreRef.style.display = 'none';
}


function renderSearchResults(searchTerm, containerRef) {
    let pokemonFound = false;
    for (let i = 0; i < myCharNames.length; i++) {
        if (myCharNames[i].toLowerCase().includes(searchTerm)) {
            visiblePokemonIndices.push(i);
            containerRef.innerHTML += renderPokemonCard(i);
            pokemonFound = true;
        }
    }
    return pokemonFound;
}


function noPokemonFound(errorContainer) {
    errorContainer.style.display = "flex";
    document.body.classList.add("error-page");

}


async function showEvolutionChain(index) {
    const evolutionRef = document.getElementById('evolution');
    evolutionRef.innerHTML = '<p>Loading evolution chain...</p>';
    const evolutionsToCheck = await getEvolutionChain(index);
    const evolutionNames = [];
    const evolutionPokemon = [];
    getEvolutionNames(evolutionsToCheck, evolutionNames);
    await getEvolutionNamesImages(evolutionNames, evolutionPokemon);
    renderEvolution(evolutionPokemon, evolutionRef);
}


function getEvolutionNames(evolutionsToCheck, evolutionNames) {
    for (let i = 0; i < evolutionsToCheck.length; i++) {
        const currentEvolution = evolutionsToCheck[i];
        evolutionNames.push(currentEvolution.species.name);
        for (let j = 0; j < currentEvolution.evolves_to.length; j++) {
            evolutionsToCheck.push(currentEvolution.evolves_to[j]);
        }
    }
}


async function getEvolutionChain(index) {
    const pokemonResponse = await fetch(`https://pokeapi.co/api/v2/pokemon/${myCharNames[index]}`);
    const pokemon = await pokemonResponse.json();
    const speciesResponse = await fetch(pokemon.species.url);
    const species = await speciesResponse.json();
    const chainResponse = await fetch(species.evolution_chain.url);
    const chainData = await chainResponse.json();
    return [chainData.chain];
}


async function getEvolutionNamesImages(evolutionNames, evolutionPokemon) {
    for (let i = 0; i < evolutionNames.length; i++) {
        const name = evolutionNames[i];
        const detailsResponse = await fetch(`https://pokeapi.co/api/v2/pokemon/${name}`);
        const details = await detailsResponse.json();
        let image;
        if (details.sprites.versions['generation-vii']['lets-go-pikachu-lets-go-eevee'].front_default == null) {
            image = details.sprites.front_default;
        } else {
            image = details.sprites.versions['generation-vii']['lets-go-pikachu-lets-go-eevee'].front_default;
        }
        evolutionPokemon.push({ name: name, image: image });
    }
}


function renderEvolution(evolutionPokemon, evolutionRef) {
    let evolutionHtml = '<div class="evolutionChain">';
    for (let i = 0; i < evolutionPokemon.length; i++) {
        const pokemon = evolutionPokemon[i];
        evolutionHtml += `<div class="evolutionPokemon">
                            <img src="${pokemon.image}" alt="${pokemon.name}">
                        </div>`;
    }
    evolutionHtml += '</div>';
    evolutionRef.innerHTML = evolutionHtml;
}


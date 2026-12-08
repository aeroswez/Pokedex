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
let pokeMonUrl = `https://pokeapi.co/api/v2/pokemon?limit=${limitCount}&offset=${offsetCount}`;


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
    console.log("myCharactersJSON", myCharactersJSON);

}


async function loadMorePokeMon() {
    let buttonRef = document.getElementById("loadMoreButton");
    let overlayRef = document.getElementById("loadingOverlay");

    buttonRef.disabled = true;
    overlayRef.style.display = "flex";
    limitCount += 20;
    offsetCount += 20;

    await getPokeApiOffestLimit(offsetCount, limitCount);
    overlayRef.style.display = "none";
    buttonRef.disabled = false;
    buttonRef.scrollIntoView({ behavior: "instant", block: "center" });

}

async function getPokeImages(offsetCount) {

    let pokeImagesApiResponse = myCharactersJSON.results.map(callPokemonApi);

    let allDataResolved = await Promise.all(pokeImagesApiResponse);
    console.log("allDataResolved", allDataResolved);
    for (let i = 0; i < allDataResolved.length; i++) {
        if (allDataResolved[i].sprites.versions['generation-viii']['sword-shield'].front_default == null) {
            myImagesJSON.push(allDataResolved[i].sprites.front_default);
        } else {
            myImagesJSON.push(allDataResolved[i].sprites.versions['generation-viii']['sword-shield'].front_default);
        }
    }

    /*  for (offsetCount; offsetCount < limitCount; offsetCount++) {
         let pokeImagesApiResponse = await fetch(`https://pokeapi.co/api/v2/pokemon/${offsetCount + 1}`);
         let pokeimage = await pokeImagesApiResponse.json();
 
         if (pokeimage.sprites.versions['generation-viii']['sword-shield'].front_default == null) {
             myImagesJSON.push(pokeimage.sprites.front_default);
         } else {
             myImagesJSON.push(pokeimage.sprites.versions['generation-viii']['sword-shield'].front_default);
         }
 
         console.log("api is", pokeimage);
 
     } */
}


async function callPokemonApi(singledata) {
    let response = await fetch(singledata.url);
    return await response.json();
}


async function getPokeHeightWeight(offsetCount) {

    let pokeHeightApiResponse = myCharactersJSON.results.map(callPokemonApi);
    let pokeheightWeight = await Promise.all(pokeHeightApiResponse);

    for (offsetCount; offsetCount < limitCount; offsetCount++) {
        /* let pokeHeightApiResponse = await fetch(`https://pokeapi.co/api/v2/pokemon/${offsetCount + 1}`);
        let pokeheightWeight = await pokeHeightApiResponse.json();
        //myHeightJSON.push(pokeheightWeight.height);  
        //myWeightJSON.push(pokeheightWeight.weight);
 */

        myTypesJSON[offsetCount] = {
            "height": pokeheightWeight[offsetCount].height, "weight": pokeheightWeight[offsetCount].weight, "type1": pokeheightWeight[offsetCount].types[0].type.name,
            "url1": pokeheightWeight[offsetCount].types[0].type.url, "typeImage1": await getPokeTypeImage(pokeheightWeight[offsetCount].types[0].type.url),
        };

    };


}

async function getPokeTypeImage(typeUrl) {
    let pokeTypeApiResponse = await fetch(typeUrl);
    let pokeTypeImage = await pokeTypeApiResponse.json();
    return pokeTypeImage;
}

async function getPokeStats(offsetCount) {
    let pokeStatsApiResponse = myCharactersJSON.results.map(callPokemonApi);
    let pokeStats = await Promise.all(pokeStatsApiResponse);
    for (offsetCount; offsetCount < limitCount; offsetCount++) {
        /*  let pokeImagesApiResponse = await fetch(`https://pokeapi.co/api/v2/pokemon/${offsetCount + 1}`);
         let pokeimage = await pokeImagesApiResponse.json(); */

        myStatsJSON[offsetCount] = pokeStats[offsetCount].stats;
    }
}


function renderPokeCharacters(offsetCount) {
    let containerRef = document.getElementById("characterContainer");
    const errorContainer = document.getElementById("errorContainer");
    errorContainer.style.display = "none";
    for (offsetCount; offsetCount < myCharactersJSON.results.length; offsetCount++) {
        myCharNames.push(myCharactersJSON.results[offsetCount].name);
        containerRef.innerHTML += renderPokemonCard(offsetCount);
    }
}


function openImage(index, contentId = 'main') {
    activeContent = contentId;
    const dialogRef = document.getElementById("dialogContainer");
    dialogRef.innerHTML = renderDialog(index, contentId);
    const dialogElement = document.getElementById(`imageDialog${index}`);
    dialogElement.classList.add("image-dialog");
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
    dialogElement.showModal();
    if (contentId === 'stats') {
        showStats(index);
    } else if (contentId === 'evolution') {
        showEvolutionChain(index);
    }

}



function closeDialog(index) {
    const dialogRef = document.getElementById(`imageDialog${index}`);
    dialogRef.close();
}


function previousImage(index) {
    const contentId = activeContent;
    const dialogRef = document.getElementById(`imageDialog${index}`);
    dialogRef.close();
    const previousIndex = (index - 1 + myCharNames.length) % myCharNames.length;
    openImage(previousIndex, contentId);
}


function nextImage(index) {
    const contentId = activeContent;
    const dialogRef = document.getElementById(`imageDialog${index}`);
    dialogRef.close();
    const nextIndex = (index + 1) % myCharNames.length;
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
    const inputField = document.getElementById('inputField');
    const searchTerm = inputField.value.trim().toLowerCase();
    const containerRef = document.getElementById("characterContainer");
    const loadMoreRef = document.getElementById("loadMore");
    const errorContainer = document.getElementById("errorContainer");

    errorContainer.style.display = "none";
    let pokemonFound = false;

    checkInputField(searchTerm);

    containerRef.innerHTML = '';

    noSearchResults(searchTerm, loadMoreRef, errorContainer, containerRef);

    loadMoreRef.style.display = 'none';

    for (let i = 0; i < myCharNames.length; i++) {
        if (myCharNames[i].toLowerCase().includes(searchTerm)) {
            containerRef.innerHTML += renderPokemonCard(i);
            pokemonFound = true;
        }

    }

    if (!pokemonFound) {
        errorContainer.style.display = "flex";
    }

}

function noSearchResults(searchTerm, loadMoreRef, errorContainer, containerRef) {
    if (searchTerm === '') {
        loadMoreRef.style.display = '';
        errorContainer.style.display = "none";
        for (let i = 0; i < myCharNames.length; i++) {
            containerRef.innerHTML += renderPokemonCard(i);
        }
        return;
    }

}

function checkInputField(searchTerm) {
     if (searchTerm.length > 0 && searchTerm.length < 3) {
        alert('Please enter at least 3 characters to search.');
        return;
    }

}



async function showEvolutionChain(index) {
    const evolutionRef = document.getElementById('evolution');
    evolutionRef.innerHTML = '<p>Loading evolution chain...</p>';


    const pokemonResponse = await fetch(`https://pokeapi.co/api/v2/pokemon/${myCharNames[index]}`);
    const pokemon = await pokemonResponse.json();
    const speciesResponse = await fetch(pokemon.species.url);
    const species = await speciesResponse.json();
    const chainResponse = await fetch(species.evolution_chain.url);
    const chainData = await chainResponse.json();
    const evolutionsToCheck = [chainData.chain];
    const evolutionNames = [];

    while (evolutionsToCheck.length > 0) {
        const currentEvolution = evolutionsToCheck.shift();
        evolutionNames.push(currentEvolution.species.name);
        for (let i = 0; i < currentEvolution.evolves_to.length; i++) {
            evolutionsToCheck.push(currentEvolution.evolves_to[i]);
        }
    }

    const evolutionPokemon = [];
    for (let i = 0; i < evolutionNames.length; i++) {
        const name = evolutionNames[i];
        const detailsResponse = await fetch(
            `https://pokeapi.co/api/v2/pokemon/${name}`
        );
        if (!detailsResponse.ok) {
            throw new Error(`Could not load the image for ${name}.`);
        }
        const details = await detailsResponse.json();

        let image = details.sprites.front_default;
        const artwork = details.sprites.other
            && details.sprites.other['official-artwork'];
        if (artwork && artwork.front_default) {
            image = artwork.front_default;
        }

        evolutionPokemon.push({ name: name, image: image });
    }

    let evolutionHtml = '<div class="evolutionChain">';
    for (let i = 0; i < evolutionPokemon.length; i++) {
        const pokemon = evolutionPokemon[i];
        evolutionHtml += `
                <div class="evolutionPokemon">
                    <img src="${pokemon.image}" alt="${pokemon.name}">
                </div>
            `;
    }
    evolutionHtml += '</div>';
    evolutionRef.innerHTML = evolutionHtml;
}


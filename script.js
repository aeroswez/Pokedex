let myCharactersJSON = [];
let limitCount = 20;
let offsetCount =0;
let myImagesJSON = [];
let myCharNames=[];
let myHeightJSON = [];
let myWeightJSON = [];
let myTypesJSON = {};
let myStatsJSON = {};
let activeContent = 'main';


async function getPokeApi() {
    let pokeApiResponse = await fetch(`https://pokeapi.co/api/v2/pokemon?limit=${limitCount}&offset=${offsetCount}`);
    myCharactersJSON = await pokeApiResponse.json();
    await getPokeImages(offsetCount);
    await getPokeHeightWeight(offsetCount);
    await getPokeStats(offsetCount);
    renderPokeCharacters(offsetCount);
   
   
}

 async function getPokeImages(offsetCount) {

    for(offsetCount; offsetCount < limitCount ; offsetCount++  ){
    let pokeImagesApiResponse = await fetch(`https://pokeapi.co/api/v2/pokemon/${offsetCount+1}`);
    let pokeimage = await pokeImagesApiResponse.json();
    
    //myImagesJSON.push(pokeimage.sprites.front_default);
    if(pokeimage.sprites.versions['generation-viii']['sword-shield'].front_default == null){
        myImagesJSON.push(pokeimage.sprites.front_default);
    }else{ 
    myImagesJSON.push(pokeimage.sprites.versions['generation-viii']['sword-shield'].front_default);
    }

   console.log("api is" , pokeimage);
    
}
 } 

 async function getPokeHeightWeight(offsetCount) {

    for(offsetCount; offsetCount < limitCount ; offsetCount++  ){
    let pokeHeightApiResponse = await fetch(`https://pokeapi.co/api/v2/pokemon/${offsetCount+1}`);
    let pokeheightWeight = await pokeHeightApiResponse.json();
    //myHeightJSON.push(pokeheightWeight.height);  
    //myWeightJSON.push(pokeheightWeight.weight);
   
    
    myTypesJSON[offsetCount] = {"height": pokeheightWeight.height, "weight": pokeheightWeight.weight, "type1": pokeheightWeight.types[0].type.name,
                                "url1": pokeheightWeight.types[0].type.url, "typeImage1": await getPokeTypeImage(pokeheightWeight.types[0].type.url),
                                };
         
        
    };


    //sprites['generation-viii']['sword-shield'].symbol_icon


}

async function getPokeTypeImage(typeUrl) {
    let pokeTypeApiResponse = await fetch(typeUrl);
    let pokeTypeImage = await pokeTypeApiResponse.json();
    return pokeTypeImage;
}

  async function getPokeStats(offsetCount) {
     for(offsetCount; offsetCount < limitCount ; offsetCount++  ){
    let pokeImagesApiResponse = await fetch(`https://pokeapi.co/api/v2/pokemon/${offsetCount+1}`);
    let pokeimage = await pokeImagesApiResponse.json();
    console.log("stats length is", pokeimage.stats.length);
    myStatsJSON[offsetCount] =  pokeimage.stats;
    
     }

    

  
} 


  


function renderPokemonCard(index) {
    return `<div class="showDetails">
                <div class="showCharacters">
                    <p>#${index + 1}</p>
                    <h5>${myCharNames[index]}</h5>
                </div>
                <div class="showImage">
                    <img src="${myImagesJSON[index]}" onclick="openImage(${index})">
                </div>
                <div class="showType">
                    <img src="${myTypesJSON[index].typeImage1.sprites['generation-viii']['sword-shield'].symbol_icon}" alt="${myTypesJSON[index].type1}">
                </div>
            </div>`;
}

function renderPokeCharacters(offsetCount){
    let containerRef = document.getElementById("characterContainer");
     const errorContainer = document.getElementById("errorContainer");
    errorContainer.style.display = "none";

    for(offsetCount ; offsetCount < myCharactersJSON.results.length; offsetCount++){
        console.log("offset count is:", offsetCount);
        myCharNames.push(myCharactersJSON.results[offsetCount].name);
        containerRef.innerHTML += renderPokemonCard(offsetCount);
    }
                                 }

        console.log(myCharNames);
        


async function loadMorePokeMon() {
    let buttonRef= document.getElementById("loadMoreButton");
    let overlayRef = document.getElementById("loadingOverlay");

    buttonRef.disabled = true;
    overlayRef.style.display = "flex";

        limitCount += 20;
        offsetCount += 20;
        let morePokeApiResponse = await fetch(`https://pokeapi.co/api/v2/pokemon?limit=${limitCount}&offset=${offsetCount}`);
        myCharactersJSON = await morePokeApiResponse.json();
        await getPokeImages(offsetCount);
        await getPokeHeightWeight(offsetCount);
        await getPokeStats(offsetCount);
        renderPokeCharacters(offsetCount);
        overlayRef.style.display = "none";
        buttonRef.disabled = false;
    buttonRef.scrollIntoView({ behavior: "instant", block: "center" });
    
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


function renderDialog(index, contentId) {
    return `<dialog id="imageDialog${index}" tabindex="-1" aria-labelledby="dialogTitle" aria-describedby="dialogueDescription">
                            <header>
                            <div class="dialog-header">
                            <h3 id="dialogTitle">
                            ${myCharNames[index]}
                            </h3>
                            
                           <button type="button" aria-label="Close dialog" class="close-button" onclick="closeDialog(${index})">
                           
                           </button>
                            
                            </div>
                            </header>

                            <section>
                            <div class="dialog-content" id="dialogueDescription">
                            <img class="imageInDialog" src="${myImagesJSON[index]}">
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
                                 <p> Height: ${parseFloat((myTypesJSON[index].height)*0.1).toFixed(1)} meters </p>
                                <p> Weight: ${parseFloat((myTypesJSON[index].weight)*0.1).toFixed(1)} kg </p>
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
                            <button type="button" aria-label="Previous picture" class="footer-button-back" autofocus onclick="previousImage(${index})"></button>
                            <p> ${index + 1} / ${myCharNames.length}</p>
                            <button type="button" aria-label="Next picture" class="footer-button-next" onclick="nextImage(${index})"></button>
                            </div>
                            </footer>
                        </dialog>`;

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

function showStats(index){
     const ctx = document.getElementById('statsChart');
     let labels= [];
     let data= [];
     console.log("stats", myStatsJSON[index]);
   for(let numberOfStats=0 ; numberOfStats < myStatsJSON[index].length; numberOfStats++){

    labels.push(myStatsJSON[index][numberOfStats].stat.name.replaceAll('-', ' '));
    data.push(myStatsJSON[index][numberOfStats].base_stat);    
   }
  new Chart(ctx, {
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

    if (searchTerm.length > 0 && searchTerm.length < 3) {
        alert('Please enter at least 3 characters to search.');
        return;
    }

    containerRef.innerHTML = '';

    if (searchTerm === '') {
        loadMoreRef.style.display = '';
        errorContainer.style.display = "none";
        for (let i = 0; i < myCharNames.length; i++) {
            containerRef.innerHTML += renderPokemonCard(i);
        }
        return;
    }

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

async function showEvolutionChain(index) {
    const evolutionRef = document.getElementById('evolution');
    evolutionRef.innerHTML = '<p>Loading evolution chain...</p>';

    
        const pokemonResponse = await fetch(
            `https://pokeapi.co/api/v2/pokemon/${myCharNames[index]}`
        );
       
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


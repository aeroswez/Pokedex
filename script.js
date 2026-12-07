let myCharactersJSON = [];
let limitCount = 20;
let offsetCount =0;
let myImagesJSON = [];
let myCharNames=[];
let myHeightJSON = [];
let myWeightJSON = [];
let myTypesJSON = {};


async function getPokeApi() {
    let pokeApiResponse = await fetch(`https://pokeapi.co/api/v2/pokemon?limit=${limitCount}&offset=${offsetCount}`);
    myCharactersJSON = await pokeApiResponse.json();
    await getPokeImages(offsetCount);
    await getPokeHeightWeight(offsetCount);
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
    myHeightJSON.push(pokeheightWeight.height);  
    myWeightJSON.push(pokeheightWeight.weight);
   
    console.log("type is", pokeheightWeight.types[0].type.name);
    myTypesJSON[offsetCount] = {"height": pokeheightWeight.height, "weight": pokeheightWeight.weight, "type1": pokeheightWeight.types[0].type.name,
                                "url1": pokeheightWeight.types[0].type.url, "typeImage1": await getPokeTypeImage(pokeheightWeight.types[0].type.url),
                                };
         
        
    };


    //sprites['generation-viii']['sword-shield'].symbol_icon


}

async function getPokeTypeImage(typeUrl) {
    let pokeTypeApiResponse = await fetch(typeUrl);
    let pokeTypeImage = await pokeTypeApiResponse.json();
    console.log("type image is", pokeTypeImage);
    return pokeTypeImage;
}
 


function renderPokeCharacters(offsetCount){
    let containerRef = document.getElementById("characterContainer");


    for(offsetCount ; offsetCount < myCharactersJSON.results.length; offsetCount++){
        console.log("offset count is:", offsetCount);
        myCharNames.push(myCharactersJSON.results[offsetCount].name);
    containerRef.innerHTML += `<div class = "showDetails">
                                <div class= "showCharacters"> 
                                <p>#${offsetCount+1}</p>
                                <h5>${myCharactersJSON.results[offsetCount].name}</h5>
                                </div>
                                <div class = "showImage">
                                    <img src="${myImagesJSON[offsetCount]}" onclick="openImage(${offsetCount})">
                                </div>
                                <div class = "showType">
                                    <img src="${myTypesJSON[offsetCount].typeImage1.sprites['generation-viii']['sword-shield'].symbol_icon}" alt="${myTypesJSON[offsetCount].type1}">
                                </div>
                                </div>`;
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
        renderPokeCharacters(offsetCount);
        overlayRef.style.display = "none";
        buttonRef.disabled = false;
    buttonRef.scrollIntoView({ behavior: "instant", block: "center" });
    
}

function openImage(index) {
    const dialogRef = document.getElementById("dialogContainer");
    dialogRef.innerHTML = renderDialog(index);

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

}


function renderDialog(index) {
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
                            <ul>
                                <li><a href="#main" onclick="switchContent('main')">Main</a>
                                </li>
                                <li><a href="#stats" onclick="switchContent('stats')">Stats</a></li>
                                <li><a href="#evolution" onclick="switchContent('evolution')">Evolution Chain</a></li>
                                </ul>
                           
                            </div>
                            <div class="mainContent" id="main">
                                 <p> Height: ${parseFloat((myTypesJSON[index].height)*0.1).toFixed(1)} meters </p>
                                <p> Weight: ${parseFloat((myTypesJSON[index].weight)*0.1).toFixed(1)} kg </p>
                                <p> Type: ${myTypesJSON[index].type1} </p>
                            </div>

                            <div class="statsContent" id="stats" style="display: none;">
                                <p> Stats content goes here </p>
                            </div>

                            <div class="evolutionContent" id="evolution" style="display: none;">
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
    const dialogRef = document.getElementById(`imageDialog${index}`);
    dialogRef.close();
    const previousIndex = (index - 1 + myCharNames.length) % myCharNames.length;
    openImage(previousIndex);
}

function nextImage(index) {
    const dialogRef = document.getElementById(`imageDialog${index}`);
    dialogRef.close();
    const nextIndex = (index + 1) % myCharNames.length;
    openImage(nextIndex);
}

function switchContent(contentId) {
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
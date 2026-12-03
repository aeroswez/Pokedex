let myCharactersJSON = [];
let limitCount = 20;
let offsetCount =0;


async function getPokeApi() {
    let pokeApiResponse = await fetch(`https://pokeapi.co/api/v2/pokemon?limit=${limitCount}&offset=${offsetCount}`);
    myCharactersJSON = await pokeApiResponse.json();
    console.log(myCharactersJSON);
    renderPokeCharacters(offsetCount);
}

function renderPokeCharacters(offsetCount){
    let containerRef = document.getElementById("characterContainer");
    for(offsetCount ; offsetCount < myCharactersJSON.results.length; offsetCount++){
    containerRef.innerHTML += `<div class= "showCharacters"> 
                                <p>#${offsetCount+1}</p>
                                <h5>${myCharactersJSON.results[offsetCount].name}</h5>
                                </div>`
                                 }
}

async function loadMorePokeMon() {
    let containerRef = document.getElementById("characterContainer");
    let spinnerRef = document.getElementById("pokeBallSpinner");
    let buttonRef= document.getElementById("loadMoreButton");
    
    buttonRef.disabled= true;
    spinnerRef.style.display= "block";
    limitCount += 20;
    offsetCount += 20;
    let morePokeApiResponse = await fetch(`https://pokeapi.co/api/v2/pokemon?limit=${limitCount}&offset=${offsetCount}`);
    myCharactersJSON = await morePokeApiResponse.json();
    renderPokeCharacters(offsetCount);   
 
    spinnerRef.style.display= "none";
    buttonRef.disabled=false;
    buttonRef.scrollIntoView({ behavior: "smooth", block: "center" });
}
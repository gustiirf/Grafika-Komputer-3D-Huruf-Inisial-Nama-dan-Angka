// IOHandler.js

var freeze = false;

function onKeydown(event){
    if(event.keyCode == 32){ // Tombol Spasi
        freeze = !freeze; // Toggle freeze status
    }
}

document.addEventListener('keydown', onKeydown, false);
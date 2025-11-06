'use strict';

import { wordleWords } from "./wordle-list.js";
import { fullList } from "./full-list.js";

// globals - state of the game
const state = {
    wordleWord: [],
    currentGuess: [],
    currentTile: 1,
    rowNum: 1
};

console.log(state);

(function () {
    createTiles();
    createKeys();
    chooseWord();
})();

//Create the tile grid
function createTiles() {
    let html = '';

    // creates 6 rows
    for (let i = 1; i <= 6; i++) {
        html += `<div id="row-${i}">\n`;

        // creates 5 tiles
        for (let j = 1; j <= 5; j++) {
            html += `\t<div class="tile" data-tile="${j}"></div>\n`;
        }

        html += `</div>\n`;
    }

    document.querySelector('#tiles').insertAdjacentHTML('afterbegin', html);
}


// Creates three rows of keyboard keys as interface elements

function createKeys() {
    const qwerty = [
        ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
        ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
        [
            'ENTER',
            'Z',
            'X',
            'C',
            'V',
            'B',
            'N',
            'M',
            `<span class="material-symbols-outlined">backspace</span>`,
        ],
    ];

    // create interface keyboard
    let html = '';

    for (const row of qwerty) {
        html += `<div id='row-${qwerty.indexOf(row)}'>\n`;
        for (const key of row) {
            if (key == 'ENTER') {
                html += `\t<div id="Enter" class="key enter">${key}</div>\n`;
            } else if (key.length > 5) {
                html += `\t<div id="BackSpace" class="key">${key}</div>\n`;
            } else {
                html += `\t<div id="${key.toLowerCase()}" class="key">${key}</div>\n`;
            }
        }
        html += '</div>\n';
    }

    document.querySelector('#keys').insertAdjacentHTML('afterbegin', html);
}

// Handles when a user's keyboard is clicked
window.addEventListener('keydown', (event) => {
    // many ways to accomplish this, here is one
    let regex = /^[a-zA-Z]+$/;
    if (event.key === 'Escape') {
        console.log('ESCAPE KEY:', event.key);
    } else if (event.key === 'Enter') {
        console.log('ENTER KEY:', event.key);
        checkGuess();
    } else if (event.key === 'Backspace') {
        console.log('BACKSPACE KEY:', event.key);
        deleteTile();
    } else if (
        regex.test(event.key) &&
        event.key != 'Shift' &&
        event.key != 'Alt' &&
        event.key != 'Meta' &&
        event.key != 'Tab' &&
        event.key != 'Control' &&
        event.key != 'CapsLock' &&
        !event.key.includes('Arrow')
    ) {
        console.log('ALPHABET KEY:', event.key);
        buildGuess(event.key);
    } else {
        console.log('not a valid key');
    }
});

 //Handles when an interface key is clicked
function keyClicked(event) {
    let currentKey = event.target.closest('div').id;

    switch (currentKey) {
        case 'Enter':
            console.log('ENTER TILE:', currentKey);
            checkGuess();
            break;

        case 'BackSpace':
            console.log('BACKSPACE TILE:', currentKey);
            deleteTile();
            break;

        default:
            console.log('ALPHABET TILE:', event.currentTarget.id);
            buildGuess(currentKey);
            break;
    }
}

document.querySelectorAll('.key').forEach((key) => {
    key.addEventListener('click', keyClicked);
});

/**
 * Randomly chooses a word from the official wordle choices list
 * @returns {array} wordleWord (sets global)
 */
function chooseWord() {
    let index = Math.ceil(Math.random() * wordleWords.length);
    let word = wordleWords[index];
    state.wordleWord = word.split('');
    console.log("Wordle:", state.wordleWord);
}

/**
 * Creates an array of 5 letters = a guessed word
 * @param {string} letter
 */
function buildGuess(letter) {
    if (state.currentGuess.length < 5) {
        state.currentGuess.push(letter.toLowerCase());
        addTile(letter);
        console.log('After buildGuess:', state.currentGuess);
    }
    console.log(state.currentGuess);
}

/**
 * Updates a tile to add a letter to the interface when an interface key is selected
 * @param {string} letter
 */
function addTile(letter) {
    // first select the row, then select the tile from that selection
    let row = document.querySelector(`#row-${state.rowNum}`);
    let tile = row.querySelector(`[data-tile="${state.currentTile}"]`);
    // insert the letter into the tile
    tile.insertAdjacentHTML('afterbegin', letter.toUpperCase());
    // add syling to give the active tiles a thicker border
    tile.classList.add('active');
    // update the game logic to move our current tile to the right
    state.currentTile += 1;
}


function deleteTile() {
    if (state.currentGuess.length > 0) {
        // update program logic
        state.currentGuess.pop();
        state.currentTile -= 1;
        // update interface
        let row = document.querySelector(`#row-${state.rowNum}`);
        let tile = row.querySelector(`[data-tile="${state.currentTile}"]`);
        tile.textContent = '';
        tile.classList.remove('active');
        console.log(state.currentGuess, state.currentTile);
    }
}

function checkGuess() {
    let notice = document.querySelector('#notice');
    // Not enough letters in guess before hitting Enter
    if (state.currentGuess.length < 5) {
        notice.textContent = 'not enough letters';
        notice.classList.add('open');
        setTimeout(() => {
            notice.classList.remove('open');
        }, 1500);
    } else {
        if (isValid(state.currentGuess)) {
            console.log("Valid Guess Word", state.currentGuess);
            evaluateGuess();
        } else {
            console.log("Invalid Guess Word", state.currentGuess);
            notice.textContent = 'not a valid word';
            notice.classList.add('open');
            setTimeout(() => {
                notice.classList.remove('open');
            }, 1500);
        }
        // If the guess is 5-letters, then we want to validate the guess - use isValid(guess):   
        // If the guess is NOT valid, have a notice appear with the error "not a word"
        // If the guess is valid, THEN AND ONLY THEN do we want to evaluate the guess
    }
}

/**
 * Determines if the current guess is a word recognized as a guess by Wordle
 * @param {array} currentWord
 * @returns {string}
 */
function isValid(currentWord) {
    return fullList.find((word) => word == currentWord.join(''));
}

function evaluateGuess() {

    let guess = [...state.currentGuess];
    let answer = [...state.wordleWord];
    let results = ['absent', 'absent', 'absent', 'absent', 'absent',];

    for (let i = 0; i < 5; i++) {
        if (guess[i] === answer[i]) {
            results[i] = 'correct';
            answer[i] = null;
            guess[i] = null;
        }
    }

    for (let i = 0; i < 5; i++) {
        if (guess[i] !== null) {
            let found = answer.indexOf(guess[i])
            if (found !== -1) {
                results[i] = 'present';
                answer[found] = null
            }
        }
    }

    console.log('results:', results)

    let isCorrect = results.every(r => r === 'correct')
    updateTiles(results, isCorrect)
    nextRound(isCorrect)
}

/**
 * update after guessedword
 * @param {array} resultArray
 * @param {boolean} isCorrect
 */

function updateTiles(resultArray, isCorrect) {
    const row = document.querySelector(`#row-${state.rowNum}`);
    const tiles = row.querySelectorAll('.tile');

    // Learned this from Gemini
    tiles.forEach((tile, i) => {
        setTimeout(() => {
            tile.classList.add(`color-${resultArray[i]}`);
        }, i * 200);
    });

    // update keyboard colors
    resultArray.forEach((result, i) => {
        let letter = state.currentGuess[i].toLowerCase();
        let key = document.getElementById(letter);
        if (!key) return;

        if (result === 'correct') {
            key.classList.remove('key-present', 'key-absent');
            key.classList.add('key-correct');
        } else if (result === 'present' && !key.classList.contains('key-correct')) {
            key.classList.add('key-present');
        } else if (result === 'absent' &&
                  !key.classList.contains('key-correct') &&
                  !key.classList.contains('key-present')) {
            key.classList.add('key-absent');
        }
    });
}

/**
 * Sees if game is still running
 * @param {boolean} isCorrect
 */
function nextRound(isCorrect) {
    if (isCorrect) {
        openModal(`You guessed the word!<br><br>The word was <b>${state.wordleWord.join('').toUpperCase()}</b>`);
        freezeGame();
        return;
    }

    // if out of guesses (6 total)
    if (state.rowNum >= 6) {
        openModal(`Game Over!<br><br>The word was <b>${state.wordleWord.join('').toUpperCase()}</b>`);
        freezeGame();
        return;
    }

    // move to next row
    state.rowNum++;
    state.currentTile = 1;
    state.currentGuess = [];
}

function openModal(message) {
    const modalOuter = document.querySelector('.modal-outer');
    const modalInner = document.querySelector('.modal-inner');
    modalInner.innerHTML = `<p>${message}</p>`;
    modalOuter.classList.add('open');

    modalOuter.addEventListener('click', (e) => {
        if (e.target === modalOuter) closeModal();
    });

    window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeModal();
    });
}

function closeModal() {
    document.querySelector('.modal-outer').classList.remove('open');
}

function freezeGame() {
    // stop user input after game over
    window.removeEventListener('keydown', keyClicked);
    document.querySelectorAll('.key').forEach(k => {
        k.removeEventListener('click', keyClicked);
    });
}

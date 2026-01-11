let currentPlayer = "x";
let board = ["", "", "", "", "", "", "", "", "",]

const boardElement = document.getElementById("board");
const resetButton = document.getElementById("reset");
const resultsElement = document.getElementById("results");
const savedElement = document.querySelector(".saved");
const saveButton = document.querySelector("#save");

const winningConditions = [[0,1,2],[3,4,5],[6,7,8],[2,5,8],[1,4,7],[0,3,6],[0,4,8],[2,4,6]]

function completeBoardTemplate() { 
return `
<section class="completed" id="completed">
    <button class="cell"></button>
    <button class="cell"></button>
    <button class="cell"></button>
    <button class="cell"></button>
    <button class="cell"></button>
    <button class="cell"></button>
    <button class="cell"></button>
    <button class="cell"></button>
    <button class="cell"></button>
</section>`;
}

function checkWin() {
    for (let conditions of winningConditions) {
        const [a, b, c] = conditions;
        if (board[a] !== "" && board[a] === board[b] && board[b] === board[c]) {
            return currentPlayer
        }
    }

    if (board.every(cell => cell !== "")) {
        return "cat's game"
    }

    return false;
}

async function saveHandler() {
    const cells = document.querySelectorAll("#board .cell");

    if (board.includes(cell => cell !== "")) {
        const options = {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(board)
        };
        const res = await fetch("http://localhost:3000/boards", options);
        if (res.ok) {
            console.log(await res.json());
            renderHistory();
        }
    }
}

async function renderHistory () {
    const res = await fetch("http://localhost:3000/boards");
    if (res.ok) {
        const data = await res.json();
        savedElement.innerHTML = "";
        const html = data.map((board) => boardTemplate(board, true));
        savedElement.insertAdjacentHTML("afterbegin", html.join(""));
    }
}

function fillBoard(event) {
    let cell = event.target;
    if (cell.innerText == "") {
        const cells = document.querySelectorAll("#board .cell");
        const cellIndex = Array.from(cells).indexOf(cell);

        if (currentPlayer === "x") {
            cell.innerText = "x";
            board[cellIndex] = "x";
        } else {
            cell.innerText = "o"
            board[cellIndex] = "o";
        }

        const result = checkWin();
        if (result === "cat's game") {
            announcement = `<h2 class="announcement">Cat's game!</h2>`
            document.querySelector(".blue").insertAdjacentHTML("afterbegin", announcement)
        } else if (result) {
            announcement = `<h2 class="announcement">Player ${result} wins!</h2>`
            document.querySelector(".blue").insertAdjacentHTML("afterbegin", announcement)
        }

        if (currentPlayer === "x") {
            currentPlayer = "o"
        } else {
            currentPlayer = "x"
        } 
    } else return
}

function handleReset() {
    const cells = document.querySelectorAll("#board .cell");

    if (board.includes(cell => cell !== "")) {

        const completedBoard = completeBoardTemplate();
        resultsElement.insertAdjacentHTML("beforeend", completedBoard); 

        const newResultBoard = resultsElement.querySelector(".completed:last-of-type")
        const resultCells = newResultBoard.querySelectorAll(".cell");
        cells.forEach((cell,index) => {
            resultCells[index].innerText = cell.innerText;
        })
    }

    cells.forEach(cell => {
        cell.innerText = ""
    });

    const announcementElement = document.querySelector(".announcement");
    if (announcementElement) {
        announcementElement.remove();
    }
    
    board = ["", "", "", "", "", "", "", "", ""];
    currentPlayer = "x";
}

boardElement.addEventListener("click", fillBoard)
resetButton.addEventListener("click", handleReset)
saveButton.addEventListener("click", saveHandler)
renderHistory();
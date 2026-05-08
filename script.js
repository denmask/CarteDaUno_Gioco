// DATI MAZZO
const semi = ["♠️", "♥️", "♣️", "♦️"];
const valori = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"];

function creaMazzo() {
  let mazzo = [];
  for (let s of semi) {
    for (let v of valori) {
      mazzo.push({ valore: v, seme: s, codice: v + s });
    }
  }
  return mazzo;
}

function mescola(mazzo) {
  for (let i = mazzo.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [mazzo[i], mazzo[j]] = [mazzo[j], mazzo[i]];
  }
  return mazzo;
}

// STATO GIOCO
let gameState = {
  giocatori: ["nord", "est", "sud", "ovest"],
  mani: { nord: [], est: [], sud: [], ovest: [] },
  mazzo: [],
  scarto: [],
  turnoCorrente: "nord",
  partitaTerminata: false,
  vincitore: null,
  storicoVittorie: []
};

let chartInstance = null;

// UTILITY
function isCartaValida(carta, topScarto) {
  if (!topScarto) return true;
  return carta.seme === topScarto.seme || carta.valore === topScarto.valore;
}

function mostraMessaggio(msg, colore = "#333") {
  const msgDiv = document.getElementById("gameMessage");
  msgDiv.innerHTML = msg;
  msgDiv.style.background = "#fff3cd";
  setTimeout(() => {
    if (document.getElementById("gameMessage")) {
      msgDiv.style.background = "#fff3cd";
    }
  }, 2000);
}

// AGGIORNA UI
function aggiornaUI() {
  // Aggiorna mani
  for (let g of gameState.giocatori) {
    const container = document.getElementById(`hand${g.charAt(0).toUpperCase() + g.slice(1)}`);
    const mano = gameState.mani[g];
    if (container) {
      container.innerHTML = "";
      mano.forEach((carta, idx) => {
        const cardDiv = document.createElement("div");
        cardDiv.className = "card";
        cardDiv.innerHTML = `${carta.valore}${carta.seme}`;
        if (!gameState.partitaTerminata && g === gameState.turnoCorrente) {
          cardDiv.style.cursor = "pointer";
          cardDiv.onclick = () => giocaCarta(g, idx);
        } else {
          cardDiv.style.opacity = "0.6";
          cardDiv.style.cursor = "default";
        }
        container.appendChild(cardDiv);
      });
      document.getElementById(`count${g.charAt(0).toUpperCase() + g.slice(1)}`).innerText = mano.length;
    }
  }
  
  // Aggiorna scarto e mazzo
  const top = gameState.scarto[gameState.scarto.length - 1];
  document.getElementById("discardTop").innerHTML = top ? `${top.valore}${top.seme}` : "-";
  document.getElementById("deckCount").innerText = gameState.mazzo.length;
  document.getElementById("turnIndicator").innerHTML = `🎲 Turno: ${gameState.turnoCorrente.toUpperCase()}`;
  
  if (gameState.vincitore) {
    document.getElementById("gameMessage").innerHTML = `🏆 VINCITORE: ${gameState.vincitore.toUpperCase()} 🏆`;
  }
}

// INIZIA NUOVA PARTITA
function nuovaPartita() {
  let mazzo = creaMazzo();
  mazzo = mescola(mazzo);
  
  let mani = { nord: [], est: [], sud: [], ovest: [] };
  for (let i = 0; i < 28; i++) {
    let giocatore = gameState.giocatori[i % 4];
    mani[giocatore].push(mazzo.pop());
  }
  
  let scartoIniziale = mazzo.pop();
  if (!scartoIniziale) scartoIniziale = mani.nord[0];
  
  gameState.mani = mani;
  gameState.mazzo = mazzo;
  gameState.scarto = [scartoIniziale];
  gameState.turnoCorrente = "nord";
  gameState.partitaTerminata = false;
  gameState.vincitore = null;
  
  aggiornaUI();
  mostraMessaggio("🎮 Nuova partita! 7 carte a testa. Turno: Nord", "#2d6a4f");
}

// GIOCA CARTA
function giocaCarta(giocatore, indice) {
  if (gameState.partitaTerminata) {
    mostraMessaggio("Partita terminata! Usa 'Nuova partita'", "red");
    return false;
  }
  if (giocatore !== gameState.turnoCorrente) {
    mostraMessaggio(`Non è il turno di ${giocatore.toUpperCase()}!`, "red");
    return false;
  }
  
  const mano = gameState.mani[giocatore];
  const carta = mano[indice];
  const topScarto = gameState.scarto[gameState.scarto.length - 1];
  
  if (!isCartaValida(carta, topScarto)) {
    mostraMessaggio(`❌ Carta non valida! Devi giocare ${topScarto.seme} o ${topScarto.valore}`, "red");
    return false;
  }
  
  // Gioca
  mano.splice(indice, 1);
  gameState.scarto.push(carta);
  
  // Vittoria?
  if (mano.length === 0) {
    gameState.partitaTerminata = true;
    gameState.vincitore = giocatore;
    gameState.storicoVittorie.push(giocatore);
    aggiornaUI();
    mostraMessaggio(`🎉 VITTORIA! ${giocatore.toUpperCase()} ha finito le carte! 🎉`, "gold");
    return true;
  }
  
  // Passa turno
  const idxCorrente = gameState.giocatori.indexOf(giocatore);
  gameState.turnoCorrente = gameState.giocatori[(idxCorrente + 1) % 4];
  aggiornaUI();
  mostraMessaggio(`${giocatore.toUpperCase()} gioca ${carta.codice}. Turno: ${gameState.turnoCorrente.toUpperCase()}`, "green");
  return true;
}

// PESCA CARTA
function pescaCarta() {
  if (gameState.partitaTerminata) {
    mostraMessaggio("Partita finita, inizia una nuova!", "red");
    return;
  }
  
  if (gameState.mazzo.length === 0) {
    if (gameState.scarto.length <= 1) {
      mostraMessaggio("Nessuna carta disponibile! Premi 'Nuova partita'", "red");
      return;
    }
    const ultima = gameState.scarto.pop();
    gameState.mazzo = mescola([...gameState.scarto]);
    gameState.scarto = [ultima];
    mostraMessaggio("📦 Mazzo ricostruito dallo scarto!", "orange");
  }
  
  const carta = gameState.mazzo.pop();
  gameState.mani[gameState.turnoCorrente].push(carta);
  aggiornaUI();
  mostraMessaggio(`${gameState.turnoCorrente.toUpperCase()} pesca: ${carta.codice}`, "blue");
}

// PASSA TURNO (senza giocare)
function passaTurno() {
  if (gameState.partitaTerminata) return;
  const idx = gameState.giocatori.indexOf(gameState.turnoCorrente);
  gameState.turnoCorrente = gameState.giocatori[(idx + 1) % 4];
  aggiornaUI();
  mostraMessaggio(`⏭️ Turno passato a ${gameState.turnoCorrente.toUpperCase()}`, "gray");
}

// STATISTICHE CON CHART.JS
function mostraStatistiche() {
  if (!gameState.storicoVittorie.length) {
    alert("Nessuna partita completata. Gioca fino a una vittoria!");
    return;
  }
  
  const conteggi = { nord: 0, est: 0, sud: 0, ovest: 0 };
  gameState.storicoVittorie.forEach(v => conteggi[v]++);
  
  const panel = document.getElementById("chartPanel");
  panel.style.display = "block";
  
  const ctx = document.getElementById("statsChart").getContext("2d");
  if (chartInstance) chartInstance.destroy();
  
  chartInstance = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: ['Nord', 'Est', 'Sud', 'Ovest'],
      datasets: [{
        label: 'Vittorie',
        data: [conteggi.nord, conteggi.est, conteggi.sud, conteggi.ovest],
        backgroundColor: '#c81e1e',
        borderRadius: 8
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      plugins: {
        legend: { position: 'top' }
      }
    }
  });
}

// RESET COMPLETO
function resetCompleto() {
  nuovaPartita();
  if (chartInstance) {
    chartInstance.destroy();
    document.getElementById("chartPanel").style.display = "none";
  }
}

// EVENTI DOM
document.addEventListener("DOMContentLoaded", () => {
  nuovaPartita();
  
  const menu = document.getElementById("gameMenu");
  const resetBtn = document.getElementById("resetGameBtn");
  const drawBtn = document.getElementById("drawCardBtn");
  const skipBtn = document.getElementById("skipTurnBtn");
  const modal = document.getElementById("rulesModal");
  const closeModal = document.querySelector(".close-modal");
  const closeChartBtn = document.getElementById("closeChartBtn");
  
  menu.addEventListener("change", (e) => {
    if (e.target.value === "regolamento") {
      modal.style.display = "flex";
      e.target.value = "";
    } else if (e.target.value === "nuova") {
      resetCompleto();
      e.target.value = "";
    } else if (e.target.value === "statistiche") {
      mostraStatistiche();
      e.target.value = "";
    }
  });
  
  resetBtn.addEventListener("click", resetCompleto);
  drawBtn.addEventListener("click", pescaCarta);
  skipBtn.addEventListener("click", passaTurno);
  
  closeModal.onclick = () => modal.style.display = "none";
  window.onclick = (e) => { if (e.target === modal) modal.style.display = "none"; };
  closeChartBtn.onclick = () => {
    document.getElementById("chartPanel").style.display = "none";
    if (chartInstance) chartInstance.destroy();
  };
});
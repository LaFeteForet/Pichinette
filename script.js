/**************************
 * VARIABLES GLOBALES
 **************************/
let scores = {1: 0, 2: 0};
let tournamentPlayers = [];
let tournamentRounds = [];
let tournamentFinished = false; 
let winnerSelected = false;    

// Variables Pichinette + (Foot)
let selectedJ1 = null;
let selectedJ2 = null;
let scoreJ1 = 0;
let scoreJ2 = 0;
let matchTimer = null;
let timeLeft = 180; 
let bonusUsedJ1 = false;
let bonusUsedJ2 = false;

/**************************
 * GESTION DES SONS LOCAUX
 **************************/
const ambianceAudio = new Audio("./ambiance.mp3");
ambianceAudio.loop = true; 
ambianceAudio.volume = 0.4; 

const goalAudio = new Audio("./but.mp3");
goalAudio.volume = 1.0;

const teamNames = {
  argentine: "Argentine 🇦🇷",
  portugal: "Portugal 🇵🇹",
  france: "France 🇫🇷",
  bresil: "Brésil 🇧🇷"
};

/**************************
 * NAVIGATION
 **************************/
function goTo(id){
  document.querySelectorAll(".page").forEach(p => p.classList.remove("active"));
  document.getElementById(id).classList.add("active");
  if(id !== "compteurPoints" && id !== "modeJeux" && id !== "matchFoot" && id !== "selectionEquipes") {
    resetScore();
    resetFootSelection();
  }
}

/**************************
 * COMPTEUR DE POINTS CLASSIQUE
 **************************/
function add(team, val){
  scores[team] += val;
  if(scores[team] < 0) scores[team] = 0;
  updateScore(team);
}

function addInput(team){
  const val = parseInt(document.getElementById("input" + team).value);
  if(!isNaN(val)){
    scores[team] += val;
    updateScore(team);
    document.getElementById("input" + team).value = "";
  }
}

function updateScore(team){
  const el = document.getElementById("s" + team);
  if(el) el.textContent = scores[team];
}

function resetScore(){
  scores = {1: 0, 2: 0};
  ["s1", "s2"].forEach(id => {
    if(document.getElementById(id)) document.getElementById(id).textContent = "0";
  });
  ["input1", "input2"].forEach(id => {
    if(document.getElementById(id)) document.getElementById(id).value = "";
  });
  if(document.getElementById("winMsg")) document.getElementById("winMsg").textContent = "";
}

/**************************
 * MODE PICHINETTE + (FOOT)
 **************************/
function selectTeam(player, team) {
  if (player === 1) {
    if (team === selectedJ2) {
      alert("Cette équipe est déjà prise par le Joueur 2 !");
      return;
    }
    selectedJ1 = team;
    document.getElementById("textJ1").innerText = "Équipe : " + teamNames[team];
    highlightFlag(1, team);
  } else {
    if (team === selectedJ1) {
      alert("Cette équipe est déjà prise par le Joueur 1 !");
      return;
    }
    selectedJ2 = team;
    document.getElementById("textJ2").innerText = "Équipe : " + teamNames[team];
    highlightFlag(2, team);
  }

  if (selectedJ1 && selectedJ2) {
    document.getElementById("startMatchBtn").disabled = false;
  }
}

function highlightFlag(player, team) {
  const container = document.getElementById(player === 1 ? "flagsJ1" : "flagsJ2");
  const buttons = container.querySelectorAll(".flag-btn");
  buttons.forEach(btn => {
    const imgAlt = btn.querySelector("img").getAttribute("alt").toLowerCase();
    if (imgAlt === team || (team === 'bresil' && imgAlt === 'brésil')) {
      btn.classList.add("selected");
    } else {
      btn.classList.remove("selected");
    }
  });
}

function resetFootSelection() {
  selectedJ1 = null;
  selectedJ2 = null;
  scoreJ1 = 0;
  scoreJ2 = 0;
  bonusUsedJ1 = false;
  bonusUsedJ2 = false;
  timeLeft = 180;
  
  ambianceAudio.pause();
  ambianceAudio.currentTime = 0;
  
  if(matchTimer) clearInterval(matchTimer);
  
  if(document.getElementById("textJ1")) document.getElementById("textJ1").innerText = "Aucune équipe sélectionnée";
  if(document.getElementById("textJ2")) document.getElementById("textJ2").innerText = "Aucune équipe sélectionnée";
  if(document.getElementById("startMatchBtn")) document.getElementById("startMatchBtn").disabled = true;
  document.querySelectorAll(".flag-btn").forEach(btn => btn.classList.remove("selected"));
  
  if(document.getElementById("scoreMatchJ1")) document.getElementById("scoreMatchJ1").innerText = "0";
  if(document.getElementById("scoreMatchJ2")) document.getElementById("scoreMatchJ2").innerText = "0";
  if(document.getElementById("matchEndMsg")) document.getElementById("matchEndMsg").innerText = "";
  if(document.getElementById("timerDisplay")) document.getElementById("timerDisplay").innerText = "03:00";
}

function startMatch() {
  goTo("matchFoot");
  
  ambianceAudio.currentTime = 0;
  ambianceAudio.play().catch(e => console.log("Lancement audio d'ambiance restreint par le navigateur :", e));

  document.getElementById("nameMatchJ1").innerText = teamNames[selectedJ1];
  document.getElementById("nameMatchJ2").innerText = teamNames[selectedJ2];
  
  document.getElementById("bonusJ1").disabled = false;
  document.getElementById("bonusJ1").innerText = "🔴 Carton Rouge (Rejouer x2)";
  document.getElementById("bonusJ2").disabled = false;
  document.getElementById("bonusJ2").innerText = "🔴 Carton Rouge (Rejouer x2)";

  document.querySelectorAll(".btn-goal").forEach(b => b.disabled = false);

  timeLeft = 180;
  updateTimerDisplay();
  
  if(matchTimer) clearInterval(matchTimer);
  matchTimer = setInterval(() => {
    timeLeft--;
    updateTimerDisplay();
    if (timeLeft <= 0) {
      endMatch();
    }
  }, 1000);
}

function updateTimerDisplay() {
  let minutes = Math.floor(timeLeft / 60);
  let seconds = timeLeft % 60;
  document.getElementById("timerDisplay").innerText = 
    (minutes < 10 ? "0" : "") + minutes + ":" + (seconds < 10 ? "0" : "") + seconds;
}

function goal(player) {
  goalAudio.currentTime = 0;
  goalAudio.play().catch(e => console.log("Lecture audio du but bloquée ou impossible :", e));

  if (player === 1) {
    scoreJ1++;
    document.getElementById("scoreMatchJ1").innerText = scoreJ1;
  } else {
    scoreJ2++;
    document.getElementById("scoreMatchJ2").innerText = scoreJ2;
  }
}

function useBonus(player) {
  if (player === 1 && !bonusUsedJ1) {
    bonusUsedJ1 = true;
    document.getElementById("bonusJ1").disabled = true;
    document.getElementById("bonusJ1").innerText = "❌ Carton utilisé !";
    alert(teamNames[selectedJ1] + " utilise son Carton Rouge ! Vous pouvez jouer deux fois d'affilée !");
  } else if (player === 2 && !bonusUsedJ2) {
    bonusUsedJ2 = true;
    document.getElementById("bonusJ2").disabled = true;
    document.getElementById("bonusJ2").innerText = "❌ Carton utilisé !";
    alert(teamNames[selectedJ2] + " utilise son Carton Rouge ! Vous pouvez jouer deux fois d'affilée !");
  }
}

function endMatch() {
  clearInterval(matchTimer);
  document.querySelectorAll(".btn-goal").forEach(b => b.disabled = true);
  ambianceAudio.pause();

  let winMsg = "";
  if (scoreJ1 > scoreJ2) {
    winMsg = "🏆 Victoire de " + teamNames[selectedJ1] + " !";
  } else if (scoreJ2 > scoreJ1) {
    winMsg = "🏆 Victoire de " + teamNames[selectedJ2] + " !";
  } else {
    winMsg = "🤝 Match nul !";
  }
  document.getElementById("matchEndMsg").innerText = winMsg;
}

function leaveMatchSelection() {
  resetFootSelection();
  goTo("modeJeux");
}

function leaveMatch() {
  resetFootSelection();
  goTo("modeJeux");
}

/**************************
 * RULES PDF
 **************************/
function openPDF(){
  window.open("regles.pdf", "_blank");
}

/**************************
 * TOURNAMENT
 **************************/
function startTournament(){
  tournamentPlayers = [];
  tournamentRounds = [];
  tournamentFinished = false;
  winnerSelected = false;

  let num = parseInt(prompt("Nombre de joueurs / équipes ? (3 à 8)"));
  if(isNaN(num) || num < 3 || num > 8){
    alert("Nombre invalide (3 à 8)");
    return;
  }

  for(let i = 0; i < num; i++){
    tournamentPlayers.push(prompt("Nom du joueur " + (i + 1)));
  }

  tournamentPlayers.sort(() => Math.random() - 0.5);

  if(tournamentPlayers.length % 2 === 1){
    const solo = tournamentPlayers.pop();
    tournamentPlayers.unshift(solo);
  }

  generateBracket(tournamentPlayers);
}

function generateBracket(players){
  goTo("tournament");
  tournamentRounds = [];
  let p = [...players];

  let firstRound = [];
  for(let i = 0; i < p.length; i += 2){
    firstRound.push([p[i], p[i+1] || ""]);
  }
  tournamentRounds.push(firstRound);

  let matches = firstRound.length;
  while(matches > 1){
    matches = Math.ceil(matches / 2);
    let round = [];
    for(let i = 0; i < matches; i++){
      round.push(["", ""]);
    }
    tournamentRounds.push(round);
  }

  renderBracket();
}

function renderBracket(){
  const container = document.getElementById("tournamentBracket");
  container.innerHTML = "";
  document.getElementById("tournamentWinner")?.remove();

  tournamentRounds.forEach((round, rIdx) => {
    const roundDiv = document.createElement("div");
    roundDiv.className = "round";

    round.forEach((match, mIdx) => {
      const matchDiv = document.createElement("div");
      matchDiv.className = "match";

      match.forEach((team, tIdx) => {
        const teamDiv = document.createElement("div");
        teamDiv.className = "team";
        teamDiv.textContent = team || "—";

        if(team && !tournamentFinished){
          teamDiv.style.cursor = "pointer";
          teamDiv.onclick = () => selectWinner(rIdx, mIdx, tIdx);
        }

        matchDiv.appendChild(teamDiv);
      });

      roundDiv.appendChild(matchDiv);
    });

    container.appendChild(roundDiv);
  });
}

function selectWinner(roundIdx, matchIdx, teamIdx){
  if(winnerSelected) return; 
  const winner = tournamentRounds[roundIdx][matchIdx][teamIdx];
  if(!winner) return;

  const nextRoundIdx = roundIdx + 1;

  if(nextRoundIdx >= tournamentRounds.length){
    tournamentFinished = true;
    winnerSelected = true;

    const winnerEl = document.createElement("p");
    winnerEl.id = "tournamentWinner";
    winnerEl.style.fontSize = "24px";
    winnerEl.style.color = "#2c3e50";
    winnerEl.style.fontWeight = "bold";
    winnerEl.textContent = "Victoire : " + winner;
    document.getElementById("tournament").appendChild(winnerEl);
    return;
  }

  const nextMatchIdx = Math.floor(matchIdx / 2);
  const pos = matchIdx % 2;

  tournamentRounds[nextRoundIdx][nextMatchIdx][pos] = winner;
  renderBracket();
}
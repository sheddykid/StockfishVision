(()=>{
const lessons={
"kings-pawn":{title:"King’s Pawn Opening",description:"Begin with 1.e4. White claims central space; Black must choose a sound response.",white:[],black:["e4"]},
"vienna":{title:"Vienna Game",description:"The Vienna begins 1.e4 e5 2.Nc3. Study the best continuation for each side.",white:["e4","e5"],black:["e4","e5","Nc3"]},
"caro-kann":{title:"Caro-Kann Defence",description:"The Caro-Kann begins 1.e4 c6. Learn Black’s setup and White’s strongest continuation.",white:["e4","c6"],black:["e4"]},
"sicilian":{title:"Sicilian Defence",description:"The Sicilian begins 1.e4 c5, creating an asymmetrical fight for the centre.",white:["e4","c5"],black:["e4"]},
"kings-gambit":{title:"King’s Gambit",description:"After 1.e4 e5, White can offer the f-pawn with 2.f4.",white:["e4","e5"],black:["e4","e5","f4"]},
"queens-gambit":{title:"Queen’s Gambit",description:"The Queen’s Gambit starts 1.d4 d5 2.c4, challenging Black’s central pawn.",white:["d4","d5"],black:["d4","d5","c4"]},
"ruy-lopez":{title:"Ruy Lopez",description:"The Spanish opening follows 1.e4 e5 2.Nf3 Nc6 3.Bb5.",white:["e4","e5","Nf3","Nc6"],black:["e4","e5","Nf3","Nc6","Bb5"]},
"kings-indian":{title:"King’s Indian Defence",description:"A hypermodern defence built around ...Nf6, ...g6 and a kingside fianchetto.",white:["d4","Nf6","c4","g6"],black:["d4"]}
};
let observer;
function fenFor(moves){const game=new Chess();for(const move of moves){if(!game.move(move,{sloppy:true}))throw new Error("Invalid opening line: "+move);}return game.fen();}
function showBestMove(){
 const list=document.getElementById("top3-moves-list");
 const card=list&&list.querySelector('[data-rank="1"]');
 if(!card)return;
 const lines=card.innerText.split("\n").map(s=>s.trim()).filter(Boolean);
 const san=lines.find(s=>/^[KQRBN]?[a-h1-8x=+#-]+$/.test(s))||lines[1]||"Best move found";
 document.getElementById("opening-best-move").textContent=san;
}
function loadSide(side){
 const lesson=lessons[new URLSearchParams(location.search).get("opening")]||lessons["kings-pawn"];
 let fen;
 try{fen=fenFor(lesson[side]);}catch(error){document.getElementById("opening-best-move").textContent="Opening line unavailable";return;}
 document.getElementById("opening-white").classList.toggle("active",side==="white");
 document.getElementById("opening-black").classList.toggle("active",side==="black");
 document.getElementById("opening-turn-label").textContent=(side==="white"?"White":"Black")+" to move";
 document.getElementById("opening-best-move").textContent="Stockfish is analysing…";
 document.getElementById("opening-move-help").textContent="One best move for "+(side==="white"?"White":"Black")+" in the "+lesson.title+".";
 const input=document.getElementById("fen-pgn-input"),button=document.getElementById("btn-load-fen-pgn");
 if(input&&button){input.value=fen;button.click();}
}
document.addEventListener("DOMContentLoaded",()=>{
 const key=new URLSearchParams(location.search).get("opening")||"kings-pawn";
 const lesson=lessons[key]||lessons["kings-pawn"];
 document.getElementById("opening-lesson-title").textContent=lesson.title;
 document.getElementById("opening-lesson-description").textContent=lesson.description;
 document.getElementById("opening-white").addEventListener("click",()=>loadSide("white"));
 document.getElementById("opening-black").addEventListener("click",()=>loadSide("black"));
 const list=document.getElementById("top3-moves-list");
 if(list){observer=new MutationObserver(showBestMove);observer.observe(list,{childList:true,subtree:true,characterData:true});}
 loadSide("white");
});
})();
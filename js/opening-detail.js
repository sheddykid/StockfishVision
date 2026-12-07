(()=>{
const lessons=[{"slug":"kings-pawn","title":"King’s Pawn Opening","desc":"A classical open-game example beginning with 1.e4 e5 and rapid piece development.","moves":["e4","e5","Nf3","Nc6","Bc4","Bc5","d3","Nf6","Nc3","d6"],"notes":["Claims central space","Mirrors the central pawn","Develops and attacks e5","Develops and supports e5","Develops the bishop toward f7","Develops the bishop actively","Supports the centre","Develops and pressures e4","Develops another piece","Supports the centre and prepares development"]},{"slug":"vienna","title":"Vienna Game","desc":"Vienna Gambit main line: White builds an active centre while Black counters with ...d5.","moves":["e4","e5","Nc3","Nf6","f4","d5","fxe5","Nxe4","Nf3","Nc6"],"notes":["Claims the centre","Occupies the centre","Develops the queen’s knight","Develops and attacks e4","Offers the f-pawn to challenge e5","Strikes back in the centre","Captures the e5 pawn","Recaptures in the centre","Develops and attacks the knight on e4","Develops and supports the centre"]},{"slug":"caro-kann","title":"Caro-Kann Defence","desc":"Classical Variation: Black supports ...d5 with the c-pawn and develops the light-squared bishop before ...e6.","moves":["e4","c6","d4","d5","Nc3","dxe4","Nxe4","Bf5","Ng3","Bg6"],"notes":["Claims central space","Prepares ...d5","Builds a second central pawn","Challenges e4","Develops and supports e4","Captures the e4 pawn","Recaptures in the centre","Develops the bishop outside the pawn chain","Attacks the bishop","Retreats while preserving the bishop"]},{"slug":"sicilian","title":"Sicilian Defence","desc":"Najdorf Variation: Black creates an asymmetrical centre and prepares queenside expansion with ...a6.","moves":["e4","c5","Nf3","d6","d4","cxd4","Nxd4","Nf6","Nc3","a6"],"notes":["Claims central space","Challenges d4 from the flank","Prepares the central break d4","Supports the centre and opens the f8-bishop","Opens the centre","Exchanges the c-pawn for the d-pawn","Recaptures centrally","Develops and attacks e4","Develops and reinforces e4","Controls b5 and prepares ...b5"]},{"slug":"kings-gambit","title":"King’s Gambit","desc":"King’s Gambit Accepted: White sacrifices the f-pawn for rapid development and attacking chances.","moves":["e4","e5","f4","exf4","Nf3","g5","h4","g4","Ne5","Nf6"],"notes":["Claims the centre","Mirrors the central pawn","Offers the f-pawn to open lines","Accepts the gambit pawn","Develops and prepares to castle","Tries to hold the extra pawn","Challenges the g-pawn chain","Advances and attacks the knight","Moves the knight to an active central square","Develops and challenges the knight"]},{"slug":"queens-gambit","title":"Queen’s Gambit","desc":"Queen’s Gambit Declined: Black reinforces the d5-pawn and both sides develop toward the centre.","moves":["d4","d5","c4","e6","Nc3","Nf6","Bg5","Be7","e3","O-O"],"notes":["Claims central space","Mirrors the central pawn","Offers the c-pawn to challenge d5","Supports d5","Develops and adds pressure to d5","Develops and supports the centre","Pins the f6-knight","Develops and prepares to castle","Supports d4 and opens the bishop","Castles to safety"]},{"slug":"ruy-lopez","title":"Ruy Lopez","desc":"Morphy Defence, Closed Ruy Lopez setup: White develops with pressure on the c6-knight.","moves":["e4","e5","Nf3","Nc6","Bb5","a6","Ba4","Nf6","O-O","Be7"],"notes":["Claims the centre","Mirrors the central pawn","Attacks e5 and develops","Defends e5","Pins the knight defending e5","Challenges the bishop","Retreats while maintaining the pin","Develops and attacks e4","Secures the king","Develops and prepares to castle"]},{"slug":"kings-indian","title":"King’s Indian Defence","desc":"Classical setup: Black fianchettoes the bishop, challenges the centre and castles kingside.","moves":["d4","Nf6","c4","g6","Nc3","Bg7","e4","d6","Nf3","O-O"],"notes":["Claims central space","Develops and attacks e4","Controls more central space","Prepares the bishop fianchetto","Develops and supports the centre","Fianchettoes the bishop on the long diagonal","Builds a broad pawn centre","Supports the centre and opens the bishop","Develops and prepares to castle","Secures the king"]}];
let active=null;
let currentPly=-1;
const $=id=>document.getElementById(id);
function renderMoveList(){
 const host=$("opening-move-list");
 host.innerHTML=active.moves.reduce((html,san,i)=>{
  if(i%2===0)html+='<div class="opening-move-row"><span class="opening-move-number">'+(Math.floor(i/2)+1)+'.</span><button data-ply="'+i+'" class="opening-move-chip white">'+san+'</button>';
  else html+='<button data-ply="'+i+'" class="opening-move-chip black">'+san+'</button><span class="opening-move-note">'+active.notes[i]+'</span></div>';
  return html;
 },"");
 host.querySelectorAll("[data-ply]").forEach(btn=>btn.addEventListener("click",()=>goToPly(Number(btn.dataset.ply))));
}
function drawCurrentArrow(){
 const svg=$("arrows-svg");
 if(currentPly<0){svg.innerHTML="";$("opening-current-move").textContent="Starting position";$("opening-progress").textContent="0 / 10 moves shown";}
 else{
  const game=new Chess();let last=null;
  for(let i=0;i<=currentPly;i++)last=game.move(active.moves[i],{sloppy:true});
  if(!last){svg.innerHTML="";return;}
  const coord=sq=>{const file=sq.charCodeAt(0)-97,rank=Number(sq[1])-1;return{x:file*100+50,y:(7-rank)*100+50};};
  const from=coord(last.from),to=coord(last.to);
  svg.innerHTML='<defs><marker id="opening-arrow-head" markerWidth="8" markerHeight="8" refX="5" refY="3" orient="auto"><path d="M0,0 L0,6 L6,3 z" fill="#167A55"/></marker></defs><line x1="'+from.x+'" y1="'+from.y+'" x2="'+to.x+'" y2="'+to.y+'" stroke="#167A55" stroke-width="11" stroke-linecap="round" marker-end="url(#opening-arrow-head)" opacity=".9"/>';
  $("opening-current-move").textContent=(Math.floor(currentPly/2)+1)+(currentPly%2===0?". ":"… ")+active.moves[currentPly];
  $("opening-progress").textContent=(currentPly+1)+" / 10 moves shown";
 }
 document.querySelectorAll(".opening-move-chip").forEach(btn=>btn.classList.toggle("active",Number(btn.dataset.ply)===currentPly));
}
function goToPly(ply){
 if(!window.StockfishVisionOpening?.goToPly(ply))return;
 currentPly=window.StockfishVisionOpening.getPly();
 requestAnimationFrame(drawCurrentArrow);
}
document.addEventListener("DOMContentLoaded",()=>{
 const key=new URLSearchParams(location.search).get("opening")||"kings-pawn";
 active=lessons.find(x=>x.slug===key)||lessons[0];
 $("opening-lesson-title").textContent=active.title;
 $("opening-lesson-description").textContent=active.desc;
 $("opening-best-move").textContent="Opening line · 5 moves per side";
 $("opening-turn-label").textContent="Fixed study line";
 $("opening-move-help").textContent="These moves are selected for this opening lesson. Stockfish is not used here.";
 renderMoveList();
 const pgn='[Event "'+active.title+'"]\n[Site "StockfishVision"]\n[Result "*"]\n\n'+active.moves.map((m,i)=>i%2===0?(Math.floor(i/2)+1)+'. '+m:m).join(" ")+' *';
 if(!window.StockfishVisionOpening){$("opening-best-move").textContent="Board is still loading. Refresh this lesson.";return;}
 window.StockfishVisionOpening.loadPgn(pgn);
 ["btn-first","btn-prev","btn-next","btn-last"].forEach(id=>$(id).addEventListener("click",()=>{
  requestAnimationFrame(()=>{
   currentPly=window.StockfishVisionOpening.getPly();
   drawCurrentArrow();
  });
 }));
 currentPly=window.StockfishVisionOpening.getPly();
 drawCurrentArrow();
});
})();
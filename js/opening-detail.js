(()=>{
const lessons=[{"slug":"kings-pawn","title":"King’s Pawn Opening","desc":"A classical open-game example beginning with 1.e4 e5 and rapid piece development.","moves":["e4","e5","Nf3","Nc6","Bc4","Bc5","d3","Nf6","Nc3","d6"],"notes":["Claims central space","Mirrors the central pawn","Develops and attacks e5","Develops and supports e5","Develops the bishop toward f7","Develops the bishop actively","Supports the centre","Develops and pressures e4","Develops another piece","Supports the centre and prepares development"]},{"slug":"vienna","title":"Vienna Game","desc":"Vienna Gambit main line: White builds an active centre while Black counters with ...d5.","moves":["e4","e5","Nc3","Nf6","f4","d5","fxe5","Nxe4","Nf3","Nc6"],"notes":["Claims the centre","Occupies the centre","Develops the queen’s knight","Develops and attacks e4","Offers the f-pawn to challenge e5","Strikes back in the centre","Captures the e5 pawn","Recaptures in the centre","Develops and attacks the knight on e4","Develops and supports the centre"]},{"slug":"caro-kann","title":"Caro-Kann Defence","desc":"Classical Variation: Black supports ...d5 with the c-pawn and develops the light-squared bishop before ...e6.","moves":["e4","c6","d4","d5","Nc3","dxe4","Nxe4","Bf5","Ng3","Bg6"],"notes":["Claims central space","Prepares ...d5","Builds a second central pawn","Challenges e4","Develops and supports e4","Captures the e4 pawn","Recaptures in the centre","Develops the bishop outside the pawn chain","Attacks the bishop","Retreats while preserving the bishop"]},{"slug":"sicilian","title":"Sicilian Defence","desc":"Najdorf Variation: Black creates an asymmetrical centre and prepares queenside expansion with ...a6.","moves":["e4","c5","Nf3","d6","d4","cxd4","Nxd4","Nf6","Nc3","a6"],"notes":["Claims central space","Challenges d4 from the flank","Prepares the central break d4","Supports the centre and opens the f8-bishop","Opens the centre","Exchanges the c-pawn for the d-pawn","Recaptures centrally","Develops and attacks e4","Develops and reinforces e4","Controls b5 and prepares ...b5"]},{"slug":"kings-gambit","title":"King’s Gambit","desc":"King’s Gambit Accepted: White sacrifices the f-pawn for rapid development and attacking chances.","moves":["e4","e5","f4","exf4","Nf3","g5","h4","g4","Ne5","Nf6"],"notes":["Claims the centre","Mirrors the central pawn","Offers the f-pawn to open lines","Accepts the gambit pawn","Develops and prepares to castle","Tries to hold the extra pawn","Challenges the g-pawn chain","Advances and attacks the knight","Moves the knight to an active central square","Develops and challenges the knight"]},{"slug":"queens-gambit","title":"Queen’s Gambit","desc":"Queen’s Gambit Declined: Black reinforces the d5-pawn and both sides develop toward the centre.","moves":["d4","d5","c4","e6","Nc3","Nf6","Bg5","Be7","e3","O-O"],"notes":["Claims central space","Mirrors the central pawn","Offers the c-pawn to challenge d5","Supports d5","Develops and adds pressure to d5","Develops and supports the centre","Pins the f6-knight","Develops and prepares to castle","Supports d4 and opens the bishop","Castles to safety"]},{"slug":"ruy-lopez","title":"Ruy Lopez","desc":"Morphy Defence, Closed Ruy Lopez setup: White develops with pressure on the c6-knight.","moves":["e4","e5","Nf3","Nc6","Bb5","a6","Ba4","Nf6","O-O","Be7"],"notes":["Claims the centre","Mirrors the central pawn","Attacks e5 and develops","Defends e5","Pins the knight defending e5","Challenges the bishop","Retreats while maintaining the pin","Develops and attacks e4","Secures the king","Develops and prepares to castle"]},{"slug":"kings-indian","title":"King’s Indian Defence","desc":"Classical setup: Black fianchettoes the bishop, challenges the centre and castles kingside.","moves":["d4","Nf6","c4","g6","Nc3","Bg7","e4","d6","Nf3","O-O"],"notes":["Claims central space","Develops and attacks e4","Controls more central space","Prepares the bishop fianchetto","Develops and supports the centre","Fianchettoes the bishop on the long diagonal","Builds a broad pawn centre","Supports the centre and opens the bishop","Develops and prepares to castle","Secures the king"]}];
let active=null;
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
function goToPly(ply){
 const first=$("btn-first"),next=$("btn-next");
 first.click();
 for(let i=0;i<=ply;i++)next.click();
}
function updateMoveProgress(){
 const activeMove=document.querySelector("#move-history-scroll .bg-emerald-500\\/20");
 let ply=-1;
 if(activeMove){
  const text=activeMove.textContent.trim();
  const matches=active.moves.map((m,i)=>({m,i})).filter(x=>x.m===text);
  if(matches.length)ply=matches[matches.length-1].i;
 }
 const squares=[...document.querySelectorAll("#chessboard-grid .sq-last-move")].map(el=>el.dataset.square);
 const svg=$("arrows-svg");
 if(squares.length===2){
  const from=squares[0],to=squares[1];
  const coord=sq=>{const file=sq.charCodeAt(0)-97,rank=Number(sq[1])-1;return{x:file*100+50,y:(7-rank)*100+50};};
  const a=coord(from),b=coord(to);
  svg.innerHTML='<defs><marker id="opening-arrow-head" markerWidth="8" markerHeight="8" refX="5" refY="3" orient="auto"><path d="M0,0 L0,6 L6,3 z" fill="#167A55"/></marker></defs><line x1="'+a.x+'" y1="'+a.y+'" x2="'+b.x+'" y2="'+b.y+'" stroke="#167A55" stroke-width="11" stroke-linecap="round" marker-end="url(#opening-arrow-head)" opacity=".9"/>';
 }else svg.innerHTML="";
 $("opening-current-move").textContent=ply<0?"Starting position":(Math.floor(ply/2)+1)+(ply%2===0?". ":"… ")+active.moves[ply];
 $("opening-progress").textContent=Math.max(0,ply+1)+" / 10 moves shown";
 document.querySelectorAll(".opening-move-chip").forEach(btn=>btn.classList.toggle("active",Number(btn.dataset.ply)===ply));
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
 $("fen-pgn-input").value=pgn;
 $("btn-load-fen-pgn").click();
 const grid=$("chessboard-grid");
 new MutationObserver(updateMoveProgress).observe(grid,{subtree:true,childList:true,attributes:true,attributeFilter:["class"]});
 ["btn-first","btn-prev","btn-next","btn-last"].forEach(id=>$(id).addEventListener("click",()=>requestAnimationFrame(updateMoveProgress)));
 updateMoveProgress();
});
})();
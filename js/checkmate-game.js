(()=>{
const G={
 opera:{id:"opera-game",pattern:"Opera Mate",title:"The Opera Game",white:"Paul Morphy",black:"Duke of Brunswick & Count Isouard",event:"Paris, 1858",result:"1–0",source:"https://en.chessbase.com/newsroom/post/50-games-paul-morphy-simple-powerful-strong",description:"Morphy’s queen deflection clears the d-file for 17.Rd8#.",pgn:'[Event "The Opera Game"]\n[Site "Paris, France"]\n[Date "1858.??.??"]\n[White "Paul Morphy"]\n[Black "Duke of Brunswick and Count Isouard"]\n[Result "1-0"]\n\n1. e4 e5 2. Nf3 d6 3. d4 Bg4 4. dxe5 Bxf3 5. Qxf3 dxe5 6. Bc4 Nf6 7. Qb3 Qe7 8. Nc3 c6 9. Bg5 b5 10. Nxb5 cxb5 11. Bxb5+ Nbd7 12. O-O-O Rd8 13. Rxd7 Rxd7 14. Rd1 Qe6 15. Bxd7+ Nxd7 16. Qb8+ Nxb8 17. Rd8# 1-0'},
 schrufer:{id:"morphy-schrufer",pattern:"Smothered Mate",title:"Morphy vs Schrüfer",white:"Paul Morphy",black:"Franz Schrüfer",event:"Paris, 31 March 1859",result:"1–0",source:"https://dailychessmusings.com/2024/08/27/paul-morphy-and-the-art-of-checkmating/",description:"The king is boxed in by its own pieces before Morphy finishes with 24.Nd7#.",pgn:'[Event "August Ehrmann’s Dinner Party"]\n[Site "Paris, France"]\n[Date "1859.03.31"]\n[White "Paul Morphy"]\n[Black "Franz Schrüfer"]\n[Result "1-0"]\n\n1. e4 e5 2. Nf3 Nc6 3. Bc4 Nf6 4. d4 exd4 5. O-O Nxe4 6. Re1 d5 7. Bxd5 Qxd5 8. Nc3 Qh5 9. Nxe4 Be6 10. Neg5 Bb4 11. Rxe6+ fxe6 12. Nxe6 Qf7 13. Nfg5 Qe7 14. Qe2 Bd6 15. Nxg7+ Kd7 16. Qg4+ Kd8 17. Nf7+ Qxf7 18. Bg5+ Be7 19. Ne6+ Kc8 20. Nc5+ Kb8 21. Nd7+ Kc8 22. Nb6+ Kb8 23. Qc8+ Rxc8 24. Nd7# 1-0'}
};
const qs=new URLSearchParams(location.search),game=Object.values(G).find(g=>g.id===qs.get("game"));
const $=id=>document.getElementById(id);
if(!game){$("game-title").textContent="Game not found";$("replay-status").textContent="Return to the Checkmate Patterns page and choose a listed game.";return;}
const parsed=new Chess();if(!parsed.load_pgn(game.pgn)){ $("game-title").textContent="Could not load game";$("replay-status").textContent="The PGN could not be parsed.";return;}
const moves=parsed.history({verbose:true}),initialFen=new Chess().fen();
const positions=[new Chess()];moves.forEach(m=>{const n=new Chess(positions[positions.length-1].fen());n.move(m);positions.push(n);});
const startPly=Math.max(0,moves.length-11);let ply=startPly,view=new Chess(positions[ply].fen()),selected=null,targets=[],tryMode=false,attempt=null,revealedAttempt=false,worker=null,engineReady=false,engineLines=[],analysisFen="",analysisTimer=null;
const PIECE_SVGS = {
      wP: `<svg viewBox="0 0 45 45" class="chess-piece"><path d="M22.5 9c-2.21 0-4 1.79-4 4 0 .89.29 1.71.78 2.38C17.33 16.5 16 18.59 16 21c0 2.03.94 3.84 2.41 5.03-3 1.06-7.41 5.55-7.41 13.47h23c0-7.92-4.41-12.41-7.41-13.47 1.47-1.19 2.41-3 2.41-5.03 0-2.41-1.33-4.5-3.28-5.62.49-.67.78-1.49.78-2.38 0-2.21-1.79-4-4-4z" fill="#fff" stroke="#1e293b" stroke-width="1.8" stroke-linecap="round"/></svg>`,
      wR: `<svg viewBox="0 0 45 45" class="chess-piece"><g fill="#fff" stroke="#1e293b" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 39h27v-3H9v3zM12 36v-4h21v4H12zM11 14V9h4v2h5V9h5v2h5V9h4v5"/><path d="M34 14l-3 3H14l-3-3"/><path d="M31 17v12.5H14V17"/><path d="M31 29.5l1.5 2.5h-20l1.5-2.5"/><path d="M11 14h23" fill="none"/></g></svg>`,
      wN: `<svg viewBox="0 0 45 45" class="chess-piece"><g fill="none" stroke="#1e293b" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M 22,10 C 32.5,11 38.5,18 38,39 L 15,39 C 15,30 25,32.5 23,18" fill="#fff"/><path d="M 24,18 C 24.38,20.91 18.45,25.37 16,27 C 13,29 13.18,31.34 11,31 C 9.958,30.06 12.41,27.96 11,28 C 10,28 11.19,29.23 10,30 C 9,30 5.997,31 6,26 C 6,24 12,14 12,14 C 12,14 13.89,12.1 14,10.5 C 13.27,9.506 13.5,8.5 13.5,7.5 C 14.5,6.5 16.5,10 16.5,10 L 18.5,10 C 18.5,10 19.28,8.008 21,7 C 22,7 22,10 22,10" fill="#fff"/><path d="M 9.5 25.5 A 0.5 0.5 0 1 1 8.5,25.5 A 0.5 0.5 0 1 1 9.5 25.5 z" fill="#1e293b"/><path d="M 15 15.5 A 0.5 1.5 0 1 1 14,15.5 A 0.5 1.5 0 1 1 15 15.5 z" transform="matrix(0.866,0.5,-0.5,0.866,9.693,-5.173)" fill="#1e293b"/></g></svg>`,
      wB: `<svg viewBox="0 0 45 45" class="chess-piece"><g fill="none" stroke="#1e293b" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><g fill="#fff" stroke-linecap="butt"><path d="M9 36c3.39-.97 10.11.43 13.5-2 3.39 2.43 10.11 1.03 13.5 2 0 0 1.65.54 3 2-.68.97-1.65.99-3 .5-3.39-.97-10.11.46-13.5-1-3.39 1.46-10.11.03-13.5 1-1.35.49-2.32.47-3-.5 1.35-1.46 3-2 3-2z"/><path d="M15 32c2.5 2.5 12.5 2.5 15 0 .5-1.5 0-2 0-2 0-2.5-2.5-4-2.5-4 5.5-1.5 6-11.5-5-15.5-11 4-10.5 14-5 15.5 0 0-2.5 1.5-2.5 4 0 0-.5.5 0 2z"/><path d="M25 8a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0z"/></g><path d="M17.5 26h10M15 30h15m-7.5-14.5v5M20 18h5" stroke-linejoin="miter"/></g></svg>`,
      wQ: `<svg viewBox="0 0 45 45" class="chess-piece"><g fill="#fff" stroke="#1e293b" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M8 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0zM24.5 7.5a2 2 0 1 1-4 0 2 2 0 1 1 4 0zM41 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0zM16 8.5a2 2 0 1 1-4 0 2 2 0 1 1 4 0zM33 9a2 2 0 1 1-4 0 2 2 0 1 1 4 0z"/><path d="M9 26c8.5-1.5 21-1.5 27 0l2-12-7 11V11l-5.5 13.5-3-15-3 15-5.5-14V25L7 14l2 12z" stroke-linecap="butt"/><path d="M9 26c0 2 1.5 2 2.5 4 1 1.5 1 1 .5 3.5-1.5 1-1.5 2.5-1.5 2.5-1.5 1.5.5 2.5.5 2.5 6.5 1 16.5 1 23 0 0 0 1.5-1 0-2.5 0 0 .5-1.5-1-2.5-.5-2.5-.5-2 .5-3.5 1-2 2.5-2 2.5-4-8.5-1.5-18.5-1.5-27 0z" stroke-linecap="butt"/><path d="M11.5 30c3.5-1 18.5-1 22 0M12 33.5c6-1 15-1 21 0" fill="none"/></g></svg>`,
      wK: `<svg viewBox="0 0 45 45" class="chess-piece"><g fill="none" stroke="#1e293b" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M22.5 11.63V6M20 8h5" stroke-linejoin="miter"/><path d="M22.5 25s4.5-7.5 3-10.5c0 0-1-2.5-3-2.5s-3 2.5-3 2.5c-1.5 3 3 10.5 3 10.5" fill="#fff" stroke-linecap="butt" stroke-linejoin="miter"/><path d="M11.5 37c5.5 3.5 15.5 3.5 21 0v-7s9-4.5 6-10.5c-4-6.5-13.5-3.5-16 4V27v-3.5c-3.5-7.5-13-10.5-16-4-3 6 5 10 5 10V37z" fill="#fff"/><path d="M11.5 30c5.5-3 15.5-3 21 0m-21 3.5c5.5-3 15.5-3 21 0m-21 3.5c5.5-3 15.5-3 21 0"/></g></svg>`,
      bP: `<svg viewBox="0 0 45 45" class="chess-piece"><path d="M22.5 9c-2.21 0-4 1.79-4 4 0 .89.29 1.71.78 2.38C17.33 16.5 16 18.59 16 21c0 2.03.94 3.84 2.41 5.03-3 1.06-7.41 5.55-7.41 13.47h23c0-7.92-4.41-12.41-7.41-13.47 1.47-1.19 2.41-3 2.41-5.03 0-2.41-1.33-4.5-3.28-5.62.49-.67.78-1.49.78-2.38 0-2.21-1.79-4-4-4z" fill="#1e242d" stroke="#0b0e14" stroke-width="1.8" stroke-linecap="round"/></svg>`,
      bR: `<svg viewBox="0 0 45 45" class="chess-piece"><g fill="#1e242d" stroke="#0b0e14" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 39h27v-3H9v3zM12.5 32l1.5-2.5h17l1.5 2.5h-20zM12 36v-4h21v4H12z" stroke-linecap="butt"/><path d="M14 29.5v-13h17v13H14z" stroke-linecap="butt" stroke-linejoin="miter"/><path d="M14 16.5L11 14h23l-3 2.5H14zM11 14V9h4v2h5V9h5v2h5V9h4v5H11z" stroke-linecap="butt"/><path d="M12 35.5h21M13 31.5h19M14 29.5h17M14 16.5h17M11 14h23" fill="none" stroke="#94a3b8" stroke-width="1.1" stroke-linejoin="miter"/></g></svg>`,
      bN: `<svg viewBox="0 0 45 45" class="chess-piece"><g fill="none" stroke="#0b0e14" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M 22,10 C 32.5,11 38.5,18 38,39 L 15,39 C 15,30 25,32.5 23,18" fill="#1e242d"/><path d="M 24,18 C 24.38,20.91 18.45,25.37 16,27 C 13,29 13.18,31.34 11,31 C 9.958,30.06 12.41,27.96 11,28 C 10,28 11.19,29.23 10,30 C 9,30 5.997,31 6,26 C 6,24 12,14 12,14 C 12,14 13.89,12.1 14,10.5 C 13.27,9.506 13.5,8.5 13.5,7.5 C 14.5,6.5 16.5,10 16.5,10 L 18.5,10 C 18.5,10 19.28,8.008 21,7 C 22,7 22,10 22,10" fill="#1e242d"/><path d="M 9.5 25.5 A 0.5 0.5 0 1 1 8.5,25.5 A 0.5 0.5 0 1 1 9.5 25.5 z" fill="#cbd5e1" stroke="#cbd5e1"/><path d="M 15 15.5 A 0.5 1.5 0 1 1 14,15.5 A 0.5 1.5 0 1 1 15 15.5 z" transform="matrix(0.866,0.5,-0.5,0.866,9.693,-5.173)" fill="#cbd5e1" stroke="#cbd5e1"/><path d="M 24.55,10.4 L 24.1,11.85 L 24.6,12 C 27.75,13 30.25,14.49 32.5,18.75 C 34.75,23.01 35.75,29.06 35.25,39 L 35.2,39.5 L 37.45,39.5 L 37.5,39 C 38,28.94 36.62,22.15 34.25,17.66 C 31.88,13.17 28.46,11.02 25.06,10.5 L 24.55,10.4 z" fill="#94a3b8" stroke="none"/></g></svg>`,
      bB: `<svg viewBox="0 0 45 45" class="chess-piece"><g fill="none" stroke="#0b0e14" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><g fill="#1e242d" stroke-linecap="butt"><path d="M9 36c3.39-.97 10.11.43 13.5-2 3.39 2.43 10.11 1.03 13.5 2 0 0 1.65.54 3 2-.68.97-1.65.99-3 .5-3.39-.97-10.11.46-13.5-1-3.39 1.46-10.11.03-13.5 1-1.35.49-2.32.47-3-.5 1.35-1.46 3-2 3-2z"/><path d="M15 32c2.5 2.5 12.5 2.5 15 0 .5-1.5 0-2 0-2 0-2.5-2.5-4-2.5-4 5.5-1.5 6-11.5-5-15.5-11 4-10.5 14-5 15.5 0 0-2.5 1.5-2.5 4 0 0-.5.5 0 2z"/><path d="M25 8a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0z"/></g><path d="M17.5 26h10M15 30h15m-7.5-14.5v5M20 18h5" stroke="#cbd5e1" stroke-linejoin="miter"/></g></svg>`,
      bQ: `<svg viewBox="0 0 45 45" class="chess-piece"><g fill="#1e242d" stroke="#0b0e14" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><g stroke="none"><circle cx="6" cy="12" r="2.75"/><circle cx="14" cy="9" r="2.75"/><circle cx="22.5" cy="8" r="2.75"/><circle cx="31" cy="9" r="2.75"/><circle cx="39" cy="12" r="2.75"/></g><path d="M9 26c8.5-1.5 21-1.5 27 0l2.5-12.5L31 25l-.3-14.1-5.2 13.6-3-14.5-3 14.5-5.2-13.6L14 25 6.5 13.5 9 26z" stroke-linecap="butt"/><path d="M9 26c0 2 1.5 2 2.5 4 1 1.5 1 1 .5 3.5-1.5 1-1.5 2.5-1.5 2.5-1.5 1.5.5 2.5.5 2.5 6.5 1 16.5 1 23 0 0 0 1.5-1 0-2.5 0 0 .5-1.5-1-2.5-.5-2.5-.5-2 .5-3.5 1-2 2.5-2 2.5-4-8.5-1.5-18.5-1.5-27 0z" stroke-linecap="butt"/><path d="M11 38.5a35 35 1 0 0 23 0" fill="none" stroke-linecap="butt"/><path d="M11 29a35 35 1 0 1 23 0M12.5 31.5h20M11.5 34.5a35 35 1 0 0 22 0M10.5 37.5a35 35 1 0 0 24 0" fill="none" stroke="#94a3b8" stroke-width="1.2"/></g></svg>`,
      bK: `<svg viewBox="0 0 45 45" class="chess-piece"><g fill="none" stroke="#0b0e14" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M22.5 11.63V6" stroke-linejoin="miter"/><path d="M22.5 25s4.5-7.5 3-10.5c0 0-1-2.5-3-2.5s-3 2.5-3 2.5c-1.5 3 3 10.5 3 10.5" fill="#1e242d" stroke-linecap="butt" stroke-linejoin="miter"/><path d="M11.5 37c5.5 3.5 15.5 3.5 21 0v-7s9-4.5 6-10.5c-4-6.5-13.5-3.5-16 4V27v-3.5c-3.5-7.5-13-10.5-16-4-3 6 5 10 5 10V37z" fill="#1e242d"/><path d="M20 8h5" stroke-linejoin="miter"/><path d="M32 29.5s8.5-4 6.03-9.65C34.15 14 25 18 22.5 24.5l.01 2.1-.01-2.1C20 18 9.906 14 6.997 19.85c-2.497 5.65 4.853 9 4.853 9M11.5 30c5.5-3 15.5-3 21 0m-21 3.5c5.5-3 15.5-3 21 0m-21 3.5c5.5-3 15.5-3 21 0" stroke="#94a3b8" stroke-width="1.2"/></g></svg>`
    };

    // Famous Preset Positions for quick testing
function animateBoardMove(from,to){
 const source=$("chessboard-grid").querySelector('[data-square="'+from+'"]');
 if(!source)return;
 const sr=source.getBoundingClientRect(),start={x:sr.left+sr.width/2,y:sr.top+sr.height/2};
 renderBoard();
 if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const target=$("chessboard-grid").querySelector('[data-square="'+to+'"]');
 const piece=target&&target.querySelector('.chess-piece');
 if(!piece)return;
 const tr=target.getBoundingClientRect(),dx=start.x-(tr.left+tr.width/2),dy=start.y-(tr.top+tr.height/2);
 if(Math.abs(dx)+Math.abs(dy)<1)return;
 piece.animate([{transform:'translate('+dx+'px,'+dy+'px) scale(.96)'},{transform:'translate(0,0) scale(1)'}],{duration:260,easing:'cubic-bezier(.22,1,.36,1)'});
}
function renderBoard(){
 const board=view.board(),last=ply?moves[ply-1]:null;let html="";
 for(let r=0;r<8;r++)for(let c=0;c<8;c++){
  const sq=String.fromCharCode(97+c)+(8-r),piece=board[r][c],light=(r+c)%2===0;
  const isLast=last&&(last.from===sq||last.to===sq),isSelected=selected===sq,isChecked=view.in_check()&&piece&&piece.type==="k"&&piece.color===view.turn();
  const classes="board-square relative flex items-center justify-center cursor-pointer select-none "+(light?"sq-light":"sq-dark")+(isLast?" sq-last-move":"")+(isSelected?" sq-selected":"")+(isChecked?" sq-check":"");
  const coordColor=light?"text-[#5b728a]":"text-[#e8edf2]";
  const rankLabel=c===0?'<span class="absolute top-0.5 left-1 text-[10px] font-mono font-bold '+coordColor+' pointer-events-none">'+(8-r)+'</span>':"";
  const fileLabel=r===7?'<span class="absolute bottom-0.5 right-1 text-[10px] font-mono font-bold '+coordColor+' pointer-events-none">'+String.fromCharCode(97+c)+'</span>':"";
  const pieceHtml=piece?'<div class="w-full h-full flex items-center justify-center" draggable="false">'+PIECE_SVGS[piece.color+piece.type.toUpperCase()]+'</div>':"";
  const hint=targets.includes(sq)?(piece?'<div class="legal-capture-ring absolute"></div>':'<div class="legal-dot absolute"></div>'):"";
  html+='<div class="'+classes+'" data-square="'+sq+'">'+rankLabel+fileLabel+pieceHtml+hint+'</div>';
 }
 $("chessboard-grid").innerHTML=html;
 $("chessboard-grid").querySelectorAll("[data-square]").forEach(el=>el.addEventListener("click",()=>onSquare(el.dataset.square)));
 $("turn-label").textContent=view.game_over()?"Game finished":(view.turn()==="w"?"White":"Black")+" to move · "+(tryMode?"Try your move":"Historical replay");
 $("btn-prev").disabled=ply<=startPly;$("btn-next").disabled=ply>=moves.length||!!attempt;$("btn-reveal").disabled=!attempt;$("btn-cancel-try").disabled=!attempt;
 renderMoveList();
}
let jumpAnimationToken=0;
async function animateJumpToPly(target){
 const token=++jumpAnimationToken;target=Math.max(startPly,Math.min(moves.length,target));
 attempt=null;selected=null;targets=[];tryMode=false;$("btn-try").textContent="Enable attempt";
 while(ply!==target){
  if(token!==jumpAnimationToken)return;
  const previous=ply,next=previous+(target>previous?1:-1),move=next>previous?moves[previous]:moves[previous-1];
  ply=next;view=new Chess(positions[ply].fen());
  animateBoardMove(next>previous?move.from:move.to,next>previous?move.to:move.from);
  await new Promise(resolve=>setTimeout(resolve,275));
 }
 if(token!==jumpAnimationToken)return;
 $("try-result").textContent="Try mode is off. The original game remains unchanged.";
 $("move-score").textContent=ply===startPly?"Starting position: five full moves remain before the final mating move.":"Position after "+moves[ply-1].san+".";
 analyse();
}
function renderMoveList(){let html="";for(let i=0;i<moves.length;i+=2){html+='<div><span>'+(Math.floor(i/2)+1)+'.</span> <button data-ply="'+(i+1)+'" class="'+(ply===i+1?"current":"")+'">'+moves[i].san+'</button> '+(moves[i+1]?'<button data-ply="'+(i+2)+'" class="'+(ply===i+2?"current":"")+'">'+moves[i+1].san+'</button>':"")+'</div>';}$("move-list").innerHTML=html;$("move-list").querySelectorAll("button").forEach(b=>b.addEventListener("click",()=>{const n=Number(b.dataset.ply);if(n<startPly)return;animateJumpToPly(n);}));}
function onSquare(sq){if(!tryMode||attempt||ply>=moves.length)return;const piece=view.get(sq);if(!selected){if(piece&&piece.color===view.turn()){selected=sq;targets=view.moves({square:sq,verbose:true}).map(m=>m.to);renderBoard();}return;}
 let move=null;try{move=view.move({from:selected,to:sq,promotion:"q"});}catch(e){}if(!move&&piece&&piece.color===view.turn()){selected=sq;targets=view.moves({square:sq,verbose:true}).map(m=>m.to);renderBoard();return;}if(move){attempt={san:move.san,fen:view.fen(),move};selected=null;targets=[];$("try-result").textContent="Your move: "+move.san+". Stockfish is evaluating your position. Reveal the historical move when ready.";$("replay-status").textContent="Attempt recorded. The original historical line has not been changed.";animateBoardMove(move.from,move.to);analyse();}else{selected=null;targets=[];renderBoard();}}
function setPosition(n){const next=Math.max(startPly,Math.min(moves.length,n)),previous=ply;attempt=null;selected=null;targets=[];tryMode=false;$("btn-try").textContent="Enable attempt";$("try-result").textContent="Try mode is off. The original game remains unchanged.";const transition=Math.abs(next-previous)===1?(next>previous?moves[previous]:moves[previous-1]):null;ply=next;view=new Chess(positions[ply].fen());$("move-score").textContent=ply===startPly?"Starting position: five full moves remain before the final mating move.": "Position after "+moves[ply-1].san+".";if(transition)animateBoardMove(next>previous?transition.from:transition.to,next>previous?transition.to:transition.from);else renderBoard();analyse();}
function reveal(){if(!attempt)return;const actual=moves[ply],userMove=attempt.san;view=new Chess(positions[ply].fen());renderBoard();view=new Chess(positions[ply+1].fen());ply++;attempt=null;tryMode=false;$("btn-try").textContent="Enable attempt";$("try-result").innerHTML='<strong>Your move:</strong> '+userMove+' · <strong>Historical move:</strong> '+actual.san+'.';$("replay-status").textContent="Historical move revealed. Continue to follow the original score.";animateBoardMove(actual.from,actual.to);$("move-score").textContent="You played "+userMove+"; the recorded game continued with "+actual.san+".";analyse();}
function analyse(){
 const fen=view.fen();analysisFen=fen;engineLines=[];$("engine-lines").innerHTML='<div class="replay-topline">Analysing current position…</div>';
 if(worker&&engineReady){worker.postMessage("stop");worker.postMessage("setoption name MultiPV value 3");worker.postMessage("position fen "+fen);worker.postMessage("go depth 14");return;}
 clearTimeout(analysisTimer);analysisTimer=setTimeout(async()=>{if(analysisFen!==fen)return;try{const res=await fetch("https://chess-api.com/v1",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({fen,variants:3,depth:14})});if(!res.ok)throw new Error("Cloud analysis unavailable");const data=await res.json(),vs=Array.isArray(data)?data:(data.variants||(data.move?[data]:[]));const rows=vs.slice(0,3).map((v,i)=>{let san=v.san||"";const uci=(v.continuationArr&&v.continuationArr[0])||v.move||"";if(!san&&uci.length>=4){try{const tmp=new Chess(fen),m=tmp.move({from:uci.slice(0,2),to:uci.slice(2,4),promotion:uci[4]||"q"});if(m)san=m.san;}catch(e){}}return {san:san||uci,eval:typeof v.eval==="number"?v.eval:null,mate:v.mate||null};});if(analysisFen===fen)showLines(rows);}catch(e){if(analysisFen===fen)$("engine-lines").innerHTML='<div class="replay-topline">Stockfish analysis is temporarily unavailable. Historical replay still works.</div>'; }},350);
}
function showLines(rows){if(!rows.length){$("engine-lines").innerHTML='<div class="replay-topline">No engine lines returned for this position.</div>';return;}$("engine-lines").innerHTML=rows.map((x,i)=>'<div class="replay-engine-row"><strong>#'+(i+1)+' '+x.san+'</strong><span>'+(x.mate!==null?"Mate in "+x.mate:x.eval===null?"—":(x.eval>0?"+":"")+x.eval.toFixed(2))+'</span></div>').join("");}
function initEngine(){
 const src="https://cdnjs.cloudflare.com/ajax/libs/stockfish.js/10.0.2/stockfish.js";
 let workerUrl=null,fetchTimer=null,readyTimer=null,fallbackStarted=false;
 const cleanup=()=>{if(worker){try{worker.terminate();}catch(e){}worker=null;}if(workerUrl){URL.revokeObjectURL(workerUrl);workerUrl=null;}engineReady=false;};
 const fallback=()=>{if(fallbackStarted)return;fallbackStarted=true;clearTimeout(fetchTimer);clearTimeout(readyTimer);cleanup();$("engine-status").textContent="Using cloud Stockfish";analyse();};
 const controller=new AbortController();fetchTimer=setTimeout(()=>controller.abort(),15000);
 fetch(src,{signal:controller.signal}).then(r=>{if(!r.ok)throw Error("Stockfish CDN fetch failed");return r.text();}).then(code=>{
  clearTimeout(fetchTimer);fetchTimer=null;if(!code||code.length<1000)throw Error("Incomplete Stockfish engine response");
  workerUrl=URL.createObjectURL(new Blob([code],{type:"application/javascript"}));worker=new Worker(workerUrl);
  readyTimer=setTimeout(()=>{if(!engineReady)fallback();},12000);
  worker.onmessage=e=>{const line=String(e.data||"");
   if(line==="uciok"){worker.postMessage("setoption name MultiPV value 3");worker.postMessage("isready");if(workerUrl){URL.revokeObjectURL(workerUrl);workerUrl=null;}}
   else if(line==="readyok"){clearTimeout(readyTimer);engineReady=true;$("engine-status").textContent="Local Stockfish ready";analyse();}
   else if(line.startsWith("info ")&&line.includes(" pv ")){const t=line.split(/\s+/);let mp=1,cp=null,mate=null,pv=-1;for(let i=0;i<t.length;i++){if(t[i]==="multipv")mp=+t[i+1];if(t[i]==="score"&&t[i+1]==="cp")cp=+t[i+2];if(t[i]==="score"&&t[i+1]==="mate")mate=+t[i+2];if(t[i]==="pv"){pv=i+1;break;}}if(pv>0){const first=t[pv];try{const tmp=new Chess(analysisFen),m=tmp.move({from:first.slice(0,2),to:first.slice(2,4),promotion:first[4]||"q"});if(m){engineLines[mp-1]={san:m.san,eval:cp===null?null:cp/100,mate};if(engineLines[mp-1].eval!==null&&view.turn()==="b")engineLines[mp-1].eval*=-1;if(engineLines[mp-1].mate!==null&&view.turn()==="b")engineLines[mp-1].mate*=-1;showLines(engineLines.filter(Boolean));}}catch(err){}}}
  };
  worker.onerror=fallback;worker.onmessageerror=fallback;worker.postMessage("uci");
 }).catch(fallback);
}
function setup(){
 $("game-title").textContent=game.title;$("game-subtitle").textContent=game.description;
 $("game-meta").innerHTML=['Pattern: '+game.pattern,'Result: '+game.result,game.event].map(x=>'<span class="replay-chip">'+x+'</span>').join("");
 $("game-info").innerHTML='<div><strong>White:</strong> '+game.white+'</div><div><strong>Black:</strong> '+game.black+'</div><div><strong>Event / date:</strong> '+game.event+'</div><div><strong>Result:</strong> '+game.result+'</div><div><strong>Replay starts:</strong> Five full moves before the final checkmate</div>';
 $("game-source").href=game.source;
 $("btn-prev").addEventListener("click",()=>setPosition(ply-1));$("btn-next").addEventListener("click",()=>{if(ply<moves.length){setPosition(ply+1);$("move-score").textContent="Historical move: "+moves[ply-1].san;}});$("btn-restart").addEventListener("click",()=>setPosition(startPly));
 $("btn-try").addEventListener("click",()=>{tryMode=!tryMode;attempt=null;view=new Chess(positions[ply].fen());selected=null;targets=[];$("btn-try").textContent=tryMode?"Cancel try mode":"Enable attempt";$("try-result").textContent=tryMode?"Try mode enabled. Select a piece, then its destination square.":"Try mode is off.";renderBoard();});
 $("btn-cancel-try").addEventListener("click",()=>{attempt=null;view=new Chess(positions[ply].fen());selected=null;targets=[];$("try-result").textContent="Attempt cancelled. Try again or reveal the historical move.";$("btn-reveal").disabled=true;renderBoard();analyse();});
 $("btn-reveal").addEventListener("click",reveal);
 setPosition(startPly);$("replay-status").textContent="The board is set five full moves before the final checkmate. Use Next historical move to follow the score, or enable Try Before Reveal.";initEngine();
}
document.addEventListener("DOMContentLoaded",setup);
})();
(()=>{
const games={
 opera:{
  id:"opera-game",title:"The Opera Game",white:"Paul Morphy",black:"Duke of Brunswick & Count Isouard",event:"Paris, 1858",result:"1–0",pattern:"Opera Mate · Back-rank finish",
  description:"Morphy clears the d-file, sacrifices his queen to deflect the final defender, then finishes with 17.Rd8#.",
  source:"https://en.chessbase.com/newsroom/post/50-games-paul-morphy-simple-powerful-strong",
  pgn:'[Event "The Opera Game"]\n[Site "Paris, France"]\n[Date "1858.??.??"]\n[White "Paul Morphy"]\n[Black "Duke of Brunswick and Count Isouard"]\n[Result "1-0"]\n\n1. e4 e5 2. Nf3 d6 3. d4 Bg4 4. dxe5 Bxf3 5. Qxf3 dxe5 6. Bc4 Nf6 7. Qb3 Qe7 8. Nc3 c6 9. Bg5 b5 10. Nxb5 cxb5 11. Bxb5+ Nbd7 12. O-O-O Rd8 13. Rxd7 Rxd7 14. Rd1 Qe6 15. Bxd7+ Nxd7 16. Qb8+ Nxb8 17. Rd8# 1-0'
 },
 schrufer:{
  id:"morphy-schrufer",title:"Morphy vs Schrüfer",white:"Paul Morphy",black:"Franz Schrüfer",event:"August Ehrmann’s Dinner Party · Paris, 31 March 1859",result:"1–0",pattern:"Smothered Mate",
  description:"Morphy drives the king into a boxed-in position and finishes with 24.Nd7#, a classic smothered mate.",
  source:"https://dailychessmusings.com/2024/08/27/paul-morphy-and-the-art-of-checkmating/",
  pgn:'[Event "August Ehrmann’s Dinner Party"]\n[Site "Paris, France"]\n[Date "1859.03.31"]\n[White "Paul Morphy"]\n[Black "Franz Schrüfer"]\n[Result "1-0"]\n\n1. e4 e5 2. Nf3 Nc6 3. Bc4 Nf6 4. d4 exd4 5. O-O Nxe4 6. Re1 d5 7. Bxd5 Qxd5 8. Nc3 Qh5 9. Nxe4 Be6 10. Neg5 Bb4 11. Rxe6+ fxe6 12. Nxe6 Qf7 13. Nfg5 Qe7 14. Qe2 Bd6 15. Nxg7+ Kd7 16. Qg4+ Kd8 17. Nf7+ Qxf7 18. Bg5+ Be7 19. Ne6+ Kc8 20. Nc5+ Kb8 21. Nd7+ Kc8 22. Nb6+ Kb8 23. Qc8+ Rxc8 24. Nd7# 1-0'
 }
};
const patterns=[
 {id:"ladder-mate",name:"Ladder Mate",also:"Lawnmower Mate · Staircase Mate",level:"Beginner",description:"Two major pieces take turns checking while the other cuts off a rank or file, driving the king to the edge.",games:[]},
 {id:"opera-mate",name:"Opera Mate",also:"Morphy’s Opera finish",level:"Intermediate",description:"A coordinated attack opens the back rank; a queen deflection clears the route for the final rook mate.",games:["opera"]},
 {id:"smothered-mate",name:"Smothered Mate",also:"Knight mate",level:"Intermediate",description:"A knight delivers checkmate while the enemy king is completely boxed in by its own pieces.",games:["schrufer"]},
 {id:"back-rank-mate",name:"Back-Rank Mate",also:"Back-row mate",level:"Beginner",description:"A rook or queen mates along the home rank when the king’s own pawns or pieces prevent escape.",games:["opera"]},
 {id:"anastasias-mate",name:"Anastasia’s Mate",also:"Edge-file rook mate",level:"Advanced",description:"A rook or queen mates along an edge file, usually supported by a knight controlling escape squares.",games:[]},
 {id:"arabian-mate",name:"Arabian Mate",also:"Rook and knight mate",level:"Advanced",description:"A rook and knight coordinate near a corner: the rook gives mate while the knight covers the king’s escape squares.",games:[]},
 {id:"bodens-mate",name:"Boden’s Mate",also:"Crossing bishops",level:"Advanced",description:"Two bishops deliver a crossing-diagonal mate, often after the king’s own pieces restrict its flight squares.",games:[]},
 {id:"legals-mate",name:"Légal’s Mate",also:"Légal trap",level:"Intermediate",description:"A tactical mating pattern in which a player appears to leave the queen en prise but finishes with coordinated minor pieces.",games:[]},
 {id:"epaulette-mate",name:"Epaulette Mate",also:"Shoulder mate",level:"Advanced",description:"The king is trapped between two friendly pieces like epaulettes, allowing a queen or rook to deliver mate.",games:[]},
 {id:"fools-mate",name:"Fool’s Mate",also:"Fastest possible checkmate",level:"Beginner",description:"The shortest possible checkmate in chess, exploiting the weakened diagonal to the king.",games:[]}
];
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function render(){
 const host=document.getElementById("checkmate-pattern-list");if(!host)return;
 host.innerHTML=patterns.map(p=>{
  const examples=p.games.map(id=>{const g=games[id];return '<a class="cm-game-link" href="checkmate-game.html?pattern='+encodeURIComponent(p.id)+'&game='+encodeURIComponent(g.id)+'"><span><strong>'+escapeHtml(g.title)+'</strong><small>'+escapeHtml(g.white+' vs '+g.black)+' · '+escapeHtml(g.event)+'</small></span><span class="cm-open">Open replay →</span></a>';}).join("");
  return '<article class="cm-pattern-card"><div class="cm-pattern-top"><div><span class="cm-level">'+escapeHtml(p.level)+'</span><h3>'+escapeHtml(p.name)+'</h3><p class="cm-also">'+escapeHtml(p.also)+'</p></div><span class="cm-count">'+p.games.length+' verified '+(p.games.length===1?'game':'games')+'</span></div><p class="cm-description">'+escapeHtml(p.description)+'</p><details class="cm-examples"><summary>Notable games <span>＋</span></summary>'+(examples||'<p class="cm-empty">No complete, verifiable historical game has been added for this pattern yet. We’ll only list a game when its score and mating finish can be checked.</p>')+'</details></article>';
 }).join("");
}
document.addEventListener("DOMContentLoaded",render);
window.StockfishVisionCheckmates={patterns,games};
})();
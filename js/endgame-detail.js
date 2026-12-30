(()=>{
const lessons={
"rook-vs-king":{title:"King and Rook vs King",description:"Learn the basic technique: use your king and rook together to drive the lone king to the edge.",fen:"8/8/8/8/8/4k3/8/4K2R w - - 0 1"},
"queen-vs-king":{title:"King and Queen vs King",description:"Practise restricting the opposing king with the queen while bringing your king closer.",fen:"8/8/8/8/8/4k3/8/3QK3 w - - 0 1"},
"two-bishops-vs-king":{title:"King and Two Bishops vs King",description:"Coordinate both bishops and your king to force the lone king toward a corner.",fen:"8/8/8/8/8/2k5/8/2B1KB2 w - - 0 1"},
"pawn-vs-king":{title:"King and Pawn vs King",description:"Study the opposition, king activity, the rule of the square and pawn promotion.",fen:"8/8/8/4k3/4P3/4K3/8/8 w - - 0 1"},
"rook-pawn-vs-rook":{title:"Rook and Pawn vs Rook",description:"Explore rook activity, checking distance and defensive techniques in a rook endgame.",fen:"8/8/8/4k3/4P3/4K3/4R3/4r3 w - - 0 1"},
"knight-pawn-vs-king":{title:"Knight and Pawn vs King",description:"Practise using the king and knight to support a passed pawn toward promotion.",fen:"8/8/8/4k3/4P3/4K3/2N5/8 w - - 0 1"},
"rook-knight-vs-king":{title:"Rook and Knight vs King",description:"Coordinate the rook, knight and king to restrict the lone king and create mating threats.",fen:"8/8/8/3k4/8/8/2N5/4K2R w - - 0 1"},
"bishop-knight-vs-king":{title:"Bishop and Knight vs King",description:"Coordinate the bishop, knight and king to drive the defender toward the correct corner.",fen:"8/8/8/4k3/8/8/2N5/2B1K3 w - - 0 1"},

"opposite-bishops":{title:"Opposite-Coloured Bishops",description:"Study the drawing tendencies of opposite-coloured bishops and how both sides use their kings and pawns.",fen:"2b1k3/pp3ppp/8/3pP3/3P4/8/PP3PPP/2B1K3 w - - 0 1"},
"rook-two-pawns-vs-rook":{title:"Rook and Two Pawns vs Rook",description:"Practise rook activity, king support and creating a passed pawn in a rook ending.",fen:"r3k3/8/8/8/3P4/4P3/8/4K2R w - - 0 1"},
"queen-vs-rook":{title:"Queen vs Rook",description:"Study how the queen uses checks and threats against a rook while avoiding perpetual-check resources.",fen:"4k2r/8/8/8/8/8/8/3QK3 w - - 0 1"},
"rook-vs-bishop":{title:"Rook vs Bishop",description:"Explore the practical imbalance between a rook and bishop, including king activity and piece coordination.",fen:"2b1k3/8/8/8/8/8/8/4K2R w - - 0 1"},
"two-rooks-vs-rook":{title:"Two Rooks vs Rook",description:"Coordinate the two rooks to restrict the defending king and create decisive threats.",fen:"r3k3/8/8/8/8/8/8/R3KR2 w - - 0 1"},
"queen-pawn-vs-queen":{title:"Queen and Pawn vs Queen",description:"Study checking resources, king safety and the promotion threat in a queen ending.",fen:"4k3/8/8/4q3/4P3/8/8/3QK3 w - - 0 1"},
"knight-pawns-vs-knight":{title:"Knight and Pawns vs Knight",description:"Practise king activity, blockade squares and converting a pawn advantage in a minor-piece ending.",fen:"4k3/pp3ppp/8/3pP3/3P4/8/PP3PPP/2N1K1n1 w - - 0 1"}
};
document.addEventListener("DOMContentLoaded",()=>{
 const lesson=lessons[new URLSearchParams(location.search).get("endgame")]||lessons["rook-vs-king"];
 document.getElementById("endgame-lesson-title").textContent=lesson.title;
 document.getElementById("endgame-lesson-description").textContent=lesson.description;
 const input=document.getElementById("fen-pgn-input");
 if(input)input.value=lesson.fen;
 window.StockfishVisionEndgame={restart(){if(window.StockfishVisionOpening)window.StockfishVisionOpening.loadPgn(lesson.fen);}};
 if(window.StockfishVisionOpening)window.StockfishVisionOpening.loadPgn(lesson.fen);
 else if(input)document.getElementById("btn-load-fen-pgn")?.click();
});
})();

const practiceStartFen='rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
    const practiceItems={
      openings:[
        {title:"King’s Pawn Opening",detail:"Begin with 1.e4 and learn the main central ideas for both sides.",slug:"kings-pawn",kind:'opening'},
        {title:"Vienna Game",detail:"Study the Vienna move order after 1.e4 e5 2.Nc3.",slug:"vienna",kind:'opening'},
        {title:"Caro-Kann Defence",detail:"Explore the solid 1.e4 c6 structure and the best responses for both sides.",slug:"caro-kann",kind:'opening'},
        {title:"Sicilian Defence",detail:"Study the fighting 1.e4 c5 response and White’s best continuation.",slug:"sicilian",kind:'opening'},
        {title:"King’s Gambit",detail:"Explore 1.e4 e5 2.f4 and the tactical ideas behind the gambit.",slug:"kings-gambit",kind:'opening'},
        {title:"Queen’s Gambit",detail:"Study 1.d4 d5 2.c4 and the central tension it creates.",slug:"queens-gambit",kind:'opening'},
        {title:"Ruy Lopez",detail:"Learn the Spanish opening after 1.e4 e5 2.Nf3 Nc6 3.Bb5.",slug:"ruy-lopez",kind:'opening'},
        {title:"King’s Indian Defence",detail:"Explore Black’s kingside fianchetto setup against 1.d4.",slug:"kings-indian",kind:'opening'},
      ],
      endgames:[
        {title:'King and rook vs king',slug:'rook-vs-king',detail:'Learn the basic technique: use your king and rook together to drive the lone king to the edge.',fen:'8/8/8/8/8/4k3/8/4K2R w - - 0 1',side:'w',kind:'endgame'},
        {title:'King and queen vs king',slug:'queen-vs-king',detail:'Practise restricting the opposing king with the queen while bringing your king closer.',fen:'8/8/8/8/8/4k3/8/3QK3 w - - 0 1',side:'w',kind:'endgame'},
        {title:'King and two bishops vs king',slug:'two-bishops-vs-king',detail:'Coordinate both bishops and your king to force the lone king toward a corner.',fen:'8/8/8/8/8/2k5/8/2B1KB2 w - - 0 1',side:'w',kind:'endgame'},
        {title:'King and pawn vs king',slug:'pawn-vs-king',detail:'Study the opposition, king activity, the rule of the square and pawn promotion.',fen:'8/8/8/4k3/4P3/4K3/8/8 w - - 0 1',side:'w',kind:'endgame'},
        {title:'Rook and pawn vs rook',slug:'rook-pawn-vs-rook',detail:'Explore rook activity, checking distance and defensive techniques in a rook endgame.',fen:'8/8/8/4k3/4P3/4K3/4R3/4r3 w - - 0 1',side:'w',kind:'endgame'},
        {title:'Knight and pawn vs king',slug:'knight-pawn-vs-king',detail:'Practise using the king and knight to support a passed pawn toward promotion.',fen:'8/8/8/4k3/4P3/4K3/2N5/8 w - - 0 1',side:'w',kind:'endgame'},
        {title:'Rook and knight vs king',slug:'rook-knight-vs-king',detail:'Coordinate the rook, knight and king to restrict the lone king and create mating threats.',fen:'8/8/8/3k4/8/8/2N5/4K2R w - - 0 1',side:'w',kind:'endgame'},
        {title:'Bishop and knight vs king',slug:'bishop-knight-vs-king',detail:'A challenging forced-mate ending: coordinate the bishop, knight and king to drive the defender to the correct corner.',fen:'8/8/8/4k3/8/8/2N5/2B1K3 w - - 0 1',side:'w',kind:'endgame'},
        {title:'Opposite-coloured bishops',slug:'opposite-bishops',detail:'Understand why opposite-coloured bishops create drawing chances and how to use your king and pawns actively.',fen:'2b1k3/pp3ppp/8/3pP3/3P4/8/PP3PPP/2B1K3 w - - 0 1',side:'w',kind:'endgame'},
        {title:'Rook and two pawns vs rook',slug:'rook-two-pawns-vs-rook',detail:'Practise checking distance, king activity and creating a passed pawn in a rook ending.',fen:'r3k3/8/8/8/3P4/4P3/8/4K2R w - - 0 1',side:'w',kind:'endgame'},
        {title:'Queen vs rook',slug:'queen-vs-rook',detail:'Learn how the queen coordinates checks and threats to win against a lone rook without allowing perpetual checks.',fen:'4k2r/8/8/8/8/8/8/3QK3 w - - 0 1',side:'w',kind:'endgame'},
        {title:'Rook vs bishop',slug:'rook-vs-bishop',detail:'Explore the practical imbalance between a rook and bishop, including king activity and pawn targets.',fen:'2b1k3/8/8/8/8/8/8/4K2R w - - 0 1',side:'w',kind:'endgame'},
        {title:'Two rooks vs rook',slug:'two-rooks-vs-rook',detail:'Coordinate the rooks to restrict the defending king, create threats and simplify into a winning position.',fen:'r3k3/8/8/8/8/8/8/R3KR2 w - - 0 1',side:'w',kind:'endgame'},
        {title:'Queen and pawn vs queen',slug:'queen-pawn-vs-queen',detail:'Study checks, king safety and promotion threats in one of the most tactical queen endings.',fen:'4k3/8/8/4q3/4P3/8/8/3QK3 w - - 0 1',side:'w',kind:'endgame'},
        {title:'Knight and pawns vs knight',slug:'knight-pawns-vs-knight',detail:'Practise king activity, blockade squares and converting a material advantage in a minor-piece ending.',fen:'4k3/pp3ppp/8/3pP3/3P4/8/PP3PPP/2N1K1n1 w - - 0 1',side:'w',kind:'endgame'}
      ],
      checkmates:[
        {title:'Witty Alien vs Daniel Naroditsky · Chess.com (12 June 2025)',detail:'30-second online game. Witty Alien’s rook-and-queen attack finishes with 23.Qb7#. A verified example of a mating attack and back-rank restriction.',pgn:'1. e4 e5 2. d4 Nc6 3. d5 Nce7 4. h4 d6 5. h5 f5 6. Nc3 Nf6 7. h6 gxh6 8. Rxh6 Bxh6 9. Bxh6 Rg8 10. Be2 Ng4 11. Bxg4 Rxg4 12. Nf3 Rg6 13. Be3 f4 14. Bd2 Rxg2 15. Qe2 Bg4 16. O-O-O Qd7 17. Rh1 Ng6 18. Nb5 c6 19. dxc6 bxc6 20. Nxd6+ Qxd6 21. Rxh7 O-O-O 22. Qa6+ Kb8 23. Qb7#',kind:'game'},
        {title:'xQc vs MoistCr1TiKaL · PogChamps (11 June 2020)',detail:'A six-move Chess.com tournament game ending in 6...Qxf2#. Study the bishop diagonal and how moving the blocking knight allows the mating attack.',pgn:'1. e4 e5 2. Nf3 Nc6 3. d4 exd4 4. Nxd4 Bc5 5. c3 Qf6 6. Nxc6 Qxf2#',kind:'game'},
        {title:'Opera Game · Morphy–Duke & Count (Paris, 1858)',detail:'Replay the famous game and examine the final rook-and-bishop mating sequence.',pgn:'1. e4 e5 2. Nf3 d6 3. d4 Bg4 4. dxe5 Bxf3 5. Qxf3 dxe5 6. Bc4 Nf6 7. Qb3 Qe7 8. Nc3 c6 9. Bg5 b5 10. Nxb5 cxb5 11. Bxb5+ Nbd7 12. O-O-O Rd8 13. Rxd7 Rxd7 14. Rd1 Qe6 15. Bxd7+ Nxd7 16. Qb8+ Nxb8 17. Rd8#',kind:'game'},
        {title:'Immortal Game · Anderssen–Kieseritzky (London, 1851)',detail:'Replay the complete game and inspect the final bishop-and-queen checkmate.',pgn:'1. e4 e5 2. f4 exf4 3. Bc4 Qh4+ 4. Kf1 b5 5. Bxb5 Nf6 6. Nf3 Qh6 7. d3 Nh5 8. Nh4 Qg5 9. Nf5 c6 10. g4 Nf6 11. Rg1 cxb5 12. h4 Qg6 13. h5 Qg5 14. Qf3 Ng8 15. Bxf4 Qf6 16. Nc3 Bc5 17. Nd5 Qxb2 18. Bd6 Bxg1 19. e5 Qxa1+ 20. Ke2 Na6 21. Nxg7+ Kd8 22. Qf6+ Nxf6 23. Be7#',kind:'game'}
      ]
    };
    let activePracticeCategory = ['openings','endgames','checkmates'].includes(document.body.dataset.page) ? document.body.dataset.page : 'openings';
    function renderPracticeLibrary(){
      const host=document.getElementById('practice-library-content');
      const items=practiceItems[activePracticeCategory]||[];
      const isOpenings=activePracticeCategory==='openings';
      const isEndgames=activePracticeCategory==='endgames';
      host.innerHTML=items.map((item,i)=>{
        const label=item.kind==='opening'?'Opening lesson':item.kind==='game'?'Famous game example':'Endgame position';
        const action=item.kind==='game'?'Replay game':item.kind==='opening'?'Open dedicated lesson':'Practise against Stockfish';
        return '<article class="sv-game-card"><span class="text-[10px] font-bold uppercase tracking-wider text-amber-800">'+label+'</span><h3>'+item.title+'</h3><p>'+item.detail+'</p><button data-practice-index="'+i+'">'+action+'</button></article>';
      }).join('');
      host.querySelectorAll('[data-practice-index]').forEach(btn=>btn.addEventListener('click',()=>{
        const item=items[Number(btn.dataset.practiceIndex)];if(!item)return;
        if(isOpenings&&item.slug){window.location.href='opening.html?opening='+encodeURIComponent(item.slug);return;}
        if(isEndgames&&item.slug){window.location.href='endgame.html?endgame='+encodeURIComponent(item.slug);return;}
        loadPositionFromFenOrPgn(item.pgn||item.fen);
        if(item.kind==='game'){document.getElementById('mode-analysis').click();}
        else{document.getElementById('mode-play').click();if(item.side==='b')document.getElementById('play-as-black').click();else document.getElementById('play-as-white').click();}
        document.getElementById('main-workspace').scrollIntoView({behavior:'smooth',block:'start'});
      }));
    }
    function setWorkspacePage(page){
      document.body.dataset.page=page;
      document.querySelectorAll('.sv-page-tab').forEach(b=>b.classList.toggle('active',b.dataset.page===page));
      document.getElementById('practice-library').classList.toggle('hidden',page!=='practice');
      if(page==='analysis')document.getElementById('mode-analysis').click();else document.getElementById('mode-play').click();
      if(page==='practice'){renderPracticeLibrary();document.getElementById('practice-library').scrollIntoView({behavior:'smooth',block:'start'});}
      else document.getElementById('main-workspace').scrollIntoView({behavior:'smooth',block:'start'});
    }
    document.addEventListener('DOMContentLoaded',()=>{
      document.querySelectorAll('.sv-page-tab').forEach(b=>b.addEventListener('click',()=>setWorkspacePage(b.dataset.page)));
      document.querySelectorAll('.sv-library-tab').forEach(b=>b.classList.toggle('active',b.dataset.category===activePracticeCategory));
      if (document.getElementById('practice-library-content')) renderPracticeLibrary();
    });
  

    /**
     * StockfishVision — Real-Time Multi-PV Chess Analysis Application
     * Architecture:
     * 1. Chess State Manager (chess.js wrapper + history timeline + move classification)
     * 2. Crisp Tournament SVG Chess Piece Renderer & Interactive Drag/Click Board
     * 3. SVG Overlay Engine for Top 3 Color-Coded Candidate Arrows (#1 Emerald, #2 Sky, #3 Amber)
     * 4. Dual-Engine Stockfish Controller (Blob Web Worker Stockfish 10 MultiPV=3 + Hybrid Cloud Stockfish API Fallback)
     */

    // =========================================================================
    // 1. CRISP TOURNAMENT CHESS PIECE SVGs (Cburnett-inspired clean vector set)
    // =========================================================================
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
    const PRESET_POSITIONS = {
      start: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
      najdorf: 'rnbqkb1r/1p2pppp/p2p1n2/8/3NP3/2N5/PPP2PPP/R1BQKB1R w KQkq - 0 6',
      qgd: 'rnbqkb1r/ppp2ppp/4pn2/3p4/2PP4/2N5/PP2PPPP/R1BQKBNR w KQkq - 0 4',
      ruylopez: 'r1bqkbnr/1ppp1ppp/p1n5/1B2p3/4P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 0 4',
      immortal: 'r1bk3r/p2pBpNp/n4n2/1p1NP2P/6P1/3P4/P1P1K3/q5b1 w - - 1 23',
      mate3: 'r1b1kb1r/pppp1ppp/5q2/4n3/3KP3/2N5/PPP2PPP/R1BQ1BNR b kq - 0 6'
    };

    // Arrow Theme Configuration for Top 3 Moves
    const RANK_STYLES = [
      {
        rank: 1,
        label: '#1 Best',
        stroke: '#10b981', // Emerald 500
        fill: '#10b981',
        opacity: 0.92,
        width: 17,
        headSize: 38,
        badgeBg: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50',
        cardBorder: 'border-emerald-500/40 hover:border-emerald-400',
        dotColor: 'bg-emerald-400'
      },
      {
        rank: 2,
        label: '#2 Alt',
        stroke: '#38bdf8', // Sky 400
        fill: '#38bdf8',
        opacity: 0.78,
        width: 13,
        headSize: 31,
        badgeBg: 'bg-sky-500/20 text-sky-300 border-sky-500/40',
        cardBorder: 'border-studio-border hover:border-sky-400/60',
        dotColor: 'bg-sky-400'
      },
      {
        rank: 3,
        label: '#3 Alt',
        stroke: '#fbbf24', // Amber 400
        fill: '#fbbf24',
        opacity: 0.68,
        width: 11,
        headSize: 27,
        badgeBg: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
        cardBorder: 'border-studio-border hover:border-amber-400/60',
        dotColor: 'bg-amber-400'
      }
    ];

    // =========================================================================
    // 2. APPLICATION STATE
    // =========================================================================
    const state = {
      game: new Chess(),
      flipped: false,
      showArrows: true,
      selectedSquare: null,
      legalTargets: [],
      pendingPromotion: null, // { from, to }
      mode: ['play', 'endgame-detail'].includes(document.body.dataset.page) ? 'play' : 'analysis', // page-level mode
      playerColor: 'w', // 'w' | 'b' (used in 'play' mode)
      targetDepth: 15,

      // History Timeline: array of { fen, san, from, to, color, evalCp, mate, classification }
      history: [],
      viewIndex: -1, // -1 means initial position before move 0, otherwise index into state.history
      reviewHistoryBackup: null,
      reviewResumeIndex: -1,

      // Engine & Top 3 Lines
      engineType: 'init', // 'worker' | 'cloud' | 'init'
      worker: null,
      reviewPending: null,
      isAnalyzing: false,
      currentAnalysisFen: '',
      currentSearchId: 0,
      topLines: {}, // keyed by multipv 1, 2, 3 -> { multipv, depth, scoreCp, mate, pvUci, pvSan, firstMove }
      hoveredLineRank: null,
      lastBestEvalWhiteCp: 25, // Track prior position's best eval (from White's perspective) for move classification
      boardEditMode: false,
      boardEditSnapshot: null,
      editorBoard: null,
      editorSelectedPiece: { color: 'w', type: 'q' },
      editorEraseMode: false,
      boardEditSource: null
    };

    let gameReviewRows = [];
    let gameReviewMoveIndex = -1;
    let positionImageRecognizer = null;
    let positionImageModule = null;
    let pendingImageFile = null;
    let pendingImagePlacement = null;
    let pendingImageConfidence = null;
    let pendingImageOrientation = 'unknown';
    let imagePreviewUrl = null;

    // =========================================================================
    // 3. UTILITY FUNCTIONS (Toast, SAN Conversion, Eval Formatting)
    // =========================================================================
    function showToast(message, type = 'info') {
      const container = document.getElementById('toast-container');
      const toast = document.createElement('div');
      const colors = {
        info: 'bg-studio-panel border-studio-border text-slate-200',
        success: 'bg-emerald-950/90 border-emerald-500/50 text-emerald-200',
        warn: 'bg-amber-950/90 border-amber-500/50 text-amber-200',
        error: 'bg-rose-950/90 border-rose-500/50 text-rose-200'
      };
      toast.className = `px-4 py-2.5 rounded-xl border shadow-xl text-xs font-medium backdrop-blur-md transition-all duration-300 translate-y-2 opacity-0 ${colors[type] || colors.info}`;
      toast.textContent = message;
      container.appendChild(toast);
      requestAnimationFrame(() => {
        toast.classList.remove('translate-y-2', 'opacity-0');
      });
      setTimeout(() => {
        toast.classList.add('opacity-0', 'translate-y-2');
        setTimeout(() => toast.remove(), 300);
      }, 3000);
    }

    /**
     * Converts a UCI PV array (e.g. ['e2e4', 'c7c5', 'g1f3']) into readable SAN moves
     * using a temporary chess.js instance initialized at `fen`.
     */
    function convertPvUciToSan(fen, uciMoves) {
      const tempChess = new Chess(fen);
      const sanList = [];
      let firstMoveObj = null;

      for (let i = 0; i < Math.min(uciMoves.length, 7); i++) {
        const uci = uciMoves[i];
        if (!uci || uci.length < 4) break;
        const from = uci.slice(0, 2);
        const to = uci.slice(2, 4);
        const promotion = uci.length > 4 ? uci[4] : undefined;
        try {
          const move = tempChess.move({ from, to, promotion });
          if (!move) break;
          if (i === 0) firstMoveObj = move;
          sanList.push(move.san);
        } catch (e) {
          break;
        }
      }
      return { sanList, firstMoveObj };
    }

    /**
     * Normalizes engine score to White's perspective in centipawns (or Mate)
     * Stockfish UCI outputs scores from the side-to-move's perspective.
     */
    function normalizeScoreToWhite(fen, rawCp, rawMate) {
      const sideToMove = fen.split(' ')[1]; // 'w' or 'b'
      const multiplier = sideToMove === 'w' ? 1 : -1;
      if (rawMate !== null && rawMate !== undefined) {
        return {
          whiteMate: rawMate * multiplier,
          whiteCp: rawMate * multiplier > 0 ? 10000 : -10000
        };
      }
      return {
        whiteMate: null,
        whiteCp: (rawCp || 0) * multiplier
      };
    }

    /**
     * Formats score string (e.g., "+1.45", "-0.30", "M3", "-M2")
     */
    function formatEvalText(whiteCp, whiteMate) {
      if (whiteMate !== null && whiteMate !== undefined) {
        return whiteMate > 0 ? `M${whiteMate}` : `-M${Math.abs(whiteMate)}`;
      }
      const pawns = (whiteCp / 100).toFixed(2);
      return whiteCp >= 0 ? `+${pawns}` : `${pawns}`;
    }

    /**
     * Converts centipawn score to Lichess-style win percentage (0 to 100) for the eval bar
     */
    function cpToWinPercent(whiteCp, whiteMate) {
      if (whiteMate !== null && whiteMate !== undefined) {
        return whiteMate > 0 ? 100 : 0;
      }
      // Preserve decisive terminal evaluations instead of clipping them to
      // the normal non-terminal 4–96% display range.
      if (whiteCp >= 10000) return 100;
      if (whiteCp <= -10000) return 0;
      const clamped = Math.max(-1000, Math.min(1000, whiteCp));
      const winProb = 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * clamped)) - 1);
      return Math.max(4, Math.min(96, winProb));
    }

    /**
     * Classifies a played move based on centipawn loss (from the mover's perspective)
     */
    function classifyMove(prevBestWhiteCp, newBestWhiteCp, moverColor) {
      const prevMoverCp = moverColor === 'w' ? prevBestWhiteCp : -prevBestWhiteCp;
      const newMoverCp = moverColor === 'w' ? newBestWhiteCp : -newBestWhiteCp;
      const cpLoss = Math.max(0, prevMoverCp - newMoverCp);

      if (cpLoss <= 15) return { label: 'Best', badge: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40' };
      if (cpLoss <= 45) return { label: 'Excellent', badge: 'bg-teal-500/20 text-teal-300 border-teal-500/40' };
      if (cpLoss <= 95) return { label: 'Good', badge: 'bg-sky-500/20 text-sky-300 border-sky-500/40' };
      if (cpLoss <= 180) return { label: 'Inaccuracy', badge: 'bg-amber-500/20 text-amber-300 border-amber-500/40' };
      if (cpLoss <= 350) return { label: 'Mistake', badge: 'bg-orange-500/20 text-orange-300 border-orange-500/40' };
      return { label: 'Blunder', badge: 'bg-rose-500/20 text-rose-400 border-rose-500/40' };
    }

    // =========================================================================
    // 4. DUAL-ENGINE STOCKFISH CONTROLLER (Web Worker + Cloud API Fallback)
    // =========================================================================
    function updateEngineStatus(type, text) {
      state.engineType = type;
      const dot = document.getElementById('engine-status-dot');
      const label = document.getElementById('engine-status-text');
      label.textContent = text;
      dot.className = 'w-2 h-2 rounded-full ' + (
        type === 'worker' ? 'bg-emerald-400' :
        type === 'cloud' ? 'bg-sky-400' : 'bg-amber-400 animate-pulse'
      );
    }

    async function initStockfishEngine() {
      let worker = null, workerUrl = null, fetchTimer = null, initTimer = null, fallbackStarted = false;
      const releaseWorker = () => {
        if (worker) { try { worker.terminate(); } catch (e) {} worker = null; }
        if (workerUrl) { URL.revokeObjectURL(workerUrl); workerUrl = null; }
      };
      const fallback = () => {
        if (fallbackStarted) return;
        fallbackStarted = true;
        clearTimeout(initTimer);
        releaseWorker();
        enableCloudFallback();
      };
      try {
        const controller = new AbortController();
        fetchTimer = setTimeout(() => controller.abort(), 15000);
        const response = await fetch('https://cdnjs.cloudflare.com/ajax/libs/stockfish.js/10.0.2/stockfish.js', { signal: controller.signal });
        if (!response.ok) throw new Error('Stockfish CDN fetch failed');
        const scriptText = await response.text();
        clearTimeout(fetchTimer); fetchTimer = null;
        if (!scriptText || scriptText.length < 1000) throw new Error('Incomplete Stockfish engine response');
        workerUrl = URL.createObjectURL(new Blob([scriptText], { type: 'application/javascript' }));
        worker = new Worker(workerUrl);
        let uciReady = false;
        initTimer = setTimeout(() => { if (!uciReady) fallback(); }, 12000);
        worker.onmessage = (event) => {
          const line = typeof event.data === 'string' ? event.data : '';
          if (line === 'uciok') {
            uciReady = true;
            clearTimeout(initTimer);
            if (workerUrl) { URL.revokeObjectURL(workerUrl); workerUrl = null; }
            worker.postMessage('setoption name MultiPV value ' + (document.body.dataset.page === 'opening-detail' ? 1 : 3));
            worker.postMessage('isready');
          } else if (line === 'readyok') {
            state.worker = worker;
            updateEngineStatus('worker', `Stockfish Engine • Depth ${state.targetDepth}`);
            analyzeCurrentPosition();
          } else if (line.startsWith('info ') && line.includes(' pv ')) {
            if (state.reviewPending) {
              const tokens = line.split(/\s+/);
              let cp = null, mate = null, pvIndex = -1, multipv = 1;
              for (let i = 0; i < tokens.length; i++) {
                if (tokens[i] === 'multipv' && tokens[i + 1]) multipv = parseInt(tokens[i + 1], 10);
                if (tokens[i] === 'score' && tokens[i + 1] === 'cp') cp = parseInt(tokens[i + 2], 10);
                if (tokens[i] === 'score' && tokens[i + 1] === 'mate') mate = parseInt(tokens[i + 2], 10);
                if (tokens[i] === 'pv') { pvIndex = i + 1; break; }
              }
              if (multipv === 1 && pvIndex > 0) {
                state.reviewPending.score = normalizeScoreToWhite(state.reviewPending.fen, cp, mate);
                state.reviewPending.move = tokens[pvIndex] || '';
              }
            } else handleUciInfoLine(line);
          } else if (line.startsWith('bestmove ') && state.reviewPending) {
            const pending = state.reviewPending;
            state.reviewPending = null;
            pending.resolve({ eval: pending.score ? pending.score.whiteCp / 100 : null, mate: pending.score ? pending.score.whiteMate : null, move: pending.move });
          }
        };
        worker.onerror = fallback;
        worker.onmessageerror = fallback;
        worker.postMessage('uci');
      } catch (err) {
        clearTimeout(fetchTimer);
        fallback();
      }
    }
    function enableCloudFallback() {
      state.worker = null;
      updateEngineStatus('cloud', `Stockfish Cloud • Depth ${state.targetDepth}`);
      analyzeCurrentPosition();
    }

    /**
     * Parses real-time UCI `info depth ... multipv [1|2|3] ... score [cp|mate] ... pv ...`
     */
    function handleUciInfoLine(line) {
      const tokens = line.split(/\s+/);
      let depth = 0;
      let multipv = 1;
      let scoreCp = null;
      let mate = null;
      let pvIndex = -1;

      for (let i = 0; i < tokens.length; i++) {
        if (tokens[i] === 'depth' && tokens[i + 1]) {
          depth = parseInt(tokens[i + 1], 10);
        } else if (tokens[i] === 'multipv' && tokens[i + 1]) {
          multipv = parseInt(tokens[i + 1], 10);
        } else if (tokens[i] === 'score' && tokens[i + 1]) {
          if (tokens[i + 1] === 'cp' && tokens[i + 2]) {
            scoreCp = parseInt(tokens[i + 2], 10);
          } else if (tokens[i + 1] === 'mate' && tokens[i + 2]) {
            mate = parseInt(tokens[i + 2], 10);
          }
        } else if (tokens[i] === 'pv') {
          pvIndex = i + 1;
          break;
        }
      }

      if (pvIndex === -1 || multipv < 1 || multipv > (document.body.dataset.page === 'opening-detail' ? 1 : 3)) return;
      const pvUci = tokens.slice(pvIndex);
      if (pvUci.length === 0) return;

      const fen = state.currentAnalysisFen;
      const { whiteCp, whiteMate } = normalizeScoreToWhite(fen, scoreCp, mate);
      const { sanList, firstMoveObj } = convertPvUciToSan(fen, pvUci);

      if (!firstMoveObj) return;

      state.topLines[multipv] = {
        multipv,
        depth,
        whiteCp,
        whiteMate,
        pvUci,
        pvSan: sanList,
        firstMove: firstMoveObj
      };

      // Update UI smoothly as lines arrive
      renderAnalysisUI(depth);

      // Update move classification if this is Rank #1 and we just played a move
      if (multipv === 1 && depth >= 10) {
        finalizeMoveClassification(whiteCp);
      }

      // If in "Play vs Stockfish" mode and it's the engine's turn at sufficient depth, execute its move
      if (
        state.mode === 'play' &&
        state.viewIndex === state.history.length - 1 &&
        state.game.turn() !== state.playerColor &&
        !state.game.game_over() &&
        multipv === 1 &&
        depth >= Math.min(state.targetDepth, 13)
      ) {
        triggerEngineOpponentMove(firstMoveObj);
      }
    }

    let opponentMoveTimeout = null;
    function triggerEngineOpponentMove(moveObj) {
      if (opponentMoveTimeout) return;
      opponentMoveTimeout = setTimeout(() => {
        opponentMoveTimeout = null;
        if (state.mode === 'play' && state.game.turn() !== state.playerColor && !state.game.game_over()) {
          executeMove(moveObj.from, moveObj.to, moveObj.promotion || 'q');
        }
      }, 380);
    }

    /**
     * Triggers Stockfish Top-3 analysis for the currently displayed board position
     */
    let openingRequestId = 0;
    let openingAbortController = null;
    let lastRecognizedOpening = null;

    async function identifyOpening(fen) {
      const requestId = ++openingRequestId;
      if (openingAbortController) openingAbortController.abort();
      openingAbortController = new AbortController();

      const nameEl = document.getElementById('opening-name');
      const ecoEl = document.getElementById('opening-eco');
      const detailEl = document.getElementById('opening-detail');
      if (!nameEl || !ecoEl || !detailEl) return;

      nameEl.textContent = 'Identifying opening…';
      ecoEl.textContent = '—';
      detailEl.textContent = 'Checking the Lichess Masters opening database';

      try {
        const url = 'https://explorer.lichess.ovh/masters?fen=' + encodeURIComponent(fen) + '&moves=0&topGames=0';
        const response = await fetch(url, {
          signal: openingAbortController.signal,
          headers: { 'Accept': 'application/json' }
        });
        if (!response.ok) throw new Error('Opening database unavailable');
        const data = await response.json();
        if (requestId !== openingRequestId) return;

        if (data.opening && data.opening.name) {
          lastRecognizedOpening = { name: data.opening.name, eco: data.opening.eco || 'Opening' };
          nameEl.textContent = lastRecognizedOpening.name;
          ecoEl.textContent = lastRecognizedOpening.eco;
          detailEl.textContent = 'Identified from the Lichess Masters database';
        } else if (lastRecognizedOpening) {
          nameEl.textContent = lastRecognizedOpening.name;
          ecoEl.textContent = lastRecognizedOpening.eco;
          detailEl.textContent = 'Last recognised opening — retained until a new game starts';
        } else {
          nameEl.textContent = 'Unclassified position';
          ecoEl.textContent = '—';
          detailEl.textContent = 'No named opening found for this exact position';
        }
      } catch (error) {
        if (error.name === 'AbortError' || requestId !== openingRequestId) return;
        nameEl.textContent = 'Opening unavailable';
        ecoEl.textContent = '—';
        detailEl.textContent = 'Could not reach the opening database';
      }
    }

    // =========================================================================
    // CHECKMATE PATTERN IDENTIFICATION
    // Uses the final board and mating move to identify common textbook patterns.
    // Results are heuristic labels; unusual positions fall back to a generic mate.
    // =========================================================================
    function updateMatePattern() {
      const statusEl = document.getElementById('mate-pattern-status');
      const nameEl = document.getElementById('mate-pattern-name');
      const detailEl = document.getElementById('mate-pattern-detail');
      if (!statusEl || !nameEl || !detailEl) return;

      if (!state.game.in_checkmate()) {
        statusEl.textContent = 'INACTIVE';
        statusEl.className = 'text-[10px] font-mono text-slate-500';
        nameEl.textContent = 'No checkmate yet';
        detailEl.textContent = 'Recognises named mating patterns and special checkmate methods when the game ends.';
        return;
      }

      const board = state.game.board();
      const matedColor = state.game.turn();
      const winner = matedColor === 'w' ? 'Black' : 'White';
      const last = state.history[state.viewIndex] || null;
      const previousFen = state.viewIndex > 0 ? state.history[state.viewIndex - 1].fen : null;
      const previousGame = previousFen ? new Chess(previousFen) : null;
      const matingPiece = previousGame && last ? previousGame.get(last.from) : null;
      const pieceType = matingPiece?.type || last?.piece || '';
      const kingSquare = (() => {
        for (let r=0;r<8;r++) for(let c=0;c<8;c++) {
          const p=board[r][c];
          if(p && p.type==='k' && p.color===matedColor) return {r,c};
        }
        return null;
      })();
      const inside = (r,c) => r>=0 && r<8 && c>=0 && c<8;
      const ownAround = kingSquare ? (() => {
        let n=0;
        for(let dr=-1;dr<=1;dr++) for(let dc=-1;dc<=1;dc++) {
          if(!dr&&!dc) continue;
          const r=kingSquare.r+dr,c=kingSquare.c+dc;
          if(inside(r,c) && board[r][c]?.color===matedColor) n++;
        }
        return n;
      })() : 0;
      const edge = kingSquare && (kingSquare.r===0 || kingSquare.r===7 || kingSquare.c===0 || kingSquare.c===7);
      const corner = kingSquare && (kingSquare.r===0 || kingSquare.r===7) && (kingSquare.c===0 || kingSquare.c===7);
      const squareName = (r,c) => 'abcdefgh'[c] + (8-r);
      const kingName = kingSquare ? squareName(kingSquare.r,kingSquare.c) : '';
      const attackers = [];
      const attacks = (r,c,p) => {
        const dr=r-p.r, dc=c-p.c, ar=Math.abs(dr), ac=Math.abs(dc);
        if(p.type==='n') return (ar===2&&ac===1)||(ar===1&&ac===2);
        if(p.type==='k') return Math.max(ar,ac)===1;
        if(p.type==='p') return p.color==='w' ? dr===-1&&ac===1 : dr===1&&ac===1;
        let line = p.type==='q' ? (dr===0||dc===0||ar===ac) :
          p.type==='r' ? (dr===0||dc===0) : p.type==='b' ? ar===ac : false;
        if(!line || (!dr&&!dc)) return false;
        const sr=Math.sign(dr), sc=Math.sign(dc);
        let rr=p.r+sr, cc=p.c+sc;
        while(rr!==r || cc!==c) {
          if(board[rr][cc]) return false;
          rr+=sr; cc+=sc;
        }
        return true;
      };
      if(kingSquare) {
        for(let r=0;r<8;r++) for(let c=0;c<8;c++) {
          const p=board[r][c];
          if(p && p.color!==matedColor && attacks(kingSquare.r,kingSquare.c,{...p,r,c})) attackers.push({type:p.type,color:p.color,r,c});
        }
      }

      const matches = [];
      const add = (name, reason, confidence='Likely') => matches.push({name,reason,confidence});
      const isRookOrQueen = pieceType==='r' || pieceType==='q';
      const lastSan = last?.san || '';
      const moveCount = state.history.length;

      // Exact special-move / check-delivery categories.
      if(last?.flags?.includes('e')) add('En passant checkmate','The en-passant capture itself delivers checkmate.','Exact');
      if(last?.flags?.includes('k') || last?.flags?.includes('q')) add('Castling checkmate','Castling delivers checkmate.','Exact');
      if(last?.promotion) add(last.promotion==='n'?'Knight-promotion mate':last.promotion==='b'?'Bishop-promotion mate':last.promotion==='r'?'Rook-promotion mate':'Queen-promotion mate','A pawn promotes and the resulting position is checkmate.','Exact');
      if(attackers.length>=2) add('Double-check mate','Two pieces simultaneously attack the mated king.','Exact');
      if(attackers.length===1 && last && !attackers.some(p=>p.r===('87654321'.indexOf(last.to?.[1])) && p.c===('abcdefgh'.indexOf(last.to?.[0])))) {
        add('Discovered-check mate','The final move reveals a different piece’s attack on the king.','Likely');
      }
      if(pieceType==='p') add('Pawn checkmate','A pawn delivers the final check.','Exact');

      // Named board-pattern recognisers. These are conservative signatures, not proof of a historical game.
      if(pieceType==='n' && ownAround>=3) add('Smothered mate','A knight gives mate while the king is boxed in by its own pieces.');
      if(isRookOrQueen && kingSquare && (kingSquare.r===0 || kingSquare.r===7) && last?.to && last.to[1]===String(8-kingSquare.r)) add('Back-rank mate','A rook or queen mates along the king’s back rank.');
      if(pieceType==='r' && corner && board.some(row=>row.some(p=>p?.type==='n'&&p.color!==matedColor))) add('Arabian-mate candidate','A rook mates near the corner with a knight present to restrict escape.');
      if(pieceType==='r' && edge && board.some(row=>row.some(p=>p?.type==='n'&&p.color!==matedColor))) add('Anastasia-mate candidate','A rook mates an edge-bound king with a knight helping control escape squares.');
      if(pieceType==='b' && board.flat().filter(p=>p?.type==='b'&&p.color!==matedColor).length>=2) add('Boden’s-mate candidate','A bishop gives mate while the attacker has a second bishop; verify the crossing-diagonal pattern.');
      if(kingSquare && [-1,1].every(dc=>inside(kingSquare.r,kingSquare.c+dc)&&board[kingSquare.r][kingSquare.c+dc]?.color===matedColor)) add('Epaulette-mate candidate','The king is flanked horizontally by its own pieces.');
      if(pieceType==='q' && ownAround>=2) add('Dovetail / Swallow’s-tail candidate','The queen mates close to the king while its own pieces restrict escape squares.');
      const attackerHeavyPieces = board.flat().filter(p=>p && p.color!==matedColor && (p.type==='r'||p.type==='q')).length;
      if(isRookOrQueen && edge && attackerHeavyPieces>=2) add('Ladder-mate candidate','Two major pieces confine the king along the edge; verify the step-by-step ladder pattern.');
      if(edge && attackers.some(p=>p.type==='r'||p.type==='q')) add('Corridor / edge mate','A major piece mates a king confined to the edge of the board.');
      if(pieceType==='q' && (kingName==='f7'||kingName==='f2') && board.some(row=>row.some(p=>p?.type==='b'&&p.color!==matedColor))) add('Scholar’s-mate pattern candidate','Queen and bishop converge on the f-file king-side mating zone.');
      if(moveCount===4 && /Qh4#|Qh5#|Qh4\+/.test(lastSan)) add('Fool’s-mate family candidate','The game ended in the characteristic early queen diagonal attack.');

      // Broad tactical and endgame descriptors that can be stated without overclaiming a named pattern.
      if(pieceType==='n' && edge) add('Knight edge mate','A knight delivers mate with the king on the board edge.');
      if(pieceType==='b') add('Bishop-delivered mate','The bishop is the mating piece.');
      if(pieceType==='r') add('Rook-delivered mate','The rook is the mating piece.');
      if(pieceType==='q') add('Queen-delivered mate','The queen is the mating piece.');
      if(pieceType==='n' && attackers.length===1) add('Knight-delivered mate','The knight is the mating piece.');
      if(matches.length===0) add('Unclassified checkmate','Checkmate is confirmed, but no reliable named pattern signature matched.','Confirmed mate');

      // De-duplicate repeated labels while preserving strongest / earliest match.
      const unique = [...new Map(matches.map(m=>[m.name,m])).values()];
      const primary = unique.find(m=>m.confidence==='Exact') || unique.find(m=>m.confidence==='Likely') || unique[0];
      statusEl.textContent = 'CHECKMATE';
      statusEl.className = 'text-[10px] font-mono text-rose-300';
      nameEl.textContent = primary.name;
      detailEl.textContent = primary.reason + (unique.length>1 ? ' Additional tags: ' + unique.filter(m=>m!==primary).map(m=>m.name).join(' · ') + '.' : '');
    }

    async function analyzeCurrentPosition() {
      if (document.body.dataset.page === 'opening-detail') { clearArrowsSvg(); return; }
      document.body.classList.toggle('endgame-engine-turn', document.body.dataset.page === 'endgame-detail' && state.game.turn() !== state.playerColor);
      document.body.classList.toggle('play-engine-turn', document.body.dataset.page === 'play' && state.game.turn() !== state.playerColor);
      const fen = state.game.fen();
      identifyOpening(fen);
      updateMatePattern();
      state.currentAnalysisFen = fen;
      state.topLines = {};
      // Remove suggestions from the previous position immediately. They must
      // never remain visible while the new side-to-move is being analysed.
      clearArrowsSvg();
      state.hoveredLineRank = null;
      state.currentSearchId++;
      const searchId = state.currentSearchId;

      if (opponentMoveTimeout) {
        clearTimeout(opponentMoveTimeout);
        opponentMoveTimeout = null;
      }

      // Handle terminal positions (Checkmate / Stalemate / Draw)
      if (state.game.game_over()) {
        renderTerminalAnalysis();
        return;
      }

      document.getElementById('live-depth-badge').textContent = `Depth 0/${state.targetDepth}`;

      if (state.worker) {
        state.worker.postMessage('stop');
        state.worker.postMessage('setoption name MultiPV value ' + (document.body.dataset.page === 'opening-detail' ? 1 : 3));
        state.worker.postMessage(`position fen ${fen}`);
        state.worker.postMessage(`go depth ${state.targetDepth}`);
      } else {
        // Hybrid Cloud Stockfish API Fallback (chess-api.com supports variants: 3)
        try {
          const res = await fetch('https://chess-api.com/v1', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              fen,
              variants: document.body.dataset.page === 'opening-detail' ? 1 : 3,
              depth: Math.min(state.targetDepth, 16)
            })
          });
          if (searchId !== state.currentSearchId) return;
          const data = await res.json();
          parseCloudStockfishResponse(fen, data);
        } catch (e) {
          if (searchId === state.currentSearchId) {
            renderFallbackHeuristicMoves(fen);
          }
        }
      }
    }

    function parseCloudStockfishResponse(fen, data) {
      // chess-api.com returns either an array of variants or a single object with `variants`
      const variants = Array.isArray(data) ? data : (data.variants || (data.move ? [data] : []));
      variants.slice(0, 3).forEach((v, idx) => {
        const multipv = idx + 1;
        const pvUci = v.continuationArr || (v.move ? [v.move] : []);
        const rawCp = typeof v.eval === 'number' ? Math.round(v.eval * 100) : null;
        const rawMate = v.mate || null;
        // Note: chess-api.com eval is already from White's perspective!
        const whiteCp = rawMate !== null ? (rawMate > 0 ? 10000 : -10000) : (rawCp || 0);
        const { sanList, firstMoveObj } = convertPvUciToSan(fen, pvUci);

        if (firstMoveObj) {
          state.topLines[multipv] = {
            multipv,
            depth: v.depth || state.targetDepth,
            whiteCp,
            whiteMate: rawMate,
            pvUci,
            pvSan: sanList,
            firstMove: firstMoveObj
          };
        }
      });

      const maxDepth = state.topLines[1]?.depth || state.targetDepth;
      renderAnalysisUI(maxDepth);

      if (state.topLines[1]) {
        finalizeMoveClassification(state.topLines[1].whiteCp);
        if (
          state.mode === 'play' &&
          state.viewIndex === state.history.length - 1 &&
          state.game.turn() !== state.playerColor &&
          !state.game.game_over()
        ) {
          triggerEngineOpponentMove(state.topLines[1].firstMove);
        }
      }
    }

    // Emergency offline-safe legal move ranker if both CDN Worker & Cloud API are unreachable
    function renderFallbackHeuristicMoves(fen) {
      const temp = new Chess(fen);
      const moves = temp.moves({ verbose: true }).slice(0, 3);
      moves.forEach((m, idx) => {
        state.topLines[idx + 1] = {
          multipv: idx + 1,
          depth: 8,
          whiteCp: 0,
          whiteMate: null,
          pvUci: [m.from + m.to + (m.promotion || '')],
          pvSan: [m.san],
          firstMove: m
        };
      });
      renderAnalysisUI(8);
    }

    function renderTerminalAnalysis() {
      const container = document.getElementById('top3-moves-list');
      clearArrowsSvg();
      if (state.boardEditMode) {
        turnEl.textContent = (state.game.turn() === 'w' ? 'White' : 'Black') + ' to move · EDIT MODE';
        turnEl.className = 'text-xs font-mono px-2.5 py-1 rounded-lg bg-sky-500/20 border border-sky-500/40 text-sky-300';
        gameoverBanner.classList.add('hidden');
      } else if (state.game.in_checkmate()) {
        const winner = state.game.turn() === 'w' ? 'Black' : 'White';
        const whiteCp = winner === 'White' ? 10000 : -10000;
        // Terminal winner is already encoded by the White-perspective score.
        // Passing mate=0 incorrectly marks the position as a Black win.
        updateEvalBar(whiteCp, null);
        container.innerHTML = `<div class="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-center text-xs font-semibold text-emerald-300">Checkmate — ${winner} Wins!</div>`;
      } else {
        updateEvalBar(0, null);
        container.innerHTML = `<div class="p-4 rounded-xl bg-studio-card border border-studio-border text-center text-xs font-semibold text-slate-300">Game Drawn (0.00)</div>`;
      }
    }

    function finalizeMoveClassification(currentWhiteCp) {
      if (state.viewIndex >= 0 && state.history[state.viewIndex]) {
        const entry = state.history[state.viewIndex];
        if (!entry.classified) {
          entry.classification = classifyMove(entry.prevBestWhiteCp, currentWhiteCp, entry.color);
          entry.evalText = formatEvalText(currentWhiteCp, state.topLines[1]?.whiteMate);
          entry.classified = true;
          renderMoveHistory();
        }
      }
      state.lastBestEvalWhiteCp = currentWhiteCp;
    }

    // =========================================================================
    // 5. RENDERING: EVALUATION BAR, TOP 3 CARDS & SVG BOARD ARROWS
    // =========================================================================
    function updateEvalBar(whiteCp, whiteMate) {
      const whitePct = cpToWinPercent(whiteCp, whiteMate);
      const evalText = formatEvalText(whiteCp, whiteMate);
      const whiteBar = document.getElementById('eval-white-bar');
      const topLabel = document.getElementById('eval-label-top');
      const bottomLabel = document.getElementById('eval-label-bottom');

      whiteBar.style.height = '100%';
      whiteBar.style.top = state.flipped ? '0' : 'auto';
      whiteBar.style.bottom = state.flipped ? 'auto' : '0';
      whiteBar.style.transformOrigin = state.flipped ? 'top center' : 'bottom center';
      whiteBar.style.transform = `scaleY(${whitePct / 100})`;
      if (!state.flipped) {
        if (whiteCp >= 0) {
          bottomLabel.textContent = evalText;
          topLabel.textContent = '';
        } else {
          topLabel.textContent = evalText;
          bottomLabel.textContent = '';
        }
      } else {
        if (whiteCp >= 0) {
          topLabel.textContent = evalText;
          bottomLabel.textContent = '';
        } else {
          bottomLabel.textContent = evalText;
          topLabel.textContent = '';
        }
      }
    }

    function renderAnalysisUI(depth) {
      if ((document.body.dataset.page === 'endgame-detail' || document.body.dataset.page === 'play') && state.game.turn() !== state.playerColor) {
        clearArrowsSvg();
        const panel = document.getElementById('top3-analysis-panel');
        if (panel) panel.setAttribute('aria-hidden', 'true');
        return;
      }
      const panel = document.getElementById('top3-analysis-panel');
      if (panel) panel.removeAttribute('aria-hidden');
      document.getElementById('live-depth-badge').textContent = `Depth ${depth}/${state.targetDepth}`;
      if (state.engineType === 'worker') {
        document.getElementById('engine-status-text').textContent = `Stockfish Engine • Depth ${depth}/${state.targetDepth}`;
      }

      const bestLine = state.topLines[1];
      if (bestLine) {
        updateEvalBar(bestLine.whiteCp, bestLine.whiteMate);
      }

      // Render Top 3 Candidate Cards
      const listEl = document.getElementById('top3-moves-list');
      const ranks = [1, 2, 3];
      let html = '';

      ranks.forEach((rank) => {
        const line = state.topLines[rank];
        const style = RANK_STYLES[rank - 1];

        if (!line) {
          html += `
            <div class="p-3 rounded-xl bg-studio-card/50 border border-studio-border flex items-center justify-between opacity-60">
              <div class="flex items-center gap-2.5">
                <span class="px-2 py-0.5 rounded-md text-[11px] font-mono font-bold border ${style.badgeBg}">${style.label}</span>
                <span class="text-xs font-mono text-slate-500">Searching...</span>
              </div>
              <span class="text-xs font-mono text-slate-600">--</span>
            </div>`;
          return;
        }

        const evalStr = formatEvalText(line.whiteCp, line.whiteMate);
        const evalColor = line.whiteCp >= 25 ? 'text-emerald-400' : (line.whiteCp <= -25 ? 'text-rose-400' : 'text-slate-200');
        const continuation = line.pvSan.slice(1).join(' ');

        html += `
          <div
            data-rank="${rank}"
            onmouseenter="highlightArrowRank(${rank})"
            onmouseleave="highlightArrowRank(null)"
            onclick="playCandidateMove(${rank})"
            class="candidate-card group p-3 rounded-xl bg-studio-card hover:bg-studio-hover border ${style.cardBorder} transition cursor-pointer flex flex-col gap-1.5"
          >
            <div class="flex items-center justify-between gap-2">
              <div class="flex items-center gap-2.5">
                <span class="px-2 py-0.5 rounded-md text-[11px] font-mono font-bold border ${style.badgeBg}">
                  ${style.label}
                </span>
                <span class="candidate-turn-dot ${state.game.turn() === 'w' ? 'candidate-turn-white' : 'candidate-turn-black'}" aria-label="${state.game.turn() === 'w' ? 'White to move' : 'Black to move'}"></span>
                <span class="text-sm sm:text-base font-mono font-extrabold text-white group-hover:text-emerald-300 transition">
                  ${line.firstMove.san}
                </span>
              </div>
              <span class="text-xs sm:text-sm font-mono font-bold px-2 py-0.5 rounded-lg bg-studio-bg border border-studio-border ${evalColor}">
                ${evalStr}
              </span>
            </div>
            <div class="text-[11px] font-mono text-slate-400 truncate pl-1">
              <span class="text-slate-500 mr-1">Line:</span>${continuation || 'Forced sequence'}
            </div>
          </div>
        `;
      });

      listEl.innerHTML = html;
      drawTop3Arrows();
    }

    function highlightArrowRank(rank) {
      state.hoveredLineRank = rank;
      drawTop3Arrows();
    }

    function playCandidateMove(rank) {
      const line = state.topLines[rank];
      if (!line || !line.firstMove) return;
      executeMove(line.firstMove.from, line.firstMove.to, line.firstMove.promotion || 'q');
    }

    /**
     * Converts algebraic square (e.g. 'e4') to SVG center coordinates (0..800)
     */
    function squareToSvgCoords(sq) {
      const file = sq.charCodeAt(0) - 97; // 0..7 ('a'..'h')
      const rank = parseInt(sq[1], 10) - 1; // 0..7 ('1'..'8')
      const col = state.flipped ? 7 - file : file;
      const row = state.flipped ? rank : 7 - rank;
      return {
        x: col * 100 + 50,
        y: row * 100 + 50
      };
    }

    function clearArrowsSvg() {
      document.getElementById('arrows-svg').innerHTML = '';
    }

    /**
     * Draws clean vector arrows for Top 3 Stockfish moves (#3 at bottom, #1 on top)
     */
    function drawTop3Arrows() {
      if ((document.body.dataset.page === 'endgame-detail' || document.body.dataset.page === 'play') && state.game.turn() !== state.playerColor) { clearArrowsSvg(); return; }
      const svg = document.getElementById('arrows-svg');
      // Never render Stockfish overlays while the blank position editor is open.
      // Analysis callbacks can arrive after the editor was opened, so clearing
      // the SVG only once is not sufficient.
      if (state.boardEditMode || !state.showArrows || state.game.game_over()) {
        svg.innerHTML = '';
        return;
      }

      const drawOrder = [3, 2, 1];
      let svgMarkup = '';

      drawOrder.forEach((rank) => {
        const line = state.topLines[rank];
        if (!line || !line.firstMove) return;

        const style = RANK_STYLES[rank - 1];
        const from = squareToSvgCoords(line.firstMove.from);
        const to = squareToSvgCoords(line.firstMove.to);
        const dx = to.x - from.x;
        const dy = to.y - from.y;
        const len = Math.hypot(dx, dy);
        if (len < 1) return;

        let opacity = style.opacity;
        if (state.hoveredLineRank !== null) opacity = state.hoveredLineRank === rank ? 1.0 : 0.2;

        const piece = state.game.get(line.firstMove.from);
        // Use the piece recorded with the analysed move first. Looking at the
        // live board can misidentify a knight after its source square changes.
        const isKnightMove = line.firstMove.piece === 'n' || (piece && piece.type === 'n');

        if (isKnightMove) {
          // Knights move in an L: travel the two-square leg first, then turn 90 degrees.
          const verticalFirst = Math.abs(dy) >= Math.abs(dx);
          const firstUx = verticalFirst ? 0 : Math.sign(dx);
          const firstUy = verticalFirst ? Math.sign(dy) : 0;
          const finalUx = verticalFirst ? Math.sign(dx) : 0;
          const finalUy = verticalFirst ? 0 : Math.sign(dy);
          const startOffset = 18;
          const headLength = style.headSize;
          const headHalf = style.headSize * 0.62;

          const sx = from.x + firstUx * startOffset;
          const sy = from.y + firstUy * startOffset;
          const bendX = verticalFirst ? from.x : to.x;
          const bendY = verticalFirst ? to.y : from.y;
          const ex = to.x - finalUx * headLength;
          const ey = to.y - finalUy * headLength;
          const baseX = to.x - finalUx * headLength;
          const baseY = to.y - finalUy * headLength;
          const perpX = -finalUy;
          const perpY = finalUx;
          const headBaseLeft = `${baseX + perpX * headHalf},${baseY + perpY * headHalf}`;
          const headBaseRight = `${baseX - perpX * headHalf},${baseY - perpY * headHalf}`;
          const badgeX = from.x + firstUx * 38;
          const badgeY = from.y + firstUy * 38;

          svgMarkup += `
            <g class="analysis-arrow-group" style="opacity: ${opacity};">
              <path d="M ${sx} ${sy} L ${bendX} ${bendY} L ${ex} ${ey}"
                fill="none" stroke="#0f1115" stroke-width="${style.width + 5}" stroke-linecap="square" stroke-linejoin="miter" />
              <path d="M ${sx} ${sy} L ${bendX} ${bendY} L ${ex} ${ey}"
                fill="none" stroke="${style.fill}" stroke-width="${style.width}" stroke-linecap="square" stroke-linejoin="miter" />
              <polygon points="${headBaseLeft} ${to.x},${to.y} ${headBaseRight}"
                fill="${style.fill}" stroke="#0f1115" stroke-width="2.5" stroke-linejoin="miter" />
              <circle cx="${badgeX}" cy="${badgeY}" r="13" fill="#0f1115" stroke="${style.fill}" stroke-width="2.5" />
              <text x="${badgeX}" y="${badgeY + 4.5}" text-anchor="middle" fill="#ffffff" font-family="JetBrains Mono, monospace" font-size="13" font-weight="700">${rank}</text>
            </g>
          `;
          return;
        }

        const ux = dx / len;
        const uy = dy / len;
        const startOffset = 18;
        const headLength = style.headSize;
        const headHalfWidth = style.headSize * 0.62;
        const halfShaft = style.width / 2;
        const sx = from.x + ux * startOffset;
        const sy = from.y + uy * startOffset;
        const bx = to.x - ux * headLength;
        const by = to.y - uy * headLength;
        const px = -uy;
        const py = ux;
        const p1 = `${sx + px * halfShaft},${sy + py * halfShaft}`;
        const p2 = `${bx + px * halfShaft},${by + py * halfShaft}`;
        const p3 = `${bx + px * headHalfWidth},${by + py * headHalfWidth}`;
        const p4 = `${to.x},${to.y}`;
        const p5 = `${bx - px * headHalfWidth},${by - py * headHalfWidth}`;
        const p6 = `${bx - px * halfShaft},${by - py * halfShaft}`;
        const p7 = `${sx - px * halfShaft},${sy - py * halfShaft}`;
        const badgeX = from.x + ux * 36;
        const badgeY = from.y + uy * 36;

        svgMarkup += `
          <g class="analysis-arrow-group" style="opacity: ${opacity};">
            <polygon points="${p1} ${p2} ${p3} ${p4} ${p5} ${p6} ${p7}"
              fill="${style.fill}" stroke="#0f1115" stroke-width="2.5" stroke-linejoin="round" />
            <circle cx="${badgeX}" cy="${badgeY}" r="13" fill="#0f1115" stroke="${style.fill}" stroke-width="2.5" />
            <text x="${badgeX}" y="${badgeY + 4.5}" text-anchor="middle" fill="#ffffff" font-family="JetBrains Mono, monospace" font-size="13" font-weight="700">${rank}</text>
          </g>
        `;
      });

      svg.innerHTML = svgMarkup;
    }

    // =========================================================================
    // 6. CHESSBOARD RENDERING & INTERACTION (Click-to-Move + Drag-and-Drop)
    // =========================================================================
    function renderBoard() {
      const grid = document.getElementById('chessboard-grid');
      const board = state.boardEditMode ? state.editorBoard : state.game.board();
      const inCheck = state.boardEditMode ? false : state.game.in_check();
      const turn = state.boardEditMode ? (document.getElementById('editor-side-to-move').value || 'w') : state.game.turn();
      const lastMove = state.viewIndex >= 0 ? state.history[state.viewIndex] : null;
      if (document.body.dataset.page === 'review' && gameReviewRows.length) { gameReviewMoveIndex = state.viewIndex; renderReviewMoveCard(); }

      let html = '';
      for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
          const boardRow = state.flipped ? 7 - r : r;
          const boardCol = state.flipped ? 7 - c : c;
          const fileChar = String.fromCharCode(97 + boardCol);
          const rankChar = String(8 - boardRow);
          const sq = fileChar + rankChar;
          const isLight = (boardRow + boardCol) % 2 === 0;
          const piece = board[boardRow][boardCol];

          const isLastMove = lastMove && (lastMove.from === sq || lastMove.to === sq);
          const isSelected = state.selectedSquare === sq;
          const isKingInCheck = inCheck && piece && piece.type === 'k' && piece.color === turn;
          const isLegalTarget = state.legalTargets.includes(sq);

          let sqClasses = `board-square relative flex items-center justify-center cursor-pointer select-none ${isLight ? 'sq-light' : 'sq-dark'}`;
          if (isLastMove) sqClasses += ' sq-last-move';
          if (isSelected) sqClasses += ' sq-selected';
          if (isKingInCheck) sqClasses += ' sq-check';

          // Rank & File Coordinates on edges
          const coordColor = isLight ? 'text-[#5b728a]' : 'text-[#e8edf2]';
          const rankLabel = c === 0 ? `<span class="absolute top-0.5 left-1 text-[10px] font-mono font-bold ${coordColor} pointer-events-none">${rankChar}</span>` : '';
          const fileLabel = r === 7 ? `<span class="absolute bottom-0.5 right-1 text-[10px] font-mono font-bold ${coordColor} pointer-events-none">${fileChar}</span>` : '';

          // Piece SVG
          let pieceHtml = '';
          if (piece) {
            const key = piece.color + piece.type.toUpperCase();
            pieceHtml = `<div class="w-full h-full flex items-center justify-center" draggable="${state.boardEditMode ? 'false' : 'true'}" data-sq="${sq}">${PIECE_SVGS[key]}</div>`;
          }

          // Legal move dot or capture ring
          let hintHtml = '';
          if (isLegalTarget) {
            hintHtml = piece
              ? `<div class="legal-capture-ring absolute"></div>`
              : `<div class="legal-dot absolute"></div>`;
          }

          html += `
            <div class="${sqClasses}" data-square="${sq}">
              ${rankLabel}
              ${fileLabel}
              ${pieceHtml}
              ${hintHtml}
            </div>
          `;
        }
      }

      grid.innerHTML = html;
      attachSquareEvents();
      updateBoardMetadata();
      if (state.boardEditMode) document.getElementById('arrows-svg').innerHTML = '';
      else drawTop3Arrows();
    }

    // Capture square centers before the board DOM is replaced, then animate
    // the moved piece into its destination after renderBoard() rebuilds it.
    function captureMoveAnimation(from, to, moveResult) {
      const center = (square) => {
        const el = document.querySelector(`.board-square[data-square="${square}"]`);
        if (!el) return null;
        const rect = el.getBoundingClientRect();
        return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
      };
      return [{ from: center(from), to }];
    }

    function animateMovedPieces(animations) {
      if (!animations || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      animations.forEach(({ from, to }) => {
        if (!from) return;
        const square = document.querySelector(`.board-square[data-square="${to}"]`);
        const piece = square && square.querySelector('[data-sq]');
        if (!piece) return;
        const rect = square.getBoundingClientRect();
        const target = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
        const dx = from.x - target.x;
        const dy = from.y - target.y;
        if (Math.abs(dx) + Math.abs(dy) < 1) return;
        piece.animate(
          [
            { transform: `translate(${dx}px, ${dy}px) scale(0.96)` },
            { transform: 'translate(0, 0) scale(1)' }
          ],
          { duration: 260, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
        );
      });
    }

    let editorPointerDragFrom = null;
    let editorPointerStart = null;
    let suppressEditorClick = false;

    function attachSquareEvents() {
      const squares = document.querySelectorAll('.board-square');
      squares.forEach((sqEl) => {
        const sq = sqEl.dataset.square;

        // Click / Tap handling and touch-friendly piece repositioning.
        sqEl.addEventListener('click', () => {
          if (state.boardEditMode) {
            if (suppressEditorClick) { suppressEditorClick = false; return; }
            handleEditorSquareClick(sq);
          } else {
            handleSquareClick(sq);
          }
        });

        if (state.boardEditMode) {
          sqEl.style.touchAction = 'none';
          sqEl.addEventListener('pointerdown', (e) => {
            if (e.button !== undefined && e.button !== 0) return;
            const file = sq.charCodeAt(0) - 97, rank = 8 - Number(sq[1]);
            if (!state.editorBoard[rank][file]) return;
            editorPointerDragFrom = sq;
            editorPointerStart = { x: e.clientX, y: e.clientY };
            suppressEditorClick = false;
            sqEl.classList.add('opacity-50');
            e.preventDefault();
          });
        }

        // Drag-and-Drop handling
        sqEl.addEventListener('dragstart', (e) => {
          const piece = state.game.get(sq);
          if (!piece || !canInteractWithPiece(piece)) {
            e.preventDefault();
            return;
          }
          // Keep the source square in the DOM during native drag. Re-rendering
          // here makes the browser capture the entire square as the drag image.
          const pieceSvg = sqEl.querySelector('.chess-piece');
          if (pieceSvg && e.dataTransfer.setDragImage) {
            const ghost = document.createElement('div');
            ghost.style.cssText = 'position:fixed;left:-1000px;top:-1000px;width:52px;height:52px;pointer-events:none;';
            const ghostPiece = pieceSvg.cloneNode(true);
            ghostPiece.style.width = '52px';
            ghostPiece.style.height = '52px';
            ghost.appendChild(ghostPiece);
            document.body.appendChild(ghost);
            e.dataTransfer.setDragImage(ghost, 26, 26);
            setTimeout(() => ghost.remove(), 0);
          }
          e.dataTransfer.setData('text/plain', sq);
          e.dataTransfer.effectAllowed = 'move';
        });

        sqEl.addEventListener('dragover', (e) => {
          e.preventDefault();
          e.dataTransfer.dropEffect = 'move';
        });

        sqEl.addEventListener('drop', (e) => {
          e.preventDefault();
          const fromSq = e.dataTransfer.getData('text/plain');
          if (fromSq && fromSq !== sq) {
            attemptPlayerMove(fromSq, sq);
          }
        });
      });
    }

    function canInteractWithPiece(piece) {
      if (state.game.game_over() && !state.boardEditMode) return false;
      if (piece.color !== state.game.turn()) return false;
      if (state.mode === 'play' && piece.color !== state.playerColor) return false;
      return true;
    }

    function selectSquare(sq) {
      state.selectedSquare = sq;
      const moves = state.game.moves({ square: sq, verbose: true });
      state.legalTargets = moves.map((m) => m.to);
      renderBoard();
    }

    function clearSelection() {
      state.selectedSquare = null;
      state.legalTargets = [];
      renderBoard();
    }

    function handleSquareClick(sq) {
      // If clicking a legal target from an already selected square, execute move
      if (state.selectedSquare && state.legalTargets.includes(sq)) {
        attemptPlayerMove(state.selectedSquare, sq);
        return;
      }

      // Otherwise select own piece if valid
      const piece = state.game.get(sq);
      if (piece && canInteractWithPiece(piece)) {
        if (state.selectedSquare === sq) {
          clearSelection();
        } else {
          selectSquare(sq);
        }
      } else {
        clearSelection();
      }
    }

    function attemptPlayerMove(from, to) {
      const piece = state.game.get(from);
      if (!piece) return;

      // Check if pawn promotion
      const isPromotion =
        piece.type === 'p' &&
        ((piece.color === 'w' && to[1] === '8') || (piece.color === 'b' && to[1] === '1'));

      if (isPromotion) {
        // Verify move is legal before showing promotion picker
        const legalMoves = state.game.moves({ square: from, verbose: true });
        if (!legalMoves.some((m) => m.to === to)) {
          clearSelection();
          return;
        }
        state.pendingPromotion = { from, to };
        showPromotionPicker(piece.color);
        return;
      }

      executeMove(from, to);
    }

    function showPromotionPicker(color) {
      const modal = document.getElementById('promotion-modal');
      const options = document.getElementById('promotion-options');
      const pieces = ['q', 'r', 'b', 'n'];

      options.innerHTML = pieces
        .map((p) => {
          const key = color + p.toUpperCase();
          return `
            <button onclick="confirmPromotion('${p}')" class="w-14 h-14 rounded-xl bg-studio-card hover:bg-emerald-500/20 border border-studio-border hover:border-emerald-400 flex items-center justify-center transition cursor-pointer">
              ${PIECE_SVGS[key]}
            </button>
          `;
        })
        .join('');
      modal.classList.remove('hidden');
    }

    function confirmPromotion(promoPiece) {
      document.getElementById('promotion-modal').classList.add('hidden');
      if (!state.pendingPromotion) return;
      const { from, to } = state.pendingPromotion;
      state.pendingPromotion = null;
      executeMove(from, to, promoPiece);
    }

    /**
     * Executes a legal move, truncates any future variation branch if stepping back in history,
     * records history metadata, updates UI, and triggers Stockfish Top-3 evaluation.
     */
    function executeMove(from, to, promotion = 'q') {
      const prevBestWhiteCp = state.topLines[1] ? state.topLines[1].whiteCp : state.lastBestEvalWhiteCp;
      const moverColor = state.game.turn();
      const animationSnapshot = state.boardEditMode ? null : captureMoveAnimation(from, to, null);

      const moveResult = state.game.move({ from, to, promotion });
      if (!moveResult) {
        clearSelection();
        return;
      }

      // Board editing uses the normal chess.js legal-move generator, but keeps
      // edits separate from the recorded game until Analyse Position is pressed.
      if (state.boardEditMode) {
        state.selectedSquare = null;
        state.legalTargets = [];
        renderBoard();
        updateBoardMetadata();
        return;
      }

      // In Game Review, board moves are temporary analysis variations.
      // Keep the imported PGN timeline untouched so Previous/Next can always
      // return to and continue through the original game.
      if (document.body.dataset.page === 'review' && gameReviewRows.length) {
        state.selectedSquare = null;
        state.legalTargets = [];
        state.pendingPromotion = null;
        state.topLines = {};
        clearArrowsSvg();
        renderBoard();
        animateMovedPieces(animationSnapshot);
        analyzeCurrentPosition();
        return;
      }

      // Preserve the complete reviewed game before starting a playable variation
      // on the general analysis page.
      if (state.history.length > 0 && !state.reviewHistoryBackup) {
        state.reviewHistoryBackup = state.history.map(move => ({ ...move }));
        state.reviewResumeIndex = state.viewIndex;
        state.history = state.history.slice(0, state.viewIndex + 1);
      }

      state.history.push({
        fen: state.game.fen(),
        san: moveResult.san,
        from: moveResult.from,
        to: moveResult.to,
        color: moverColor,
        piece: moveResult.piece,
        captured: moveResult.captured || null,
        promotion: moveResult.promotion || null,
        flags: moveResult.flags || '',
        prevBestWhiteCp,
        classification: null,
        evalText: '...',
        classified: false
      });

      state.viewIndex = state.history.length - 1;
      state.selectedSquare = null;
      state.legalTargets = [];

      // Add the castling rook to the animation using its pre-move square center.
      if (moveResult.flags && (moveResult.flags.includes('k') || moveResult.flags.includes('q'))) {
        const rookFrom = moverColor === 'w'
          ? (moveResult.flags.includes('k') ? 'h1' : 'a1')
          : (moveResult.flags.includes('k') ? 'h8' : 'a8');
        const rookTo = moverColor === 'w'
          ? (moveResult.flags.includes('k') ? 'f1' : 'd1')
          : (moveResult.flags.includes('k') ? 'f8' : 'd8');
        const rookEl = document.querySelector(`.board-square[data-square="${rookFrom}"]`);
        if (rookEl) {
          const rect = rookEl.getBoundingClientRect();
          animationSnapshot.push({ from: { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }, to: rookTo });
        }
      }

      // Clear old arrows before drawing the moved position. New arrows appear
      // only when Stockfish returns suggestions for this exact position.
      state.topLines = {};
      clearArrowsSvg();
      renderBoard();
      animateMovedPieces(animationSnapshot);
      renderMoveHistory();
      analyzeCurrentPosition();
    }

    // =========================================================================
    // 7. BOARD METADATA, CAPTURED PIECES & MOVE HISTORY NAVIGATION
    // =========================================================================
    function updateBoardMetadata() {
      const turnEl = document.getElementById('turn-indicator');
      const fenBadge = document.getElementById('game-fen-badge');
      const gameoverBanner = document.getElementById('gameover-banner');

      fenBadge.textContent = state.boardEditMode ? 'Custom position builder' : state.game.fen().split(' ').slice(0, 4).join(' ');

      if (state.boardEditMode) {
        const side = document.getElementById('editor-side-to-move').value;
        turnEl.textContent = (side === 'w' ? 'White' : 'Black') + ' to move · EDITING';
        turnEl.className = 'text-xs font-mono px-2.5 py-1 rounded-lg bg-sky-500/20 border border-sky-500/40 text-sky-300';
        gameoverBanner.classList.add('hidden');
      } else if (state.game.in_checkmate()) {
        const winner = state.game.turn() === 'w' ? 'Black' : 'White';
        turnEl.textContent = `Checkmate • ${winner} wins`;
        turnEl.className = 'text-xs font-mono px-2.5 py-1 rounded-lg bg-rose-500/20 border border-rose-500/40 text-rose-300';
        document.getElementById('gameover-title').textContent = 'Checkmate!';
        document.getElementById('gameover-subtitle').textContent = `${winner} wins the game`;
        gameoverBanner.classList.remove('hidden');
      } else if (state.game.in_draw() || state.game.in_stalemate()) {
        turnEl.textContent = 'Draw';
        turnEl.className = 'text-xs font-mono px-2.5 py-1 rounded-lg bg-amber-500/20 border border-amber-500/40 text-amber-300';
        document.getElementById('gameover-title').textContent = 'Game Drawn';
        document.getElementById('gameover-subtitle').textContent = state.game.in_stalemate() ? 'By Stalemate' : 'Insufficient material / Repetition';
        gameoverBanner.classList.remove('hidden');
      } else {
        gameoverBanner.classList.add('hidden');
        const isWhiteTurn = state.game.turn() === 'w';
        turnEl.textContent = isWhiteTurn ? 'White to move' : 'Black to move';
        turnEl.className = `text-xs font-mono px-2.5 py-1 rounded-lg bg-studio-panel border border-studio-border ${isWhiteTurn ? 'text-emerald-400' : 'text-sky-400'}`;
      }

      // Player labels depending on flip orientation
      const topName = document.getElementById('top-player-name');
      const bottomName = document.getElementById('bottom-player-name');
      const topAvatar = document.getElementById('top-player-avatar');
      const bottomAvatar = document.getElementById('bottom-player-avatar');

      const whiteLabel = state.mode === 'play' && state.playerColor === 'b' ? 'Stockfish AI (White)' : 'White';
      const blackLabel = state.mode === 'play' && state.playerColor === 'w' ? 'Stockfish AI (Black)' : 'Black';

      if (!state.flipped) {
        topName.textContent = blackLabel;
        topAvatar.textContent = '♟';
        topAvatar.className = 'w-7 h-7 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center text-xs font-bold text-slate-300';
        bottomName.textContent = whiteLabel;
        bottomAvatar.textContent = '♙';
        bottomAvatar.className = 'w-7 h-7 rounded-lg bg-slate-200 border border-slate-300 flex items-center justify-center text-xs font-bold text-slate-900';
      } else {
        topName.textContent = whiteLabel;
        topAvatar.textContent = '♙';
        topAvatar.className = 'w-7 h-7 rounded-lg bg-slate-200 border border-slate-300 flex items-center justify-center text-xs font-bold text-slate-900';
        bottomName.textContent = blackLabel;
        bottomAvatar.textContent = '♟';
        bottomAvatar.className = 'w-7 h-7 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center text-xs font-bold text-slate-300';
      }

      updateCapturedMaterial();
    }

    function updateCapturedMaterial() {
      const initial = { p: 8, n: 2, b: 2, r: 2, q: 1 };
      const current = { w: { p: 0, n: 0, b: 0, r: 0, q: 0 }, b: { p: 0, n: 0, b: 0, r: 0, q: 0 } };
      const board = state.game.board();

      for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
          const p = board[r][c];
          if (p && p.type !== 'k') {
            current[p.color][p.type]++;
          }
        }
      }

      const symbols = { q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' };
      const values = { q: 9, r: 5, b: 3, n: 3, p: 1 };
      let whiteCapturedStr = '';
      let blackCapturedStr = '';
      let whiteMat = 0;
      let blackMat = 0;

      ['q', 'r', 'b', 'n', 'p'].forEach((t) => {
        const lostByBlack = Math.max(0, initial[t] - current.b[t]);
        const lostByWhite = Math.max(0, initial[t] - current.w[t]);
        whiteCapturedStr += symbols[t].repeat(lostByBlack);
        blackCapturedStr += symbols[t].repeat(lostByWhite);
        whiteMat += current.w[t] * values[t];
        blackMat += current.b[t] * values[t];
      });

      const diff = whiteMat - blackMat;
      if (diff > 0) whiteCapturedStr += ` +${diff}`;
      if (diff < 0) blackCapturedStr += ` +${Math.abs(diff)}`;

      const topCap = document.getElementById('top-captured');
      const botCap = document.getElementById('bottom-captured');
      if (!state.flipped) {
        topCap.textContent = blackCapturedStr;
        botCap.textContent = whiteCapturedStr;
      } else {
        topCap.textContent = whiteCapturedStr;
        botCap.textContent = blackCapturedStr;
      }
    }

    function renderMoveHistory() {
      const container = document.getElementById('move-history-scroll');
      const countBadge = document.getElementById('move-count-badge');
      countBadge.textContent = `${state.history.length} ${state.history.length === 1 ? 'ply' : 'plies'}`;
      const returnButton = document.getElementById('btn-return-review-history');
      if (returnButton) returnButton.classList.toggle('hidden', !state.reviewHistoryBackup);

      if (state.history.length === 0) {
        container.innerHTML = `<div class="p-4 text-center text-slate-500 font-sans text-xs">Make a move on the board or select a candidate line to begin analysis.</div>`;
        return;
      }

      let html = '';
      for (let i = 0; i < state.history.length; i += 2) {
        const moveNum = Math.floor(i / 2) + 1;
        const wMove = state.history[i];
        const bMove = state.history[i + 1];

        const wActive = state.viewIndex === i ? 'bg-emerald-500/20 text-white font-bold' : 'text-slate-200 hover:bg-studio-hover';
        const bActive = state.viewIndex === i + 1 ? 'bg-emerald-500/20 text-white font-bold' : 'text-slate-200 hover:bg-studio-hover';

        const wBadge = wMove.classification
          ? `<span class="text-[9px] px-1.5 py-0.2 rounded border ${wMove.classification.badge}">${wMove.classification.label}</span>`
          : '';
        const bBadge = bMove && bMove.classification
          ? `<span class="text-[9px] px-1.5 py-0.2 rounded border ${bMove.classification.badge}">${bMove.classification.label}</span>`
          : '';

        html += `
          <div class="grid grid-cols-12 items-center px-2.5 py-1.5">
            <span class="col-span-2 text-slate-500">${moveNum}.</span>
            <button onclick="jumpToMove(${i})" class="col-span-5 text-left px-2 py-1 rounded-lg flex items-center justify-between gap-1 transition cursor-pointer ${wActive}">
              <span>${wMove.san}</span>
              ${wBadge}
            </button>
            ${
              bMove
                ? `<button onclick="jumpToMove(${i + 1})" class="col-span-5 text-left px-2 py-1 rounded-lg flex items-center justify-between gap-1 transition cursor-pointer ${bActive}">
                    <span>${bMove.san}</span>
                    ${bBadge}
                  </button>`
                : `<span class="col-span-5"></span>`
            }
          </div>
        `;
      }

      container.innerHTML = html;
      container.scrollTop = container.scrollHeight;
    }

    let historyJumpToken = 0;
    function jumpToMove(index, animatedStep = false, skipAnalysis = false) {
      if (index < -1 || index >= state.history.length) return;
      const previousIndex = state.viewIndex;
      if (!animatedStep) historyJumpToken++;

      // Long jumps (move-list selection, First/Last) replay every intervening
      // ply so pieces never teleport across the board.
      if (!animatedStep && Math.abs(index - previousIndex) > 1) {
        const token = historyJumpToken;
        const target = index;
        (async () => {
          while (state.viewIndex !== target) {
            if (token !== historyJumpToken) return;
            const next = state.viewIndex + (target > state.viewIndex ? 1 : -1);
            jumpToMove(next, true, next !== target);
            if (next !== target) await new Promise(resolve => setTimeout(resolve, 275));
          }
        })();
        return;
      }

      let animationSnapshot = null;
      // Animate normal previous/next navigation, including moves in imported PGNs.
      if (Math.abs(index - previousIndex) === 1) {
        const transition = index > previousIndex ? state.history[index] : state.history[previousIndex];
        if (transition) {
          const from = index > previousIndex ? transition.from : transition.to;
          const to = index > previousIndex ? transition.to : transition.from;
          animationSnapshot = captureMoveAnimation(from, to, transition);
        }
      }
      state.viewIndex = index;
      state.selectedSquare = null;
      state.legalTargets = [];

      if (index === -1) {
        const startFen = document.getElementById('preset-select').value;
        state.game = new Chess(PRESET_POSITIONS[startFen] || PRESET_POSITIONS.start);
      } else {
        state.game = new Chess(state.history[index].fen);
      }

      renderBoard();
      if (animationSnapshot) animateMovedPieces(animationSnapshot);
      renderMoveHistory();
      if (!skipAnalysis) analyzeCurrentPosition();
    }

    function returnToReviewHistory() {
      if (!state.reviewHistoryBackup) return;
      state.history = state.reviewHistoryBackup;
      state.viewIndex = Math.min(state.reviewResumeIndex, state.history.length - 1);
      state.reviewHistoryBackup = null;
      state.reviewResumeIndex = -1;
      state.selectedSquare = null;
      state.legalTargets = [];
      state.pendingPromotion = null;
      state.game = state.viewIndex < 0
        ? new Chess(PRESET_POSITIONS[document.getElementById('preset-select').value] || PRESET_POSITIONS.start)
        : new Chess(state.history[state.viewIndex].fen);
      state.topLines = {};
      clearArrowsSvg();
      renderBoard();
      renderMoveHistory();
      analyzeCurrentPosition();
      showToast('Returned to the original reviewed game.', 'success');
    }

    function setBoardEditControls(active) {
      const edit = document.getElementById('btn-edit-board');
      const apply = document.getElementById('btn-apply-board-edit');
      const cancel = document.getElementById('btn-cancel-board-edit');
      if (edit) edit.classList.toggle('hidden', active);
      if (apply) { apply.classList.toggle('hidden', !active); apply.classList.toggle('flex', active); }
      if (cancel) { cancel.classList.toggle('hidden', !active); cancel.classList.toggle('flex', active); }
    }

    function buildEditorPalette() {
      const palette = document.getElementById('editor-piece-palette');
      const items = [];
      ['w','b'].forEach(color => ['k','q','r','b','n','p'].forEach(type => items.push({color,type})));
      palette.innerHTML = items.map(item => {
        const key = item.color + item.type.toUpperCase();
        const active = !state.editorEraseMode && state.editorSelectedPiece.color === item.color && state.editorSelectedPiece.type === item.type;
        return '<button type="button" data-editor-color="' + item.color + '" data-editor-type="' + item.type + '" class="rounded-lg border p-2 flex flex-col items-center gap-1 ' + (active ? 'border-sky-400 bg-sky-500/20' : 'border-studio-border bg-studio-bg') + '">' + PIECE_SVGS[key] + '<span class="text-[10px] text-slate-400">' + (item.color === 'w' ? 'White ' : 'Black ') + item.type.toUpperCase() + '</span></button>';
      }).join('') + '<button type="button" id="editor-eraser" class="rounded-lg border p-2 text-xs ' + (state.editorEraseMode ? 'border-rose-400 bg-rose-500/20' : 'border-studio-border bg-studio-bg') + '">⌫<span class="block text-[10px]">Erase</span></button>';
      palette.querySelectorAll('[data-editor-type]').forEach(btn => btn.addEventListener('click', () => {
        state.editorSelectedPiece = { color: btn.dataset.editorColor, type: btn.dataset.editorType };
        state.editorEraseMode = false;
        buildEditorPalette();
      }));
      document.getElementById('editor-eraser').addEventListener('click', () => { state.editorEraseMode = true; buildEditorPalette(); });
    }

    function editorCounts() {
      const limits = { k:1, q:9, r:10, b:10, n:10, p:8 };
      const counts = { w:{k:0,q:0,r:0,b:0,n:0,p:0}, b:{k:0,q:0,r:0,b:0,n:0,p:0} };
      state.editorBoard.forEach(row => row.forEach(piece => { if (piece) counts[piece.color][piece.type]++; }));
      return { limits, counts };
    }

    function validateEditorPosition() {
      const data = editorCounts();
      const errors = [];
      ['w','b'].forEach(color => {
        if (data.counts[color].k !== 1) errors.push((color === 'w' ? 'White' : 'Black') + ' must have exactly one king');
        Object.keys(data.limits).forEach(type => {
          if (data.counts[color][type] > data.limits[type]) errors.push((color === 'w' ? 'White' : 'Black') + ' has too many ' + type.toUpperCase() + ' pieces (max ' + data.limits[type] + ')');
        });
      });
      state.editorBoard.forEach((row, rowIndex) => row.forEach(piece => {
        if (piece && piece.type === 'p' && (rowIndex === 0 || rowIndex === 7)) {
          errors.push((piece.color === 'w' ? 'White' : 'Black') + ' pawns cannot be placed on the first or eighth rank');
        }
      }));
      const el = document.getElementById('editor-validation');
      el.textContent = errors.length ? errors.join(' · ') : 'Position meets piece-count limits and has both kings. Ready to analyse.';
      el.className = 'text-[11px] ' + (errors.length ? 'text-amber-300' : 'text-emerald-300');
      return errors;
    }

    function moveEditorPiece(fromSquare, toSquare) {
      if (!state.boardEditMode || !fromSquare || !toSquare || fromSquare === toSquare) return false;
      const fromFile = fromSquare.charCodeAt(0) - 97, fromRank = 8 - Number(fromSquare[1]);
      const toFile = toSquare.charCodeAt(0) - 97, toRank = 8 - Number(toSquare[1]);
      const piece = state.editorBoard[fromRank][fromFile];
      if (!piece) return false;
      if (piece.type === 'p' && (toRank === 0 || toRank === 7)) {
        showToast('Pawns cannot be moved to the first or eighth rank.', 'warn');
        return false;
      }
      // Moving an existing piece preserves its colour/type and does not
      // consume another piece from the editor's piece allowance.
      state.editorBoard[fromRank][fromFile] = null;
      state.editorBoard[toRank][toFile] = piece;
      state.selectedSquare = null;
      renderBoard();
      validateEditorPosition();
      return true;
    }

    function handleEditorSquareClick(square) {
      const file = square.charCodeAt(0) - 97, rank = 8 - Number(square[1]);
      const old = state.editorBoard[rank][file];
      if (!state.editorEraseMode && state.editorSelectedPiece.type === 'p' && (rank === 0 || rank === 7)) {
        showToast('Pawns cannot be placed on the first or eighth rank.', 'warn');
        return;
      }
      if (state.editorEraseMode) state.editorBoard[rank][file] = null;
      else {
        state.editorBoard[rank][file] = null;
        const data = editorCounts(), chosen = state.editorSelectedPiece;
        if (data.counts[chosen.color][chosen.type] >= data.limits[chosen.type]) {
          state.editorBoard[rank][file] = old;
          showToast('Piece limit reached for ' + (chosen.color === 'w' ? 'White ' : 'Black ') + chosen.type.toUpperCase() + '.', 'warn');
          return;
        }
        state.editorBoard[rank][file] = { color: chosen.color, type: chosen.type };
      }
      renderBoard();
      validateEditorPosition();
    }

    function editorBoardToFen() {
      const rows = state.editorBoard.map(row => {
        let out = '', empty = 0;
        row.forEach(piece => {
          if (!piece) empty++;
          else {
            if (empty) { out += empty; empty = 0; }
            out += piece.color === 'w' ? piece.type.toUpperCase() : piece.type;
          }
        });
        if (empty) out += empty;
        return out;
      });
      return rows.join('/') + ' ' + document.getElementById('editor-side-to-move').value + ' - - 0 1';
    }

    function startBoardEditMode() {
      if (state.boardEditMode) return;
      state.boardEditSnapshot = { fen: state.game.fen(), history: state.history.slice(), viewIndex: state.viewIndex, mode: state.mode };
      state.boardEditMode = true;
      state.boardEditSource = 'manual';
      state.editorBoard = Array.from({ length: 8 }, () => Array(8).fill(null));
      state.editorSelectedPiece = { color: 'w', type: 'q' };
      state.editorEraseMode = false;
      state.mode = 'analysis';
      document.getElementById('mode-analysis').className = 'py-2 px-3 rounded-lg text-xs font-semibold bg-emerald-500 text-slate-950 shadow transition cursor-pointer';
      document.getElementById('mode-play').className = 'py-2 px-3 rounded-lg text-xs font-semibold text-slate-300 hover:text-white transition cursor-pointer';
      document.getElementById('play-vs-options').classList.add('hidden');
      state.selectedSquare = null;
      state.legalTargets = [];
      state.pendingPromotion = null;
      state.topLines = {};
      clearArrowsSvg();
      document.getElementById('arrows-svg').innerHTML = '';
      document.getElementById('promotion-modal').classList.add('hidden');
      document.getElementById('board-editor-panel').classList.remove('hidden');
      buildEditorPalette();
      setBoardEditControls(true);
      renderBoard();
      updateBoardMetadata();
      validateEditorPosition();
      showToast('Empty board editor opened. Select pieces below and place them on any square.', 'info');
    }

    function cancelBoardEditMode() {
      if (!state.boardEditMode || !state.boardEditSnapshot) return;
      const saved = state.boardEditSnapshot;
      state.game = new Chess(saved.fen);
      state.history = saved.history;
      state.viewIndex = saved.viewIndex;
      state.mode = saved.mode;
      if (typeof saved.flipped === 'boolean') state.flipped = saved.flipped;
      state.boardEditMode = false;
      state.boardEditSource = null;
      state.boardEditSnapshot = null;
      state.editorBoard = null;
      state.editorSelectedPiece = null;
      state.editorEraseMode = false;
      state.selectedSquare = null;
      state.legalTargets = [];
      state.pendingPromotion = null;

      // Fully close and clean up the editor UI when leaving via Cancel.
      // Previously the palette remained visible because only the action
      // buttons were switched back to their non-edit state.
      document.getElementById('board-editor-panel').classList.add('hidden');
      document.getElementById('editor-piece-palette').innerHTML = '';
      editorPointerDragFrom = null;
      editorPointerStart = null;
      suppressEditorClick = false;
      document.querySelectorAll('.board-square.opacity-50').forEach(el => el.classList.remove('opacity-50'));

      setBoardEditControls(false);
      renderBoard();
      renderMoveHistory();
      updateBoardMetadata();
      analyzeCurrentPosition();
      showToast('Edits discarded. Original position restored.', 'info');
    }

    function commitBoardEditMode() {
      if (!state.boardEditMode) return;
      const errors = validateEditorPosition();
      if (errors.length) { showToast('Cannot analyse yet: ' + errors.join('; ') + '.', 'error'); return; }
      const fen = editorBoardToFen();

      // Imported screenshots may legitimately depict a completed checkmate.
      // Keep the normal manual-editor safeguard, but allow imported mate positions to be committed.
      if (state.boardEditSource !== 'image') {
        // Reject a board that is already checkmate for either colour, even if
        // the selected side-to-move field is the opposite colour.
        try {
          const candidateGame = new Chess(fen);
          const matedSide = getCheckmatedSideRegardlessOfTurn(candidateGame);
          if (matedSide) {
            const mated = matedSide === 'w' ? 'White' : 'Black';
            const winner = matedSide === 'w' ? 'Black' : 'White';
            showToast(
              '⚠️ This position is already checkmate: ' + mated + ' has no legal move and ' + winner + ' has won. Analysis cannot continue. Please edit the board and try again.',
              'warn'
            );
            return;
          }
        } catch (error) {
          showToast('Position could not be checked for checkmate. Please review the board and try again.', 'error');
          return;
        }
  
      }

      const validation = new Chess().validate_fen(fen);
      if (!validation.valid) { showToast('Position cannot be loaded: ' + validation.error, 'error'); return; }
      try { state.game = new Chess(fen); } catch (error) { showToast('Chess engine rejected this position: ' + error.message, 'error'); return; }
      state.boardEditMode = false;
      state.boardEditSource = null;
      state.editorBoard = null;
      document.getElementById('board-editor-panel').classList.add('hidden');
      state.boardEditSnapshot = null;
      state.history = [];
        state.reviewHistoryBackup = null;
        state.reviewResumeIndex = -1;
      state.viewIndex = -1;
      state.selectedSquare = null;
      state.legalTargets = [];
      state.pendingPromotion = null;
      state.lastBestEvalWhiteCp = 25;
      setBoardEditControls(false);
      renderBoard();
      renderMoveHistory();
      updateBoardMetadata();
      analyzeCurrentPosition();
      showToast('Edited position is now the new analysis starting point.', 'success');
    }

    function getCheckmatedSideRegardlessOfTurn(game) {
      const fenParts = game.fen().split(' ');
      if (fenParts.length < 2) return null;

      // Check each colour as the side to move. This catches imported or
      // edited positions whose FEN turn field is inconsistent with mate.
      for (const color of ['w', 'b']) {
        const testFenParts = [...fenParts];
        testFenParts[1] = color;
        try {
          const testGame = new Chess(testFenParts.join(' '));
          if (testGame.in_checkmate()) return color;
        } catch (error) {
          // Ignore an invalid test position and continue checking.
        }
      }
      return null;
    }

    function editFromSelectedPosition() {
      if (state.viewIndex < -1 || state.viewIndex >= state.history.length) return;

      // Detect checkmate for either king, even when the FEN turn field is wrong.
      const matedSide = getCheckmatedSideRegardlessOfTurn(state.game);
      if (matedSide) {
        const winner = matedSide === 'w' ? 'Black' : 'White';
        const mated = matedSide === 'w' ? 'White' : 'Black';
        showToast(
          '⚠️ ' + mated + ' is already checkmated — ' + winner + ' has won. You cannot continue from this position. Go back to a move before checkmate, or use Edit Board to change the position.',
          'warn'
        );
        return;
      }

      const removed = state.history.length - (state.viewIndex + 1);
      state.history = state.history.slice(0, state.viewIndex + 1);

      // Branching a game is an analysis action: allow either side to be edited.
      state.mode = 'analysis';
      document.getElementById('mode-analysis').className = 'py-2 px-3 rounded-lg text-xs font-semibold bg-emerald-500 text-slate-950 shadow transition cursor-pointer';
      document.getElementById('mode-play').className = 'py-2 px-3 rounded-lg text-xs font-semibold text-slate-300 hover:text-white transition cursor-pointer';
      document.getElementById('play-vs-options').classList.add('hidden');

      state.selectedSquare = null;
      state.legalTargets = [];
      renderBoard();
      renderMoveHistory();
      analyzeCurrentPosition();

      showToast(
        removed > 0
          ? 'Variation created. Moves after this position were removed from the active line; continue playing to build a new line.'
          : 'Editing enabled. Make a move on the board to continue this line.',
        'success'
      );
    }

    function resetPositionImageImport() {
      pendingImageFile = null;
      pendingImagePlacement = null;
      pendingImageConfidence = null;
      pendingImageOrientation = 'unknown';
      const fileInput = document.getElementById('chess-image-file');
      const cameraInput = document.getElementById('chess-image-camera');
      if (fileInput) fileInput.value = '';
      if (cameraInput) cameraInput.value = '';
      if (imagePreviewUrl) { URL.revokeObjectURL(imagePreviewUrl); imagePreviewUrl = null; }
      const preview = document.getElementById('chess-image-preview');
      if (preview) preview.removeAttribute('src');
      document.getElementById('chess-image-preview-wrap').classList.add('hidden');
      document.getElementById('image-scan-confidence').classList.add('hidden');
      document.getElementById('btn-scan-chess-image').disabled = true;
      document.getElementById('btn-confirm-image-position').disabled = true;
      document.getElementById('image-scan-status').textContent = 'Choose a chess screenshot or take a photo.';
    }

    function openPositionImageModal() {
      resetPositionImageImport();
      const modal = document.getElementById('position-image-modal');
      modal.classList.remove('hidden');
      document.getElementById('image-side-to-move').value = 'w';
    }

    function closePositionImageModal() {
      document.getElementById('position-image-modal').classList.add('hidden');
      resetPositionImageImport();
    }

    function selectPositionImage(file) {
      if (!file) return;
      if (!file.type || !file.type.startsWith('image/')) {
        showToast('Please choose a valid image file.', 'warn');
        return;
      }
      pendingImageFile = file;
      pendingImagePlacement = null;
      pendingImageConfidence = null;
      pendingImageOrientation = 'unknown';
      document.getElementById('btn-scan-chess-image').disabled = false;
      document.getElementById('btn-confirm-image-position').disabled = true;
      document.getElementById('image-scan-confidence').classList.add('hidden');
      document.getElementById('image-scan-status').textContent = 'Image selected. Scan it to detect the chessboard and pieces.';
      if (imagePreviewUrl) URL.revokeObjectURL(imagePreviewUrl);
      imagePreviewUrl = URL.createObjectURL(file);
      document.getElementById('chess-image-preview').src = imagePreviewUrl;
      document.getElementById('chess-image-preview-wrap').classList.remove('hidden');
    }

    function hasReliablePawnOrientationSignal(placement) {
      const ranks = placement.split('/');
      const pawnRanks = { w: [], b: [] };
      ranks.forEach((row, index) => {
        const rank = 8 - index;
        let fileCount = 0;
        for (const symbol of row) {
          if (/^[1-8]$/.test(symbol)) fileCount += Number(symbol);
          else {
            if (symbol === 'P') pawnRanks.w.push(rank);
            if (symbol === 'p') pawnRanks.b.push(rank);
            fileCount += 1;
          }
        }
        if (fileCount !== 8) return;
      });
      if (!pawnRanks.w.length || !pawnRanks.b.length) return false;
      const mean = list => list.reduce((sum, rank) => sum + rank, 0) / list.length;
      return Math.abs(mean(pawnRanks.w) - mean(pawnRanks.b)) > 0.01;
    }

    async function scanPositionImage() {
      if (!pendingImageFile) {
        showToast('Choose a chess image first.', 'warn');
        return;
      }
      const scanButton = document.getElementById('btn-scan-chess-image');
      const confirmButton = document.getElementById('btn-confirm-image-position');
      const status = document.getElementById('image-scan-status');
      const confidence = document.getElementById('image-scan-confidence');
      scanButton.disabled = true;
      confirmButton.disabled = true;
      confidence.classList.add('hidden');
      status.textContent = 'Loading the in-browser recognition model… The first scan may take a little longer.';
      try {
        if (!positionImageModule) {
          positionImageModule = await import('https://esm.sh/@scoriiu/fenshot@0.1.6?bundle');
        }
        if (!positionImageRecognizer) {
          positionImageRecognizer = positionImageModule.createRecognizer({
            modelUrl: 'https://cdn.jsdelivr.net/npm/@scoriiu/fenshot@0.1.6/model/chess-tiles-v2.onnx',
            wasmPaths: 'https://cdn.jsdelivr.net/npm/onnxruntime-web@1.31.1/dist/'
          });
        }
        status.textContent = 'Scanning the image for a chessboard and classifying its 64 squares…';
        const result = await positionImageRecognizer.recognize(pendingImageFile);
        if (!result) {
          throw new Error('No chessboard was detected. Use a clear screenshot showing the complete board.');
        }
        const resolved = positionImageModule.resolveOrientation(result.placement);
        pendingImagePlacement = resolved.placement;
        pendingImageConfidence = result;
        pendingImageOrientation = hasReliablePawnOrientationSignal(result.placement) ? resolved.orientation : 'unknown';
        const percent = Math.round(result.meanConfidence * 100);
        const minPercent = Math.round(result.minConfidence * 100);
        confidence.classList.remove('hidden');
        const orientationMessage = pendingImageOrientation === 'unknown'
          ? ' Board viewpoint is ambiguous (not enough pawn-direction information); check the orientation manually in the editor.'
          : (pendingImageOrientation === 'black' ? ' Black-side viewpoint detected; the board will open flipped.' : ' White-side viewpoint detected; the board will open with White at the bottom.');
        confidence.textContent = (result.reliable
          ? 'Recognition confidence: ' + percent + '% average; ' + minPercent + '% lowest square confidence.'
          : 'Low-confidence scan: ' + percent + '% average; ' + minPercent + '% lowest square confidence.') + orientationMessage + ' Review every piece in the editor before analysis.';
        confidence.className = result.reliable
          ? 'text-xs rounded-lg p-2.5 bg-emerald-500/10 border border-emerald-500/30 text-emerald-300'
          : 'text-xs rounded-lg p-2.5 bg-amber-500/10 border border-amber-500/30 text-amber-300';
        status.textContent = 'Chessboard detected. Orientation: ' + (pendingImageOrientation === 'unknown' ? 'uncertain' : pendingImageOrientation === 'black' ? 'Black viewpoint' : 'White viewpoint') + '. Load it into the editor to review the board before analysis.';
        confirmButton.disabled = false;
      } catch (error) {
        console.error('Chess image recognition failed:', error);
        status.textContent = error && error.message ? error.message : 'Image recognition failed. Try another screenshot.';
        showToast('Could not recognise this chess image. See the import panel for details.', 'error');
      } finally {
        scanButton.disabled = !pendingImageFile;
      }
    }

    function confirmImportedImagePosition() {
      if (!pendingImagePlacement || !positionImageModule) {
        showToast('Scan a chess image before loading it into the editor.', 'warn');
        return;
      }
      const turn = document.getElementById('image-side-to-move').value;
      let fen;
      try {
        fen = positionImageModule.placementToFen(pendingImagePlacement, turn);
        const test = new Chess();
        const validation = test.validate_fen(fen);
        if (!validation.valid) throw new Error(validation.error || 'The detected position is not a valid FEN.');
      } catch (error) {
        showToast('The detected position could not be loaded: ' + (error.message || 'Invalid position.'), 'error');
        return;
      }

      // Preserve the current position so Cancel can restore it.
      state.boardEditSnapshot = {
        fen: state.game.fen(),
        history: state.history.slice(),
        viewIndex: state.viewIndex,
        mode: state.mode,
        flipped: state.flipped
      };

      const placement = fen.split(' ')[0];
      const rows = placement.split('/');
      if (rows.length !== 8) {
        showToast('The recogniser returned an incomplete board. Please scan another image.', 'error');
        state.boardEditSnapshot = null;
        return;
      }

      // Convert the recognised FEN placement directly into the existing editor grid.
      // This makes every detected piece individually removable or replaceable.
      state.editorBoard = rows.map(row => {
        const cells = [];
        for (const symbol of row) {
          if (/^[1-8]$/.test(symbol)) {
            for (let i = 0; i < Number(symbol); i++) cells.push(null);
          } else if (/^[prnbqkPRNBQK]$/.test(symbol)) {
            cells.push({
              color: symbol === symbol.toUpperCase() ? 'w' : 'b',
              type: symbol.toLowerCase()
            });
          } else {
            throw new Error('The recogniser returned an unknown chess piece.');
          }
        }
        if (cells.length !== 8) throw new Error('The recogniser returned a row with an invalid number of squares.');
        return cells;
      });

      state.game = new Chess(fen);
      state.history = [];
        state.reviewHistoryBackup = null;
        state.reviewResumeIndex = -1;
      state.viewIndex = -1;
      state.selectedSquare = null;
      state.legalTargets = [];
      state.pendingPromotion = null;
      state.boardEditMode = true;
      state.boardEditSource = 'image';
      if (pendingImageOrientation !== 'unknown') state.flipped = pendingImageOrientation === 'black';
      state.editorSelectedPiece = { color: 'w', type: 'q' };
      state.editorEraseMode = false;
      state.mode = 'analysis';

      document.getElementById('editor-side-to-move').value = turn;
      document.getElementById('mode-analysis').className = 'py-2 px-3 rounded-lg text-xs font-semibold bg-emerald-500 text-slate-950 shadow transition cursor-pointer';
      document.getElementById('mode-play').className = 'py-2 px-3 rounded-lg text-xs font-semibold text-slate-300 hover:text-white transition cursor-pointer';
      document.getElementById('play-vs-options').classList.add('hidden');
      document.getElementById('board-editor-panel').classList.remove('hidden');
      document.getElementById('board-editor-panel').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      document.getElementById('image-scan-status').textContent = 'Position loaded into the editor. ' + (pendingImageOrientation === 'unknown' ? 'Orientation could not be confirmed; use Flip Board if the viewpoint is reversed. ' : (pendingImageOrientation === 'black' ? 'Black-side orientation detected and applied. ' : 'White-side orientation detected and applied. ')) + 'Correct any pieces, then click Analyse Position.';
      setBoardEditControls(true);
      buildEditorPalette();
      closePositionImageModal();
      renderBoard();
      renderMoveHistory();
      updateBoardMetadata();
      validateEditorPosition();

      if (pendingImageConfidence && !pendingImageConfidence.reliable) {
        showToast('Low-confidence scan loaded for manual correction. Use Erase or select the correct piece before analysing.', 'warn');
      } else {
        showToast('Position loaded into the editor. Check every piece, then click Analyse Position.', 'success');
      }

      pendingImageFile = null;
      pendingImagePlacement = null;
      pendingImageConfidence = null;
      pendingImageOrientation = 'unknown';
    }

    function parseImportedPgn(raw) {
      const source=String(raw||'').replace(/^\uFEFF/,'').trim();
      if(!source) return {game:null,error:'The PGN box is empty.'};
      // First use chess.js' PGN reader in permissive SAN mode.
      try {
        const parsed=new Chess();
        if(parsed.load_pgn(source,{sloppy:true})) return {game:parsed,error:null};
      } catch(e) {}
      // Compatibility fallback for Chess.com exports and copied PGNs:
      // remove headers, comments, variations and move-number tokens, then
      // replay each SAN token through chess.js legal move validation.
      let movetext=source.replace(/^\s*\[[^\]]*\]\s*$/gm,'')
        .replace(/\{[^}]*\}/gs,'').replace(/;[^\r\n]*/g,'')
        .replace(/\$\d+/g,'');
      let clean='',depth=0;
      for(const ch of movetext) {
        if(ch==='('){depth++;continue;}
        if(ch===')'){depth=Math.max(0,depth-1);continue;}
        if(depth===0)clean+=ch;
      }
      clean=clean.replace(/\d+\.(?:\.\.)?/g,' ').replace(/\.\.\./g,' ').replace(/\s+/g,' ').trim();
      const tokens=clean.split(' ').filter(Boolean);
      const game=new Chess();
      for(let token of tokens) {
        if(/^(1-0|0-1|1\/2-1\/2|\*)$/.test(token)) break;
        token=token.replace(/[!?]+$/,'');
        if(!token)continue;
        try { if(game.move(token,{sloppy:true})) continue; } catch(e) {}
        return {game:null,error:'Could not read move "'+token+'". Check that the copied PGN is complete and unmodified.'};
      }
      if(!game.history().length)return {game:null,error:'No legal moves were found in the PGN.'};
      return {game,error:null};
    }

    function loadPositionFromFenOrPgn(rawInput) {
      lastRecognizedOpening = null;
      const text = rawInput.trim();
      if (!text) {
        showToast('Please enter a valid FEN or PGN string.', 'warn');
        return;
      }

      // 1. Try loading as FEN first
      const fenTest = new Chess();
      const fenValidation = fenTest.validate_fen(text);
      if (fenValidation.valid) {
        state.game = new Chess(text);
        state.history = [];
        state.reviewHistoryBackup = null;
        state.reviewResumeIndex = -1;
        state.viewIndex = -1;
        state.selectedSquare = null;
        state.legalTargets = [];
        renderBoard();
        renderMoveHistory();
        analyzeCurrentPosition();
        showToast('Position loaded from FEN!', 'success');
        return;
      }

      // 2. Try loading as PGN
      const parsedPgn = parseImportedPgn(text);
      const pgnGame = parsedPgn.game;
      if (pgnGame) {
        const verboseMoves = pgnGame.history({ verbose: true });
        state.game = new Chess();
        state.history = [];
        state.reviewHistoryBackup = null;
        state.reviewResumeIndex = -1;
        verboseMoves.forEach((m) => {
          state.game.move(m);
          state.history.push({
            fen: state.game.fen(),
            san: m.san,
            from: m.from,
            to: m.to,
            color: m.color,
            prevBestWhiteCp: 0,
            classification: null,
            evalText: '',
            classified: true
          });
        });
        // Keep the complete game in history, but begin at the initial position.
        // The user can step through every move with the move-navigation controls.
        state.game = new Chess();
        state.viewIndex = -1;
        state.selectedSquare = null;
        state.legalTargets = [];
        renderBoard();
        renderMoveHistory();
        analyzeCurrentPosition();
        showToast(`Loaded PGN (${verboseMoves.length} moves). Use Next Move to replay from the beginning.`, 'success');
        return;
      }

      showToast(parsedPgn.error || 'Invalid FEN or PGN format.', 'error');
    }

    function renderReviewMoveCard() {
      const card = document.getElementById('review-move-card');
      if (!card || document.body.dataset.page !== 'review' || !gameReviewRows.length) return;
      const row = gameReviewMoveIndex >= 0 ? gameReviewRows[gameReviewMoveIndex] : null;
      if (!row) {
        card.innerHTML = '<div class="review-move-topline"><strong>Game review</strong><span>Starting position</span></div><p>Select Next Move to begin reviewing.</p>';
        card.hidden = false;
        return;
      }
      const moveNo = Math.floor(row.index / 2) + 1;
      const side = row.color === 'w' ? 'White' : 'Black';
      const label = row.label || 'Unrated';
      const tone = label === 'Blunder' ? 'bad' : (label === 'Mistake' || label === 'Inaccuracy') ? 'warn' : 'good';
      card.innerHTML = '<div class="review-move-topline"><strong>Move ' + moveNo + (row.color === 'b' ? '…' : '.') + ' · ' + side + '</strong><span>' + (gameReviewMoveIndex + 1) + ' of ' + gameReviewRows.length + '</span></div><div class="review-move-san">' + row.san + '</div><div class="review-move-verdict ' + tone + '">' + label + '</div><p>' + (row.bestSan && row.bestSan !== row.san ? 'Engine suggestion: ' + row.bestSan + '. ' : '') + (label === 'Blunder' ? 'This move caused a major evaluation loss.' : label === 'Mistake' ? 'A significant error; compare with the engine suggestion.' : label === 'Inaccuracy' ? 'A more accurate continuation was available.' : label === 'Unrated' ? 'The engine could not score this move.' : 'No major evaluation loss was detected at this search depth.') + '</p>';
      card.hidden = false;
    }

    function analyzeReviewPositionWithWorker(fen, depth = 11) {
      return new Promise((resolve, reject) => {
        if (!state.worker) return reject(new Error('Local Stockfish engine is unavailable.'));
        if (state.reviewPending) return reject(new Error('Another review position is still being analysed.'));
        const finish = (result) => { clearTimeout(timer); resolve(result); };
        const timer = setTimeout(() => {
          if (state.reviewPending && state.reviewPending.resolve === finish) {
            state.reviewPending = null;
            try { state.worker.postMessage('stop'); } catch (e) {}
            reject(new Error('Local Stockfish timed out at this position.'));
          }
        }, 25000);
        state.reviewPending = { fen, score: null, move: '', resolve: finish };
        try {
          state.worker.postMessage('stop');
          state.worker.postMessage('setoption name MultiPV value 1');
          state.worker.postMessage('position fen ' + fen);
          state.worker.postMessage('go depth ' + depth);
        } catch (error) {
          clearTimeout(timer);
          state.reviewPending = null;
          reject(error);
        }
      });
    }

    async function runFullGameReview() {
      const button=document.getElementById('btn-run-game-review'), progress=document.getElementById('game-review-progress'), report=document.getElementById('game-review-report');
      const progressTrack=document.getElementById('review-progress-track'), progressFill=document.getElementById('review-progress-fill'), progressCount=document.getElementById('review-progress-count');
      const raw=document.getElementById('game-review-pgn').value.trim();
      if(!raw){showToast('Paste or upload a PGN first.','warn');return;}
      const parsedResult=parseImportedPgn(raw); if(!parsedResult.game){showToast(parsedResult.error||'Invalid PGN.','error');return;}
      const parsed=parsedResult.game;
      const moves=parsed.history({verbose:true}); if(!moves.length){showToast('No moves found in this PGN.','warn');return;}
      const headers={}; raw.split(/\r?\n/).forEach(line=>{const m=line.match(/^\[([^ ]+)\s+"(.*)"\]$/);if(m)headers[m[1]]=m[2];});
      const positions=[new Chess()]; moves.forEach(m=>{const p=new Chess(positions[positions.length-1].fen());p.move(m);positions.push(p);});
      button.disabled=true;button.textContent='Reviewing…';progressTrack.hidden=false;progressCount.hidden=false;progressFill.style.width='0%';progressCount.textContent='0 of '+positions.length+' positions';document.body.classList.add('review-processing');
      try {
        if(moves.length>160) throw new Error('This review currently supports games up to 160 half-moves.');
        const evaluations=[];
        for(let i=0;i<positions.length;i++){
          const pct=Math.round(((i+1)/positions.length)*100);progress.textContent=(state.worker?'Stockfish analysing':'Cloud analysing');progressFill.style.width=pct+'%';progressCount.textContent=(i+1)+' of '+positions.length+' positions';
          let data;
          if(state.worker) {
            data=await analyzeReviewPositionWithWorker(positions[i].fen(),11);
          } else {
            const res=await fetch('/api/analyze',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({fen:positions[i].fen(),variants:1,depth:11})});
            if(!res.ok)throw new Error('Analysis service HTTP '+res.status);
            data=await res.json();
          }
          const score=normalizeScoreToWhite(positions[i].fen(),typeof data.eval==='number'?Math.round(data.eval*100):null,data.mate||null);
          let bestSan='';const uci=data.move||(data.variants&&data.variants[0]&&data.variants[0].move);
          if(uci&&i<moves.length){const temp=new Chess(positions[i].fen());try{const b=temp.move({from:uci.slice(0,2),to:uci.slice(2,4),promotion:uci[4]||'q'});if(b)bestSan=b.san;}catch(e){}}
          evaluations.push({whiteCp:score.whiteCp,whiteMate:score.whiteMate,bestSan});
        }
        const rows=moves.map((m,i)=>{
          const a=evaluations[i],b=evaluations[i+1];if(a.whiteCp==null||b.whiteCp==null)return {...m,index:i,label:'Unrated',cpLoss:null,bestSan:a.bestSan};
          const loss=Math.max(0,(m.color==='w'?a.whiteCp:-a.whiteCp)-(m.color==='w'?b.whiteCp:-b.whiteCp));
          return {...m,index:i,label:classifyMove(a.whiteCp,b.whiteCp,m.color).label,cpLoss:loss,bestSan:a.bestSan};
        });
        const counts={Best:0,Excellent:0,Good:0,Inaccuracy:0,Mistake:0,Blunder:0,Unrated:0};rows.forEach(r=>counts[r.label]++);
        const accuracy=c=>{const a=rows.filter(r=>r.color===c&&r.cpLoss!=null);return a.length?Math.round(Math.max(0,100-a.reduce((s,r)=>s+Math.min(r.cpLoss,1000),0)/a.length/20))+'%':'—';};
        let opening='Opening not identified';const probe=new Chess();moves.slice(0,Math.min(8,moves.length)).forEach(m=>probe.move(m));
        try{const x=await fetch('https://explorer.lichess.ovh/masters?fen='+encodeURIComponent(probe.fen())+'&moves=0&topGames=0');if(x.ok){const d=await x.json();if(d.opening&&d.opening.name)opening=d.opening.name+(d.opening.eco?' · '+d.opening.eco:'');}}catch(e){}
        const white=headers.White||'White',black=headers.Black||'Black',result=headers.Result||'Result not recorded';
        const critical=rows.filter(r=>['Inaccuracy','Mistake','Blunder'].includes(r.label));
        const criticalHtml=critical.length?critical.map(r=>'<li>'+(Math.floor(r.index/2)+1)+(r.color==='b'?'…':'.')+' '+r.san+' — '+r.label+(r.bestSan?' (engine suggestion: '+r.bestSan+')':'')+'</li>').join(''):'<li>No major errors detected at this search depth.</li>';
        const detail=rows.map(r=>'<div class="grid grid-cols-[42px_52px_1fr] gap-2 border-b py-2 text-[11px]"><span class="text-slate-500">'+(Math.floor(r.index/2)+1)+(r.color==='b'?'…':'.')+'</span><b class="font-mono">'+r.san+'</b><div><b>'+r.label+'</b><p class="text-slate-500">'+(r.bestSan&&r.bestSan!==r.san?'Engine alternative: '+r.bestSan+' · ':'')+(r.label==='Blunder'?'Large evaluation loss. Check immediate threats and hanging pieces.':r.label==='Mistake'?'Significant error. Compare the move with the engine alternative.':r.label==='Inaccuracy'?'A more precise continuation was available.':'No major evaluation loss detected at this depth.')+'</p></div></div>').join('');
        gameReviewRows=rows;gameReviewMoveIndex=-1;document.body.classList.add('review-loaded');document.getElementById('game-review-panel').classList.add('review-complete');document.getElementById('review-progress-track').hidden=true;document.getElementById('review-progress-count').hidden=true;progress.textContent='Review complete · '+moves.length+' moves';
        document.getElementById('fen-pgn-input').value=raw;loadPositionFromFenOrPgn(raw);gameReviewMoveIndex=-1;renderReviewMoveCard();showToast('Game review completed.','success');
      }catch(err){progress.textContent='Review failed';progressTrack.hidden=true;progressCount.hidden=true;document.body.classList.remove('review-processing');showToast('Review failed: '+String(err.message||err),'error');}
      finally{button.disabled=false;button.textContent='Review Game';}
    }

    function copyTextFallback(text, label) {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
        showToast(`${label} copied to clipboard!`, 'success');
      } catch (e) {
        showToast(`Failed to copy ${label}.`, 'error');
      }
      document.body.removeChild(textarea);
    }

    // =========================================================================
    // 8. EVENT LISTENERS & BOOTSTRAP
    // =========================================================================
    function bindUIEvents() {
      // Use document-level pointerup: mobile browsers may capture pointer events
      // on the source square, so a square-level pointerup misses the drop target.
      document.addEventListener('pointerup', (e) => {
        if (!state.boardEditMode || !editorPointerDragFrom) return;
        const from = editorPointerDragFrom;
        editorPointerDragFrom = null;
        editorPointerStart = null;
        suppressEditorClick = true;
        const target = document.elementFromPoint(e.clientX, e.clientY);
        const targetSquare = target && target.closest ? target.closest('.board-square') : null;
        document.querySelectorAll('.board-square.opacity-50').forEach(el => el.classList.remove('opacity-50'));
        if (targetSquare && targetSquare.dataset.square && targetSquare.dataset.square !== from) {
          moveEditorPiece(from, targetSquare.dataset.square);
        } else {
          suppressEditorClick = false;
        }
      });
      document.addEventListener('pointercancel', () => {
        editorPointerDragFrom = null;
        editorPointerStart = null;
        suppressEditorClick = false;
        document.querySelectorAll('.board-square.opacity-50').forEach(el => el.classList.remove('opacity-50'));
      });

      // Screenshot/photo position import. Recognition runs entirely in the browser.
      document.getElementById('btn-import-image').addEventListener('click', openPositionImageModal);
      document.getElementById('btn-close-image-import').addEventListener('click', closePositionImageModal);
      document.getElementById('btn-choose-chess-image').addEventListener('click', () => document.getElementById('chess-image-file').click());
      document.getElementById('btn-camera-chess-image').addEventListener('click', () => document.getElementById('chess-image-camera').click());
      document.getElementById('chess-image-file').addEventListener('change', (e) => { const file = e.target.files && e.target.files[0]; selectPositionImage(file); e.target.value = ''; });
      document.getElementById('chess-image-camera').addEventListener('change', (e) => { const file = e.target.files && e.target.files[0]; selectPositionImage(file); e.target.value = ''; });
      document.getElementById('btn-scan-chess-image').addEventListener('click', scanPositionImage);
      document.getElementById('btn-confirm-image-position').addEventListener('click', confirmImportedImagePosition);
      document.getElementById('position-image-modal').addEventListener('click', (e) => {
        if (e.target.id === 'position-image-modal') closePositionImageModal();
      });

      // Navigation buttons
      document.getElementById('btn-edit-board').addEventListener('click', startBoardEditMode);
      document.getElementById('btn-apply-board-edit').addEventListener('click', commitBoardEditMode);
      document.getElementById('btn-cancel-board-edit').addEventListener('click', cancelBoardEditMode);
      document.getElementById('btn-editor-clear').addEventListener('click', () => { if (!state.boardEditMode) return; state.editorBoard = Array.from({length:8}, () => Array(8).fill(null)); renderBoard(); validateEditorPosition(); });
      document.getElementById('editor-side-to-move').addEventListener('change', () => { if (state.boardEditMode) renderBoard(); });
      document.getElementById('btn-first').addEventListener('click', () => jumpToMove(-1));
      document.getElementById('btn-prev').addEventListener('click', () => jumpToMove(state.viewIndex - 1));
      document.getElementById('btn-next').addEventListener('click', () => jumpToMove(state.viewIndex + 1));
      document.getElementById('btn-last').addEventListener('click', () => jumpToMove(state.history.length - 1));

      // Keyboard Left/Right navigation
      document.addEventListener('keydown', (e) => {
        if (document.activeElement.tagName === 'INPUT') return;
        if (e.key === 'ArrowLeft') jumpToMove(state.viewIndex - 1);
        if (e.key === 'ArrowRight') jumpToMove(state.viewIndex + 1);
      });

      // Toggle Top-3 Arrows
      document.getElementById('btn-toggle-arrows').addEventListener('click', () => {
        state.showArrows = !state.showArrows;
        const btn = document.getElementById('btn-toggle-arrows');
        const label = document.getElementById('arrows-btn-label');
        label.textContent = state.showArrows ? 'Arrows: ON' : 'Arrows: OFF';
        btn.className = state.showArrows
          ? 'flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-400 text-xs font-semibold hover:bg-emerald-500/25 transition cursor-pointer'
          : 'flex items-center gap-1.5 px-3 py-2 rounded-xl bg-studio-card border border-studio-border text-slate-400 text-xs font-semibold hover:bg-studio-hover transition cursor-pointer';
        drawTop3Arrows();
      });

      // Flip Board
      document.getElementById('btn-flip').addEventListener('click', () => {
        state.flipped = !state.flipped;
        renderBoard();
        if (state.topLines[1]) {
          updateEvalBar(state.topLines[1].whiteCp, state.topLines[1].whiteMate);
        }
      });

      // Reset Game
      const resetAction = () => {
        if (document.body.dataset.page === 'endgame-detail' && window.StockfishVisionEndgame) {
          window.StockfishVisionEndgame.restart();
          return;
        }
        document.getElementById('preset-select').value = 'start';
        loadPositionFromFenOrPgn(PRESET_POSITIONS.start);
      };
      document.getElementById('btn-reset').addEventListener('click', resetAction);
      document.getElementById('gameover-reset-btn').addEventListener('click', resetAction);

      // Preset Position Dropdown
      document.getElementById('preset-select').addEventListener('change', (e) => {
        const fen = PRESET_POSITIONS[e.target.value];
        if (fen) loadPositionFromFenOrPgn(fen);
      });

      // Depth Slider
      const depthSlider = document.getElementById('depth-slider');
      const depthValue = document.getElementById('depth-value');
      depthSlider.addEventListener('input', (e) => {
        state.targetDepth = parseInt(e.target.value, 10);
        depthValue.textContent = state.targetDepth;
      });
      depthSlider.addEventListener('change', () => {
        analyzeCurrentPosition();
      });

      // Studio Mode Toggle (Analysis vs Play vs Stockfish)
      const modeAnalysisBtn = document.getElementById('mode-analysis');
      const modePlayBtn = document.getElementById('mode-play');
      const playVsOptions = document.getElementById('play-vs-options');

      modeAnalysisBtn.addEventListener('click', () => {
        state.mode = 'analysis';
        modeAnalysisBtn.className = 'py-2 px-3 rounded-lg text-xs font-semibold bg-emerald-500 text-slate-950 shadow transition cursor-pointer';
        modePlayBtn.className = 'py-2 px-3 rounded-lg text-xs font-semibold text-slate-300 hover:text-white transition cursor-pointer';
        playVsOptions.classList.add('hidden');
        updateBoardMetadata();
      });

      modePlayBtn.addEventListener('click', () => {
        state.mode = 'play';
        modePlayBtn.className = 'py-2 px-3 rounded-lg text-xs font-semibold bg-emerald-500 text-slate-950 shadow transition cursor-pointer';
        modeAnalysisBtn.className = 'py-2 px-3 rounded-lg text-xs font-semibold text-slate-300 hover:text-white transition cursor-pointer';
        playVsOptions.classList.remove('hidden');
        updateBoardMetadata();
        if (state.game.turn() !== state.playerColor) {
          analyzeCurrentPosition();
        }
      });

      // Play as White / Black
      const playWhiteBtn = document.getElementById('play-as-white');
      const playBlackBtn = document.getElementById('play-as-black');

      playWhiteBtn.addEventListener('click', () => {
        state.playerColor = 'w';
        state.flipped = false;
        playWhiteBtn.className = 'px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 text-slate-900 border border-white cursor-pointer';
        playBlackBtn.className = 'px-3 py-1.5 rounded-lg text-xs font-semibold bg-studio-card text-slate-300 border border-studio-border hover:bg-studio-hover cursor-pointer';
        renderBoard();
        if (state.game.turn() !== 'w') analyzeCurrentPosition();
      });

      playBlackBtn.addEventListener('click', () => {
        state.playerColor = 'b';
        state.flipped = true;
        playBlackBtn.className = 'px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 text-slate-900 border border-white cursor-pointer';
        playWhiteBtn.className = 'px-3 py-1.5 rounded-lg text-xs font-semibold bg-studio-card text-slate-300 border border-studio-border hover:bg-studio-hover cursor-pointer';
        renderBoard();
        if (state.game.turn() !== 'b') analyzeCurrentPosition();
      });

      // PGN review import and analysis
      
      document.getElementById("btn-run-game-review").addEventListener("click", runFullGameReview);

      // FEN / PGN Load & Copy
      document.getElementById('btn-load-fen-pgn').addEventListener('click', () => {
        loadPositionFromFenOrPgn(document.getElementById('fen-pgn-input').value);
      });
      document.getElementById('btn-copy-fen').addEventListener('click', () => {
        copyTextFallback(state.game.fen(), 'FEN');
      });
      document.getElementById('btn-copy-pgn').addEventListener('click', () => {
        const pgnGame = new Chess();
        state.history.forEach((h) => pgnGame.move(h.san));
        copyTextFallback(pgnGame.pgn() || state.game.fen(), 'PGN');
      });
    }

    // Initialize Application on Window Load
    // Dedicated opening lesson bridge: keeps the displayed pieces and move list
    // on the same canonical chess.js history.
    window.StockfishVisionOpening = {
      loadPgn(pgn) {
        const input = document.getElementById('fen-pgn-input');
        if (input) input.value = pgn;
        loadPositionFromFenOrPgn(pgn);
        return state.history.length;
      },
      goToPly(index) {
        if (!Number.isInteger(index) || index < -1 || index >= state.history.length) return false;
        jumpToMove(index);
        return true;
      },
      getPly() { return state.viewIndex; },
      getLength() { return state.history.length; }
    };

    window.addEventListener('DOMContentLoaded', () => {
      bindUIEvents();
      renderBoard();
      if (document.body.dataset.page !== 'opening-detail') initStockfishEngine();
    });
  
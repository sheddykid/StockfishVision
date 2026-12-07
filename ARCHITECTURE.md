# StockfishVision structure

## Pages
- `index.html`: Analysis workspace
- `play.html`: Play Stockfish
- `openings.html`: Opening lessons
- `endgames.html`: Endgame practice
- `checkmates.html`: Checkmate patterns and examples
- `review.html`: Full-game review
- `practice.html`: Practice entry point (opens Openings)

## Shared frontend assets
- `js/app.js`: Shared chessboard, game state, Stockfish worker, analysis and review behaviour
- `js/practice-library.js`: Training library content and card rendering
- `styles/main.css`: Core board and application styles
- `styles/theme.css`: Ivory/espresso theme and page-specific visibility rules

## API
- `api/analyze.js`: Server-side proxy for cloud analysis fallback

The page files are separate entry points and share the same chessboard and engine modules. This keeps one source of truth for chess state and avoids duplicated engine logic.

# StockfishVision ♟️

**StockfishVision** is a browser-based chess analysis tool that combines Stockfish engine evaluation with an interactive chessboard, move suggestions, position editing, and screenshot-based position import.

🌐 **Live application:** https://stockfishvision.vercel.app/

## Features

### Chess analysis
- Real-time position evaluation using Stockfish.
- Displays the engine's top three candidate moves (Multi-PV).
- Shows candidate moves directly on the board with numbered, colour-coded arrows.
- Displays an evaluation bar from White's perspective.
- Allows the analysis depth to be adjusted.
- Uses a browser-based Stockfish Web Worker when available, with a cloud-analysis fallback.
- Includes a basic legal-move fallback if the primary analysis services are unavailable.

### Interactive board
- Play moves by clicking or dragging pieces.
- Flip the board to view the position from either side.
- View move history and navigate through played moves.
- Switch between analysis mode and Play vs Stockfish.
- Load sample positions, including selected openings and tactical positions.

### Position import and editing
- Import a chess position from an image or screenshot.
- The image recognizer detects the board and classifies its squares in the browser.
- Detects board viewpoint from pawn placement when the position provides enough information.
- Automatically flips imported positions when a Black-side viewpoint is detected.
- Reports when the orientation cannot be determined confidently; use the board flip control to correct it manually.
- Opens every imported position in the board editor before analysis.
- Add, replace, or erase individual pieces in the editor.
- Supports promoted-piece counts while enforcing one king per side and restricting pawns from the first and eighth ranks.
- Review and correct recognition mistakes before starting analysis.

### FEN, PGN, openings, and checkmates
- Load positions and games using FEN or PGN.
- Copy the current position as FEN or the game as PGN.
- Identifies openings using the Lichess Masters database when a match is available.
- Recognises a selection of common checkmate patterns and displays a descriptive result.

> Checkmate-pattern identification is heuristic. It recognises supported patterns and may label unusual mating positions as a generic checkmate; it does not guarantee detection of every possible mating pattern.

## Technology

- **HTML, CSS, and JavaScript** — application interface and logic.
- **Tailwind CSS** — utility-based styling, loaded from its CDN.
- **chess.js** — legal move validation, board state, FEN, PGN, and move notation.
- **Stockfish 10** — browser Web Worker analysis, with a cloud API fallback.
- **@scoriiu/fenshot** — chessboard and piece recognition from images.
- **ONNX Runtime Web** — runs the image-recognition model in the browser.
- **Lichess Masters Opening Explorer** — opening identification.
- **Vercel** — hosting and deployment.

## How to use

1. Open [StockfishVision](https://stockfishvision.vercel.app/).
2. Wait for the engine status to indicate that analysis is available.
3. Load a sample position, enter a FEN/PGN, make moves on the board, or import a chess screenshot.
4. For image imports, scan the image and load the detected position into the editor.
5. Check the piece colours, piece types, side to move, and board orientation. Correct any mistakes before selecting **Analyse Position**.
6. Review the evaluation bar, top-three candidate moves, arrows, and move history.

### Importing screenshots accurately

For the best results:
- Use a clear, complete, straight-on 2D chessboard screenshot.
- Avoid cropping off any part of the board.
- Prefer screenshots from common digital chess interfaces.
- Review all 64 squares in the editor before analysis.
- If the orientation is reported as uncertain, flip the board manually to match the screenshot.

The image recognizer is designed for 2D screenshots and diagrams. Angled photographs of physical boards and unusual 3D piece sets may not be recognised reliably. Pawn-based orientation detection can also be inconclusive in positions with no pawns or insufficient pawn information.

## Run locally

This project is currently a static, single-page web application.

1. Clone the repository:

   ```bash
   git clone https://github.com/sheddykid/StockfishVision.git
   cd StockfishVision
   ```

2. Open `index.html` in a modern browser, or serve the directory using a local static web server.

   For example, with Python installed:

   ```bash
   python -m http.server 8000
   ```

3. Visit http://localhost:8000.

The application loads several libraries, the Stockfish engine, and the image-recognition model from external CDNs or services. An internet connection is therefore required for the full feature set. Some analysis functionality may fall back to a cloud service if the local Stockfish worker cannot start.

## Project structure

```text
StockfishVision/
├── index.html    # Application interface, styling, chess logic, and analysis controls
└── README.md     # Project documentation
```

## Deployment

The application is deployed on Vercel and connected to the GitHub repository.

Production URL: https://stockfishvision.vercel.app/

Changes pushed to the configured production branch are picked up by Vercel for deployment.

## Limitations

- Engine strength and analysis speed depend on the device, browser, available resources, and selected depth.
- Cloud analysis and opening lookup require an internet connection.
- Image recognition can misclassify pieces. Always inspect imported positions in the editor.
- Automatic orientation detection relies on pawn placement and cannot resolve every possible position.
- Screenshot recognition is intended for roughly axis-aligned 2D boards, not angled physical-board photography.
- Checkmate-pattern labels cover recognised patterns and are not an exhaustive mathematical classification of all checkmates.

## Contributing

Issues and suggestions are welcome. When reporting a bug, include:
- The steps needed to reproduce it.
- The browser and device being used.
- A screenshot or sample position, where relevant.
- Any error message displayed by the application.

## License

No license has currently been specified for this repository. Unless a license is added, the code remains subject to the default copyright rules.

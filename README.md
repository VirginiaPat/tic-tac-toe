# Frontend Mentor - Tic Tac Toe solution

This is a solution to the [Tic Tac Toe challenge on Frontend Mentor](https://www.frontendmentor.io/challenges/tic-tac-toe-game-Re7ZF_E2v). Frontend Mentor challenges help you improve your coding skills by building realistic projects.

## Table of contents

- [Overview](#overview)
  - [The challenge](#the-challenge)
  - [Screenshot](#screenshot)
  - [Links](#links)
- [My process](#my-process)
  - [Built with](#built-with)
  - [What I learned](#what-i-learned)
  - [AI Collaboration](#ai-collaboration)
- [Author](#author)

## Overview

### The challenge

Users should be able to:

- View the optimal layout for the game depending on their device's screen size
- See hover states for all interactive elements on the page
- Play the game either solo vs the computer or multiplayer against another person
- **Bonus 1**: Save the game state in the browser so that it’s preserved if the player refreshes their browser
- **Bonus 2**: Instead of having the computer randomly make their moves, try making it clever so it’s proactive in blocking your moves and trying to win

### Screenshot

![mobile](./assets/Screenshot-mobile.png)
![tablet-desktop](./assets/Screenshot-tablet.png)

### Links

- Solution URL: [Github](https://github.com/VirginiaPat/tic-tac-toe.git)
- Live Site URL: [Netlify](https://tic-tac-toe-virgi.netlify.app/)

## My process

### Built with

- Semantic HTML5 markup
- Tailwind
- CSS custom properties
- Flexbox
- Mobile-first workflow
- Javascript

### What I learned

This project taught me much more than building a simple Tic Tac Toe game. It helped me think about application architecture, state management, algorithms, and accessibility in a real project.

#### Encapsulating application state

Instead of exporting a mutable `state` object, I kept `state.js` fully encapsulated behind getters and setters. This made every state change happen through dedicated functions, making the data flow predictable, easier to debug, and easier to extend later (for example, when adding game persistence with `localStorage`).

#### DOM attributes vs properties

One concept that finally clicked for me was the difference between HTML attributes and DOM properties. For example, I learned why reading `input.checked` is different from checking for the `checked` attribute in the HTML, and how browser state changes are reflected through properties rather than attributes after the page loads.

#### Understanding the Minimax algorithm

This was my first time implementing and truly understanding the Minimax algorithm. Instead of treating it as "magic AI", I learned how recursion explores every possible game outcome, how maximizing and minimizing players work, why backtracking (`board[index] = null`) is necessary, and how `depth` helps the CPU prefer faster wins and delay inevitable losses.

#### Solving a circular import

While adding the CPU player, I ran into a circular dependency between `board.js` and `gameFlow.js`. Refactoring the CPU turn orchestration into `gameFlow.js` while keeping board rendering and move logic inside `board.js` helped me better understand module responsibilities and how to avoid circular imports in JavaScript.

#### Persisting the game with localStorage

I implemented game persistence so a match continues after a browser refresh. While doing this, I also learned to safely restore saved state by validating parsed `localStorage` data before restoring it, making the application more resilient to corrupted or outdated saved data.

### AI Collaboration

I used Claude as a mentor throughout this project, following Frontend Mentor's AI-assisted learning guidelines for this challenge's difficulty level. Rather than generating code for me, Claude asked guiding questions, pointed me toward bugs without naming the exact line, and had me explain and justify my own architectural decisions (like keeping state.js fully encapsulated behind getters/setters, or splitting board.js's responsibilities to avoid a circular import with gameFlow.js). I used Claude to debug, to weigh trade-offs between different approaches (e.g. how to structure the scoreboard rendering, or where CPU-turn orchestration should live), and to reason through the minimax algorithm's recursive logic before implementing it.

## Author

- Frontend Mentor - [@VirginiaPat](https://www.frontendmentor.io/profile/VirginiaPat)
- GitHub - [VirginiaPat ](https://github.com/VirginiaPat)
- Netlify - [VirginiaPat](https://app.netlify.com/teams/virginia-patrika/sites)

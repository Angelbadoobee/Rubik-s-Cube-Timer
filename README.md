# Rubik’s Cube Timer & Session Stats

A competition-style Rubik’s Cube timer built to mirror real solve conditions — scrambles, penalties, averages, and all the small details that actually matter during practice.

This isn’t just a stopwatch.  
It’s a focused practice environment with live session analytics baked in.

Part timer.  
Part stats engine.  
Part discipline check.

---

## What This Project Does

### WCA-Style Timing Flow  
Implements a proper **ready → steady → go** spacebar workflow to prevent accidental starts and simulate competition timing behavior.

### Multi-Cube Scramble Generation  
Generates realistic scrambles for:
- 2×2 through 7×7  
- Proper move sets by cube size  
- Axis-aware logic to avoid redundant or invalid sequences  

Each scramble is generated client-side with no external dependencies.

### Live Session Statistics  
Automatically updates session metrics as you solve:
- Best & worst solves  
- Average & median  
- Standard deviation (consistency check)  
- Ao5 / Ao12  
- Best subsets (Best 3 of 5, Best 10 of 12)

Stats update instantly — no refresh, no recalculation step.

### Solve History & Penalties  
Every solve is logged with:
- Timestamped order  
- +2 and DNF toggles  
- Visual highlighting for best and worst solves  
- Manual deletion when needed  

You can audit a session solve-by-solve, not just glance at averages.

---

## Key Metrics Tracked

- **Solve Time (ms precision)**  
- **Session Best / Worst**  
- **Mean & Median**  
- **Standard Deviation**  
- **Ao5 / Ao12**  
- **Best-of subsets**  

All calculations follow speedcubing conventions and exclude DNFs where appropriate.

---

## Interface Highlights


- Dark / light mode toggle  
- Responsive layout for desktop and mobile  
- Visual state feedback during timing (ready, steady, go)  
- Animated cube icon & subtle motion for clarity without distraction  

<img width="1916" height="922" alt="image" src="https://github.com/user-attachments/assets/2bac4742-6120-4938-b44e-993f488bfd14" />
<img width="1904" height="908" alt="image" src="https://github.com/user-attachments/assets/679a9926-9d08-4bfc-bdf0-c8ff337824bf" />
<img width="949" height="486" alt="image" src="https://github.com/user-attachments/assets/6d79ab3b-af66-4168-9e1f-f11bd2727a8f" />

Designed to feel technical, focused, and intentional — not flashy.

---

## Tech Stack

- **HTML** – Semantic structure  
- **CSS** – Custom theming, animations, responsive layout  
- **JavaScript** – State management, timing logic, statistics  
- **Client-side only** – No backend, no frameworks  

Everything runs entirely in the browser.

---

## Session Export

Completed sessions can be saved as a plain text file containing:
- Solve order  
- Final times  
- Penalties applied  

Useful for archiving practice sessions or importing into other tools.

---

## Why I Built This

I have always had the desire to build a Rubik's cube timer ever since I started playing with Rubik's Cubes and now after becoming familiar with HTML, CSS, and JS I now have the tools to bring something like this to life. 

I wanted a timer that:
- Enforced good habits  
- Made consistency visible  
- Let session patterns speak louder than single PBs  

This project sits at the intersection of **speedcubing**, **UX**, and **data awareness** — turning practice into something measurable without breaking flow.

---

## Possible Improvements

- Persistent session storage (local history)  
- Per-cube analytics breakdown  
- CFOP step tagging  
- Rolling averages and trend lines  
- CSV export for long-term analysis  

---

## Status

Feature-complete for active practice.  
Designed to evolve alongside better solves.

Built for improvement — not just faster numbers.

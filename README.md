# SwarmLab: PSO vs Artificial Bee Colony

An interactive, dependency-free browser dashboard for comparing Particle Swarm Optimization (PSO) and Artificial Bee Colony (ABC) on six standard benchmark functions.

## Features

- Genuine vector-valued PSO velocity and position updates.
- Genuine ABC employed, onlooker and scout phases.
- 2- to 10-dimensional search spaces.
- Sphere, Rosenbrock, Rastrigin, Ackley, Griewank and Schwefel benchmark functions with standard search bounds.
- 1-50 configurable paired independent trials per function (30 by default).
- **Run Both** also runs the paired benchmark trials so every comparison chart is populated from one action.
- Reproducible seeds and per-run CSV export.
- Per-function convergence against objective evaluations with interquartile bands, final-fitness box plots, fitness, execution-time and diversity charts.
- Mean, standard deviation, worst/best fitness, evaluation counts and success rates.
- Separate final visual convergence transition that never changes the recorded optimum.
- Print/save as PDF using the browser print dialog.

## Run in VS Code

1. Extract `SwarmLab_PSO_vs_ABC.zip`.
2. Open the extracted `SwarmLab_PSO_vs_ABC` folder in VS Code.
3. Install the optional Live Server extension.
4. Right-click `index.html` and choose **Open with Live Server**, or serve it with `python -m http.server 8080`.
5. Open `http://localhost:8080`.

No Python package or Node package is required to use the dashboard.

## Fair Experiment Setup

- Both algorithms receive the same objective function, bounds and dimensions.
- Run seeds are paired: each trial uses the same base seed pattern for both algorithms.
- Both use the configured maximum iteration count.
- The objective function is evaluated and counted on every real candidate/particle evaluation.
- The success threshold is fitness <= 1e-2.
- Browser execution time is recorded, but hardware load makes it an informative rather than universal benchmark.
- A small run count may not support statistical significance claims.

## Algorithm Equations

PSO:

`v_i(t+1) = w*v_i(t) + c1*r1*(pBest_i-x_i(t)) + c2*r2*(gBest-x_i(t))`

`x_i(t+1) = x_i(t) + v_i(t+1)`

ABC:

`v_ij = x_ij + phi_ij*(x_ij-x_kj),  phi_ij in [-radius, radius]`

## Project Structure

- `index.html` - dashboard interface and sections.
- `css/style.css` - visual theme and responsive layout.
- `js/pso.js` - PSO implementation.
- `js/abc.js` - ABC implementation.
- `js/visualization.js` - 2D canvas projections.
- `js/comparison.js` - Canvas chart utilities.
- `js/app.js` - controls, experiments, metrics, CSV and report actions.
- `js/objectives.js` - six benchmark functions and their search bounds.
- `tests/test_algorithms.js` - small Node.js correctness checks, including evaluation-history tracking.

## Testing

Run:

`node tests/test_algorithms.js`

This checks all six benchmark definitions, PSO position/velocity updates, ABC source updates, evaluation counting and monotonic evaluation histories.

## Known Limitations

- Canvas views project dimensions above two onto the first two coordinates.
- Execution-time measurements are approximate and machine-dependent.
- PDF export is browser print/save, not a generated academic PDF file.
- Statistical significance is not claimed by the app; conclusions should use enough independent trials and suitable tests.

# 7EOBOI — competition registration, timing and results

7EOBOI runs a team cattle-sorting competition from start to finish: it registers the competitor pairs, guides the judges through each timed run, validates every result against the sport's rules and produces the final review before the event is closed.

> **Client project, complete and fully tested.** I designed and built the whole system for a client: backend, frontend, database, automated tests, CI/CD and VPS deployment.
>
> **About this repository:** a curated copy of the source code for portfolio review: the FastAPI backend, its tests, the React frontend and the CI workflow. Docker, migrations, deployment and configuration files stay in the private repository, so this copy is not meant to run as is.

## How it works

1. **Create a competition** with its date and maximum run time.
2. **Import the pairs** from a CSV file (run order, both riders and their horses).
3. **Start the competition.** Only one competition can be live at a time.
4. **Record each run.** The judge enters how many cattle the pair worked (up to 10), the first cattle number (0–9) and the final time, or marks the run as SAT (no valid time). The system computes the last cattle number and moves to the next pair automatically.
5. **Review.** After the last pair, the competition moves to review mode, where any result can be corrected.
6. **Finish.** A finished competition is locked and can no longer be changed.

```mermaid
stateDiagram-v2
    [*] --> CADASTRADA: create + import CSV
    CADASTRADA --> EM_EXECUCAO: start
    EM_EXECUCAO --> EM_REVISAO: last pair recorded
    EM_EXECUCAO --> FINALIZADA: finish
    EM_REVISAO --> FINALIZADA: finish
    FINALIZADA --> [*]
```

## Engineering highlights

- **Business rules live in the domain layer.** Services enforce the state machine above, the 0–9 cattle numbering, the 10-cattle limit and the "time is required when cattle were worked" rule, and return clear errors to the UI.
- **Safe under concurrent use.** Starting a competition and saving a result take row-level locks (`SELECT … FOR UPDATE`), so two judges cannot start two competitions or overwrite each other's result at the same time.
- **Tested rules.** 39 backend tests in 13 modules cover authentication, CSV import (including a 100-pair file), pair CRUD, cattle math, the one-active-competition rule, run advancement, SAT results, overwrites and review mode. 19 frontend tests (Vitest) cover time formatting, cattle math, navigation and the keyboard shortcuts judges use to record runs quickly.
- **Automated delivery.** GitHub Actions runs CI on every push; merging `dev` into `main` creates a versioned release (semantic versioning, changelog) and deploys automatically to a Linux VPS.

## Tech stack

| Area | Tools |
| --- | --- |
| Backend | Python, FastAPI, SQLAlchemy 2, Pydantic, Alembic, JWT auth (PyJWT, bcrypt) |
| Database | PostgreSQL 17 |
| Frontend | React 19, TypeScript, React Router, Vite, Tailwind CSS |
| Tests | pytest + httpx, Vitest |
| Delivery | Docker Compose, GitHub Actions (CI, release, deploy), semantic-release |

## Project structure

```
backend/app/models      SQLAlchemy models: competition, pair, result, user, settings
backend/app/services    Domain rules: competitions, pairs, results, CSV import, cattle math, auth
backend/app/routers     FastAPI routes: auth, competitions, pairs, settings, health
backend/tests           pytest suite
frontend/src            React app: pages, components, hooks, API client
.github/workflows       CI: backend and frontend tests on every push
```

In the private repository, merging `dev` into `main` creates a versioned release (semantic-release) and deploys it automatically to a Linux VPS.

## License

All rights reserved. The code is published for portfolio review only; reuse, redistribution or commercial use requires written permission from the author.

## Author

Pedro Obara — full stack developer (Python, Node.js, React).
[LinkedIn](https://www.linkedin.com/in/pedro-henrique-brito-obara-b909a923b) · [GitHub](https://github.com/Brabodopedro)

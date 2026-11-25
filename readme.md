# CEST Training — WordPress website pages

Custom pages embedded in the WordPress website of **CEST Segurança do Trabalho**, a workplace safety training company. They hold the **online exams** of each course (NR training and others) and the student pages: registration, access and attendance. Results are saved through the training API.

![HTML](https://img.shields.io/badge/html-5-E34F26?logo=html5&logoColor=white)
![CSS](https://img.shields.io/badge/css-3-1572B6?logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/javascript-vanilla-F7DF1E?logo=javascript&logoColor=black)
![WordPress](https://img.shields.io/badge/wordpress-embedded-21759B?logo=wordpress&logoColor=white)

## Demo

- **Company website:** https://cestsegtrabalho.com.br
- **API:** https://genilson-next.vercel.app/api (backend in [`genilson-next`](../genilson-next))

![Exam page](https://github.com/user-attachments/assets/bc1e1cdc-d174-4330-93f5-526498e11c2b)
![Exams on the website](https://github.com/user-attachments/assets/f2041946-7130-4179-a975-fd06dc470d65)

## Features

- **Online exams** for more than 40 courses, such as NR-5 (CIPA), NR-10 (electrical safety), NR-11 (forklifts, cranes, heavy machinery), NR-12, NR-18, NR-20, NR-35 (work at height), first aid, fire brigade and defensive driving.
- **Automatic grading:** shows whether the student passed and marks right and wrong answers.
- **Exam certificate (PDF):** after passing, the student downloads a one-page receipt with the logo, name, CPF, company, contact, exam, date, score and every answer, to send to their employer.
- **Course covers**, **study modules**, **exam access** with a password released by the company and an **attendance** page with a PDF receipt.
- **Results saved** in the training API (student history).

## Tech stack

| Area | Technology |
|---|---|
| Pages | Plain HTML blocks pasted into WordPress pages |
| Styles | Plain CSS |
| Scripts | Vanilla JavaScript (fetch) + html2pdf.js (CDN) |
| Backend | Training API ([`genilson-next`](../genilson-next)) |

## Prerequisites

- A modern browser
- Admin access to the company's WordPress, to publish changes

## Installation

```bash
git clone <repository-url> GenilsonParteDoSiteWordpress
cd GenilsonParteDoSiteWordpress
```

Open any file from `src/` in the browser, or serve the folder with `npx serve .` to test.

## Configuration

There are no environment variables. These pages run in the public website and **must never contain secrets**. The API URL is set inside the page scripts.

## Usage

- **Edit an exam:** change its file in `src/provas/` and test it in the browser. Each exam holds only its questions; the look and the grading for every exam live in `src/assets/css/site.css` and `src/assets/js/prova.js` (see `src/modules/atualizacoes.md`).
- **Publish:** copy the HTML into the matching WordPress page (Custom HTML block) and update the page.
- **New exam:** copy an existing file from `src/provas/` and change the title, questions and answers (the right one has `value="certa"`).
- `src/modules/atualizacoes.md` explains the exam file format and the certificate.

## Folder structure

```
GenilsonParteDoSiteWordpress/
├── robots.txt
└── src/
    ├── provas/           # One HTML file per course exam (+ provas-racs/)
    ├── modules/          # Attendance page (presenca.html) and the site guide (atualizacoes.md)
    └── assets/
        ├── acessos/      # Exam access pages
        ├── page/         # Course covers, study modules, RAC pages and lists
        ├── css/          # site.css (every page) and index.css (home)
        ├── js/           # acesso.js, modulo.js, prova.js, pdf.js, presenca.js
        ├── img/          # Images
        └── pdf/          # Course handouts
```

## Deployment

- Manual: each page is pasted into WordPress at https://cestsegtrabalho.com.br. This repository is the source of truth for that code.

## Contributing

1. Create a branch from `main`: `feature/<name>` (or `fix/<name>`).
2. Keep one file per exam, using the same structure as the existing ones.
3. When a change applies to every exam, add it to `src/modules/atualizacoes.md`.
4. Write commit messages in Portuguese and open a pull request to `main`.

## License and author

**Private and proprietary.** All rights reserved. Developed for CEST Segurança do Trabalho.

Developed by **Stanley Andrade**.

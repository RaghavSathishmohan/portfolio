# raghavsathishmohan.com

Static site. Vercel publishes the `site/` folder as it is, with no build step.

- `npm install`, then `npm run dev` to view it at http://localhost:4173
- `npm test` runs the checks (needs `pdftotext` and `pdfinfo` from Poppler)
- `npm run resume` rebuilds the résumé PDF from `resume/resume.html`
- `npm run social` rebuilds the link preview image

This repo is public. For a résumé with a phone number, write it outside the repo:
`RESUME_PHONE="..." RESUME_OUT=~/Downloads/resume.pdf npm run resume`

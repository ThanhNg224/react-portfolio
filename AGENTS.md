# Portfolio workflow

- Treat requested portfolio updates as ready for publication. Make the requested changes, run the relevant checks, commit the in-scope files on `main`, and push to `origin/main` without asking for separate approval. Follow any explicit instruction to hold publication or request review first.
- Let the existing GitHub Actions workflow deploy to GitHub Pages. Wait for publication to finish and check the requested changes on the live site.
- For CV updates, replace the downloadable PDF, update the English and Vietnamese resume content in `src/pages/resume/content.*.json`, and set the date in `src/config/cv.js`. On the live site, check the web CV, the inline PDF viewer, and that the download matches the source PDF.
- Preserve unrelated work and remove temporary files and processes created for the task. Confirm the final git status and report any remaining issue.

Deploy this project to GitHub Pages and return the live URL.

## Steps

### 1. Prerequisites check
- Verify `git` is installed: `git --version`
- Verify the user is logged into GitHub via `gh auth status`, or check if a remote already exists: `git remote -v`

### 2. Initialize git (if needed)
If the project is not already a git repo:
```bash
git init
git add .
git commit -m "Initial commit"
```

### 3. Create GitHub repository (if needed)
If no remote exists, create one using the `gh` CLI:
```bash
gh repo create <repo-name> --public --source=. --remote=origin --push
```
If `gh` is not available, install the `gh-pages` npm package and ask the user to:
- Create a repo at https://github.com/new
- Then provide the remote URL to add: `git remote add origin <url>`

### 4. Configure Vite for GitHub Pages
GitHub Pages serves from a subdirectory (`/<repo-name>/`), so the Vite base path must match.
In `vite.config.ts`, set:
```ts
base: '/<repo-name>/',
```
If deploying to a user/org root domain (`<username>.github.io`), keep `base: '/'`.

### 5. Install gh-pages package (if not already installed)
```bash
npm install --save-dev gh-pages
```
Add deploy scripts to `package.json`:
```json
"predeploy": "npm run build",
"deploy": "gh-pages -d build"
```

### 6. Push source code to main branch
```bash
git add .
git commit -m "Configure for GitHub Pages"
git push -u origin main
```

### 7. Deploy to GitHub Pages
```bash
npm run deploy
```
This builds the project and pushes the `build/` folder to the `gh-pages` branch.

### 8. Enable GitHub Pages (if first deploy)
GitHub Pages should auto-detect the `gh-pages` branch. If not, go to:
`https://github.com/<username>/<repo-name>/settings/pages`
and set Source → Deploy from branch → `gh-pages` / `/ (root)`.

### 9. Return the live URL
The site will be available at:
```
https://<username>.github.io/<repo-name>/
```
Wait ~1 minute for the first deployment to go live, then return that URL to the user.

## Notes
- This deploys the **frontend only**. The Express backend is not included — the game runs in guest mode.
- If the repo is named `<username>.github.io`, no `base` path change is needed and the URL is `https://<username>.github.io/`.
- Re-running `/deploy_github_page` on subsequent changes will rebuild and redeploy automatically.

Deploy this project to Vercel and return the live URL.

Steps:
1. Check if Vercel CLI is installed (`vercel --version`). If not, install it: `npm install -g vercel`.
2. Build the frontend from the project root: `npm run build`. Output goes to `./build/`.
3. Deploy to Vercel in production mode:
   ```
   vercel --prod --yes
   ```
   When prompted (first time), set:
   - Output directory: `build`
   - Override build command: `npm run build`
4. Capture and return the production URL from the CLI output.

Note: This deploys the **frontend only**. The Express backend (auth, score persistence) is not included — the game runs in guest mode on Vercel. To add backend support, the Express routes in `server/` would need to be adapted as Vercel Serverless Functions.

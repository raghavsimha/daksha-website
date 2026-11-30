# Daksha Civils Prep website — Phase 1 (free initiative)

Plain HTML/CSS/JS. Nothing needs to be built first.

| Page | What it does |
|---|---|
| `index.html` | Home page: free PDF library (filters and search), test series teaser, video series, about, social links |
| `tests.html` | Free test series: 28 chapter tests plus a 25-question random mock, with instant score and answer review |
| `admin/` | Admin panel: upload PDFs, edit titles and descriptions, publish |
| `data/pdfs.json` | The list of free PDFs. The admin panel edits this file. |
| `assets/pdf/` | The PDF files. Uploads from the admin panel land here. |
| `assets/js/tests.js` | Question bank (143 MCQs taken from the Karnataka geography book) |

## Preview on your computer
```powershell
python -m http.server 8080 --directory "D:\cloude code\daksha-website"
```
Then open http://localhost:8080. The PDF list does not load if you double-click `index.html`, because the page needs a server to read `data/pdfs.json`.

## Go live, with the admin panel (free)
1. **GitHub**: create an account, then a repository named `daksha-website`. Upload this whole folder to it (GitHub Desktop is the easiest way).
2. In `admin/config.yml`, change `OWNER` to your GitHub username.
3. **Netlify**: sign in with GitHub → *Add new site* → *Import from Git* → choose `daksha-website`. Leave the build command empty and set the publish directory to `/`.
4. Turn on the admin login: create a GitHub OAuth App (GitHub → Settings → Developer settings → OAuth Apps).
   - Homepage URL: your site URL.
   - Callback URL: `https://api.netlify.com/auth/done`.
   - Then in Netlify go to *Site configuration → Access & security → OAuth → Install provider → GitHub* and paste the Client ID and Secret.
5. Domain (optional): buy `dakshacivilsprep.in` or similar, add it in Netlify → *Domain management*, then update `site_url` in `admin/config.yml`.

## Uploading a new PDF
1. Open `https://<your-site>/admin` and log in with GitHub. Only GitHub accounts that have access to the repository can log in.
2. Go to **Free PDFs → Free PDF library → Add PDF**. Fill in the title, category and description, choose the PDF file and set the date.
3. Click **Publish**. The site updates in about a minute, and the newest PDFs show at the top.

Limit: keep each PDF under about 25 MB, because GitHub refuses files over 100 MB. The full 184-page book (148 MB) needs compressing or hosting somewhere else first.

## Test the admin panel locally (no GitHub needed)
```powershell
cd "D:\cloude code\daksha-website"; npx decap-server
```
Leave that running, start the preview server above, and open http://localhost:8080/admin.

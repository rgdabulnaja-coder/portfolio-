# Raghad Abulnaja — Portfolio Website

A bilingual (English / Arabic, full RTL) portfolio. Plain HTML, CSS and JavaScript: no build step, no paid services, no external requests. Fonts and images are included.

```
index.html          page structure
css/style.css       design (colors, fonts, layout)
js/app.js           behavior (gallery, overlay, language, menu)
data/projects.json  ALL projects + categories   <- you edit this
data/site.json      page texts (EN + AR), labels
data/contact.json   email, WhatsApp, LinkedIn
assets/img/         project images (one folder per project)
assets/logo/        logo files
assets/fonts/       fonts (free, open-source)
```

## 1. Preview on your computer
Double-clicking `index.html` will not work, because the site loads its data files. Use one of:
- **VS Code:** install the free "Live Server" extension → right-click `index.html` → "Open with Live Server".
- **Terminal:** open this folder and run `python3 -m http.server` (Windows: `python -m http.server`), then open http://localhost:8000

## 2. Add a new project
1. Create a folder `assets/img/my-project/` and put your images in it (`1.jpg`, `2.jpg`, ...). Use JPG, about 1600 px wide, under ~500 KB each. No spaces in file names.
2. Open `data/projects.json`. Copy an existing project block inside `"projects"` and paste it where you want it to appear (order in the file = order on the site).
3. Edit the copy:
```json
{
  "id": "my-project",
  "visible": true,
  "type": "unconfirmed",
  "categories": ["brand"],
  "cover": 0,
  "wide": false,
  "title":       {"en": "Project name", "ar": "اسم المشروع"},
  "subtitle":    {"en": "Short line",   "ar": "سطر قصير"},
  "description": {"en": "English text", "ar": "النص بالعربية"},
  "tools": ["Illustrator", "Photoshop"],
  "images": ["assets/img/my-project/1.jpg", "assets/img/my-project/2.jpg"]
}
```
- `featured`: `true` shows it in Selected Works. `id`: lowercase, no spaces, unique. `images`: first image is the main one unless `cover` is set (0 = first, 1 = second...). `wide: true` makes the card span two columns.
- Optional `"alt": {"en": "...", "ar": "..."}` shows a second name under the title (used for one project now).
- Mind the commas: every block ends with `},` except the last one.

## 3. Edit, reorder, hide, delete
- **Edit:** change the text or image paths in `projects.json`.
- **Reorder:** move the whole block up or down.
- **Hide without deleting:** set `"visible": false`. **Delete:** remove the block (and the image folder if you like).
- **Replace an image:** put a new file in the same folder with the same name, or change the path in `"images"`.
- **Labels (`type`):** `case-study`, `personal`, `personal-concept`, `own-brand`, `concept`, `academic`, `client` or `unconfirmed` (shows no label). Use `client` only for work that was actually commissioned.
- **Check your JSON** at jsonlint.com if the site shows no projects after an edit.

## 4. Selected Works, categories and the hidden sections
- **Each project has one main entry.** It appears once, in the section of the *first* category listed in its `"categories"` (extra categories only appear as tags in the project window).
- **Selected Works** (top of the page) is a short curated overview. Add `"featured": true` to a project to show it there (currently Sikka, The Butter Club and KACHE); set `false` or delete the line to remove it. Clicking a featured project opens the same project window as its entry below, so nothing is duplicated.
- **Sections** (Brand Identities, Packaging, Print, Websites, Advertising, Social Media) appear automatically once a project's first category is that one, and stay hidden while empty. To use a section, give the project `"categories": ["web"]`, `["ads"]`, `["social"]`, etc.
- To add a new category, add a block at the top of `projects.json` with an `id` and EN/AR names (keep `"section": true`).
- The filter buttons above the sections show one category at a time.

## 5. Contact links and texts
- `data/contact.json`: email, WhatsApp number and LinkedIn URL. A button shows only when its field is filled; delete a field's value to hide that button. Instagram is not on the site; to add it later, ask for the small code addition.
- `data/site.json`: About text, experience, education, hero text. Every text has `en` and `ar`.
- Logo: replace `assets/logo/logo.png` (header) and `logo-light.png` (footer), keeping the names.

## 6. Publish free with GitHub Pages
GitHub Pages is free for public repositories. Your site files will be public, which is normal for a portfolio.
1. Create a free account at github.com.
2. Click **+** → **New repository**. Name it (e.g. `portfolio`), choose **Public**, create it.
3. On the repository page click **uploading an existing file**. Open this folder on your computer, select everything inside it (including `.nojekyll`, `index.html` and the folders) and drag it into the page. If GitHub limits the number of files per upload, upload `assets` in a separate batch. Click **Commit changes**.
4. Go to **Settings → Pages**. Under **Build and deployment → Source** choose **Deploy from a branch**, branch **main**, folder **/ (root)**, then **Save**.
5. Wait 1–3 minutes. Your address will be `https://YOUR-USERNAME.github.io/portfolio/`. (If you name the repository `YOUR-USERNAME.github.io`, the address is just `https://YOUR-USERNAME.github.io/`.)

### Updating later
Open the file on GitHub, click the pencil icon, edit, **Commit changes**. To add images: open the folder → **Add file → Upload files**. The live site updates within a couple of minutes. Hard-refresh (Ctrl/Cmd+Shift+R) to see changes.

## The `/admin` folder (optional, not needed)
It is a form-based editor (Decap CMS) that needs extra login setup that is not configured. You can ignore it or delete the `admin` folder.

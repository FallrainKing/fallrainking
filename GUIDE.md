# Matches Factory

Open the root `editor.html` in desktop Chrome or Edge. The editor runs locally and includes the background and font. No installation or account is required.

## Update the project

1. Edit your profile and check **Preview**. Select any heading to see the full section.
2. Choose **Save to Project**, select the repository root containing `source` and `editor.html`, and allow the browser to write files.
3. Refresh `index.html` to see the result. You can continue saving to the same folder while the editor tab stays open. Use **Disconnect** to change folders.

A project save updates the following files when their contents change.

| File | Purpose |
| --- | --- |
| `source/src/content.json` | Content used by future builds |
| `index.html` | Standalone website |
| `editor.html` | Editor with the same saved content |
| `README.md` | GitHub profile |
| `factory-profile.svg` | Animated five-scene profile |

Saving runs locally. It does not commit or push anything to GitHub. The website and editor contain the full profile data, including any contact details you enter. Use only information you intend to share.

The editor checks the folder and saved content before writing. If another editor or a manual change has modified the generated files, export a JSON backup and review the differences. Reopen the project editor after reconciling any changes.

## Content and drafts

The typewriter shows a short biography. The board shows the first three news items, the matchboxes show the first three projects, and the archive shows the first two publications. Use **Move up** and **Move down** to pick which entries appear. Visitors can select a heading to read the full list.

**Save draft** stores a browser-only copy. Open **Drafts and backups** to load it, export JSON, import a backup, or restore the last saved project data. The editor opens with the project data so older drafts cannot silently replace it. If a previous version left a draft in this browser, you can download it there.

When direct saving is unavailable, download the website, profile README, and SVG individually. To rebuild the whole project from a JSON export, place the file at `source/src/content.json` and run `node source/build.cjs` from the project root. Back up manual changes first. This command regenerates the website, editor, README, and SVG.

## Preview both versions

**Preview** shows the interactive site. **GitHub profile → Preview GitHub profile** shows the full SVG and project links. The GitHub image links to the interactive site as a single unit. The three matchboxes have separate controls on the website. The README also has direct project links and an expandable text version.

Use **Save to Project** to regenerate both versions together. If you download files individually, export the SVG again whenever you change visible content, including the biography, news, projects, or publications.

## Publish

Keep `README.md` and `factory-profile.svg` together in your profile repository. The interactive website runs from `index.html`. The Pages site at https://fallrainking.github.io/fallrainking/ publishes from the root of main. Push the saved project files together. The site rebuilds automatically after a push. If the site moves, update the address in **GitHub profile**.

[GitHub profile instructions](https://docs.github.com/en/account-and-profile/how-tos/profile-customization/managing-your-profile-readme) · [GitHub Pages publishing settings](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## Source files

Layout, styles, editor logic, and content are under `source/src`. The background is `factory.png`. The Jersey 10 font and its SIL Open Font License are under `source/font`.

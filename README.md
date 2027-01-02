# Aprovê ✅

A material approval portal: the creator uploads artwork or PDFs and sends the client a link and a password, and the client comments right on top of the material, then approves it or requests changes. All the feedback stays in one place instead of getting lost in chats.

Designed and built as a learning project, with plain HTML, CSS and JavaScript (no frameworks) on the front end and Node, Express and SQLite on the back end. The look uses thick outlines, hard shadows and big buttons, in lilac, lime green and pink.

## Screenshots

### Dashboard

![Dashboard with the project cover and status](screenshots/dashboard.png)

### New project

![New project modal](screenshots/novo-projeto-modal.png)

### Project page (sender)

![Project page with a pinned comment and its reply](screenshots/pagina-projeto.png)

### Review page (client)

![Review page with page statuses, comments and approval buttons](screenshots/pagina-revisao.png)

### On mobile

<p>
  <img src="screenshots/pagina-projeto-mobile.png" alt="Project page on mobile" width="280">
  <img src="screenshots/pagina-revisao-mobile.png" alt="Review page on mobile" width="280">
</p>

## Features

### For whoever sends the material

- Sign up and log in, with each person seeing only their own projects
- Create a project with a name, client, password and several files at once (images and PDFs)
- Search and sort projects on the dashboard, each with its status
- Edit and delete projects; add, replace and remove files, with a confirmation before removing
- Button to copy the client link
- When replacing a file, a "What changed?" note is shown to the client
- Client comments visible on each image or page, with one reply per comment that can be edited
- Custom project cover (without one, the card shows the first image)
- Change the account password from the dashboard menu

### For the client

- Access with a name and the project password, no account needed
- Comments pinned with a click on the image or PDF page, with numbered markers
- Drag to mark an area with a rectangle, shown to both sides (on touch screens, with the **Mark area** button)
- Edit and delete their own comments, and read the replies
- **Approve** or **Request changes** on each image or page, or **Approve all** at once

### General

- Site available in Portuguese and English
- PDFs shown page by page, each with its own status and comments
- Zoom from 100% to 300%, with comments still working while zoomed in
- Comment column with its own scroll on larger screens
- Responsive layout (mobile and desktop)

## How to use

1. Create an account and log in.
2. Click **+ New project**, fill in the details and choose the files.
3. Open the project, click **Copy link** and send the client the link and the password.
4. The client enters their name and the password, comments, and approves or requests changes.
5. Follow the status on the dashboard. If needed, replace the file that was adjusted.

## How it works

- The server stores passwords as hashes (`bcryptjs`), both the account one and the project one
- The login is kept in a session (`express-session`), and the dashboard, project and review pages only open for people who are signed in
- Files are received with `multer` and kept outside the public folder: they are only delivered after the server checks who is asking
- If an upload includes any file that is not an image or a PDF, the whole upload is rejected
- PDFs are drawn on a `canvas` with PDF.js, one card per page
- Each comment position and marked area is stored as percentages, so they stay in the same spot on any screen size
- The project status is calculated on the server: if anything needs changes, **Needs changes**; if anything is still pending, **Waiting for client**; otherwise, **Approved**
- A PDF only counts as approved when every page is approved

## Limitations

- The project is not published yet: it runs locally
- The client is identified by the name they type, so two people with the same name on the same project can edit or delete each other's comments
- Replacing a file deletes its comments, and there is no version history
- Sessions are kept in the server memory: after a restart, you need to sign in again
- PDF.js is loaded from a CDN, so PDFs need an internet connection

## Tech stack

- HTML5, CSS3 (CSS variables, Flexbox, responsive design) and plain JavaScript (`async/await`, `fetch`, `canvas`)
- Node.js and Express
- SQLite through the `node:sqlite` module
- `express-session`, `bcryptjs` and `multer`
- [PDF.js](https://mozilla.github.io/pdf.js/)
- [Space Grotesk](https://fonts.google.com/specimen/Space+Grotesk) (Google Fonts)

## Project structure

```
server.js     Routes, session and file uploads
banco.js      SQLite table creation
public/       Open pages (login and client access), CSS and JavaScript
privado/      Dashboard, project and review (signed-in users only)
uploads/      Uploaded files (not on GitHub)
```

## Running locally

You need [Node.js](https://nodejs.org/) (the project was built with version 24).

1. Clone this repository.
2. Install the dependencies:

   ```
   npm install
   ```

3. Create a `.env` file in the project folder, with a long and hard to guess value:

   ```
   SEGREDO_SESSAO=replace-with-your-own-text
   ```

4. Start the server:

   ```
   npm start
   ```

5. Open `http://localhost:3000`.

The database is created automatically on the first run.

## Roadmap

Planned features, not implemented yet:

- Publishing the site online
- Version history and comparison
- Freehand drawing on the file
- Support for video, audio and text documents

## License

[MIT](LICENSE)

---

A learning project built by [Nathalia](https://github.com/nathaliadebona). Portfolio: [nathaliadebona.github.io/portfolio](https://nathaliadebona.github.io/portfolio/).

# ILEEDEE Trading Academy — Frontend

Clean multi-page trading academy website (HTML + CSS + JS only).

## Pages

| File            | Purpose                                      |
|-----------------|----------------------------------------------|
| `index.html`    | Home – hero, features, courses preview, CTA  |
| `about.html`    | About the academy & learning path            |
| `courses.html`  | Full course list                             |
| `signup.html`   | Student registration                         |
| `login.html`    | Student login                                |
| `dashboard.html`| Videos, assignments, progress (auth required)|
| `contact.html`  | Email, WhatsApp, Facebook, X + contact form  |

## How to open

1. Open the folder in VS Code.
2. Use Live Server (or any local server) and open `index.html`.
3. Or just double-click `index.html` (some features work better with a local server).

## Auth (demo only)

- Signup stores users in `localStorage` (`ita_users`).
- Login sets a session (`ita_session`).
- Dashboard redirects to login if not signed in.
- **Passwords are stored in plain text for demo purposes.** Replace with a real backend + hashed passwords before production.

## What to customize

- Contact links & numbers in `contact.html`
- Social links in the footer of every page
- Course titles / descriptions
- Video list inside `dashboard.html`
- Brand name / logo mark if you want a different name

## Connecting a real backend later

- Replace the localStorage auth with your API (signup / login endpoints).
- Point the assignment upload to your storage (S3, Cloudinary, or your server).
- Hook the contact form to EmailJS, Formspree, or your own endpoint.
- Serve the video files from your CDN or private storage and gate them behind auth.

## Responsive

Tested layout for desktop, tablet and mobile. Hamburger menu appears under ~720px.

# Mohammed Abdul Jawad Ali Khan · Personal Website

**Aspiring AI Engineer · NLP, LLMs & applied machine learning**
Final-year B.Tech (Artificial Intelligence & Data Science) · IIITDM Kurnool · Graduating 2027

🔗 **Live site:** (https://jawad-portfolio-21x7.onrender.com/)
💬 **Recruiters:** there's a live chat room on the site at [`/chat`](https://jawad-portfolio-21x7.onrender.com/chat). Come say hi.

> The site runs on a free server that sleeps when idle, so the first visit may take about 30–60 seconds to load. After that it's fast.

[LinkedIn](https://www.linkedin.com/in/jawad006/) · [Resume](https://drive.google.com/file/d/1KtXcbAAk9oyOxIBmKMXqU9MrwVOpPF0b/view?usp=sharing) · [Email](mailto:muhammadabduljawadalikhan@gmail.com)

---

## About this project

A multi-page personal branding website with a **real-time recruiter chat**, built for **Samsung Innovation Campus, Lab 2: Personal Branding Website with Vibe Coding**.
The design is a hand-drawn "sketchbook" style (paper, ink, a red pen and a highlighter) and it works on phones as well as desktops.

### Pages
| Page | What's there |
|---|---|
| **Home** | Introduction, a blackout poem, the three key sections, featured project |
| **Who I Am** | Background, personality, education, experience, hobbies |
| **My Skills** | AI/ML, data mining, frameworks, programming, CS fundamentals, soft skills |
| **Projects** | Croporia (AI for farmers), Air Pollution Intelligence (thesis), Campus Web Platform |
| **My Future Goal** | Target roles and a 1–5 year roadmap |
| **Now** | What I'm working on at the moment |
| **Chat** | Live group chat for recruiters + private 1-to-1 messages |

### Chat features
- **Common room** where every visiting recruiter can talk together
- **Private messages** between a recruiter and me
- Simple sign-up (name, company, email/phone) with format checks
- Recruiters see each other's name and company, but **never** each other's contact details
- **Owner dashboard**: replies with an ★ Owner badge, contact details, delete messages, ban spammers, export recruiters as CSV
- Typing indicators, online presence, unread badges, flood protection

---

## Tech stack
| Part | Tech |
|---|---|
| Server | Node.js, Express |
| Pages | EJS templates |
| Real-time chat | Socket.IO |
| Storage | JSON file (no database setup needed) |
| Styling | Hand-written responsive CSS, self-hosted fonts |
| Hosting | Render |

---

## Run it locally

Requires **Node.js 18+**.

```bash
git clone https://github.com/MA-jawad/jawad-portfolio.git
cd jawad-portfolio/jawad-portfolio
npm install
cp .env.example .env      # Windows: copy .env.example .env  →  then set ADMIN_PASSWORD
npm start
```

Open http://localhost:3000. The owner dashboard is at http://localhost:3000/admin/login.

## Project structure
```
jawad-portfolio/
├── server.js            web server + real-time chat
├── content/profile.js   all the text on the site
├── src/                 chat storage, validation, owner login
├── views/               page templates
└── public/              CSS, JavaScript, fonts, images
```

---

## Roadmap
- [ ] Move chat storage to a hosted database so history survives restarts
- [ ] Email / OTP verification for recruiters
- [ ] Custom domain
- [ ] Live demo links for each project

---

*Built with prompts, ink and a never-give-up attitude.*

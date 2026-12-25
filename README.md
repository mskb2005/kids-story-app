# 📖 Story Magic

**An AI storytelling web app for children.** Pick a hero, a place and a mood, and Story Magic writes a short illustrated story in the child's language, then reads it aloud.

Built with Next.js, the Google Gemini API, and free picture and voice tools.

> Status: early version (work in progress). Built by a student as a learning project.

---

## ✨ Features

- **Custom stories:** choose a hero, place, mood, and an optional hero name
- **Gentle lessons:** weave in sharing, honesty, courage, friendship, or healthy habits
- **Age levels:** 3–5, 6–8, and 9–12 years, with simpler or richer words
- **Story length:** short (5 pages), medium (8 pages), or long (12 pages)
- **8 languages:** English, Tamil, Hindi, Malayalam, Telugu, Spanish, French, Arabic
- **AI pictures:** one watercolor-style picture per page, with the same style on every page
- **Read aloud:** a "Read" button uses the browser's built-in voices
- **My stories:** save stories in your browser and open them later
- **Kid-friendly design:** big buttons, bright colors, and soft animations

## 🧰 Tech stack

| Part | Tool |
| --- | --- |
| Website | Next.js (App Router), React, JavaScript |
| Styling | Tailwind CSS |
| Story writing | Google Gemini API (called from a server route, so the key stays hidden) |
| Pictures | Pollinations.ai (free, no key) |
| Voice | Web Speech API (built into the browser) |
| Saving | Browser localStorage |

## 🚀 Run it on your computer

**You need:** [Node.js](https://nodejs.org) (LTS), [Git](https://git-scm.com), and a free [Google AI Studio](https://aistudio.google.com) API key.

```bash
# 1. Get the code
git clone https://github.com/mskb2005/kids-story-app.git
cd kids-story-app

# 2. Install
npm install

# 3. Add your key (see below), then start
npm run dev
```

Open **http://localhost:3000** in your browser.

### Add your API key

Create a file named `.env.local` in the project folder with this line:

```
GEMINI_API_KEY=your-key-here
```

Optional settings (only if Google changes model names):

```
GEMINI_MODEL=gemini-3.8-flash
GEMINI_FALLBACK_MODEL=gemini-3.5-flash
```

⚠️ **Never share your key or upload `.env.local` to GitHub.** Next.js already ignores this file in `.gitignore`.

On Windows PowerShell, if `npm` says scripts are disabled, run this once:

```
Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned
```

## 🗂️ Project structure

```
kids-story-app/
├─ app/
│  ├─ page.js            # The whole screen: choices, loading, story reader, saved stories
│  ├─ api/story/route.js # Server route that asks Gemini to write the story
│  ├─ layout.js
│  └─ globals.css
├─ public/
├─ .env.local            # Your secret key (not on GitHub)
└─ package.json
```

## 🔄 How it works

1. The child picks their choices on the home screen.
2. `page.js` sends them to `/api/story`.
3. `route.js` builds a safe prompt, asks Gemini for the story as JSON, and retries or switches to a backup model if Google is busy.
4. The page shows the story page by page. Each picture comes from Pollinations, using a short description the AI wrote for that page.
5. The "Read" button speaks the page text with a voice for the chosen language.

## 🛡️ Child safety

- The prompt asks for gentle stories: no violence, nothing scary, no adult topics, and a happy ending.
- Short text from the child (like the hero's name) is cleaned before it is sent to the AI.
- The app collects **no personal data** and has no accounts. Saved stories stay in the browser on that device.
- AI can still make mistakes, so a parent or teacher should check stories for young children.

## ⚠️ Known limits

- The free Gemini tier can be busy at times (you may see a "high demand" message). The app retries by itself.
- The free picture service is slow (about one picture every 15 seconds) and pictures can fail. Tap **Try again**.
- Voices depend on the computer. Tamil, Malayalam, and Telugu voices may need to be added in system settings.
- Long stories take longer to write.

## 🗺️ Roadmap

- [ ] Put the app online (free hosting on Vercel)
- [ ] Better character consistency in pictures
- [ ] Story download as a PDF picture book
- [ ] Choose-your-own-adventure mode
- [ ] Bedtime mode with a calm voice
- [ ] Works like an app on phones (PWA)

## 👤 Author

**Muhammadh Shakeeb**, BSc Computer Science student.

Feedback and ideas are welcome. Open an issue or say hello. 😊

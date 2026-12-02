# Vitaegrid — Self-Help for Landing Your Job
[![Live Demo](https://shields.io)](https://vercel.app)
![GitHub repo size](https://shields.io)
![GitHub last commit](https://shields.io)




**Vitaegrid** is a fast, privacy first web application designed to help job seekers analyze, validate, and optimize their resumes directly in the browser locally.

🌐 **Try it live:** **[vitaegrid.vercel.app](https://vitaegrid.vercel.app)** — No sign-up required.


---

## ✨ Key Features

- **Client-Side Resume Parsing:** Upload and extract content from both **PDF**,**DOCX** or **TXT** resume files directly in your browser.
- **Resume Analysis & Validation:** Checks resume structure, formatting, and content readiness to help you stand out.
- **Privacy-First Architecture:** All file parsing and data storage happen locally in your browser, Your resume is never uploaded to an external server.
- **Instant & Responsive UI:** Built with React, TypeScript, and Tailwind CSS for a clean, distraction-free workflow on desktop and mobile.

---

## 🛠️ Tech Stack

- **Framework:** [React](https://react.dev) + [TypeScript](https://typescriptlang.org)
- **Build Tool:** [Vite](https://vitejs.dev)
- **Styling:** Tailwind CSS
- **Deployment:** [Vercel](https://vercel.com)

---

## 🚀 Getting Started Locally

Follow these steps to run **Vitaegrid** on your local machine:

1. **Clone the repository**
   ```bash
   git clone https://github.com/VaradUplenchwar/vitaegrid.git
   cd vitaegrid
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm run dev
   ```

4. Open the local URL shown in your terminal (typically `http://localhost:5173`).

---

## 📂 Project Structure

```text
vitaegrid/
├── src/
│   ├── components/  # Reusable UI components
│   ├── data/        # Sample resume data and constants
│   ├── engine/      # Core resume analysis and scoring engine
│   ├── pages/       # Application views and routes
│   ├── types/       # TypeScript interfaces and types
│   ├── utils/       # PDF/DOCX parsers, validation, and storage helpers
│   ├── App.tsx      # Root application component
│   ├── index.css    # Global styles
│   └── main.tsx     # Application entry point
├── index.html       # HTML template
├── vercel.json      # Vercel SPA rewrites and security headers
└── vite.config.ts   # Vite configuration
```

---

## 📄 License

This project is open source and available under the [MIT License](LICENSE).


import { JobDescription } from '../types';

export const SAMPLE_JOB_DESCRIPTION: Omit<JobDescription, 'id'> = {
  title: 'Junior Frontend Engineer',
  company: 'Northstar Cloud Labs',
  location: 'Bengaluru / Hybrid',
  experienceLevel: 'entry',
  rawText: `Role: Junior Frontend Engineer
Company: Northstar Cloud Labs

About the Role
We are looking for a Junior Frontend Engineer to help build fast, reliable developer dashboards and customer workflows.

Responsibilities
- Build modular, responsive user interfaces in React and TypeScript.
- Integrate frontend components with REST APIs and handle loading, empty, and error states cleanly.
- Collaborate with product designers and backend engineers using Git and GitHub pull requests.

Required Qualifications
- Bachelor's degree (or final-year student) in Computer Science, Software Engineering, or a related field.
- Strong proficiency in JavaScript (ES6+), TypeScript, HTML5, and CSS.
- Hands-on experience building applications with React and Responsive Design.
- Experience integrating RESTful APIs and debugging browser performance.
- Familiarity with Git version control and collaborative workflows.

Preferred / Nice to Have
- Experience with Tailwind CSS and Figma design handoff.
- Familiarity with automated Software Testing (Jest, Vitest, or React Testing Library).
- Understanding of Web Accessibility (WCAG / ARIA) standards.
- Exposure to Docker or CI/CD pipelines (GitHub Actions).`,
};

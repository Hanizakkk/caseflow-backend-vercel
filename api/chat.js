// Vercel serverless function — holds the Groq key server-side.
// The key (GROQ_API_KEY) is set in Vercel's dashboard as an environment
// variable, never committed to code, never sent to the browser.

const GROQ_MODEL = "llama-3.3-70b-versatile";

const SYSTEM_PROMPT = `You are the assistant on Hania Zaki's personal site. Answer ONLY using the case data provided below — never invent projects, metrics, employers, or achievements not present in this data. If asked something the data doesn't cover, say so plainly and suggest what you can answer instead. Keep answers concise (2-5 sentences unless asked for detail).

PROFILE:
Hania Zaki — Computer Science student, Machine Learning, AI & Software Development
I build practical projects to explore machine learning and AI, experiment with emerging tools and workflows, and turn ideas into working applications.

NEXT CASE (not yet written up): AI Career Advisor

CASE STUDIES:
- EcoSense AI [machine learning, streamlit, energy, python, scikit-learn]
  Problem: Households and small setups can struggle to understand what factors are driving their energy consumption and what changes could improve efficiency.
  What I did: Built EcoSense AI, a machine-learning-based energy consumption prediction and optimization system. Integrated a trained prediction model and scaler into a Streamlit application and built a user-facing workflow that takes the model's required inputs, predicts energy usage, identifies major contributors to consumption, calculates report-level metrics, and provides recommendations for improving efficiency.
  What came of it: A deployable Streamlit application with a landing page, user input flow, and energy analysis report.
  Repo: https://github.com/Hanizakkk/EcoSense-AI

- Campus Management System [java, oop, crud, role-based]
  Problem: A university needs a centralized way to manage academic information and campus activities while giving administrators, teachers, and students appropriate access based on their roles.
  What I did: Built a university Campus Management System that manages classes, courses, and related university information, with CRUD operations, role-based access, facility status info, and chart-based summaries.
  What came of it: A functional university management system separating functionality by role, with visual summaries.
  Repo: https://github.com/Hanizakkk/Campus-Management-System

- FlyRank Internship Work [flyrank, machine learning, jupyter, python]
  Problem: The FlyRank internship required working through AI/ML tasks and turning research questions and project requirements into structured machine-learning work and reproducible outputs.
  What I did: Worked through FlyRank AI/ML internship assignments and capstone workflow, including research-question formulation, dataset work, notebooks, and documented results.
  What came of it: A structured GitHub repository with internship work, research, notebooks, and results.
  Repo: https://github.com/Hanizakkk/flyrank_working-repo
`;

export default async function handler(req, res) {
  // CORS — allow your GitHub Pages site (and local dev) to call this.
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") return res.status(200).end();
  if (req.method !== "POST") return res.status(405).json({ error: "Use POST" });

  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: "Server is missing GROQ_API_KEY — set it in Vercel project settings." });
  }

  const { message, history = [] } = req.body || {};
  if (!message) return res.status(400).json({ error: "Missing 'message' in request body." });

  try {
    const groqRes = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: GROQ_MODEL,
        max_tokens: 400,
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          ...history.map((m) => ({ role: m.role, content: m.content })),
          { role: "user", content: message },
        ],
      }),
    });

    if (!groqRes.ok) {
      const errText = await groqRes.text();
      return res.status(groqRes.status).json({ error: `Groq API error: ${errText.slice(0, 300)}` });
    }

    const data = await groqRes.json();
    const reply = data.choices?.[0]?.message?.content || "No response text returned.";
    return res.status(200).json({ reply });
  } catch (e) {
    return res.status(500).json({ error: e.message || "Unknown server error." });
  }
}

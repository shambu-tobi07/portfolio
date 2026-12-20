// Optional: lets the chatbot use a real LLM (Groq) while keeping your API key private.
// Setup: Netlify > Site settings > Environment variables > add GROQ_API_KEY
exports.handler = async (event) => {
  try {
    const { question = "", context = "" } = JSON.parse(event.body || "{}");
    const r = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${process.env.GROQ_API_KEY}` },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile", // change if Groq retires this model name
        temperature: 0.2,
        max_tokens: 300,
        messages: [
          { role: "system", content: "You answer questions about Shambu Krishna using ONLY the resume context given. If the answer is not in the context, say it is not in the resume. Be short and friendly." },
          { role: "user", content: `Resume context:\n${context.slice(0, 6000)}\n\nQuestion: ${question.slice(0, 300)}` }
        ]
      })
    });
    const d = await r.json();
    return { statusCode: 200, headers: { "Content-Type": "application/json" }, body: JSON.stringify({ answer: d.choices?.[0]?.message?.content || "" }) };
  } catch (e) {
    return { statusCode: 200, body: JSON.stringify({ answer: "" }) };
  }
};

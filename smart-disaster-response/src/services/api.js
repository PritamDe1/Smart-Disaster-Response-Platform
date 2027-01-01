
const API_BASE_URL = "http://127.0.0.1:8001";

export async function predictDisasterText(text) {
  const response = await fetch(`${API_BASE_URL}/predict-text`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ text }),
  });

  if (!response.ok) {
    throw new Error("NLP prediction failed");
  }

  return await response.json();
}

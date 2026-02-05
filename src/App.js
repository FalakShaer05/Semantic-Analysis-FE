import { useState } from "react";

const badgeColor = (value) => {
  if (value === "VERY_LIKELY") return "#2ecc71";
  if (value === "LIKELY") return "#f39c12";
  return "#95a5a6";
};


const styles = {
  page: {
    minHeight: "100vh",
    background: "#f4f6f8",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    fontFamily: "Arial, sans-serif",
  },
  card: {
    background: "#fff",
    padding: 25,
    borderRadius: 12,
    width: 420,
    boxShadow: "0 10px 30px rgba(0,0,0,0.1)",
  },
  title: {
    marginBottom: 15,
    textAlign: "center",
  },
  imageWrapper: {
    marginTop: 15,
    textAlign: "center",
  },
  image: {
    width: "100%",
    borderRadius: 10,
    border: "1px solid #ddd",
  },
  button: {
    width: "100%",
    marginTop: 15,
    padding: "10px 0",
    borderRadius: 8,
    border: "none",
    background: "#4f46e5",
    color: "#fff",
    fontSize: 16,
    cursor: "pointer",
  },
  result: {
    marginTop: 20,
    background: "#f9fafb",
    padding: 15,
    borderRadius: 10,
  },
  progressBg: {
    width: "100%",
    height: 8,
    background: "#e5e7eb",
    borderRadius: 5,
  },
  progressBar: {
    height: "100%",
    background: "#22c55e",
    borderRadius: 5,
  },
  list: {
    listStyle: "none",
    padding: 0,
  },
  listItem: {
    display: "flex",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  badge: {
    color: "#fff",
    padding: "2px 8px",
    borderRadius: 6,
    fontSize: 12,
  },
};


function App() {
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleUpload = async () => {
    if (!image) return;

    setLoading(true);
    const formData = new FormData();
    formData.append("file", image);

    const res = await fetch("http://localhost:3000/api/mood/file", {
      method: "POST",
      body: formData,
    });

    const data = await res.json();
    setResult(data);
    setLoading(false);
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <h2 style={styles.title}>📸 Selfie Semantic Detection</h2>

        <input
          type="file"
          accept="image/*"
          onChange={(e) => {
            setImage(e.target.files[0]);
            setPreview(URL.createObjectURL(e.target.files[0]));
            setResult(null);
          }}
        />

        {preview && (
          <div style={styles.imageWrapper}>
            <img src={preview} alt="preview" style={styles.image} />
          </div>
        )}

        <button
          onClick={handleUpload}
          disabled={loading || !image}
          style={{
            ...styles.button,
            opacity: loading || !image ? 0.6 : 1,
          }}
        >
          {loading ? "🔍 Analyzing..." : "Analyze Selfie"}
        </button>

        {result && (
          <div style={styles.result}>
            <h3>Results</h3>

            <p>
              Face detected:{" "}
              <strong>{result.error ? "❌ No" : "✅ Yes"}</strong>
            </p>

            <p>
              Mood: <strong>{result.mood}</strong>
            </p>

            <div style={{ marginBottom: 10 }}>
              <p>Confidence</p>
              <div style={styles.progressBg}>
                <div
                  style={{
                    ...styles.progressBar,
                    width: `${result.confidence * 100}%`,
                  }}
                />
              </div>
              <small>{(result.confidence * 100).toFixed(0)}%</small>
            </div>

            {result.face && (
              <>
                <h4>Face Attributes</h4>
                <ul style={styles.list}>
                  {[
                    ["😊 Joy", result.face.joyLikelihood],
                    ["😢 Sorrow", result.face.sorrowLikelihood],
                    ["😠 Anger", result.face.angerLikelihood],
                    ["😲 Surprise", result.face.surpriseLikelihood],
                    ["🌗 Under Exposed", result.face.underExposedLikelihood],
                    ["🌫 Blurred", result.face.blurredLikelihood],
                    ["🧢 Headwear", result.face.headwearLikelihood],
                  ].map(([label, value]) => (
                    <li key={label} style={styles.listItem}>
                      {label}
                      <span
                        style={{
                          ...styles.badge,
                          background: badgeColor(value),
                        }}
                      >
                        {value}
                      </span>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default App;

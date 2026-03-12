import { useState } from "react";

export const moodConfig = {
  Happy: {
    color: "#ED8F2A",
  },
  Healthy: {
    color: "#66E542",
  },
  Excited: {
    color: "#C7C72E",
  },
  Anxious: {
    color: "#4B23E6",
  },
  "In Love": {
    color: "#E33A86",
  },
  Calm: {
    color: "#0F2AE6",
  },
  Sad: {
    color: "#9A9A9A",
  },
  Bored: {
    color: "#D3D3D3",
  },
  Angry: {
    color: "#F23818",
  },
};

const emotionColor = (type) => {
  switch (type) {
    case "HAPPY":
      return "#22c55e";
    case "ANGRY":
      return "#ef4444";
    case "SAD":
      return "#3b82f6";
    case "CALM":
      return "#6366f1";
    case "SURPRISED":
      return "#f97316";
    case "CONFUSED":
      return "#eab308";
    case "DISGUSTED":
      return "#a855f7";
    case "FEAR":
      return "#f97316";
    default:
      return "#6b7280";
  }
};

const yesNoStyle = (value) =>
  value
    ? { background: "#dcfce7", color: "#166534" } // Yes → green
    : { background: "#fee2e2", color: "#b91c1c" }; // No → red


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
    color: "#111827",
    background: "#e5e7eb",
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

  const primaryEmotion =
    result &&
    result.face &&
    Array.isArray(result.face.Emotions) &&
    result.face.Emotions.length > 0
      ? result.face.Emotions.reduce((max, e) =>
          e.Confidence > max.Confidence ? e : max
        )
      : null;

  const handleUpload = async () => {
    if (!image) return;

    setLoading(true);
    const formData = new FormData();
    formData.append("file", image);

    const res = await fetch("http://localhost:3002/api/mood/file", {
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
              <strong>{result.face ? "✅ Yes" : "❌ No"}</strong>
            </p>

            <p>
              Mood:{" "}
              <strong
                style={{
                  color: moodConfig[result.mood]?.color || "#111827",
                }}
              >
                {result.mood}
              </strong>
            </p>

            <div style={{ marginBottom: 10 }}>
              <p>Confidence</p>
              <div style={styles.progressBg}>
                <div
                  style={{
                    ...styles.progressBar,
                    width: `${result.confidence * 100}%`,
                    background:
                      moodConfig[result.mood]?.color || "#22c55e",
                  }}
                />
              </div>
              <small>{(result.confidence * 100).toFixed(0)}%</small>
            </div>

            {result.face && (
              <>
                <h4>Face Attributes</h4>
                {primaryEmotion && (
                  <p>
                    Primary emotion:{" "}
                    <strong>{primaryEmotion.Type.toLowerCase()}</strong>{" "}
                    ({primaryEmotion.Confidence.toFixed(1)}%)
                  </p>
                )}

                <p>
                  Age range:{" "}
                  <strong>
                    {result.face.AgeRange?.Low} - {result.face.AgeRange?.High}
                  </strong>
                </p>
                <p>
                  Gender: <strong>{result.face.Gender?.Value}</strong>
                </p>

                <ul style={styles.list}>
                  <li style={styles.listItem}>
                    Smile
                    <span
                      style={{
                        ...styles.badge,
                        ...yesNoStyle(result.face.Smile?.Value),
                      }}
                    >
                      {result.face.Smile?.Value ? "Yes" : "No"}
                    </span>
                  </li>
                  <li style={styles.listItem}>
                    Eyes open
                    <span
                      style={{
                        ...styles.badge,
                        ...yesNoStyle(result.face.EyesOpen?.Value),
                      }}
                    >
                      {result.face.EyesOpen?.Value ? "Yes" : "No"}
                    </span>
                  </li>
                  <li style={styles.listItem}>
                    Beard
                    <span
                      style={{
                        ...styles.badge,
                        ...yesNoStyle(result.face.Beard?.Value),
                      }}
                    >
                      {result.face.Beard?.Value ? "Yes" : "No"}
                    </span>
                  </li>
                  <li style={styles.listItem}>
                    Mustache
                    <span
                      style={{
                        ...styles.badge,
                        ...yesNoStyle(result.face.Mustache?.Value),
                      }}
                    >
                      {result.face.Mustache?.Value ? "Yes" : "No"}
                    </span>
                  </li>
                  <li style={styles.listItem}>
                    Eyeglasses
                    <span
                      style={{
                        ...styles.badge,
                        ...yesNoStyle(result.face.Eyeglasses?.Value),
                      }}
                    >
                      {result.face.Eyeglasses?.Value ? "Yes" : "No"}
                    </span>
                  </li>
                  <li style={styles.listItem}>
                    Sunglasses
                    <span
                      style={{
                        ...styles.badge,
                        ...yesNoStyle(result.face.Sunglasses?.Value),
                      }}
                    >
                      {result.face.Sunglasses?.Value ? "Yes" : "No"}
                    </span>
                  </li>
                </ul>

                {result.face.Emotions && result.face.Emotions.length > 0 && (
                  <>
                    <h4>All Emotions</h4>
                    <ul style={styles.list}>
                      {result.face.Emotions.map((emotion) => (
                        <li
                          key={emotion.Type}
                          style={{ ...styles.listItem, alignItems: "center" }}
                        >
                          {emotion.Type.toLowerCase()}
                          <span
                            style={{
                              ...styles.badge,
                              background: emotionColor(emotion.Type),
                              color: "#fff",
                            }}
                          >
                            {emotion.Confidence.toFixed(1)}%
                          </span>
                        </li>
                      ))}
                    </ul>
                  </>
                )}
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default App;

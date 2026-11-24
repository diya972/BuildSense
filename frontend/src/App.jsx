
import { useEffect, useState } from "react";
import axios from "axios";
import "./App.css";

function App() {
  const [apiData, setApiData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    axios
      .get("http://127.0.0.1:8000/api/")
      .then((response) => {
        setApiData(response.data);
      })
      .catch((err) => {
        console.error(err);
        setError("Unable to connect to Django backend.");
      });
  }, []);

  return (
    <div className="App">
      <h1>BuildSense</h1>
      <h2>Build Smarter. Invest Better.</h2>

      {apiData && (
        <div>
          <h3>{apiData.message}</h3>
          <p>Status: {apiData.status}</p>
          <p>Project: {apiData.project}</p>
        </div>
      )}

      {error && <p>{error}</p>}
    </div>
  );
}

export default App;

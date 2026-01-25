import "@/App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import WorksheetGenerator from "./pages/WorksheetGenerator";

function App() {
  return (
    <div className="App">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<WorksheetGenerator />} />
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;
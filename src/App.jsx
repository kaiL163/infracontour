import { Route, Routes } from "react-router-dom";
import "./App.css";
import { Home } from "./pages/Home";
import { Auth } from "./pages/Auth";
import { sections } from "./sections";
import { Section } from "./pages/Section";
import { Incidents } from "./pages/Incidents";

function App() {
  return (
    <>
      <Routes>
        {sections.map(({ path, name }) => (
          <Route key={path} path={path} element={path === "/" ? <Home /> : (
            <Section name={name}>{path === "/incidents" && <Incidents />}</Section>
          )} />
        ))}
        <Route path="/login" element={<Auth />} />
      </Routes>
    </>
  );
}

export default App;

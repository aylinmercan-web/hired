import {HashRouter, Navigate, Route, Routes} from "react-router-dom";
import {useApp} from "./context/AppContext.jsx";
import Layout from "./components/Layout.jsx";
import Home from "./pages/Home.jsx";
import Practice from "./pages/Practice.jsx";
import Interview from "./pages/Interview.jsx";
import Prep from "./pages/Prep.jsx";
import Coding from "./pages/Coding.jsx";
import Bank from "./pages/Bank.jsx";
import Progress from "./pages/Progress.jsx";
import {Logo} from "./components/ui.jsx";
import Landing, {GuestDone, Register} from "./pages/Landing.jsx";

export default function App() {
  const {data, error, S} = useApp();
  if (error) return <div className="boot"><Logo size={28} /><p>Sorular yüklenemedi: {error}</p><button type="button" className="btn pink" onClick={() => location.reload()}>Tekrar dene</button></div>;
  if (!data) return <div className="boot"><Logo size={28} /><p className="muted">Yükleniyor…</p></div>;
  if (!S.entered) return (
    <HashRouter>
      <Routes>
        <Route index element={<Landing />} />
        <Route path="kayit" element={<Register />} />
        <Route path="deneme-bitti" element={<GuestDone />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </HashRouter>
  );
  return (
    <HashRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="pratik" element={<Practice />} />
          <Route path="mulakat" element={<Interview />} />
          <Route path="mulakat/prova/run" element={<Interview />} />
          <Route path="mulakat/hazirla" element={<Prep />} />
          <Route path="kodlama" element={<Coding />} />
          <Route path="sorular" element={<Bank />} />
          <Route path="ilerleme" element={<Progress />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </HashRouter>
  );
}

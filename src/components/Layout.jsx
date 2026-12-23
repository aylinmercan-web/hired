import {NavLink, Outlet, useLocation} from "react-router-dom";
import {useApp} from "../context/AppContext.jsx";
import {streak} from "../lib/format.js";
import {Icon, Logo} from "./ui.jsx";
import Tour from "./Tour.jsx";
import {useState} from "react";

const NAV = [
  ["/", "Pratik", "pratik"],
  ["/mulakat", "Mülakat", "mulakat"],
  ["/kodlama", "Kodlama", "kodlama"],
  ["/sorular", "Soru Bankası", "sorular"],
  ["/ilerleme", "İlerleme", "ilerleme"]
];

export function Streak() {
  const {S} = useApp();
  const n = streak(S.days);
  return (
    <span className="streak" title={n ? `${n} gündür her gün çalışıyorsun. Bugün de bir kart çöz, seri bozulmasın.` : "Bugün bir kart çöz, serin başlasın."} aria-label={`Serinin ${n}. günü`}>
      <Icon name="flame" size={16} />{n}. gün
    </span>
  );
}

export function Avatar({onClick}) {
  const {S} = useApp();
  const ini = (S.name || "").split(/\s+/).filter(Boolean).map(w => w[0]).join("").slice(0, 2).toLocaleUpperCase("tr") || "?";
  return <button type="button" className="avatar" onClick={onClick} title="Uygulamayı tanı" aria-label="Uygulamayı tanı">{ini}</button>;
}

export default function Layout() {
  const {S, actions} = useApp();
  const loc = useLocation();
  const [tour, setTour] = useState(!S.tourDone);
  const focus = loc.pathname.startsWith("/mulakat/prova/run");
  const closeTour = () => { setTour(false); actions.setTourDone(true); };

  return (
    <div className={"app" + (focus ? " focus" : "")}>
      {!focus && (
        <header className="top">
          <NavLink to="/" className="brand" aria-label="Hired ana sayfa"><Logo /></NavLink>
          <nav className="pills" aria-label="Ana menü">
            {NAV.map(([to, label]) => (
              <NavLink key={to} to={to} end={to === "/"} className={({isActive}) => "pill" + (isActive || (to === "/" && loc.pathname.startsWith("/pratik")) ? " on" : "")}>{label}</NavLink>
            ))}
          </nav>
          <div className="me"><Streak /><Avatar onClick={() => setTour(true)} /></div>
        </header>
      )}
      <main className="main"><Outlet context={{openTour: () => setTour(true)}} /></main>
      {!focus && (
        <nav className="tabbar" aria-label="Ana menü">
          {NAV.map(([to, label, icon]) => (
            <NavLink key={to} to={to} end={to === "/"} className={({isActive}) => "tab" + (isActive || (to === "/" && loc.pathname.startsWith("/pratik")) ? " on" : "")}>
              <Icon name={icon} />{label}
            </NavLink>
          ))}
        </nav>
      )}
      {tour && <Tour onClose={closeTour} />}
    </div>
  );
}

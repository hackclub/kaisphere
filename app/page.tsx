import KaiSphere from "../components/KaiSphere";

export default function Home() {
  return (
    <main className="world">
      <header>
        <a className="signature" href="/" aria-label="Kai Sphere home">
          <span className="icon">◌</span> kai sphere
        </a>
      </header>
      <div className="title">
        <span className="eyebrow">THE ORB OF TRUTH</span>
        <h1>Some minds<br /> are simply<br /> <em>not of this<br className="desktop-break" /> earth.</em></h1>
        <p>Three ASICs. One Kai.<br />A higher state of being.</p>
      </div>
      <KaiSphere />
      <div className="oracle"><p>That Awesome.</p></div>
    </main>
  );
}

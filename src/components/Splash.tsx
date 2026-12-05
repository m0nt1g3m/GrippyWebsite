import { Brand } from "./Brand";

export function Splash({ label = "Getting things ready" }: { label?: string }) {
  return (
    <div className="splash">
      <div className="splash-brand">
        <Brand href={null} />
      </div>
      <div className="splash-bars" aria-hidden="true">
        <span />
        <span />
        <span />
        <span />
      </div>
      <p className="splash-label">{label}</p>
    </div>
  );
}

import Link from "next/link";

export function BrandMark() {
  return (
    <img
      className="brand-mark"
      src="/brand/logo-mark.png"
      alt=""
      width={26}
      height={26}
      aria-hidden="true"
      draggable={false}
    />
  );
}

export function Brand({
  href = "/",
  tone = "ink",
}: {
  href?: string | null;
  tone?: "ink" | "light";
}) {
  const content = (
    <>
      <BrandMark />
      <span className="brand-word">grippy</span>
    </>
  );

  const className = `brand${tone === "light" ? " brand-light" : ""}`;

  if (!href) {
    return <span className={className}>{content}</span>;
  }

  return (
    <Link className={className} href={href} aria-label="Grippy home">
      {content}
    </Link>
  );
}

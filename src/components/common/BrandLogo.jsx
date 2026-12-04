import logoIcon from "../../assets/images/logo-icon.png";

export default function BrandLogo({ variant = "full" }) {
  if (variant === "compact") {
    return <img src={logoIcon} alt="Ledgers Cloud" style={{ height: 32 }} />;
  }

  if (variant === "auth") {
    return (
      <div className="brand-logo-auth">
        <span className="brand-logo-auth-icon">
          <img src={logoIcon} alt="" />
        </span>
        <span className="brand-logo-auth-type">
          <span className="brand-logo-auth-wordmark">
            <span>Ledgers</span>
            <span>Cloud</span>
          </span>
        </span>
      </div>
    );
  }

  if (variant === "sidebar") {
    return (
      <div className="brand-logo-sidebar">
        <span className="brand-logo-sidebar-icon">
          <img src={logoIcon} alt="" />
        </span>
        <span className="brand-logo-sidebar-type">
          <span className="brand-logo-sidebar-wordmark">
            <span>Ledgers</span>
            <span>Cloud</span>
          </span>
        </span>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
      <img src={logoIcon} alt="Ledgers Cloud Icon" style={{ height: 40 }} />
      <div style={{ display: "flex", flexDirection: "column", lineHeight: 1.1 }}>
        <span style={{ fontSize: 16, fontWeight: 700, color: "#0D9488" }}>
          Ledgers Cloud
        </span>
      </div>
    </div>
  );
}

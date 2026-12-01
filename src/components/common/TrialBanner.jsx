import { useState, useContext, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Sparkles, ArrowRight, ShieldAlert, Clock, X } from "lucide-react";
import { AuthContext } from "../../contexts/AuthContext";
import "../../assets/styles/common/TrialBanner.css";

export default function TrialBanner() {
  const { subscription, user, loading } = useContext(AuthContext);
  const location = useLocation();
  const navigate = useNavigate();
  const [isDismissed, setIsDismissed] = useState(false);

  const tenantId = user?.tenantId ?? user?.userId ?? user?.id;
  const end = subscription?.trialEndDate ? new Date(subscription.trialEndDate) : new Date();
  const today = new Date();
  const daysLeft = Math.ceil((end.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  const urgencyLevel = daysLeft <= 3 ? "urgent" : daysLeft <= 7 ? "warning" : "normal";
  const dismissalKey = tenantId ? `trial_banner_dismissed_${tenantId}_${urgencyLevel}` : null;

  useEffect(() => {
    if (!dismissalKey) return;
    setIsDismissed(localStorage.getItem(dismissalKey) === "true");
  }, [dismissalKey]);

  if (loading || !user || user.role?.toLowerCase() !== "admin") {
    return null;
  }

  if (location.pathname.replace(/\/+$/, "") !== "/dashboard") {
    return null;
  }

  // ✅ Show banner for both "Trial" and "Expired" statuses
  const statusLower = subscription?.status?.toLowerCase();
  if (!subscription || (statusLower !== "trial" && statusLower !== "expired")) {
    return null;
  }

  // ✅ Use backend's IsExpired OR local daysLeft check
  const isExpired = subscription.isExpired === true || daysLeft <= 0;

  const handleDismiss = () => {
    if (!dismissalKey) return;
    localStorage.setItem(dismissalKey, "true");
    setIsDismissed(true);
  };

  if (isExpired) {
    return (
      <div className="trial-banner trial-banner-expired" role="status">
        <div className="trial-banner-content">
          <div className="trial-banner-icon"><ShieldAlert size={18} /></div>
          <div className="trial-banner-text">
            <h4>Your free trial has ended</h4>
            <p>Choose a plan to restore access to your POS.</p>
          </div>
        </div>
        <button type="button" className="trial-banner-btn btn-expired" onClick={() => navigate("/settings?tab=subscription")}>
          View plans <ArrowRight size={15} />
        </button>
      </div>
    );
  }

  if (isDismissed) {
    return null;
  }

  let variantClass = "trial-banner-normal";
  let headline = "Free trial active";
  let subtext = `Your trial ends on ${end.toLocaleDateString("en-PK", { month: "short", day: "numeric", year: "numeric" })}.`;
  let Icon = Sparkles;

  if (daysLeft <= 3) {
    variantClass = "trial-banner-urgent";
    headline = `Only ${daysLeft} ${daysLeft === 1 ? "day" : "days"} left`;
    subtext = "Choose a plan to keep using your POS without interruption.";
    Icon = Clock;
  } else if (daysLeft <= 7) {
    variantClass = "trial-banner-warning";
    headline = `${daysLeft} days remaining`;
    subtext = "Choose a plan before your trial ends to keep using your POS.";
    Icon = Clock;
  }

  return (
    <div className={`trial-banner ${variantClass}`} role="status">
      <div className="trial-banner-content">
        <div className="trial-banner-icon"><Icon size={18} strokeWidth={2} /></div>
        <div className="trial-banner-text">
          <h4>{headline}</h4>
          <p>{subtext}</p>
        </div>
      </div>
      <div className="trial-banner-actions">
        <button type="button" className="trial-banner-dismiss" onClick={handleDismiss} aria-label="Dismiss trial banner" title="Dismiss">
          <X size={15} /> <span>Dismiss</span>
        </button>
        <button type="button" className="trial-banner-btn" onClick={() => navigate("/settings?tab=subscription")}>
          View plans <ArrowRight size={15} />
        </button>
      </div>
    </div>
  );
}
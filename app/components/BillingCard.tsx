import React, { useEffect, useState } from "react";
import {
  getAllPlanConfigs,
  normalizeSubscriptionStatus,
  type MonthlyUsageInfo,
  type PlanConfig,
  type PlanTierType,
} from "../types/billing";
import {
  CreditCard,
  Zap,
  Sparkles,
  Rocket,
  Check,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  X,
} from "./ui/Icons";
import { Button } from "./ui/Button";
import { ConfirmationDialog } from "./ui/Modal";

interface BillingCardProps {
  usage: MonthlyUsageInfo;
  shopDomain?: string;
  onPlanChanged?: () => void;
}

export const BillingCard: React.FC<BillingCardProps> = ({
  usage: initialUsage,
  onPlanChanged,
}) => {
  const [usage, setUsage] = useState<MonthlyUsageInfo>(initialUsage);
  const [loadingAction, setLoadingAction] = useState<string | null>(null);
  const [message, setMessage] = useState<{ text: string; type: "success" | "error" | "warning" } | null>(null);
  const [showCancelModal, setShowCancelModal] = useState<boolean>(false);

  useEffect(() => {
    setUsage(initialUsage);
  }, [initialUsage]);

  const plans: PlanConfig[] = getAllPlanConfigs();
  const currentPlan = usage.plan;
  const normStatus = normalizeSubscriptionStatus(usage.status);
  const isPendingConfirmation =
    usage.isPendingConfirmation ?? normStatus === "PENDING";
  const isActivePaidPlan =
    usage.isActivePaidPlan ?? (currentPlan !== "FREE" && normStatus === "ACTIVE");
  const isInactivePaidStatus =
    normStatus === "CANCELLED" ||
    normStatus === "EXPIRED" ||
    normStatus === "DECLINED" ||
    normStatus === "FROZEN";

  // Handle plan upgrade via Shopify Billing GraphQL API
  const handleUpgrade = async (planTier: PlanTierType) => {
    if (loadingAction !== null) return;
    setLoadingAction(planTier);
    setMessage(null);

    try {
      const res = await fetch("/api/billing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "subscribe",
          plan: planTier,
          returnUrl: `${window.location.origin}/app?billing=confirmed&plan=${planTier}`,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to create subscription");
      }

      if (data.confirmationUrl) {
        // Redirect merchant to Shopify's official confirmation screen
        if (window.top && window.top !== window) {
          window.top.location.href = data.confirmationUrl;
        } else {
          window.location.href = data.confirmationUrl;
        }
      } else {
        setMessage({ type: "success", text: `Successfully updated plan to ${planTier}.` });
        if (onPlanChanged) onPlanChanged();
      }
    } catch (err: unknown) {
      console.error("[BillingCard] Upgrade error:", err);
      setMessage({ type: "error", text: err instanceof Error ? err.message : "Failed to initiate subscription." });
    } finally {
      setLoadingAction(null);
    }
  };

  // Handle subscription cancellation / downgrade to FREE
  const handleCancelSubscription = async () => {
    setLoadingAction("CANCEL");
    setMessage(null);
    setShowCancelModal(false);

    try {
      const res = await fetch("/api/billing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "cancel" }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to cancel subscription");
      }

      setMessage({
        type: "success",
        text: "Subscription cancelled. Your store has been transitioned to the Free plan.",
      });

      if (data.usage) {
        setUsage(data.usage);
      }

      if (onPlanChanged) onPlanChanged();
    } catch (err: unknown) {
      console.error("[BillingCard] Cancel error:", err);
      setMessage({ type: "error", text: err instanceof Error ? err.message : "Failed to cancel subscription." });
    } finally {
      setLoadingAction(null);
    }
  };

  // Sync subscription state from Shopify
  const handleSync = async () => {
    if (loadingAction !== null) return;
    setLoadingAction("SYNC");
    try {
      const res = await fetch("/api/billing?sync=true");
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to synchronize billing state.");
      }
      if (data.usage) {
        setUsage(data.usage);
      }
      if (data.synced === false) {
        setMessage({
          type: "warning",
          text:
            data.syncError ||
            "Could not reach Shopify Billing API right now. Showing last verified plan state.",
        });
      } else {
        setMessage({ type: "success", text: "Subscription status synchronized with Shopify." });
      }
      if (onPlanChanged) onPlanChanged();
    } catch (err: unknown) {
      setMessage({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to synchronize billing state.",
      });
    } finally {
      setLoadingAction(null);
    }
  };

  const progressColor =
    usage.percentage >= 100 ? "#dc2626" : usage.percentage >= 80 ? "#d97706" : "#4f46e5";

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
      {/* Alert Banner for Messages */}
      {message && (
        <div
          role="alert"
          style={{
            padding: "14px 16px",
            borderRadius: "12px",
            fontSize: "13px",
            fontWeight: 700,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            background:
              message.type === "success"
                ? "#f0fdf4"
                : message.type === "error"
                  ? "#fef2f2"
                  : "#fffbeb",
            border: `1px solid ${
              message.type === "success"
                ? "#bbf7d0"
                : message.type === "error"
                  ? "#fecaca"
                  : "#fde68a"
            }`,
            color:
              message.type === "success"
                ? "#15803d"
                : message.type === "error"
                  ? "#991b1b"
                  : "#92400e",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            {message.type === "success" ? (
              <CheckCircle2 size={16} color="#15803d" />
            ) : (
              <AlertCircle size={16} color={message.type === "error" ? "#991b1b" : "#92400e"} />
            )}
            <span>{message.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setMessage(null)}
            style={{
              background: "none",
              border: "none",
              cursor: "pointer",
              color: "inherit",
              display: "flex",
              alignItems: "center",
              padding: "2px",
            }}
          >
            <X size={14} />
          </button>
        </div>
      )}

      {/* Pending / Inactive Subscription Lifecycle Notices */}
      {isPendingConfirmation && (
        <div
          role="status"
          style={{
            background: "#fffbeb",
            border: "1px solid #fde68a",
            borderRadius: "12px",
            padding: "14px 16px",
            color: "#92400e",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "12px",
          }}
        >
          <div style={{ display: "flex", alignItems: "flex-start", gap: "10px" }}>
            <AlertCircle size={18} color="#d97706" style={{ flexShrink: 0, marginTop: "2px" }} />
            <div>
              <div style={{ fontWeight: 800, fontSize: "13px" }}>
                Shopify Billing Confirmation Pending
                {usage.requestedPlan ? ` (${usage.requestedPlan} Plan)` : ""}
              </div>
              <div style={{ fontSize: "12px", color: "#b45309", marginTop: "2px" }}>
                Your store remains on the Free plan until Shopify confirms the subscription charge.
              </div>
            </div>
          </div>
          <Button
            variant="secondary"
            size="sm"
            onClick={handleSync}
            loading={loadingAction === "SYNC"}
            loadingText="Checking..."
          >
            Verify Confirmation Status
          </Button>
        </div>
      )}

      {isInactivePaidStatus && (
        <div
          role="status"
          style={{
            background: "#fef2f2",
            border: "1px solid #fecaca",
            borderRadius: "12px",
            padding: "14px 16px",
            color: "#991b1b",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "12px",
          }}
        >
          <div style={{ display: "flex", alignItems: "flex-start", gap: "10px" }}>
            <AlertCircle size={18} color="#dc2626" style={{ flexShrink: 0, marginTop: "2px" }} />
            <div>
              <div style={{ fontWeight: 800, fontSize: "13px" }}>
                Paid Subscription {normStatus === "FROZEN" ? "Paused (Frozen)" : normStatus}
              </div>
              <div style={{ fontSize: "12px", color: "#7f1d1d", marginTop: "2px" }}>
                Paid features are disabled and your store is operating under Free plan limits (100 images/month). Upgrade or re-sync with Shopify if billing has been updated.
              </div>
            </div>
          </div>
          <Button
            variant="secondary"
            size="sm"
            onClick={handleSync}
            loading={loadingAction === "SYNC"}
            loadingText="Syncing..."
          >
            Re-sync Status
          </Button>
        </div>
      )}

      {/* Usage Warning Banners */}
      {usage.isLimitReached ? (
        <div
          style={{
            background: "#fef2f2",
            border: "1px solid #fecaca",
            borderRadius: "12px",
            padding: "16px 18px",
            color: "#991b1b",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "12px",
          }}
        >
          <div style={{ display: "flex", alignItems: "flex-start", gap: "10px" }}>
            <AlertCircle size={20} color="#dc2626" style={{ flexShrink: 0, marginTop: "2px" }} />
            <div>
              <div style={{ fontWeight: 800, fontSize: "14px", marginBottom: "4px" }}>
                Monthly Optimization Limit Reached ({usage.used} / {usage.limit} images)
              </div>
              <div style={{ fontSize: "13px", color: "#7f1d1d" }}>
                You have optimized all {usage.limit} images included in your {usage.plan} plan for this billing cycle. Upgrade your plan to continue optimizing images immediately.
              </div>
            </div>
          </div>
          {currentPlan !== "GROWTH" && (
            <Button
              variant="danger"
              size="sm"
              icon={<Zap size={14} />}
              onClick={() => handleUpgrade(currentPlan === "FREE" ? "PRO" : "GROWTH")}
            >
              Upgrade Plan
            </Button>
          )}
        </div>
      ) : usage.isNearLimit ? (
        <div
          style={{
            background: "#fffbeb",
            border: "1px solid #fde68a",
            borderRadius: "12px",
            padding: "14px 16px",
            color: "#92400e",
            fontSize: "13px",
            fontWeight: 700,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "10px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <AlertCircle size={18} color="#d97706" />
            <span>
              High Usage Alert: Only {usage.remaining} image optimizations remaining in this cycle ({usage.percentage}% used).
            </span>
          </div>
          {currentPlan !== "GROWTH" && (
            <Button
              variant="secondary"
              size="sm"
              icon={<Zap size={14} />}
              onClick={() => handleUpgrade(currentPlan === "FREE" ? "PRO" : "GROWTH")}
            >
              Upgrade Now
            </Button>
          )}
        </div>
      ) : usage.isApproachingLimit ? (
        <div
          style={{
            background: "#fffbeb",
            border: "1px solid #fef08a",
            borderRadius: "12px",
            padding: "12px 16px",
            color: "#854d0e",
            fontSize: "13px",
            fontWeight: 600,
            display: "flex",
            alignItems: "center",
            gap: "8px",
          }}
        >
          <Sparkles size={16} color="#ca8a04" />
          <span>You&apos;ve used {usage.percentage}% of your monthly optimization quota ({usage.used} / {usage.limit} images).</span>
        </div>
      ) : null}

      {/* Current Plan & Usage Summary Card */}
      <div
        style={{
          background: "#ffffff",
          border: "1px solid #e2e8f0",
          borderRadius: "16px",
          padding: "20px 24px",
          boxShadow: "0 1px 3px rgba(0, 0, 0, 0.04)",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "12px",
            marginBottom: "18px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <div
              style={{
                width: "40px",
                height: "40px",
                borderRadius: "10px",
                background: "#eef2ff",
                color: "#4f46e5",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <CreditCard size={20} />
            </div>
            <div>
              <div style={{ fontSize: "11px", fontWeight: 800, letterSpacing: "0.06em", textTransform: "uppercase", color: "#64748b" }}>
                {isActivePaidPlan ? "Active Subscription" : "Current Plan & Quota"}
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "10px", marginTop: "2px", flexWrap: "wrap" }}>
                <span style={{ fontSize: "22px", fontWeight: 800, color: "#0f172a" }}>
                  {usage.plan} Plan
                </span>
                <span
                  style={{
                    background:
                      normStatus === "ACTIVE"
                        ? "#ecfdf5"
                        : normStatus === "PENDING"
                          ? "#fffbeb"
                          : "#fef2f2",
                    color:
                      normStatus === "ACTIVE"
                        ? "#047857"
                        : normStatus === "PENDING"
                          ? "#b45309"
                          : "#991b1b",
                    border: `1px solid ${
                      normStatus === "ACTIVE"
                        ? "#a7f3d0"
                        : normStatus === "PENDING"
                          ? "#fde68a"
                          : "#fecaca"
                    }`,
                    padding: "3px 10px",
                    borderRadius: "999px",
                    fontSize: "11px",
                    fontWeight: 800,
                    textTransform: "uppercase",
                  }}
                >
                  {normStatus === "UNKNOWN" ? "UNVERIFIED" : normStatus}
                </span>
              </div>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <Button
              variant="secondary"
              size="sm"
              onClick={handleSync}
              loading={loadingAction === "SYNC"}
              loadingText="Syncing..."
              disabled={loadingAction !== null && loadingAction !== "SYNC"}
              icon={<RefreshCw size={14} />}
            >
              Re-sync Status
            </Button>

            {isActivePaidPlan && (
              <Button
                variant="danger"
                size="sm"
                disabled={loadingAction !== null}
                onClick={() => setShowCancelModal(true)}
              >
                Cancel Subscription
              </Button>
            )}
          </div>
        </div>

        {/* Monthly Usage Progress Bar */}
        <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "12px", padding: "16px 18px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "8px", marginBottom: "8px", fontSize: "13px" }}>
            <span style={{ fontWeight: 700, color: "#334155" }}>
              Monthly Optimization Usage ({usage.formattedPeriodStart} – {usage.formattedPeriodEnd})
            </span>
            <span style={{ fontWeight: 800, color: progressColor }}>
              {usage.used} / {usage.limit} images ({usage.percentage}%)
            </span>
          </div>

          {/* Progress track */}
          <div
            role="progressbar"
            aria-valuenow={Math.min(100, usage.percentage)}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Monthly optimization quota usage"
            style={{
              width: "100%",
              height: "10px",
              background: "#e2e8f0",
              borderRadius: "999px",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                width: `${Math.min(100, usage.percentage)}%`,
                height: "100%",
                background: progressColor,
                borderRadius: "999px",
                transition: "width 0.3s ease",
              }}
            />
          </div>

          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "8px", marginTop: "8px", fontSize: "12px", color: "#64748b" }}>
            <span>Remaining Credits: <strong style={{ color: "#0f172a" }}>{usage.remaining} images</strong></span>
            <span>Billing Interval: <strong style={{ color: "#0f172a" }}>Every 30 Days</strong></span>
          </div>
        </div>
      </div>

      {/* Plan Cards Comparison Matrix */}
      <div>
        <div style={{ fontSize: "18px", fontWeight: 800, color: "#0f172a", marginBottom: "4px" }}>
          Available Subscription Plans
        </div>
        <div style={{ fontSize: "13px", color: "#64748b", marginBottom: "16px" }}>
          Choose the ideal plan tailored to your store&apos;s image volume and automation needs.
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
            gap: "18px",
          }}
        >
          {plans.map((plan) => {
            const isCurrent =
              currentPlan === plan.id &&
              (plan.id === "FREE" ? normStatus !== "UNKNOWN" : isActivePaidPlan);
            const isPendingThisPlan =
              isPendingConfirmation && usage.requestedPlan === plan.id;
            const isGrowth = plan.id === "GROWTH";
            const isPro = plan.id === "PRO";

            return (
              <div
                key={plan.id}
                style={{
                  background: isCurrent
                    ? "#f0fdf4"
                    : isPendingThisPlan
                      ? "#fffbeb"
                      : "#ffffff",
                  border: isCurrent
                    ? "2px solid #047857"
                    : isPendingThisPlan
                      ? "2px solid #d97706"
                      : isPro
                        ? "2px solid #4f46e5"
                        : "1px solid #e2e8f0",
                  borderRadius: "16px",
                  padding: "24px",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  position: "relative",
                  boxShadow: isCurrent || isPro ? "0 8px 16px -2px rgba(79, 70, 229, 0.08)" : "0 2px 4px rgba(0,0,0,0.02)",
                }}
              >
                {/* Badge if present */}
                {plan.badge && (
                  <div
                    style={{
                      position: "absolute",
                      top: "-12px",
                      right: "20px",
                      background: isPro ? "#4f46e5" : "#047857",
                      color: "#ffffff",
                      fontSize: "10px",
                      fontWeight: 800,
                      textTransform: "uppercase",
                      letterSpacing: "0.08em",
                      padding: "4px 10px",
                      borderRadius: "999px",
                      boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
                    }}
                  >
                    {plan.badge}
                  </div>
                )}

                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px", gap: "8px" }}>
                    <div style={{ fontSize: "20px", fontWeight: 800, color: "#0f172a" }}>
                      {plan.name}
                    </div>
                    {isCurrent ? (
                      <span
                        style={{
                          background: "#ecfdf5",
                          color: "#047857",
                          border: "1px solid #a7f3d0",
                          fontSize: "11px",
                          fontWeight: 800,
                          padding: "3px 8px",
                          borderRadius: "999px",
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "4px",
                        }}
                      >
                        <Check size={12} color="#047857" />
                        Current Plan
                      </span>
                    ) : isPendingThisPlan ? (
                      <span
                        style={{
                          background: "#fef3c7",
                          color: "#b45309",
                          border: "1px solid #fde68a",
                          fontSize: "11px",
                          fontWeight: 800,
                          padding: "3px 8px",
                          borderRadius: "999px",
                        }}
                      >
                        Pending Approval
                      </span>
                    ) : null}
                  </div>

                  <div style={{ display: "flex", alignItems: "baseline", gap: "4px", marginBottom: "12px" }}>
                    <span style={{ fontSize: "32px", fontWeight: 800, color: "#0f172a" }}>
                      ${plan.price === 0 ? "0" : plan.price.toFixed(2)}
                    </span>
                    <span style={{ fontSize: "13px", color: "#64748b", fontWeight: 600 }}>/ month</span>
                  </div>

                  <p style={{ fontSize: "13px", color: "#64748b", minHeight: "36px", marginBottom: "16px", lineHeight: 1.4 }}>
                    {plan.description}
                  </p>

                  <div
                    style={{
                      background: isCurrent ? "rgba(255,255,255,0.8)" : "#f8fafc",
                      border: "1px solid #e2e8f0",
                      borderRadius: "10px",
                      padding: "10px 14px",
                      marginBottom: "18px",
                      fontSize: "13px",
                      fontWeight: 700,
                      color: "#0f172a",
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                    }}
                  >
                    <Rocket size={16} color={isCurrent ? "#047857" : "#4f46e5"} />
                    <span><strong>{plan.monthlyImageLimit.toLocaleString()}</strong> images / month</span>
                  </div>

                  <div style={{ fontSize: "11px", fontWeight: 800, color: "#475569", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: "10px" }}>
                    Plan Highlights
                  </div>

                  <ul style={{ listStyle: "none", padding: 0, margin: "0 0 24px 0", display: "flex", flexDirection: "column", gap: "8px" }}>
                    {plan.features.map((feat, idx) => (
                      <li key={idx} style={{ fontSize: "13px", color: "#334155", display: "flex", alignItems: "center", gap: "8px" }}>
                        <Check size={14} color="#047857" style={{ flexShrink: 0 }} />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Plan Action Button */}
                <div>
                  {isCurrent ? (
                    <button
                      type="button"
                      disabled
                      style={{
                        width: "100%",
                        padding: "10px 16px",
                        borderRadius: "10px",
                        border: "1px solid #a7f3d0",
                        background: "#ecfdf5",
                        color: "#047857",
                        fontSize: "13px",
                        fontWeight: 800,
                        cursor: "default",
                      }}
                    >
                      Active Plan
                    </button>
                  ) : plan.id === "FREE" ? (
                    <Button
                      variant="secondary"
                      size="md"
                      fullWidth
                      onClick={() => setShowCancelModal(true)}
                      disabled={loadingAction !== null || !isActivePaidPlan}
                    >
                      Downgrade to Free
                    </Button>
                  ) : (
                    <Button
                      variant={isPro || isGrowth ? "primary" : "secondary"}
                      size="md"
                      fullWidth
                      onClick={() => handleUpgrade(plan.id)}
                      loading={loadingAction === plan.id}
                      loadingText="Redirecting to Shopify..."
                      disabled={loadingAction !== null && loadingAction !== plan.id}
                      icon={<Zap size={16} />}
                    >
                      {isPendingThisPlan ? `Complete ${plan.name} Approval` : `Upgrade to ${plan.name}`}
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Confirmation Dialog for Subscription Cancellation */}
      <ConfirmationDialog
        isOpen={showCancelModal}
        onClose={() => setShowCancelModal(false)}
        onConfirm={handleCancelSubscription}
        title="Cancel Subscription?"
        message="Are you sure you want to cancel your paid subscription? Your store will return to the Free plan (100 images/month), and automatic webhooks and AVIF format will be disabled. All optimized images and history remain intact."
        confirmLabel="Confirm Cancellation"
        cancelLabel="Keep Plan"
        variant="danger"
        loading={loadingAction === "CANCEL"}
        loadingText="Cancelling..."
      />
    </div>
  );
};

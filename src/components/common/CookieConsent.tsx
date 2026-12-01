"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import styles from "./CookieConsent.module.css";

const CONSENT_STORAGE_KEY = "vastu_cookie_consent";
const CLIENT_ID_STORAGE_KEY = "vastu_client_id";

type ConsentState = {
  essential: boolean;
  analytics: boolean;
  marketing: boolean;
  preferences: boolean;
};

type ConsentWindow = Window & {
  __openCookieConsent?: () => void;
};

function getOrCreateClientId(): string {
  if (typeof window === "undefined") return "";

  let id = localStorage.getItem(CLIENT_ID_STORAGE_KEY);

  if (!id) {
    id =
      "cl_" +
      Math.random().toString(36).substring(2, 11) +
      "_" +
      Date.now();

    localStorage.setItem(CLIENT_ID_STORAGE_KEY, id);
  }

  return id;
}

function CookieIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 2a10 10 0 1 0 10 10 4 4 0 0 1-5-5 4 4 0 0 1-5-5Z" />

      <circle cx="8" cy="8" r="0.5" />
      <circle cx="15" cy="15" r="0.5" />
      <circle cx="11" cy="12" r="0.5" />
      <circle cx="10" cy="18" r="0.5" />
      <circle cx="6.5" cy="13.5" r="0.5" />
    </svg>
  );
}

type CookieSwitchProps = {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
};

function CookieSwitch({
  checked,
  onChange,
  label,
}: CookieSwitchProps) {
  return (
    <label className={styles.switch}>
      <input
        type="checkbox"
        role="switch"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        aria-label={label}
      />

      <span className={styles.slider} />
    </label>
  );
}

export function CookieConsent() {
  const pathname = usePathname();

  const dialogRef = useRef<HTMLDialogElement>(null);

  const [hasMounted, setHasMounted] = useState(false);
  const [hasConsent, setHasConsent] = useState(false);
  const [isBannerVisible, setIsBannerVisible] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [analytics, setAnalytics] = useState(false);
  const [marketing, setMarketing] = useState(false);
  const [preferences, setPreferences] = useState(false);

  const isAdminRoute = pathname?.startsWith("/admin");

  /* Load stored preferences */

  useEffect(() => {
    setHasMounted(true);

    let timer: ReturnType<typeof setTimeout> | null = null;

    const loadPreferences = () => {
      try {
        const stored = localStorage.getItem(CONSENT_STORAGE_KEY);

        if (!stored) return false;

        const parsed = JSON.parse(stored);

        if (
          parsed?.essential !== true ||
          typeof parsed.analytics !== "boolean" ||
          typeof parsed.marketing !== "boolean" ||
          typeof parsed.preferences !== "boolean"
        ) {
          return false;
        }

        setAnalytics(parsed.analytics);
        setMarketing(parsed.marketing);
        setPreferences(parsed.preferences);
        setHasConsent(true);

        return true;
      } catch {
        return false;
      }
    };

    if (!loadPreferences()) {
      timer = setTimeout(() => {
        setIsBannerVisible(true);
      }, 800);
    }

    /* Global preferences modal handler */

    const openHandler = () => {
      if (timer) clearTimeout(timer);

      if (!loadPreferences()) {
        setAnalytics(false);
        setMarketing(false);
        setPreferences(false);
      }

      setIsBannerVisible(false);
      setIsModalOpen(true);
    };

    const consentWindow = window as ConsentWindow;

    consentWindow.__openCookieConsent = openHandler;

    window.addEventListener(
      "open-cookie-preferences",
      openHandler
    );

    document.addEventListener(
      "open-cookie-preferences",
      openHandler
    );

    return () => {
      if (timer) clearTimeout(timer);

      delete consentWindow.__openCookieConsent;

      window.removeEventListener(
        "open-cookie-preferences",
        openHandler
      );

      document.removeEventListener(
        "open-cookie-preferences",
        openHandler
      );
    };
  }, []);

  /* Native accessible modal */

  useEffect(() => {
    const dialog = dialogRef.current;

    if (
      hasMounted &&
      isModalOpen &&
      !isAdminRoute &&
      dialog &&
      !dialog.open
    ) {
      dialog.showModal();
    }

    return () => {
      if (dialog?.open) {
        dialog.close();
      }
    };
  }, [hasMounted, isModalOpen, isAdminRoute]);

  /* Save consent */

  const saveConsent = async (consentState: ConsentState) => {
    const clientId = getOrCreateClientId();

    const payload = {
      clientId,
      ...consentState,
    };

    localStorage.setItem(
      CONSENT_STORAGE_KEY,
      JSON.stringify(payload)
    );

    setHasConsent(true);
    setIsBannerVisible(false);
    setIsModalOpen(false);

    /* Notify other website components */

    window.dispatchEvent(
      new CustomEvent("cookie-consent-updated", {
        detail: payload,
      })
    );

    /* Sync with backend */

    try {
      const response = await fetch("/api/cookie-consent", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error(`Consent sync failed: ${response.status}`);
      }
    } catch (error) {
      console.error(
        "Failed to sync cookie consent:",
        error
      );
    }
  };

  const handleAcceptAll = () => {
    setAnalytics(true);
    setMarketing(true);
    setPreferences(true);

    void saveConsent({
      essential: true,
      analytics: true,
      marketing: true,
      preferences: true,
    });
  };

  const handleRejectAll = () => {
    setAnalytics(false);
    setMarketing(false);
    setPreferences(false);

    void saveConsent({
      essential: true,
      analytics: false,
      marketing: false,
      preferences: false,
    });
  };

  const handleSaveCustom = () => {
    void saveConsent({
      essential: true,
      analytics,
      marketing,
      preferences,
    });
  };

  const handleOpenModal = () => {
    setIsBannerVisible(false);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);

    if (!hasConsent) {
      setAnalytics(false);
      setMarketing(false);
      setPreferences(false);
      setIsBannerVisible(true);
    }
  };

  if (!hasMounted || isAdminRoute) return null;

  return (
    <>
      {/* Cookie consent banner */}

      {isBannerVisible && !isModalOpen && (
        <aside
          className={styles.bannerOverlay}
          role="region"
          aria-label="Cookie consent"
        >
          <div className={styles.bannerCard}>
            {/* Background cookie watermark */}

            <div className={styles.cookieWatermark}>
              <CookieIcon />
            </div>

            <div className={styles.bannerHeader}>
              <h3 className={styles.bannerTitle}>
                We value your privacy
              </h3>

              <p className={styles.bannerDesc}>
                We use cookies to enhance your browsing
                experience, analyze website traffic and
                personalize ads. By clicking &quot;Accept
                All&quot;, you agree to our cookie use.{" "}
                <Link
                  href="/privacy-policy"
                  className={styles.privacyLink}
                >
                  Privacy Policy
                </Link>
              </p>
            </div>

            <div className={styles.bannerActions}>
              <button
                type="button"
                className={styles.btnCustomize}
                onClick={handleOpenModal}
              >
                Customize
              </button>

              <button
                type="button"
                className={styles.btnEssential}
                onClick={handleRejectAll}
              >
                Reject All
              </button>

              <button
                type="button"
                className={styles.btnAccept}
                onClick={handleAcceptAll}
              >
                Accept All
              </button>
            </div>
          </div>
        </aside>
      )}

      {/* Cookie preferences modal */}

      {isModalOpen && (
        <dialog
          ref={dialogRef}
          className={styles.modalContent}
          aria-labelledby="cookie-preferences-title"
          onCancel={(e) => {
            e.preventDefault();
            handleCloseModal();
          }}
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              handleCloseModal();
            }
          }}
        >
          <div className={styles.modalInner}>
            <div className={styles.modalHeader}>
              <div className={styles.cookieWatermark}>
                <CookieIcon />
              </div>

              <button
                type="button"
                className={styles.modalCloseBtn}
                onClick={handleCloseModal}
                aria-label="Close cookie preferences"
              >
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                >
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>

              <h2
                id="cookie-preferences-title"
                className={styles.modalTitle}
              >
                Cookie preferences
              </h2>

              <p className={styles.modalDesc}>
                Choose which cookies you want to allow.
                You can update your preferences at any
                time.{" "}
                <Link
                  href="/privacy-policy"
                  className={styles.privacyLink}
                  onClick={handleCloseModal}
                >
                  Privacy Policy
                </Link>
              </p>
            </div>

            <div className={styles.modalBody}>
              {/* Essential cookies */}

              <div className={styles.categoryCard}>
                <div className={styles.categoryTop}>
                  <h3 className={styles.categoryTitle}>
                    Strictly necessary
                  </h3>

                  <span className={styles.alwaysActiveBadge}>
                    Always active
                  </span>
                </div>

                <p className={styles.categoryDesc}>
                  Required for website navigation, security
                  and essential functionality. These cookies
                  cannot be disabled.
                </p>
              </div>

              {/* Analytics cookies */}

              <div className={styles.categoryCard}>
                <div className={styles.categoryTop}>
                  <h3 className={styles.categoryTitle}>
                    Analytics
                  </h3>

                  <CookieSwitch
                    checked={analytics}
                    onChange={setAnalytics}
                    label="Allow analytics cookies"
                  />
                </div>

                <p className={styles.categoryDesc}>
                  Helps us understand how visitors use our
                  website and improve its performance and
                  browsing experience.
                </p>
              </div>

              {/* Personalization cookies */}

              <div className={styles.categoryCard}>
                <div className={styles.categoryTop}>
                  <h3 className={styles.categoryTitle}>
                    Preferences
                  </h3>

                  <CookieSwitch
                    checked={preferences}
                    onChange={setPreferences}
                    label="Allow preference cookies"
                  />
                </div>

                <p className={styles.categoryDesc}>
                  Remembers your preferred locations,
                  budget selections and previously viewed
                  bungalow models.
                </p>
              </div>

              {/* Marketing cookies */}

              <div className={styles.categoryCard}>
                <div className={styles.categoryTop}>
                  <h3 className={styles.categoryTitle}>
                    Marketing
                  </h3>

                  <CookieSwitch
                    checked={marketing}
                    onChange={setMarketing}
                    label="Allow marketing cookies"
                  />
                </div>

                <p className={styles.categoryDesc}>
                  Allows us to provide relevant property
                  offers, personalized advertisements
                  and upcoming project updates.
                </p>
              </div>
            </div>

            <div className={styles.modalFooter}>
              <button
                type="button"
                className={styles.btnEssential}
                onClick={handleRejectAll}
              >
                Reject All
              </button>

              <button
                type="button"
                className={styles.btnCustomize}
                onClick={handleSaveCustom}
              >
                Save Preferences
              </button>

              <button
                type="button"
                className={styles.btnAccept}
                onClick={handleAcceptAll}
              >
                Accept All
              </button>
            </div>
          </div>
        </dialog>
      )}
    </>
  );
}
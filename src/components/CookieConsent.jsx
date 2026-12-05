import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  LuChevronDown,
  LuChevronUp,
  LuCookie,
  LuSlidersHorizontal,
  LuX,
} from "react-icons/lu";
import {
  ALL_ACCEPTED_CONSENT,
  ALL_REJECTED_CONSENT,
  CONSENT_DOMAIN,
  COOKIE_CATEGORIES,
  OPEN_COOKIE_SETTINGS_EVENT,
  pushConsentToDataLayer,
  readConsent,
  writeConsent,
} from "../lib/consent";

export default function CookieConsent() {
  const [visible, setVisible] = useState(false);
  const [customizing, setCustomizing] = useState(false);
  const [showIntroDetails, setShowIntroDetails] = useState(true);
  const [expandedCategories, setExpandedCategories] = useState(() => ({
    necessary: false,
    functional: false,
    analytics: false,
    performance: false,
    advertisement: false,
    uncategorised: false,
  }));
  const [prefs, setPrefs] = useState(ALL_REJECTED_CONSENT);
  const [hasSavedConsent, setHasSavedConsent] = useState(false);

  useEffect(() => {
    const existing = readConsent();
    if (existing) {
      setPrefs({
        functional: existing.functional,
        analytics: existing.analytics,
        performance: existing.performance,
        advertisement: existing.advertisement,
        uncategorised: existing.uncategorised,
      });
      setHasSavedConsent(true);
      pushConsentToDataLayer(existing, "update");
      setVisible(false);
    } else {
      setHasSavedConsent(false);
      setVisible(true);
    }

    const handleOpen = () => {
      const current = readConsent();
      if (current) {
        setPrefs({
          functional: current.functional,
          analytics: current.analytics,
          performance: current.performance,
          advertisement: current.advertisement,
          uncategorised: current.uncategorised,
        });
        setHasSavedConsent(true);
      }
      setCustomizing(true);
      setShowIntroDetails(true);
      setVisible(true);
    };

    window.addEventListener(OPEN_COOKIE_SETTINGS_EVENT, handleOpen);
    return () => window.removeEventListener(OPEN_COOKIE_SETTINGS_EVENT, handleOpen);
  }, []);

  useEffect(() => {
    if (!visible || !customizing) return;
    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        setCustomizing(false);
        if (hasSavedConsent) setVisible(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [visible, customizing, hasSavedConsent]);

  if (!visible) return null;

  const acceptAll = () => {
    writeConsent(ALL_ACCEPTED_CONSENT);
    setPrefs(ALL_ACCEPTED_CONSENT);
    setHasSavedConsent(true);
    setCustomizing(false);
    setVisible(false);
  };

  const rejectAll = () => {
    writeConsent(ALL_REJECTED_CONSENT);
    setPrefs(ALL_REJECTED_CONSENT);
    setHasSavedConsent(true);
    setCustomizing(false);
    setVisible(false);
  };

  const savePreferences = () => {
    writeConsent(prefs);
    setHasSavedConsent(true);
    setCustomizing(false);
    setVisible(false);
  };

  const toggleCategoryOpen = (key) => {
    setExpandedCategories((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const toggleCategoryValue = (key) => {
    setPrefs((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  if (customizing) {
    return (
      <div
        className="oz-cookie-modal-backdrop"
        role="presentation"
        onClick={(e) => {
          if (e.target === e.currentTarget && hasSavedConsent) {
            setCustomizing(false);
            setVisible(false);
          }
        }}
      >
        <section
          className="oz-cookie-modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="oz-cookie-modal-title"
        >
          <div className="oz-cookie-modal__header">
            <div className="oz-cookie-banner__title-row">
              <span className="oz-cookie-banner__icon" aria-hidden="true">
                <LuCookie size={18} />
              </span>
              <h2 id="oz-cookie-modal-title" className="oz-cookie-banner__title">
                Customize Consent Preferences
              </h2>
            </div>
            <button
              type="button"
              className="oz-cookie-banner__close"
              aria-label="Close Customize Consent Preferences"
              onClick={() => {
                setCustomizing(false);
                if (hasSavedConsent) setVisible(false);
              }}
            >
              <LuX size={16} aria-hidden="true" />
            </button>
          </div>

          <div className="oz-cookie-modal__body">
            <div className="oz-cookie-modal__intro">
              <p>
                We use cookies to help you navigate efficiently and perform certain functions. You
                will find detailed information about all cookies under each consent category below.
              </p>
              <p>
                The cookies that are categorised as &quot;Necessary&quot; are stored on your
                browser as they are essential for enabling the basic functionalities of the site.
              </p>
              {showIntroDetails && (
                <>
                  <p>
                    We also use third-party cookies that help us analyse how you use this website,
                    store your preferences, and provide the content and advertisements that are
                    relevant to you. These cookies will only be stored in your browser with your
                    prior consent.
                  </p>
                  <p>
                    You can choose to enable or disable some or all of these cookies but disabling
                    some of them may affect your browsing experience. Your consent applies to the
                    following domain: <strong>{CONSENT_DOMAIN}</strong>
                  </p>
                </>
              )}
              <button
                type="button"
                className="oz-cookie-toggle-btn"
                aria-expanded={showIntroDetails}
                onClick={() => setShowIntroDetails((v) => !v)}
              >
                {showIntroDetails ? "Show less" : "Show more"}
              </button>
            </div>

            <div className="oz-cookie-cat-list">
              {COOKIE_CATEGORIES.map((category) => {
                const isExpanded = Boolean(expandedCategories[category.key]);
                const isChecked = category.alwaysActive ? true : Boolean(prefs[category.key]);

                return (
                  <div key={category.key} className="oz-cookie-cat">
                    <div className="oz-cookie-cat__row">
                      <button
                        type="button"
                        className="oz-cookie-cat__accordion"
                        aria-expanded={isExpanded}
                        aria-controls={`oz-cookie-desc-${category.key}`}
                        onClick={() => toggleCategoryOpen(category.key)}
                      >
                        <span className="oz-cookie-cat__chevron" aria-hidden="true">
                          {isExpanded ? <LuChevronUp size={16} /> : <LuChevronDown size={16} />}
                        </span>
                        <span className="oz-cookie-cat__name">{category.label}</span>
                      </button>

                      {category.alwaysActive ? (
                        <span className="oz-cookie-badge--active">Always Active</span>
                      ) : (
                        <label className="oz-cookie-switch">
                          <input
                            type="checkbox"
                            role="switch"
                            aria-label={`Enable ${category.label} cookies`}
                            checked={isChecked}
                            onChange={() => toggleCategoryValue(category.key)}
                          />
                          <span className="oz-cookie-switch__track" aria-hidden="true" />
                        </label>
                      )}
                    </div>

                    {isExpanded && (
                      <p id={`oz-cookie-desc-${category.key}`} className="oz-cookie-cat__desc">
                        {category.description}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="oz-cookie-modal__footer">
            <Link
              to="/cookies"
              className="oz-cookie-banner__link"
              onClick={() => {
                setCustomizing(false);
                setVisible(false);
              }}
            >
              Cookie Policy
            </Link>
            <div className="oz-cookie-banner__actions">
              <button
                type="button"
                className="oz-btn oz-btn--outline oz-cookie-banner__btn"
                onClick={rejectAll}
              >
                Reject All
              </button>
              <button
                type="button"
                className="oz-btn oz-btn--outline oz-cookie-banner__btn"
                onClick={savePreferences}
              >
                Save My Preferences
              </button>
              <button
                type="button"
                className="oz-btn oz-btn--primary oz-cookie-banner__btn"
                onClick={acceptAll}
              >
                Accept All
              </button>
            </div>
          </div>
        </section>
      </div>
    );
  }

  return (
    <aside className="oz-cookie-banner" role="region" aria-label="Cookie consent">
      <div className="oz-cookie-banner__card">
        <div className="oz-cookie-banner__header">
          <div className="oz-cookie-banner__title-row">
            <span className="oz-cookie-banner__icon" aria-hidden="true">
              <LuCookie size={18} />
            </span>
            <h2 className="oz-cookie-banner__title">We value your privacy</h2>
          </div>
          {hasSavedConsent && (
            <button
              type="button"
              className="oz-cookie-banner__close"
              aria-label="Close cookie preferences"
              onClick={() => setVisible(false)}
            >
              <LuX size={16} aria-hidden="true" />
            </button>
          )}
        </div>

        <p className="oz-cookie-banner__desc">
          We use cookies to enhance your browsing experience, enable essential security features,
          and analyse traffic on <strong>{CONSENT_DOMAIN}</strong>. Click &quot;Accept All&quot;
          to consent, or customize categories anytime.{" "}
          <Link to="/cookies" className="oz-cookie-banner__link">
            Cookie Policy
          </Link>
        </p>

        <div className="oz-cookie-banner__actions">
          <button
            type="button"
            className="oz-btn oz-btn--outline oz-cookie-banner__btn"
            onClick={rejectAll}
          >
            Reject All
          </button>
          <button
            type="button"
            className="oz-btn oz-btn--outline oz-cookie-banner__btn"
            onClick={() => {
              setShowIntroDetails(true);
              setCustomizing(true);
            }}
          >
            <LuSlidersHorizontal size={14} aria-hidden="true" />
            <span>Customize</span>
          </button>
          <button
            type="button"
            className="oz-btn oz-btn--primary oz-cookie-banner__btn"
            onClick={acceptAll}
          >
            Accept All
          </button>
        </div>
      </div>
    </aside>
  );
}

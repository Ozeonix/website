import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { LuCookie, LuSlidersHorizontal, LuX } from "react-icons/lu";
import {
  OPEN_COOKIE_SETTINGS_EVENT,
  pushConsentToDataLayer,
  readConsent,
  writeConsent,
} from "../lib/consent";

export default function CookieConsent() {
  const [visible, setVisible] = useState(false);
  const [customizing, setCustomizing] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  const [preferences, setPreferences] = useState(true);

  useEffect(() => {
    const existing = readConsent();
    if (existing) {
      setAnalytics(existing.analytics);
      setPreferences(existing.preferences);
      pushConsentToDataLayer(existing, "update");
      setVisible(false);
    } else {
      setVisible(true);
    }

    const handleOpen = () => {
      const current = readConsent();
      if (current) {
        setAnalytics(current.analytics);
        setPreferences(current.preferences);
      }
      setCustomizing(true);
      setVisible(true);
    };

    window.addEventListener(OPEN_COOKIE_SETTINGS_EVENT, handleOpen);
    return () => window.removeEventListener(OPEN_COOKIE_SETTINGS_EVENT, handleOpen);
  }, []);

  if (!visible) return null;

  const acceptAll = () => {
    writeConsent({ analytics: true, preferences: true });
    setAnalytics(true);
    setPreferences(true);
    setCustomizing(false);
    setVisible(false);
  };

  const essentialOnly = () => {
    writeConsent({ analytics: false, preferences: false });
    setAnalytics(false);
    setPreferences(false);
    setCustomizing(false);
    setVisible(false);
  };

  const savePreferences = () => {
    writeConsent({ analytics, preferences });
    setCustomizing(false);
    setVisible(false);
  };

  return (
    <aside
      className="oz-cookie-banner"
      role="region"
      aria-label="Cookie preferences"
    >
      <div className="oz-cookie-banner__card">
        <div className="oz-cookie-banner__header">
          <div className="oz-cookie-banner__title-row">
            <span className="oz-cookie-banner__icon" aria-hidden="true">
              <LuCookie size={18} />
            </span>
            <h2 className="oz-cookie-banner__title">Cookie Preferences</h2>
          </div>
          {readConsent() && (
            <button
              type="button"
              className="oz-cookie-banner__close"
              aria-label="Close cookie preferences"
              onClick={() => {
                setCustomizing(false);
                setVisible(false);
              }}
            >
              <LuX size={16} aria-hidden="true" />
            </button>
          )}
        </div>

        <p className="oz-cookie-banner__desc">
          We use essential cookies to keep navigation and forms secure, plus optional analytics
          cookies to improve site performance.{" "}
          <Link to="/cookies" className="oz-cookie-banner__link">
            Cookie Policy
          </Link>
        </p>

        {customizing && (
          <div className="oz-cookie-banner__options">
            <label className="oz-cookie-option oz-cookie-option--locked">
              <input type="checkbox" checked disabled />
              <span>
                <strong>Essential Cookies</strong>
                <small>Always active for security, CSRF protection, and core navigation.</small>
              </span>
            </label>
            <label className="oz-cookie-option">
              <input
                type="checkbox"
                checked={preferences}
                onChange={(e) => setPreferences(e.target.checked)}
              />
              <span>
                <strong>Preference Cookies</strong>
                <small>Remember selected region, currency, and accessibility preferences.</small>
              </span>
            </label>
            <label className="oz-cookie-option">
              <input
                type="checkbox"
                checked={analytics}
                onChange={(e) => setAnalytics(e.target.checked)}
              />
              <span>
                <strong>Analytics Cookies</strong>
                <small>Help us measure Core Web Vitals and page usability cleanly.</small>
              </span>
            </label>
          </div>
        )}

        <div className="oz-cookie-banner__actions">
          <button
            type="button"
            className="oz-btn oz-btn--outline oz-cookie-banner__btn"
            onClick={essentialOnly}
          >
            Essential Only
          </button>
          {!customizing ? (
            <button
              type="button"
              className="oz-btn oz-btn--outline oz-cookie-banner__btn"
              onClick={() => setCustomizing(true)}
            >
              <LuSlidersHorizontal size={14} aria-hidden="true" />
              <span>Customize</span>
            </button>
          ) : (
            <button
              type="button"
              className="oz-btn oz-btn--outline oz-cookie-banner__btn"
              onClick={savePreferences}
            >
              Save Preferences
            </button>
          )}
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

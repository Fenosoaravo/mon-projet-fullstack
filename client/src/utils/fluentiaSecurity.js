
/* =========================================================
   FLUENTIA - SHARED SECURITY & NETWORK UTILITIES
   client/src/utils/fluentiaSecurity.js
========================================================= */

/**
 * Internet connection status
 */
 export const isInternetAvailable = () => {
    return typeof navigator !== "undefined" && navigator.onLine;
  };

  /**
   * Retrieve Fluentia user token
   */
  export const getFluentiaToken = () => {
    return (
      localStorage.getItem("fluentiaToken") ||
      sessionStorage.getItem("fluentiaToken") ||
      null
    );
  };

  /**
   * Retrieve Fluentia user information
   */
  export const getFluentiaUser = () => {
    try {
      const user =
        localStorage.getItem("fluentiaUser") ||
        sessionStorage.getItem("fluentiaUser");

      return user ? JSON.parse(user) : null;
    } catch (error) {
      return null;
    }
  };

  /**
   * Retrieve main application token
   */
  export const getMainAppToken = () => {
    return localStorage.getItem("token") || sessionStorage.getItem("token") || null;
  };

  /**
   * Retrieve Admin token
   * Admin authentication must remain separate from user authentication.
   */
  export const getFluentiaAdminToken = () => {
    return sessionStorage.getItem("fluentiaAdminToken") || null;
  };

  /**
   * Validate the structure of a secure Fluentia link.
   * This is only a CLIENT-SIDE format check.
   * Backend validation remains mandatory.
   */
  export const validateFluentiaLink = (link) => {
    if (typeof link !== "string" || !link.trim()) {
      return false;
    }

    try {
      const url = new URL(link, window.location.origin);

      const match = url.pathname.match(/^\/u\/([a-zA-Z0-9_-]+)$/);

      return Boolean(match && match[1].length >= 10);
    } catch (error) {
      return false;
    }
  };

  /**
   * Extract secure Fluentia link token from a URL
   */
  export const extractFluentiaLinkToken = (link) => {
    if (!validateFluentiaLink(link)) {
      return null;
    }

    try {
      const url = new URL(link, window.location.origin);
      const match = url.pathname.match(/^\/u\/([a-zA-Z0-9_-]+)$/);

      return match ? match[1] : null;
    } catch (error) {
      return null;
    }
  };

  /**
   * Unified network / API error messages
   */
  export const getNetworkErrorMessage = (error) => {
    if (!isInternetAvailable()) {
      return "Aucune connexion Internet. Vérifiez votre réseau et réessayez.";
    }

    if (!error?.response) {
      return "Impossible de contacter le serveur. Veuillez réessayer.";
    }

    const status = error.response.status;

    switch (status) {
      case 400:
        return "Requête invalide. Vérifiez les informations saisies.";

      case 401:
        return "Votre session a expiré. Veuillez vous reconnecter.";

      case 403:
        return "Accès refusé. Vous ne disposez pas des autorisations nécessaires.";

      case 404:
        return "La ressource demandée est introuvable.";

      case 408:
        return "La requête a expiré. Veuillez réessayer.";

      case 429:
        return "Trop de requêtes. Veuillez patienter avant de réessayer.";

      case 500:
        return "Une erreur interne du serveur est survenue.";

      case 502:
      case 503:
      case 504:
        return "Le serveur est temporairement indisponible.";

      default:
        return "Une erreur est survenue. Veuillez réessayer.";
    }
  };

  /**
   * Shared error handler.
   * Pass the component's showNotification function.
   */
  export const handleFluentiaError = (
    error,
    showNotification,
    customMessage = null
  ) => {
    const message = customMessage || getNetworkErrorMessage(error);

    if (typeof showNotification === "function") {
      showNotification("error", message);
    }

    return message;
  };

  /**
   * Shared online / offline listeners.
   * Returns a cleanup function.
   */
  export const registerInternetListeners = (showNotification) => {
    const handleOffline = () => {
      showNotification(
        "error",
        "Connexion Internet perdue. Certaines fonctionnalités sont indisponibles."
      );
    };

    const handleOnline = () => {
      showNotification(
        "success",
        "Connexion Internet rétablie."
      );
    };

    window.addEventListener("offline", handleOffline);
    window.addEventListener("online", handleOnline);

    return () => {
      window.removeEventListener("offline", handleOffline);
      window.removeEventListener("online", handleOnline);
    };
  };

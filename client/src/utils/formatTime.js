export const formatTime = (date, now) => {
    const d = new Date(date);

    // ✅ sécurité critique
    if (!date || isNaN(d.getTime())) {
      return ""; // ou "..." ou "date inconnue"
    }

    const diff = Math.floor((now - d) / 1000);

    if (diff < 5) return "à l’instant";
    if (diff < 60) return `${diff}s`;
    if (diff < 3600) return `${Math.floor(diff / 60)}min`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h`;

    const today = new Date(now);
    const yesterday = new Date(now - 86400000);

    if (d.toDateString() === today.toDateString()) {
      return `${d.getHours()}h${String(d.getMinutes()).padStart(2, "0")}`;
    }

    if (d.toDateString() === yesterday.toDateString()) {
      return `Hier à ${d.getHours()}:${String(d.getMinutes()).padStart(2, "0")}`;
    }

    return `Le ${d.getDate()} ${d.toLocaleString("fr-FR", {
      month: "long",
    })} à ${d.getHours()}:${String(d.getMinutes()).padStart(2, "0")}`;
  };
import twilio from "twilio";

// Envoie un SMS réel via Twilio si les variables d'environnement sont
// configurées. Sinon, renvoie un statut "non_configure" au lieu d'échouer —
// la demande client doit être enregistrée même si le SMS ne part pas.
export async function sendSms({ to, body }) {
  const { TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_FROM_NUMBER } = process.env;

  if (!TWILIO_ACCOUNT_SID || !TWILIO_AUTH_TOKEN || !TWILIO_FROM_NUMBER) {
    console.warn("Twilio non configuré : SMS ignoré (variables d'environnement manquantes).");
    return { statut: "non_configure", erreur: "Identifiants Twilio manquants" };
  }

  if (!to) {
    return { statut: "echec", erreur: "Numéro du gérant non configuré" };
  }

  try {
    const client = twilio(TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN);
    const message = await client.messages.create({
      to,
      from: TWILIO_FROM_NUMBER,
      body,
    });
    return { statut: "envoye", sid: message.sid };
  } catch (err) {
    console.error("Erreur d'envoi SMS Twilio", err);
    return { statut: "echec", erreur: err.message };
  }
}

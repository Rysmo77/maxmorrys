import type { CallContext } from './context';
import { accuserDemandeAgence, accuserDevis } from './handlers/accuserDemande';
import { acknowledgeAppointment } from './handlers/acknowledgeAppointment';
import { resendTransactionMail } from './handlers/resendTransactionMail';
import { appClubListe } from './handlers/app/clubListe';
import { appConsole } from './handlers/app/console';
import { appRepetiteur } from './handlers/app/repetiteur';
import { appClubAgenda } from './handlers/app/clubAgenda';
import { appClubClassement } from './handlers/app/clubClassement';
import { appClubFil } from './handlers/app/clubFil';
import { appClub } from './handlers/app/club';
import { appCertificats } from './handlers/app/certificats';
import { appMedia } from './handlers/app/media';
import { appLecon } from './handlers/app/lecon';
import { appNotes } from './handlers/app/notes';
import { appCours } from './handlers/app/cours';
import { appFormation } from './handlers/app/formation';
import { appClubParrainage } from './handlers/app/clubParrainage';
import { bloquerMembre } from './handlers/bloquerMembre';
import { appClubBlocages } from './handlers/app/clubBlocages';
import { appEspace } from './handlers/app/espace';
import { appMoi } from './handlers/app/moi';
import { appVerifierCertificat } from './handlers/app/verifierCertificat';
import { appLeconContenu } from './handlers/app/leconContenu';
import { appTransaction } from './handlers/app/transaction';
import { appApercuClub } from './handlers/app/apercuClub';
import { adminCreateUser, adminManageEnrollment, adminManageRysmoQuota } from './handlers/admin';
import { backfillLigne } from './handlers/backfillLigne';
import { backfillSlugEn } from './handlers/backfillSlugEn';
import { clearRysmoMemory } from './handlers/clearRysmoMemory';
import { creerMonProfil } from './handlers/creerMonProfil';
import { reglerLeRepetiteur } from './handlers/reglerLeRepetiteur';
import { ecrireUneNote } from './handlers/ecrireUneNote';
import { deleteUserAccount, exportUserData } from './handlers/gdpr';
import { getRysmoQuota } from './handlers/getRysmoQuota';
import { importSpotifyEpisodesManual } from './handlers/importSpotifyEpisodesManual';
import { issueCertificate } from './handlers/issueCertificate';
import { marquerLecon } from './handlers/marquerLecon';
import { mediaToken } from './handlers/mediaToken';
import { joinWaitlist } from './handlers/joinWaitlist';
import { notifyOnPublish } from './handlers/notifyOnPublish';
import { notifyWaitlist } from './handlers/notifyWaitlist';
import { parseCv } from './handlers/parseCv';
import { posterAuClub } from './handlers/posterAuClub';
import { popupEvent } from './handlers/popupEvent';
import {
  createBictorysCharge,
  createClubCharge,
  createRysmoPackCharge,
  createRysmoSubscriptionCharge,
  setClubAutoRenew,
} from './handlers/payments';
import { quoteCheckout } from './handlers/quoteCheckout';
import { reserverSession } from './handlers/reserverSession';
import { reindexSearch } from './handlers/reindexSearch';
import { replyToMessage } from './handlers/replyToMessage';
import { rysmo } from './handlers/rysmo';
import { signalerMembre } from './handlers/signalerMembre';
import { spotifyProxy } from './handlers/spotifyProxy';
import { syncMediaStatsManual } from './handlers/syncMediaStatsManual';
import { weeklyClubDigestManual } from './handlers/weeklyClubDigestManual';
import { translateContent } from './handlers/translateContent';
import { traduireArticle } from './handlers/traduireArticle';
import { youtubeProxy } from './handlers/youtubeProxy';

export type CallHandler = (data: unknown, context: CallContext) => Promise<unknown>;

/**
 * Callables implémentées localement.
 *
 * Y figurer ne suffit pas à être servie : il faut aussi que le nom soit listé
 * dans la variable `MIGRATED`. Cette double condition permet de déployer une
 * implémentation et de la mettre en service séparément — et de la retirer du
 * service sans redéployer de code.
 */
export const HANDLERS: Record<string, CallHandler> = {
  // Rysmo
  rysmo,
  getRysmoQuota,
  // Lectures et proxies
  signalerMembre,
  spotifyProxy,
  syncMediaStatsManual,
  youtubeProxy,
  // Écritures simples
  accuserDevis,
  accuserDemandeAgence,
  acknowledgeAppointment,
  resendTransactionMail,
  clearRysmoMemory,
  creerMonProfil,
  reglerLeRepetiteur,
  importSpotifyEpisodesManual,
  issueCertificate,
  translateContent,
  parseCv,
  // Administration
  adminCreateUser,
  appCertificats,
  appClub,
  appClubAgenda,
  appClubClassement,
  appConsole,
  appRepetiteur,
  appClubFil,
  appClubListe,
  appCours,
  appFormation,
  appClubParrainage,
  bloquerMembre,
  appClubBlocages,
  appLecon,
  appMedia,
  appNotes,
  appEspace,
  appMoi,
  // ⛔ LA SEULE VUE PUBLIQUE. Un certificat se vérifie par quelqu'un qui n'a pas de
  // compte — c'est tout son objet. Sans elle, le lien profond `/verifier`, déclaré
  // `autoVerify` au manifeste ET dans `assetlinks.json`, n'avait aucune destination
  // capable de répondre : l'application native n'a pas de SDK Firebase, donc pas
  // l'accès direct à `certificate_lookups` dont le web se sert.
  appVerifierCertificat,
  appLeconContenu,
  appTransaction,
  appApercuClub,
  adminManageRysmoQuota,
  adminManageEnrollment,
  reindexSearch,
  reserverSession,
  backfillSlugEn,
  // Version anglaise stockée d'un article (publication depuis l'admin, rattrapage).
  traduireArticle,
  backfillLigne,
  weeklyClubDigestManual,
  // Répond à un message de contact : écrit la réponse, notifie, envoie l'e-mail.
  replyToMessage,
  // Prévient à la publication ceux qui l'ont demandé dans leurs réglages.
  joinWaitlist,
  notifyOnPublish,
  notifyWaitlist,
  // Paiement — SERVI. Le commentaire disait l'inverse (« volontairement hors de
  // MIGRATED ») alors que `wrangler.jsonc` y met les quatre charges et le webhook :
  // corrigé le 05/09/2026, après vérification des deux listes. Cette contradiction
  // n'était pas anodine — c'est en croyant ces callables hors service qu'on a laissé
  // TOUT LE CHEMIN DE L'ARGENT répondre 404 en production le 02/09, ce qui a donné
  // naissance à `tests/unit/worker-routage-callables.test.ts`.
  // Devis : le MÊME calcul que la charge, pour que l'écran et le débit ne divergent pas.
  quoteCheckout,
  createBictorysCharge,
  createClubCharge,
  // Coupe ou rétablit le renouvellement du Club (annule l'abonnement Bictorys).
  setClubAutoRenew,
  createRysmoPackCharge,
  createRysmoSubscriptionCharge,
  // RGPD
  ecrireUneNote,
  exportUserData,
  deleteUserAccount,
  // Mesure — compteurs agrégés, sans donnée personnelle
  popupEvent,
  posterAuClub,
  // Accès aux médias protégés
  marquerLecon,
  mediaToken,
};

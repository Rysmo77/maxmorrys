export interface User {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  role: 'student' | 'admin' | 'support';
  createdAt: string;
  preferences: UserPreferences;
  // Extended profile
  firstName?: string;
  lastName?: string;
  birthDate?: string;
  phone?: string;
  whatsapp?: string;
  linkedin?: string;
  bio?: string;
  onboardingCompleted?: boolean;
  // Réseaux sociaux (source de vérité, synchronisés vers le profil Club)
  city?: string;
  website?: string;
  facebook?: string;
  instagram?: string;
  twitter?: string;
  tiktok?: string;
  youtube?: string;
  /**
   * Le nom que CETTE personne a donné à son répétiteur.  (AD-12)
   *
   * Le nom du répétiteur est un RÉGLAGE, pas une constante. « Répétiteur » est la valeur par
   * défaut ; le nom choisi remplace le mot PARTOUT — onglet, en-tête de conversation,
   * première bulle, carte de reprise, écran de mémoire, ligne de suppression de compte,
   * préférences. Treize emplacements le lisent, et ils passent tous par `tutorName()`.
   *
   * Un écran qui écrirait le nom en dur casserait le renommage sans que rien ne le signale :
   * il n'y a ni erreur de type, ni test qui échoue, ni rendu cassé — juste une personne qui a
   * renommé son répétiteur et qui retrouve « Répétiteur » à un endroit sur treize.
   */
  tutorName?: string;
  // Parrainage
  referralCode?: string;
  referredByCode?: string;
  referralRewarded?: boolean;
}

export interface Referral {
  id: string;
  referrerId: string;
  refereeId: string;
  refereeName?: string;
  status: 'converted';
  createdAt: string;
}

export interface ClubMemberProfile {
  id: string; // = userId
  userId: string;
  displayName: string;
  photoURL?: string;
  headline?: string;
  skills: string[];
  city?: string;
  available: boolean;
  linkedin?: string;
  website?: string;
  whatsapp?: string;
  facebook?: string;
  instagram?: string;
  twitter?: string;
  tiktok?: string;
  youtube?: string;
  visible: boolean;
  updatedAt: string;
}

export interface ClubOpportunity {
  id: string;
  userId: string;
  userName: string;
  userPhoto?: string;
  title: string;
  description: string;
  type: 'mission' | 'emploi' | 'partenariat' | 'autre';
  budget?: string;
  contact: string;
  createdAt: string;
}

export interface Conversation {
  id: string;
  participants: string[];
  participantNames: Record<string, string>;
  participantPhotos: Record<string, string>;
  lastMessage: string;
  lastMessageAt: string;
}

export interface DmMessage {
  id: string;
  senderId: string;
  text: string;
  createdAt: string;
}

export interface DmReport {
  id: string;
  convId: string;
  messageId: string;
  text: string;
  reporterId: string;
  reportedUserId: string;
  status: 'open' | 'resolved';
  createdAt: string;
}

export interface UserPreferences {
  theme: 'light' | 'dark' | 'system';
  language: 'fr' | 'en';
  newsletter: boolean;
  aiMemoryConsent?: boolean;
  /**
   * PRÉVENIR À LA PUBLICATION — un consentement, jamais un défaut.
   *
   * Trois surfaces promettaient « je t'alerte dans ton espace le jour de la mise en ligne »
   * sans qu'aucun producteur n'existe. Le producteur existe maintenant
   * (`notifyOnPublish`, côté Worker) — et il ne s'adresse QU'aux comptes qui ont coché ceci.
   *
   * ⚠️ `undefined` vaut NON, et c'est la seule lecture acceptable. Notifier tous les comptes
   * existants parce qu'ils n'ont rien refusé, ce serait exactement le spam que ce champ
   * existe pour empêcher : personne ne peut consentir à une case qui n'existait pas encore
   * quand il s'est inscrit. L'adhésion se fait dans les réglages, en connaissance de cause.
   */
  notifyOnPublish?: boolean;
}

export interface RysmoProfile {
  summary: string;
  topics: string[];
  level: string;
  weakSpots: string[];
  updatedAt: string;
}

export interface ContentEngagement {
  id?: string;
  type: 'article' | 'podcast' | 'video';
  slug: string;
  title: string;
  category: string;
  scrollPctMax: number;
  dwellSec: number;
  mediaSec: number;
  visits: number;
  lastAt: string;
}

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  /** Slug anglais (URLs /en…). Optionnel : fallback sur `slug` si absent. */
  slug_en?: string;
  excerpt: string;
  content: string;
  coverImage: string;
  category: string;
  tags: string[];
  author: string;
  publishedAt: string;
  updatedAt?: string;
  readTime: number;
  featured: boolean;
  status: 'draft' | 'published' | 'scheduled';
  views?: number;
  // SEO
  metaTitle?: string;
  metaDescription?: string;
  focusKeyword?: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  twitterTitle?: string;
  twitterDescription?: string;
  twitterImage?: string;
  noIndex?: boolean;
  canonicalUrl?: string;
  /**
   * Version anglaise STOCKÉE, produite côté serveur (callable `traduireArticle`, cron 08:00).
   * Jamais éditée à la main ; effacée à chaque enregistrement depuis l'admin. Absente =
   * traduction à la volée.
   */
  en?: BlogPostEn;
}

/** Les cinq champs traduits d'un article, plus l'empreinte des sources FR. */
export interface BlogPostEn {
  title: string;
  excerpt: string;
  content: string;
  metaTitle: string;
  metaDescription: string;
  /** Empreinte des cinq sources FR traduites : périmée dès qu'elle ne correspond plus. */
  sourceHash: string;
  translatedAt: string;
}

export interface Formation {
  id: string;
  title: string;
  slug: string;
  /** Slug anglais (URLs /en…). Optionnel : fallback sur `slug` si absent. */
  slug_en?: string;
  /**
   * Anciennes adresses de la formation. Alimenté par la console quand le slug change : une
   * URL déjà partagée retombe sur la fiche, qui redirige vers l'adresse courante.
   */
  slugAliases?: string[];
  description: string;
  longDescription: string;
  coverImage: string;
  level: 'debutant' | 'intermediaire' | 'avance';
  price: number;
  promoPrice?: number;
  duration: string;
  modules: Module[];
  category: string;
  tags: string[];
  students: number;
  rating: number;
  status: 'draft' | 'published';
  /*
   * ─── « COMING SOON » EST UN DRAPEAU, PAS UN TROISIÈME STATUT ───────────────────────────
   *
   * `firestore.rules` n'autorise la lecture que de `status == 'published'`, et les règles ne
   * FILTRENT pas un `list` : elles le refusent en entier dès que les contraintes de la requête
   * ne prouvent pas que tout résultat sera lisible. Un troisième statut aurait donc obligé à
   * réécrire toutes les requêtes du produit, à modifier les règles, et à les redéployer à la
   * main — la CI ne pousse que le hosting.
   *
   * Une formation en Coming Soon est donc une formation PUBLIÉE qui n'est pas encore OUVERTE :
   * elle s'affiche partout, avec son tarif et le titre de ses modules, mais sans ses leçons et
   * sans tunnel d'achat. Aucune requête, aucun index, aucune règle de lecture n'a bougé.
   */
  comingSoon?: boolean;
  /** Ouverture annoncée, ISO. Absente = aucune date affichée, et c'est un état valide. */
  launchAt?: string;
  /** Formulation libre quand la date n'est pas ferme (« Rentrée 2026 »). Ignorée si `launchAt`. */
  launchLabel?: string;
  /** Précommande ouverte. N'a de sens qu'avec `comingSoon`. */
  preorderEnabled?: boolean;
  /**
   * Inscrits à la liste d'attente. Compteur DÉNORMALISÉ, écrit uniquement par le Worker : la
   * collection `waitlist` n'est listable que par l'administration, donc c'est le seul nombre
   * qu'une page publique puisse afficher.
   */
  waitlistCount?: number;
  /**
   * Envoi de l'alerte d'ouverture. Marqueur d'idempotence DISTINCT de `publishNotifiedAt` :
   * confondre les deux ferait qu'une publication en Coming Soon éteindrait définitivement
   * l'alerte du jour de la vraie ouverture.
   */
  waitlistNotifiedAt?: string;
  featured: boolean;
  certificateEnabled: boolean;
  publishedAt?: string;
  updatedAt?: string;
  /** Posé par `createDoc`. Porte tous les `orderBy` du catalogue — un document sans lui en sort. */
  createdAt?: string;
  /** Envoi de l'alerte « nouvelle formation en ligne » (`notifyOnPublish`). Serveur uniquement. */
  publishNotifiedAt?: string;
  // SEO
  metaTitle?: string;
  metaDescription?: string;
  focusKeyword?: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  noIndex?: boolean;
  canonicalUrl?: string;
}

export interface Module {
  id: string;
  title: string;
  order: number;
  lessons: Lesson[];
}

export interface Lesson {
  id: string;
  title: string;
  type: 'video' | 'text' | 'quiz' | 'resource' | 'mission';
  duration: string;
  content: string;
  videoUrl?: string;
  resources?: Resource[];
  order: number;
  isFree: boolean;
}

export interface Resource {
  id: string;
  title: string;
  type: 'pdf' | 'template' | 'link' | 'file';
  url: string;
  size?: string;
}

/**
 * Une inscription à la liste d'attente d'une formation en Coming Soon.
 *
 * L'identifiant est composite et déterministe — `{uid}_{formationId}`, la même convention que
 * `enrollments`. C'est ce qui permet à la fiche de savoir si la personne est déjà inscrite par
 * un simple `get` (la collection n'est LISTABLE que par l'administration), et c'est ce qui rend
 * le bouton rejouable sans jamais fausser `Formation.waitlistCount`.
 *
 * ⚠️ Écriture serveur uniquement (`joinWaitlist`) : le compteur dénormalisé vit sur un document
 * `formations`, que le client n'a pas le droit d'écrire.
 */
export interface WaitlistEntry {
  id: string;
  userId: string;
  formationId: string;
  email: string;
  language: 'fr' | 'en';
  createdAt: string;
  /** Accusé de réception parti. `sendEmail` ne lève jamais : son absence est rattrapable. */
  confirmationSentAt?: string;
  /** Alerte d'ouverture partie, pour cette personne. */
  notifiedAt?: string;
}

export interface Podcast {
  id: string;
  title: string;
  slug: string;
  /** Slug anglais (URLs /en…). Optionnel : fallback sur `slug` si absent. */
  slug_en?: string;
  description: string;
  audioUrl: string;
  coverImage: string;
  duration: string;
  publishedAt: string;
  updatedAt?: string;
  category: string;
  status: 'published' | 'draft';
  transcript?: string;
  popularity?: number;
  spotifyEpisodeId?: string;
  // SEO
  metaTitle?: string;
  metaDescription?: string;
  ogImage?: string;
  canonicalUrl?: string;
  noIndex?: boolean;
}

export interface Video {
  id: string;
  title: string;
  slug: string;
  /** Slug anglais (URLs /en…). Optionnel : fallback sur `slug` si absent. */
  slug_en?: string;
  description: string;
  videoUrl: string;
  thumbnailUrl: string;
  duration: string;
  publishedAt: string;
  updatedAt?: string;
  category: string;
  status: 'published' | 'draft';
  views: number;
  // SEO
  metaTitle?: string;
  metaDescription?: string;
  ogImage?: string;
  canonicalUrl?: string;
  noIndex?: boolean;
}

export type AppointmentFormat = 'visio' | 'phone' | 'whatsapp';

export interface Appointment {
  id: string;
  name: string;
  email: string;
  phone?: string;
  date: string;
  time: string;
  subject: string;
  message?: string;
  /** Format demandé. OBLIGATOIRE : la règle Firestore `appointments` refuse le document sans lui. */
  type: AppointmentFormat;
  status: 'pending' | 'confirmed' | 'cancelled';
  createdAt: string;
  /** Accusé de réception envoyé. Absent = jamais parti. */
  acknowledgedAt?: string;
  /** L'accusé a-t-il échoué ? Booléen explicite : Firestore ne requête pas l'absence. */
  mailPending?: boolean;
  mailError?: string | null;
}

/** Offre agence « Digital Commerce Local » — grille dans src/lib/presence/offer.ts (page /presence-digitale) */
export type AgencyPack = 'presence' | 'visible' | 'boutique' | 'undecided';
export type AgencyPlan = 'croissance' | 'commerce360' | 'aucun' | 'undecided';
export type AgencyLeadStatus = 'new' | 'qualified' | 'quoted' | 'signed' | 'lost';

export interface AgencyLead {
  id: string;
  businessName: string;
  contactName: string;
  phone: string;
  email?: string;
  city: string;
  /** Clé de secteur d'activité (restaurant, mode, beaute, sante, commerce, education, autre) */
  sector: string;
  pack: AgencyPack;
  plan: AgencyPlan;
  message?: string;
  /** Code de parrainage éventuel (format PRENOM-AGENCE) */
  referralCode?: string;
  status: AgencyLeadStatus;
  /** Notes internes de qualification — jamais visibles du prospect */
  notes?: string;
  /** Langue de soumission du formulaire */
  locale?: 'fr' | 'en';
  /** Référence du devis partageable généré à la soumission (format DV-XXXXXXXXXXXX) */
  quoteRef?: string;
  createdAt: string;
  updatedAt?: string;
}

/**
 * Devis partageable par lien — collection `agency_quotes`, lisible publiquement par ID exacte.
 *
 * ⚠️ NE DOIT JAMAIS CONTENIR DE DONNÉE PERSONNELLE. Le lien est transmissible (WhatsApp,
 * email) et donc potentiellement public. Le téléphone, l'email, le nom du contact et le
 * message restent exclusivement dans `agency_leads`, accessible aux seuls admin/support.
 * Les règles Firestore refusent la création d'un devis portant l'un de ces champs.
 */
export interface AgencyQuote {
  /** Identifiant du document ET référence affichée (DV-XXXXXXXXXXXX) */
  ref: string;
  businessName: string;
  city: string;
  pack: AgencyPack;
  plan: AgencyPlan;
  packPrice: number;
  planSetup: number;
  planMonthly: number;
  locale: 'fr' | 'en';
  createdAt: string;
  /** Fin de validité commerciale — indicatif, pas une frontière de sécurité */
  expiresAt: string;
}

/**
 * Demandes de mission Max-Morrys Agency — collection `engagement_leads` (page `/agence`).
 *
 * ⚠️ Distinct d'`AgencyLead`, qui porte les prospects de l'offre « Digital Commerce Local »
 * sur `/presence-digitale`. Les deux schémas n'ont rien en commun : l'un parle de packs et de
 * secteur d'activité, l'autre de type de projet, de budget et d'échéance. Ils sont
 * volontairement séparés plutôt que fusionnés derrière des champs optionnels.
 */
export type EngagementProjectType =
  | 'product'
  | 'platform'
  | 'application'
  | 'ai'
  | 'internalTool'
  | 'transformation'
  | 'brand'
  | 'growth'
  | 'other'
  /**
   * ⚠️ `training` EST DANS LE TYPE ET PAS DANS `PROJECT_TYPES`, ET C'EST DÉLIBÉRÉ.
   *
   * `PROJECT_TYPES` est la liste que `/agence` PROPOSE ; ce type est ce que la collection
   * ACCEPTE. Les deux ont divergé le jour où une seconde surface a écrit dans la même
   * collection : la section entreprises de `/formations` dépose une demande de formation
   * d'équipe sans jamais offrir de choisir « plateforme web ».
   *
   * Les fusionner remettrait « Formation d'équipe » dans le menu d'une page qui ne vend pas
   * de formation — et l'inverse. Une seule collection, deux surfaces, deux vocabulaires :
   * c'est le `projectType` qui les distingue en console.
   */
  | 'training';

export type EngagementBudget = 'exploring' | 'small' | 'medium' | 'large' | 'xlarge';

export type EngagementTimeline = 'urgent' | 'quarter' | 'halfYear' | 'flexible';

export type EngagementLeadStatus = 'new' | 'qualified' | 'scoping' | 'proposal' | 'won' | 'lost';

/** Practice vers laquelle la demande est orientée, quand ce n'est pas BUILD. */
export type EngagementRouting = 'MY_ONOMA_GROW';

export interface EngagementLead {
  id: string;
  name: string;
  company: string;
  email: string;
  website?: string;
  projectType: EngagementProjectType;
  budget: EngagementBudget;
  timeline: EngagementTimeline;
  description: string;
  status: EngagementLeadStatus;
  /**
   * Posé quand la demande relève de Cléa Growth Office. Le lead n'est jamais rejeté :
   * il est enregistré, tagué, et le prospect est orienté vers la bonne practice.
   */
  routedTo?: EngagementRouting;
  /** Notes internes de qualification — jamais visibles du prospect */
  notes?: string;
  /** Langue de soumission du formulaire */
  locale?: 'fr' | 'en';
  /**
   * Slug du site client par lequel le prospect est arrivé (`/via/<slug>` → `?via=`).
   * Identifie le site émetteur, jamais la personne : aucune donnée du visiteur n'y transite.
   */
  via?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface Testimonial {
  id: string;
  name: string;
  role: string;
  company?: string;
  content: string;
  avatar: string;
  rating: number;
  /** @deprecated remplacé par mediaUrl + mediaType */
  videoUrl?: string;
  mediaType?: 'text' | 'audio' | 'video';
  mediaUrl?: string;
  targetType?: 'platform' | 'mentor' | 'formation' | 'podcast' | 'video';
  targetId?: string;
  targetLabel?: string;
  featured: boolean;
  userId?: string;
  status?: 'pending' | 'approved' | 'rejected';
  createdAt?: string;
  updatedAt?: string;
}

export interface FAQ {
  id: string;
  question: string;
  answer: string;
  category: string;
  order: number;
  /**
   * Le segment d'URL de la page de la question — `/faq/<slug>`.
   *
   * FACULTATIF, ET CE N'EST PAS UN CONFORT. Les questions déjà en base n'en portent aucun :
   * `faqSlug()` en dérive un du texte de la question, ce qui rend la page atteignable tout de
   * suite. Mais un slug dérivé CHANGE quand la question est reformulée, et l'URL partagée
   * meurt sans que rien ne le signale. Renseigner ce champ fige l'adresse.
   */
  slug?: string;
}

export interface NewsletterSubscriber {
  id: string;
  email: string;
  subscribedAt: string;
  source: string;
}

export interface Enrollment {
  id: string;
  userId: string;
  formationId: string;
  enrolledAt: string;
  progress: number;
  completedLessons: string[];
  certificateIssued: boolean;
  certificateUrl?: string;
  /**
   * Progression la plus haute jamais atteinte, en pourcentage.
   *
   * Ne pilote aucun droit : sert uniquement à n'accorder l'XP d'apprentissage qu'une fois
   * par palier franchi. Sans ce repère, décocher puis recocher une leçon rapportait de l'XP
   * en boucle — et cet XP alimente le classement et les badges de parrainage. La règle
   * Firestore lui interdit de décroître, même quand `progress` redescend.
   */
  maxProgress?: number;
}

/**
 * Miroir public d'un certificat, lu par la page de vérification.
 *
 * Collection distincte de `certificates` : celle-ci est identifiée par `{uid}_{formationId}`
 * et fermée en lecture au propriétaire, ce qui rendait la vérification par code impossible.
 * Le miroir est identifié PAR LE CODE et ne porte aucun UID.
 */
export interface CertificateLookup {
  certificateCode: string;
  formationTitle: string;
  issuedAt: string;
  holderName: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  sentAt: string;
  status: 'new' | 'read' | 'replied';
  userId?: string;
  /**
   * LA RÉPONSE, ET C'EST ELLE QUI MANQUAIT À TOUTE LA BOUCLE.
   *
   * `status: 'replied'` existait déjà — mais posé à la main depuis la console, sans qu'aucun
   * texte n'existe nulle part. La personne voyait une étiquette verte « Répondu » dans son
   * espace et n'avait rien à lire. Ces trois champs sont écrits par la callable
   * `replyToMessage` (Worker), jamais par le client : `status` devient la conséquence d'une
   * réponse réelle au lieu d'en être la déclaration.
   */
  reply?: string;
  repliedAt?: string;
  /** UID de l'administrateur qui a répondu. Traçabilité, jamais affichée. */
  repliedBy?: string;
  /* ── Le courrier de réponse ─────────────────────────────────────────────────
     `emailSent` remontait à la console sans être persisté : refermer l'onglet
     effaçait l'information, et le message restait « répondu » alors que le
     destinataire n'avait rien reçu. */
  replyEmailSentAt?: string | null;
  replyEmailError?: string | null;
  mailPending?: boolean;
}

export interface Coupon {
  id: string;
  code: string;
  type: 'percentage' | 'fixed';
  value: number;
  maxUses: number;
  usedCount: number;
  expiresAt: string;
  active: boolean;
}

export interface Transaction {
  id: string;
  userId: string;
  formationId: string;
  formationSlug?: string;
  formationTitle?: string;
  amount: number;
  currency: string;
  status: 'pending' | 'completed' | 'refunded' | 'failed';
  paymentMethod: string;
  createdAt: string;
  completedAt?: string;
  couponId?: string;
  couponCode?: string;
  userEmail?: string;
  userName?: string;
  transactionRef?: string;
  chargeId?: string;
  opToken?: string;
  metaEventId?: string;

  /* ── Les courriers de la transaction ────────────────────────────────────────
     Écrits par le Worker (`transaction-mail.ts`). `mailPending` est un booléen
     EXPLICITE et non l'absence des deux horodatages : Firestore ne sait pas
     requêter un champ absent, et c'est lui qui alimente le badge de la console. */
  /** Numéro attribué. Il l'est même si l'envoi échoue — la facture existe. */
  invoiceNumber?: string;
  /** Horodatage d'envoi de la facture. Absent = jamais partie. */
  invoiceSentAt?: string;
  /** Horodatage d'envoi de la confirmation d'achat. */
  purchaseNoticeSentAt?: string;
  /** Reste-t-il un courrier à envoyer ? Absent sur les transactions antérieures
   *  au marqueur — l'absence ne vaut donc pas « tout est parti ». */
  mailPending?: boolean;

  /**
   * LA LIGNE DE BUSINESS — ce que cette transaction a vendu.
   *
   * Écrite à la création par le Worker (`lib/purchase.ts`), sur les quatre branches de
   * paiement, et par `Checkout.tsx` pour l'inscription gratuite.
   *
   * ⚠️ ABSENTE SUR LES TRANSACTIONS ANTÉRIEURES AU MARQUEUR, ET SON ABSENCE NE VAUT PAS
   * `'formation'`. C'est le même raisonnement que `mailPending` juste au-dessus : Firestore
   * ne sait pas requêter un champ absent, donc la ligne devait devenir explicite pour être
   * filtrable. Le corollaire est qu'une transaction sans le champ n'est pas « une formation
   * par défaut » — elle est NON RÉPARTIE, et l'écran de revenu la compte à part. Une absence
   * qui se voit se rattrape ; une absence rangée d'office ne se rattrape jamais.
   *
   * Ne pas la redériver de `formationId` ou de `rysmoKind` côté navigateur : le prédicat vit
   * dans le Worker, il y est déjà lu à deux endroits, et une troisième lecture divergerait au
   * premier produit nouveau.
   */
  ligne?: 'formation' | 'club' | 'rysmoPack' | 'rysmoSubscription';
}

export interface SiteStats {
  totalStudents: number;
  totalCourses: number;
  completionRate: number;
  trafficGrowth: string;
  revenue: number;
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  type: 'info' | 'promo' | 'update';
  active: boolean;
  startDate: string;
  endDate: string;
  link?: string;
}

export interface Certificate {
  id: string;
  userId: string;
  formationId: string;
  formationTitle: string;
  issuedAt: string;
  certificateCode: string;
}

// ── Club des Digitos ──────────────────────────────────────────────────────────

export interface ClubDigitosSubscription {
  id: string;
  userId: string;
  userEmail?: string;
  userName?: string;
  startedAt: string;
  expiresAt: string;
  autoRenew: boolean;
  status: 'active' | 'expired' | 'cancelled' | 'pending';
  amount: number;
}

export type ClubPostCategory =
  | 'general'
  | 'question'
  | 'ressource'
  | 'temoignage'
  | 'opportunite'
  | 'discussion';

export interface ClubDigitosPost {
  id: string;
  userId: string;
  userName: string;
  userPhoto?: string;
  content: string;
  createdAt: string;
  likes: string[];
  reposts: string[];
  commentsCount: number;
  type: 'post' | 'discussion';
  category: ClubPostCategory;
  title?: string;
  mood?: string;
  mediaUrl?: string;
  mediaType?: 'image' | 'audio' | 'video';
  poll?: { options: string[] };
  pollVotes?: Record<string, number>;
  isAdmin?: boolean;
  sharedFrom?: string;
}

export interface ClubDigitosComment {
  id: string;
  postId: string;
  userId: string;
  userName: string;
  userPhoto?: string;
  content: string;
  createdAt: string;
  isAdmin?: boolean;
}

export interface ClubDigitosChallenge {
  id: string;
  title: string;
  description: string;
  reward?: string;
  startsAt: string;
  endsAt: string;
  active: boolean;
  createdAt?: string;
}

export interface ClubDigitosEvent {
  id: string;
  title: string;
  description: string;
  date: string;
  time?: string;
  location: string;
  type: 'online' | 'physical';
  link?: string;
  imageUrl?: string;
  status: 'upcoming' | 'past';
  createdAt: string;
}

export interface ClubDigitosSession {
  id: string;
  title: string;
  description: string;
  scheduledAt: string;
  link?: string;
  imageUrl?: string;
  status: 'upcoming' | 'past';
  duration?: string;
  createdAt: string;
}

export interface ClubDigitosInfo {
  id: string;
  title: string;
  content: string;
  publishedAt: string;
  type: 'article' | 'resource' | 'announcement';
  link?: string;
  likes: string[];
}

export interface ClubEventRegistration {
  id: string;
  eventId: string;
  userId: string;
  userName: string;
  userEmail?: string;
  registeredAt: string;
}

export interface ClubSessionRegistration {
  id: string;
  sessionId: string;
  userId: string;
  userName: string;
  userEmail?: string;
  registeredAt: string;
}

// ── Rysmo (AI tutor) — monétisation ──────────────────────────────────────

export type RysmoPlan = 'lite' | 'pro';
export type RysmoPack = 'discovery' | 'regular' | 'intensive';

export interface RysmoSubscription {
  id: string;
  userId: string;
  userEmail?: string;
  userName?: string;
  plan: RysmoPlan;
  status: 'active' | 'expired' | 'cancelled' | 'pending';
  startedAt: string;
  expiresAt: string;
  amount: number;
  chargeId?: string;
}

export interface RysmoPackPurchase {
  id: string;
  userId: string;
  userEmail?: string;
  userName?: string;
  pack: RysmoPack;
  requestsTotal: number;
  purchasedAt: string;
  status: 'pending' | 'completed' | 'failed';
  amount: number;
  chargeId?: string;
}

export interface RysmoQuotaSnapshot {
  dailyLimit: number;
  dayCount: number;
  dayRemaining: number;
  packBalance: number;
  plan: RysmoPlan | null;
  hasActiveSubscription: boolean;
  hasClubBonus: boolean;
}

// ── Notifications ──────────────────────────────────────────────────────────

export type NotificationType = 'enrollment' | 'certificate' | 'content' | 'club' | 'system';

export interface AppNotification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
  link?: string;
  /** Clé de modèle stable posée par les relances du Worker (`reengagement.ts`) : `streak` | `resume`. */
  template?: string;
  /** Paramètres du modèle (`count` pour `streak`, `title` pour `resume`). */
  params?: Record<string, unknown>;
}

// ── Redirections ───────────────────────────────────────────────────────────

/**
 * `via`  — lien d'attribution d'agence (`/via/<slug>`), 302, clics comptés.
 * `path` — redirection d'une ancienne URL vers la nouvelle, 301, pour le SEO.
 */
export type RedirectKind = 'via' | 'path';

/**
 * Une entrée de la table de redirections, servie au bord par le Worker
 * `maxmorrys-site`. Les formats sont normalisés par `src/lib/redirects.ts`.
 */
export interface Redirect {
  id: string;
  /** Chemin source normalisé : minuscules, « / » initial, sans slash final (`/via/eyone`). */
  source: string;
  /** Chemin cible **interne**, « / » initial obligatoire. Jamais une URL absolue. */
  target: string;
  /** 301 permanent (SEO) ou 302 temporaire (attribution). */
  code: 301 | 302;
  kind: RedirectKind;
  active: boolean;
  /** Libellé interne : nom du client, raison de la redirection. Jamais affiché publiquement. */
  label?: string;
  /** Résolutions servies. Incrémenté au bord, sur les entrées `via` uniquement. */
  hits?: number;
  lastHitAt?: string;
  /** Hôte du `Referer` reçu — tout ce que `referrerPolicy="strict-origin"` laisse passer. */
  lastReferrerHost?: string;
  createdAt: string;
  updatedAt?: string;
}

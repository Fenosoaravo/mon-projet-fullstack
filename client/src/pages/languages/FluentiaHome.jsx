// src/pages/FluentiaHome.jsx natao farany (mande)
import React, { useEffect, useRef, useState } from "react";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, BookOpen, CheckCircle2, ChevronRight, ChevronLeft, Globe2, Info, Headphones, Languages, MessageCircle, Play, Sparkles, Trophy, Volume2, Zap, BarChart3, Eye, EyeOff, Mail, Lock, User, X, Settings, LogOut, CircleAlert, Mic,
  Bot,
  Send,
  Star,
  Pause,
  GraduationCap,
  AudioLines,
  Languages as TranslateIcon,
  Globe,
  Home,
  Gamepad2,
  ChartNoAxesColumnIncreasing,
  Moon,
  Menu,
  ChevronDown,
  Award,
  Medal,
  Flame,
  Brain,
  Target,
  TrendingUp,
  Clock,
  Download,
  Crown,
  ShieldCheck,
  Gift,
  LogIn,
} from "lucide-react";

const VoiceMessageBubble = ({ audioUrl, duration = 0 }) => {
  const audioRef = useRef(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [audioDuration, setAudioDuration] = useState(duration);

  const waveformBars = Array.from({ length: 35 }, (_, i) =>
    Math.max(5, Math.round(8 + Math.abs(Math.sin(i * 1.7) * 25)))
  );

  const remainingTime = Math.max(
    0,
    audioDuration - currentTime
  );

  const formatTime = (time) => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);

    return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  };

  const togglePlay = async () => {
    const audio = audioRef.current;

    if (!audio) return;

    if (audio.paused) {
      if (audio.ended) {
        audio.currentTime = 0;
      }

      try {
        await audio.play();
      } catch (error) {
        console.error("Voice playback error:", error);
      }
    } else {
      audio.pause();
    }
  };

  const progress =
    audioDuration > 0
      ? currentTime / audioDuration
      : 0;

  return (
    <div className="w-full min-w-0 flex items-center gap-3">

      {/* PLAY / PAUSE */}
      <button
        type="button"
        onClick={togglePlay}
        className="w-9 h-9 shrink-0 rounded-full bg-white flex items-center justify-center hover:scale-105 transition-all"
        title={isPlaying ? "Pause voice message" : "Play voice message"}
      >
        {isPlaying ? (
          <Pause size={17} color="#4169E1" fill="#4169E1" />
        ) : (
          <Play size={17} color="#4169E1" fill="#4169E1" />
        )}
      </button>

      {/* WAVEFORM */}
      <div className="flex-1 min-w-0">

        <div className="flex items-center justify-center gap-[3px] h-9 overflow-hidden">

          {waveformBars.map((height, index) => {
            const played = index / waveformBars.length <= progress;

            return (
              <span
                key={index}
                className={`shrink-0 rounded-full transition-colors duration-150 ${
                  played
                    ? "bg-cyan-300"
                    : "bg-white/60"
                }`}
                style={{
                  width: "3px",
                  height: `${height}px`,
                }}
              />
            );
          })}

        </div>

        {/* TIMER */}
        <div className="flex items-center justify-between mt-1">
          <span className="text-[10px] text-white/60 tabular-nums">
            {formatTime(currentTime)}
          </span>

          <span className="text-[10px] text-white/60 tabular-nums">
            {formatTime(audioDuration)}
          </span>
        </div>

      </div>

      {/* AUDIO */}
      <audio
        ref={audioRef}
        src={audioUrl}
        preload="metadata"
        onLoadedMetadata={(e) => {
          const audio = e.currentTarget;

          if (Number.isFinite(audio.duration)) {
            setAudioDuration(audio.duration);
          }
        }}
        onTimeUpdate={(e) => {
          setCurrentTime(e.currentTarget.currentTime);
        }}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onEnded={() => {
          setIsPlaying(false);
          setCurrentTime(0);
        }}
        className="hidden"
      />

    </div>
  );
};

const FLUENTIA_PROGRAMS = {
  "english-us": {
    title: "American English",
    levels: [
      {
        name: "Beginner",
        code: "A1",
        subtitle: "Essential English",
        lessons: [
          "Greetings and Introductions",
          "Names, Nationalities and Personal Information",
          "Family, Relationships and Home",
          "Numbers, Dates and Telling the Time",
          "Colors, Objects and Everyday Vocabulary",
          "Food, Drinks and Ordering at a Restaurant",
          "Daily Routines and Present Simple",
          "Basic Questions, Negatives and Pronouns",
          "Likes, Dislikes and Hobbies",
          "Money, Shopping and Prices",
          "Weather and Seasons",
          "Places in Town and Directions",
          "Basic Adjectives and Descriptions",
          "There Is / There Are and Prepositions",
          "Can, Can't and Simple Requests",
          "Short Conversations and Everyday Expressions"
        ]
      },
      {
        name: "Elementary",
        code: "A2",
        subtitle: "Everyday Communication",
        lessons: [
          "Past Simple: Regular and Irregular Verbs",
          "Future Plans with Going To and Will",
          "Present Continuous and Present Simple",
          "Countable and Uncountable Nouns",
          "Comparatives and Superlatives",
          "Should, Must, Have To and Advice",
          "Travel, Transport and Accommodation",
          "Health, Symptoms and Appointments",
          "Describing People and Places in Detail",
          "Invitations, Requests and Offers",
          "Adverbs of Frequency and Manner",
          "Present Perfect: Basic Experiences",
          "First Conditional and Real Possibilities",
          "Giving Reasons and Expressing Opinions",
          "Writing Emails and Personal Messages",
          "Understanding Everyday American Conversations"
        ]
      },
      {
        name: "Intermediate",
        code: "B1",
        subtitle: "Building Independence",
        lessons: [
          "Present Perfect vs. Past Simple",
          "Past Continuous and Narrative Tenses",
          "Future Forms and Predictions",
          "First and Second Conditional",
          "Passive Voice: Basic Structures",
          "Relative Clauses and Relative Pronouns",
          "Reported Speech: Statements and Questions",
          "Gerunds and Infinitives",
          "Phrasal Verbs for Everyday Life",
          "Making Suggestions and Negotiating",
          "Travel Problems and Real-Life Situations",
          "Expressing Agreement and Disagreement",
          "Storytelling and Connecting Ideas",
          "Listening to Natural American Speech",
          "Pronunciation, Stress and Intonation",
          "Writing Structured Paragraphs and Emails"
        ]
      },
      {
        name: "Upper Intermediate",
        code: "B2",
        subtitle: "Fluent Communication",
        lessons: [
          "Advanced Verb Tenses and Time References",
          "Third and Mixed Conditionals",
          "Passive Voice in Different Tenses",
          "Reported Speech and Reporting Verbs",
          "Modal Verbs for Deduction and Probability",
          "Advanced Relative and Reduced Clauses",
          "Inversion and Emphasis",
          "Complex Sentence Structures",
          "Idioms and Common Phrasal Verbs",
          "Debates, Arguments and Persuasion",
          "Professional Meetings and Presentations",
          "Understanding Different American Accents",
          "Connected Speech and Natural Rhythm",
          "Writing Formal Emails and Reports",
          "Summarizing and Paraphrasing Information",
          "Listening to Interviews and Discussions"
        ]
      },
      {
        name: "Advanced",
        code: "C1",
        subtitle: "Precision and Sophistication",
        lessons: [
          "Advanced Tense and Aspect Choices",
          "Inversion, Cleft Sentences and Emphasis",
          "Subtle Differences Between Modal Verbs",
          "Advanced Collocations and Idiomatic Language",
          "Register: Formal, Neutral and Informal English",
          "Nuanced Opinions and Diplomatic Disagreement",
          "Academic English and Critical Reading",
          "Persuasive Speaking and Rhetorical Techniques",
          "Understanding Humor, Sarcasm and Implication",
          "Advanced American Pronunciation and Intonation",
          "Following Fast Speech and Reduced Forms",
          "Professional Negotiations and Conflict Resolution",
          "Writing Essays, Proposals and Analytical Reports",
          "Synthesizing Multiple Sources",
          "Presenting Complex Ideas Clearly",
          "Authentic Podcasts, News and Interviews"
        ]
      },
      {
        name: "Mastery",
        code: "C2",
        subtitle: "Near-Native Proficiency",
        lessons: [
          "Subtle Meaning, Connotation and Word Choice",
          "Idioms, Slang and Cultural References",
          "Advanced Rhetoric and Persuasive Discourse",
          "Humor, Irony, Sarcasm and Wordplay",
          "Regional American Accents and Speech Variation",
          "Implicit Meaning and Pragmatic Inference",
          "Complex Academic and Literary Texts",
          "Advanced Debate and Spontaneous Speaking",
          "Style, Tone and Register Transformation",
          "Nuanced Grammar and Stylistic Variation",
          "High-Level Negotiation and Diplomacy",
          "Editing and Refining Complex Writing",
          "Summarizing Dense and Technical Information",
          "Understanding Rapid and Overlapping Speech",
          "Presenting Expert-Level Arguments",
          "Capstone: Communicate with Precision and Confidence"
        ]
      }
    ]
  },

  french: {
    title: "French Learning Program",
    levels: [
      {
        name: "Débutant",
        code: "A1",
        subtitle: "Français essentiel",
        lessons: [
          "Salutations et présentations",
          "Noms, nationalités et informations personnelles",
          "Famille, relations et logement",
          "Nombres, dates et heure",
          "Couleurs, objets et vocabulaire courant",
          "Alimentation et commandes au restaurant",
          "Routine quotidienne et présent de l'indicatif",
          "Questions simples, négation et pronoms",
          "Goûts, loisirs et centres d'intérêt",
          "Argent, achats et prix",
          "Météo et saisons",
          "Lieux en ville et indications",
          "Adjectifs et descriptions simples",
          "Il y a, articles et prépositions",
          "Pouvoir, vouloir et demandes simples",
          "Dialogues courts de la vie quotidienne"
        ]
      },
      {
        name: "Élémentaire",
        code: "A2",
        subtitle: "Communication quotidienne",
        lessons: [
          "Passé composé avec être et avoir",
          "Imparfait : description et habitudes",
          "Futur proche et projets",
          "Articles partitifs et quantités",
          "Comparatif et superlatif",
          "Devoir, pouvoir et conseils",
          "Voyages, transports et hébergement",
          "Santé, symptômes et rendez-vous",
          "Décrire une personne et un lieu",
          "Inviter, accepter et refuser",
          "Adverbes et expressions de fréquence",
          "Pronoms COD et COI : introduction",
          "Exprimer une cause et une conséquence",
          "Donner son opinion et la justifier",
          "Écrire des messages et des courriels simples",
          "Comprendre des conversations courantes"
        ]
      },
      {
        name: "Intermédiaire",
        code: "B1",
        subtitle: "Autonomie linguistique",
        lessons: [
          "Passé composé et imparfait",
          "Plus-que-parfait et chronologie",
          "Futur simple et conditionnel présent",
          "Hypothèses avec si",
          "Voix passive et tournures impersonnelles",
          "Pronoms relatifs simples et composés",
          "Discours indirect",
          "Subjonctif présent : usages fréquents",
          "Pronoms y, en et doubles pronoms",
          "Connecteurs logiques et argumentation",
          "Raconter une expérience et un événement",
          "Exprimer accord, désaccord et émotions",
          "Débattre de sujets de société",
          "Compréhension orale de conversations naturelles",
          "Liaisons, enchaînement et intonation",
          "Rédiger un texte argumenté structuré"
        ]
      },
      {
        name: "Intermédiaire avancé",
        code: "B2",
        subtitle: "Expression fluide",
        lessons: [
          "Concordance des temps",
          "Subjonctif et indicatif : distinctions",
          "Conditionnel passé et hypothèses complexes",
          "Voix passive et mise en relief",
          "Discours rapporté et verbes introducteurs",
          "Pronoms relatifs complexes",
          "Gérondif, participe présent et infinitif",
          "Registres de langue et expressions idiomatiques",
          "Débats, persuasion et réfutation",
          "Présentations professionnelles",
          "Nuancer son opinion et formuler des réserves",
          "Comprendre les accents francophones",
          "Liaisons, rythme et réduction orale",
          "Rédiger une synthèse et un compte rendu",
          "Résumer et reformuler des informations",
          "Comprendre des émissions et des interviews"
        ]
      },
      {
        name: "Avancé",
        code: "C1",
        subtitle: "Précision et maîtrise",
        lessons: [
          "Temps verbaux et nuances de sens",
          "Subjonctif avancé et structures littéraires",
          "Inversion, emphase et mise en relief",
          "Collocations et expressions idiomatiques avancées",
          "Registres formel, neutre et familier",
          "Argumentation nuancée et diplomatie",
          "Lecture critique de textes complexes",
          "Rhétorique et prise de parole persuasive",
          "Ironie, implicite et sous-entendus",
          "Phonétique et prosodie avancées",
          "Comprendre le français oral rapide",
          "Négociation et gestion de désaccords",
          "Rédiger essais, rapports et propositions",
          "Synthétiser plusieurs sources",
          "Présenter des idées complexes clairement",
          "Analyser des podcasts, débats et conférences"
        ]
      },
      {
        name: "Maîtrise",
        code: "C2",
        subtitle: "Maîtrise experte du français",
        lessons: [
          "Connotations, nuances et choix lexicaux",
          "Expressions idiomatiques et références culturelles",
          "Rhétorique avancée et argumentation experte",
          "Humour, ironie et jeux de mots",
          "Variétés régionales du français",
          "Implicite, pragmatique et sous-entendus",
          "Textes littéraires et académiques complexes",
          "Débat spontané et prise de parole experte",
          "Adapter le ton et le style au contexte",
          "Nuances grammaticales et stylistiques",
          "Négociation et communication diplomatique",
          "Révision stylistique de textes complexes",
          "Synthèse de documents spécialisés",
          "Compréhension de discours rapides et superposés",
          "Présenter et défendre une analyse approfondie",
          "Projet final : communiquer avec précision et aisance"
        ]
      }
    ]
  },

  spanish: {
    title: "Spanish Learning Program",
    levels: [
      {
        name: "Beginner",
        code: "A1",
        subtitle: "Español esencial",
        lessons: [
          "Saludos y presentaciones",
          "Nombres, nacionalidades e información personal",
          "Familia, relaciones y vivienda",
          "Números, fechas y la hora",
          "Colores, objetos y vocabulario cotidiano",
          "Comida, bebidas y pedidos en restaurantes",
          "Rutinas diarias y presente de indicativo",
          "Preguntas básicas, negación y pronombres",
          "Gustos, aficiones e intereses",
          "Dinero, compras y precios",
          "El tiempo y las estaciones",
          "Lugares de la ciudad y direcciones",
          "Adjetivos y descripciones sencillas",
          "Hay, artículos y preposiciones",
          "Poder, querer y peticiones sencillas",
          "Conversaciones cortas de la vida cotidiana"
        ]
      },
      {
        name: "Elementary",
        code: "A2",
        subtitle: "Everyday Spanish",
        lessons: [
          "Pretérito perfecto y pretérito indefinido",
          "Pretérito imperfecto: hábitos y descripciones",
          "Futuro próximo y planes",
          "Sustantivos contables e incontables",
          "Comparativos y superlativos",
          "Deber, poder y consejos",
          "Viajes, transporte y alojamiento",
          "Salud, síntomas y citas",
          "Describir personas y lugares",
          "Invitaciones, aceptación y rechazo",
          "Adverbios y expresiones de frecuencia",
          "Pronombres de objeto directo e indirecto",
          "Expresar causas y consecuencias",
          "Dar opiniones y justificarlas",
          "Escribir mensajes y correos sencillos",
          "Comprender conversaciones cotidianas"
        ]
      },
      {
        name: "Intermediate",
        code: "B1",
        subtitle: "Independent Communication",
        lessons: [
          "Contraste entre tiempos del pasado",
          "Pluscuamperfecto y secuencia temporal",
          "Futuro simple y condicional",
          "Oraciones condicionales con si",
          "Voz pasiva e impersonales con se",
          "Pronombres y oraciones relativas",
          "Estilo indirecto",
          "Subjuntivo presente: usos frecuentes",
          "Combinación de pronombres",
          "Conectores y argumentación",
          "Narrar experiencias y acontecimientos",
          "Expresar acuerdo, desacuerdo y emociones",
          "Debatir temas sociales",
          "Comprender conversaciones naturales",
          "Pronunciación, acentuación y entonación",
          "Redactar textos argumentativos"
        ]
      },
      {
        name: "Upper Intermediate",
        code: "B2",
        subtitle: "Fluent Spanish",
        lessons: [
          "Contraste avanzado de tiempos verbales",
          "Indicativo y subjuntivo: diferencias",
          "Condicionales complejas",
          "Pasiva, impersonalidad y énfasis",
          "Estilo indirecto y verbos de comunicación",
          "Oraciones relativas avanzadas",
          "Gerundio, participio e infinitivo",
          "Modismos y expresiones coloquiales",
          "Debates, persuasión y refutación",
          "Presentaciones profesionales",
          "Matizar opiniones y expresar reservas",
          "Acentos y variedades del español",
          "Ritmo, entonación y habla conectada",
          "Redactar informes y resúmenes",
          "Parafrasear y sintetizar información",
          "Comprender entrevistas y programas"
        ]
      },
      {
        name: "Advanced",
        code: "C1",
        subtitle: "Precision and Sophistication",
        lessons: [
          "Matices avanzados de tiempo y aspecto",
          "Subjuntivo avanzado y estructuras complejas",
          "Inversión, énfasis y orden de palabras",
          "Colocaciones y expresiones idiomáticas",
          "Registros formal, neutro e informal",
          "Argumentación matizada y diplomacia",
          "Lectura crítica de textos complejos",
          "Retórica y comunicación persuasiva",
          "Ironía, humor e implicaturas",
          "Pronunciación y prosodia avanzadas",
          "Comprender el habla rápida y reducida",
          "Negociación y resolución de conflictos",
          "Redactar ensayos, informes y propuestas",
          "Sintetizar múltiples fuentes",
          "Presentar ideas complejas con claridad",
          "Analizar podcasts, debates y conferencias"
        ]
      },
      {
        name: "Mastery",
        code: "C2",
        subtitle: "Expert Spanish Proficiency",
        lessons: [
          "Connotación, matices y precisión léxica",
          "Modismos y referencias culturales",
          "Retórica avanzada y argumentación experta",
          "Humor, ironía y juegos de palabras",
          "Variación regional del español",
          "Significado implícito y pragmática",
          "Textos literarios y académicos complejos",
          "Debate espontáneo y expresión experta",
          "Adaptación del estilo y del registro",
          "Matices gramaticales y estilísticos",
          "Negociación y comunicación diplomática",
          "Edición de textos complejos",
          "Síntesis de documentos especializados",
          "Comprensión de discursos rápidos",
          "Defender análisis y argumentos complejos",
          "Proyecto final: comunicarse con precisión"
        ]
      }
    ]
  },

  chinese: {
    title: "Mandarin Chinese Program",
    levels: [
      {
        name: "HSK Beginner",
        code: "HSK 1",
        subtitle: "Mandarin Foundations",
        lessons: [
          "Pinyin and the Four Tones",
          "Greetings and Introductions",
          "Names and Personal Information",
          "Numbers, Dates and Time",
          "Family and Relationships",
          "Basic Pronouns and Question Words",
          "Everyday Objects and Colors",
          "Food, Drinks and Ordering",
          "Basic Measure Words",
          "Simple Subject-Verb-Object Sentences",
          "Likes, Dislikes and Hobbies",
          "Locations with 在",
          "Negation with 不 and 没",
          "Common Adjectives and Descriptions",
          "Listening to Short Dialogues",
          "Reading Basic Chinese Characters"
        ]
      },
      {
        name: "HSK Elementary",
        code: "HSK 2",
        subtitle: "Everyday Sentence Building",
        lessons: [
          "Daily Routines and Schedules",
          "Family, Friends and Relationships",
          "Shopping, Prices and Money",
          "Transportation and Directions",
          "Weather and Seasons",
          "Past Experiences with 了",
          "Comparisons with 比",
          "Questions with 怎么 and 为什么",
          "Measure Words in Context",
          "Expressing Ability with 会, 能 and 可以",
          "Giving Advice and Making Requests",
          "Basic Result Complements",
          "Describing Places and People",
          "Making Plans and Invitations",
          "Listening to Everyday Conversations",
          "Reading Short Paragraphs"
        ]
      },
      {
        name: "HSK Intermediate 1",
        code: "HSK 3",
        subtitle: "Practical Mandarin",
        lessons: [
          "Expanded Vocabulary and Character Recognition",
          "Talking About Work and Study",
          "Travel and Transportation Problems",
          "Experiences with 过",
          "Duration and Frequency Expressions",
          "把 Sentences: Basic Usage",
          "Result and Direction Complements",
          "Comparisons and Degree Complements",
          "Explaining Reasons and Results",
          "Connecting Ideas with 因为, 所以 and 虽然",
          "Health and Appointments",
          "Expressing Plans and Intentions",
          "Describing Events in Sequence",
          "Giving Opinions and Suggestions",
          "Listening to Longer Dialogues",
          "Reading Practical Texts and Messages"
        ]
      },
      {
        name: "HSK Intermediate 2",
        code: "HSK 4",
        subtitle: "Independent Mandarin",
        lessons: [
          "Discussing Education and Career",
          "Social Relationships and Communication",
          "Travel Experiences and Cultural Differences",
          "Complex Complements and Sentence Patterns",
          "把 and 被 Constructions",
          "Advanced Comparisons and Emphasis",
          "Expressing Conditions and Hypotheses",
          "Conjunctions and Logical Relationships",
          "Idiomatic Expressions and Common Chengyu",
          "Explaining Problems and Solutions",
          "Giving Presentations and Opinions",
          "Polite Disagreement and Negotiation",
          "Understanding News and Interviews",
          "Reading Articles and Narratives",
          "Writing Structured Paragraphs",
          "Listening to Natural Mandarin Speech"
        ]
      },
      {
        name: "HSK Advanced 1",
        code: "HSK 5",
        subtitle: "Advanced Mandarin Communication",
        lessons: [
          "Academic and Professional Vocabulary",
          "Complex Sentence Structures",
          "Formal and Informal Register",
          "Idioms, Collocations and Chengyu",
          "Debates and Persuasive Arguments",
          "Expressing Nuance and Uncertainty",
          "Summarizing News and Long Texts",
          "Understanding Radio and Television",
          "Reading Essays and Editorials",
          "Writing Reports and Formal Messages",
          "Explaining Abstract Concepts",
          "Chinese Culture and Social Context",
          "Advanced Result and Direction Complements",
          "Following Fast Conversations",
          "Presentations and Public Speaking",
          "Paraphrasing and Synthesizing Information"
        ]
      },
      {
        name: "HSK Advanced 2",
        code: "HSK 6",
        subtitle: "Advanced Comprehension and Expression",
        lessons: [
          "Specialized and Abstract Vocabulary",
          "Advanced Idioms and Cultural References",
          "Nuance, Implication and Word Choice",
          "Complex Grammar and Stylistic Variation",
          "Critical Reading of Long Articles",
          "Understanding Lectures and Discussions",
          "Summarizing Dense and Technical Content",
          "Persuasive Writing and Formal Essays",
          "Debate, Negotiation and Public Speaking",
          "Regional Speech and Language Variation",
          "Humor, Metaphor and Implicit Meaning",
          "Synthesizing Multiple Sources",
          "Advanced Listening to Natural Speech",
          "Editing and Refining Chinese Writing",
          "Expressing Sophisticated Opinions",
          "Capstone: Integrated Mandarin Communication"
        ]
      }
    ]
  }
};

const languages = [
  {
    id: "english-us",
    name: "English (US)",
    nativeName: "American English",
    flag: "🇺🇸",
    flagImageChoose: "flag_america.jpg",
    flagImage: "flag_american.png",
    description: "Improve your English through practical and interactive lessons.",
    levels: ["A1", "A2", "B1", "B2", "C1", "C2"],
    progress: 35,
    lessons: 120,
    accent: "from-blue-500 to-cyan-400",
  },
  {
    id: "french",
    name: "French",
    nativeName: "Français",
    flag: "🇫🇷",
    flagImageChoose: "flag_france.jpg",
    flagImage: "flag_french.png",
    description: "Learn French naturally with vocabulary, conversations and exercises.",
    levels: ["A1", "A2", "B1", "B2", "C1", "C2"],
    progress: 58,
    lessons: 140,
    accent: "from-indigo-500 to-purple-500",
  },
  {
    id: "spanish",
    name: "Spanish",
    nativeName: "Español",
    flag: "🇪🇸",
    flagImageChoose: "flag_espagnol.jpg",
    flagImage: "flag_spanish.png",
    description: "Speak Spanish with confidence through real-world situations.",
    levels: ["A1", "A2", "B1", "B2", "C1", "C2"],
    progress: 22,
    lessons: 110,
    accent: "from-orange-500 to-yellow-400",
  },
  {
    id: "chinese",
    name: "Chinese",
    nativeName: "中文",
    flag: "🇨🇳",
    flagImageChoose: "flag_chine.jpg",
    flagImage: "flag_chinese.png",
    description: "Discover Mandarin, pronunciation, characters and HSK vocabulary.",
    levels: ["HSK 1", "HSK 2", "HSK 3", "HSK 4", "HSK 5", "HSK 6"],
    progress: 12,
    lessons: 180,
    accent: "from-red-500 to-orange-500",
  },
];

const navItems = [
  { href: "#languages", label: "Languages", icon: Languages },
  { href: "#ai-tutor", label: "AI Tutor", icon: Bot },
  { href: "#progress", label: "My Progress", icon: BarChart3 },
  { href: "#parametre", label: "Paramètre", icon: Settings },
  { href: "#deconnexion", label: "Déconnecter", icon: LogOut },
];

// =====================================================
// EXERCISE RESULT
// =====================================================

function ExerciseResult({
  score,
  total,
  onRetry,
  onBack,
}) {
  const percentage =
    total > 0
      ? Math.round((score / total) * 100)
      : 0;

  const message =
    percentage === 100
      ? "Perfect score! 🎉"
      : percentage >= 75
      ? "Excellent work!"
      : percentage >= 50
      ? "Good job! Keep practicing."
      : "Keep practicing. You can improve!";

  return (
    <motion.div
      initial={{
        opacity: 0,
        scale: 0.96,
      }}
      animate={{
        opacity: 1,
        scale: 1,
      }}
      className="text-center py-10"
    >

      <div className="w-20 h-20 mx-auto rounded-3xl bg-purple-500/10 flex items-center justify-center">
        <Trophy
          size={38}
          className="text-purple-400"
        />
      </div>

      <h3 className="text-3xl font-bold mt-6">
        Exercise completed!
      </h3>

      <p className="text-slate-400 mt-2">
        {message}
      </p>

      <div className="mt-8">

        <p className="text-sm text-slate-500">
          Your score
        </p>

        <p className="text-5xl font-black text-white mt-2">
          {score}
          <span className="text-slate-600">
            /{total}
          </span>
        </p>

        <p className="text-purple-400 font-semibold mt-2">
          {percentage}%
        </p>

      </div>

      <div className="flex flex-col sm:flex-row justify-center gap-3 mt-8">

        <button
          type="button"
          onClick={onRetry}
          className="px-6 py-3 rounded-xl bg-purple-500 hover:bg-purple-400 text-white font-semibold transition"
        >
          Try again
        </button>

        <button
          type="button"
          onClick={onBack}
          className="px-6 py-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white font-semibold transition"
        >
          Back to levels
        </button>

      </div>

    </motion.div>
  );
}

function FluentiaProgramPanel({
  languageId,
  activeLevel,
  onOpenLesson,
}) {
  const program = FLUENTIA_PROGRAMS[languageId];

  if (!program) return null;

  const currentLevel = program.levels.find(
    (level) =>
      level.code.replace(/\s/g, "").toLowerCase() ===
      String(activeLevel || "").replace(/\s/g, "").toLowerCase()
  );

  if (!currentLevel) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="mt-6 overflow-hidden rounded-3xl border border-white/10 bg-slate-900/80 shadow-2xl"
    >
      <div className="relative overflow-hidden border-b border-white/10 bg-gradient-to-br from-blue-600/20 via-cyan-500/10 to-purple-600/20 p-6 sm:p-8">
        <div className="absolute -right-10 -top-16 h-48 w-48 rounded-full bg-cyan-400/10 blur-3xl" />

        <div className="relative flex items-start gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-cyan-300/20 bg-cyan-400/10 text-cyan-300">
            <BookOpen size={28} />
          </div>

          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-cyan-300">
              FLUENTIA LEARNING PATH
            </p>

            <h3 className="mt-2 text-2xl font-black text-white sm:text-3xl">
              {currentLevel.name}
            </h3>

            <p className="mt-2 text-sm text-slate-400">
              {program.title} · {currentLevel.subtitle}
            </p>
          </div>

          <span className="rounded-xl border border-cyan-300/20 bg-cyan-400/10 px-3 py-2 text-sm font-black text-cyan-300">
            {currentLevel.code}
          </span>
        </div>

        <div className="mt-6 flex items-center justify-between text-sm">
          <span className="text-slate-400">Learning units</span>
          <span className="font-bold text-white">
            {currentLevel.lessons.length} lessons
          </span>
        </div>

        <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/10">
          <div className="h-full w-1/3 rounded-full bg-gradient-to-r from-blue-400 to-cyan-300" />
        </div>
      </div>

      <div className="p-4 sm:p-6">
        <div className="mb-5">
          <h4 className="text-lg font-bold text-white">
            Your lesson roadmap
          </h4>
          <p className="mt-1 text-sm text-slate-400">
            Select a lesson to continue learning.
          </p>
        </div>

        <div className="space-y-3">
          {currentLevel.lessons.map((title, index) => (
            <motion.button
              key={`${currentLevel.code}-${index}`}
              type="button"
              onClick={() =>
                onOpenLesson?.({
                  title,
                  index,
                  level: currentLevel.code,
                  languageId,
                })
              }
              whileHover={{ x: 3 }}
              className="group flex w-full items-center gap-4 rounded-2xl border border-white/5 bg-white/[0.03] p-4 text-left transition hover:border-cyan-400/30 hover:bg-cyan-400/[0.06]"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500/20 to-cyan-400/10 text-sm font-black text-cyan-300 ring-1 ring-white/10">
                {String(index + 1).padStart(2, "0")}
              </span>

              <span className="min-w-0 flex-1">
                <span className="block text-[10px] font-bold uppercase tracking-widest text-slate-500">
                  LESSON {index + 1}
                </span>

                <span className="mt-1 block text-sm font-semibold leading-6 text-slate-200 transition group-hover:text-cyan-300">
                  {title}
                </span>
              </span>

              <ChevronRight
                size={19}
                className="shrink-0 text-slate-600 transition group-hover:translate-x-1 group-hover:text-cyan-300"
              />
            </motion.button>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

function FluentiaHome() {
  const [activeNav, setActiveNav] = useState("#home");
  const [isScrolled, setIsScrolled] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState(languages[0]);
  const [showLanguageMenu, setShowLanguageMenu] = useState(false);
  const [showLevels, setShowLevels] = useState(false);
  const [activeLevel, setActiveLevel] = useState(null);

  // ================= LEARNING =================
  const [showLesson, setShowLesson] = useState(false);
  const [activeLessonSection, setActiveLessonSection] = useState("Vocabulary");
  // ================= DYNAMIC LESSONS =================
  const [lessons, setLessons] = useState([]);
  const [lessonsLoading, setLessonsLoading] = useState(false);
  const [lessonsError, setLessonsError] = useState("");
  // ================= EXERCISES =================
  const [showExercises, setShowExercises] = useState(false);
  const [activeExerciseSection, setActiveExerciseSection] = useState("Vocabulary");
  // Exercices récupérés depuis l'API
  const [exercises, setExercises] = useState([]);
  const [exercisesLoading, setExercisesLoading] = useState(false);
  const [exercisesError, setExercisesError] = useState("");
  // Question actuelle
  const [exerciseIndex, setExerciseIndex] = useState(0);

  // Réponse sélectionnée
  const [selectedAnswer, setSelectedAnswer] = useState(null);

  // État de validation
  const [answerStatus, setAnswerStatus] = useState(null);
  // null | "correct" | "incorrect"

  // Score actuel
  const [exerciseScore, setExerciseScore] = useState(0);

  // Nombre de réponses données
  const [answeredCount, setAnsweredCount] = useState(0);

  // Exercice terminé
  const [exerciseCompleted, setExerciseCompleted] = useState(false);

  // Historique des réponses
  const [exerciseHistory, setExerciseHistory] = useState([]);

  // Progression utilisateur
  const [exerciseProgress, setExerciseProgress] = useState({});

  // Speaking
  const [isListening, setIsListening] = useState(false);
  const [spokenText, setSpokenText] = useState("");
  const [speakingSupported, setSpeakingSupported] = useState(true);

  // Référence SpeechRecognition
  const recognitionRef = useRef(null);

  // Auth modal / panel
  const [authMode, setAuthMode] = useState(null); // "login" | "signup" | null
  const [showPassword, setShowPassword] = useState(false);
  // ================= VOICE RECORDING =================
  const [isRecording, setIsRecording] = useState(false);
  const [recordTime, setRecordTime] = useState(0);
  const [recordedAudioBlob, setRecordedAudioBlob] = useState(null);
  const [playbackDuration, setPlaybackDuration] = useState(0);
  const [playbackRemaining, setPlaybackRemaining] = useState(0);

  const [waveform, setWaveform] = useState(
    Array.from({ length: 35 }, () =>
      Math.floor(Math.random() * 25) + 5
    )
  );

  const [recordedAudioUrl, setRecordedAudioUrl] = useState(null);
  const [isPlayingPreview, setIsPlayingPreview] = useState(false);

  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const audioStreamRef = useRef(null);
  const audioPreviewRef = useRef(null);
  // ================= AI LANGUAGE TUTOR =================

  const [showTutorModal, setShowTutorModal] = useState(false);
  const [tutorError, setTutorError] = useState("");
  const [tutorInput, setTutorInput] = useState("");
  const [tutorMessages, setTutorMessages] = useState([
    {
      role: "assistant",
      content: "Hi! 👋 I'm Lina, your Fluentia AI Tutor. How can I help you today?",
    },
  ]);
  const [tutorLoading, setTutorLoading] = useState(false);
  const [showTutorTranslation, setShowTutorTranslation] = useState(false);
  const [showTutorSuggestions, setShowTutorSuggestions] = useState(false);

  // =====================================================
  // AUTH FLUENTIA
  // =====================================================

  const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";
  // ================= FLUENTIA AI TUTOR STATES =================
  const [selectedTutor, setSelectedTutor] = useState("Lina");
  // ================= FLUENTIA AI TUTOR =================

  const tutors = [
    {
      name: "Lina",
      image: "http://localhost:5000/uploads/Illustration3D/Ambassadrice Fluentia en chemise bleue.png",
    },
    {
      name: "Alex",
      image: "http://localhost:5000/uploads/Illustration3D/Tuteur IA Fluentia souriant en 3D.png",
    },
    {
      name: "Mia",
      image: "http://localhost:5000/uploads/Illustration3D/Tutrice Fluentia en 3D lumineuse.png",
    },
    {
      name: "Leo",
      image: "http://localhost:5000/uploads/Illustration3D/Jeune mascotte 3D avec idée lumineuse.png",
    },
  ];

  const handleSelectTutor = (tutor) => {
    setSelectedTutor(tutor.name);

    setTutorMessages([
      {
        role: "assistant",
        content: `Hello! I'm ${tutor.name}, your Fluentia AI Tutor. How can I help you today?`,
      },
    ]);

    setTutorInput("");
    setShowTutorSuggestions(false);
    setShowTutorModal(true);
  };

  // ==========================================
  // FLUENTIA AI - SEND MESSAGE
  // ==========================================

  const sendTutorMessage = async () => {
    // Bloquer toute requête Gemini sans authentification
    const token = requireFluentiaAuth();

    if (!token) {
      return;
    }
    const message = tutorInput.trim();

    if (!message || tutorLoading || isRecording || recordedAudioBlob) {
      return;
    }

    const nextMessages = [
      ...tutorMessages,
      {
        role: "user",
        content: message,
      },
    ];

    setTutorMessages(nextMessages);
    setTutorInput("");
    setTutorLoading(true);
    setTutorError("");

    try {
      const response = await axios.post(
        `${API_URL}/api/fluentia/ai/chat`,
        {
          messages: nextMessages.map(({ role, content }) => ({
            role,
            content,
          })),
          tutor: selectedTutor,
          language: selectedLanguage.name,
          level: activeLevel,
          translate: showTutorTranslation,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.data.success || !response.data.reply) {
        throw new Error("Invalid AI response.");
      }

      setTutorMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: response.data.reply,
        },
      ]);

    } catch (error) {
      const status = error.response?.status;
      const apiCode = error.response?.data?.code;

      let errorMessage = "";

      if (status === 503 || apiCode === "GEMINI_TEMPORARILY_UNAVAILABLE") {
        errorMessage =
          "Fluentia AI is temporarily busy. Please try again in a few moments.";
      } else if (status === 429) {
        errorMessage =
          "Too many requests. Please wait a moment before trying again.";
      } else if (status >= 500) {
        errorMessage =
          "Our AI service is temporarily unavailable. Please try again later.";
      } else if (!error.response) {
        errorMessage =
          "Unable to connect to Fluentia AI. Please check your internet connection.";
      } else {
        errorMessage =
          error.response?.data?.message ||
          "Something went wrong. Please try again.";
      }

      setTutorError(errorMessage);

      // Retirer le message non envoyé de la conversation
      setTutorMessages((prev) => {
        if (
          prev.length > 0 &&
          prev[prev.length - 1].role === "user" &&
          prev[prev.length - 1].content === message
        ) {
          return prev.slice(0, -1);
        }

        return prev;
      });

      // Restaurer le texte dans le champ de saisie
      setTutorInput(message);

      // Ignorer les erreurs temporaires 503 dans la console
      if (status !== 503 && apiCode !== "GEMINI_TEMPORARILY_UNAVAILABLE") {
        console.error("Fluentia AI Chat Error:", error);
      }

    } finally {
      setTutorLoading(false);
    }
  };

  // =====================================================
  // FLUENTIA VOICE RECORDING
  // =====================================================

  // START RECORDING
  const startRecording = async () => {
    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error("Microphone access is not supported.");
      }

      if (!window.MediaRecorder) {
        throw new Error("Audio recording is not supported.");
      }

      // Nettoyer l'ancien enregistrement
      if (recordedAudioUrl) {
        URL.revokeObjectURL(recordedAudioUrl);
        setRecordedAudioUrl(null);
      }

      setRecordTime(0);
      setIsPlayingPreview(false);
      audioChunksRef.current = [];

      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true,
      });

      audioStreamRef.current = stream;

      const recorder = new MediaRecorder(stream);

      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      recorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, {
          type: recorder.mimeType || "audio/webm",
        });

        setRecordedAudioBlob(audioBlob);

        const audioUrl = URL.createObjectURL(audioBlob);

        setRecordedAudioUrl(audioUrl);

        // Libérer le microphone
        stream.getTracks().forEach((track) => track.stop());

        audioStreamRef.current = null;
      };

      recorder.start();

      setIsRecording(true);

    } catch (error) {
      console.error("Microphone error:", error);

      showNotification(
        "error",
        error.message || "Unable to access your microphone."
      );
    }
  };

  // STOP RECORDING
  const stopRecording = () => {
    const recorder = mediaRecorderRef.current;

    if (recorder && recorder.state !== "inactive") {
      recorder.stop();
    }

    setIsRecording(false);
    setIsPlayingPreview(false);
  };

  // PLAY / PAUSE PREVIEW
  const togglePreviewPlay = () => {
    const audio = audioPreviewRef.current;

    if (!audio) return;

    if (audio.paused) {
      // Recommencer depuis le début si la lecture est terminée
      if (audio.ended || audio.currentTime >= audio.duration) {
        audio.currentTime = 0;
      }

      audio.play().catch((error) => {
        console.error("Audio playback error:", error);
      });
    } else {
      audio.pause();
    }
  };

  const cancelRecordedAudio = () => {
    // Arrêter la lecture si elle est en cours
    if (audioPreviewRef.current) {
      audioPreviewRef.current.pause();
      audioPreviewRef.current.currentTime = 0;
    }

    // Libérer l'URL audio
    if (recordedAudioUrl) {
      URL.revokeObjectURL(recordedAudioUrl);
    }

    // Réinitialiser l'enregistrement
    setRecordedAudioUrl(null);
    setRecordedAudioBlob(null);
    setIsPlayingPreview(false);
    setRecordTime(0);
  };

  useEffect(() => {
    document.title = "Fluentia";
  }, []);

  // ==========================================
  // INTERNET CONNECTION DETECTION
  // ==========================================

  useEffect(() => {
    const handleOffline = () => {
      showNotification(
        "error",
        "Connexion Internet perdue ! Vérifiez votre connexion pour continuer à utiliser Fluentia."
      );
    };

    const handleOnline = () => {
      showNotification(
        "success",
        "Connexion Internet rétablie ! Vous pouvez continuer votre apprentissage."
      );
    };

    // Vérification au chargement de la page
    if (!navigator.onLine) {
      handleOffline();
    }

    // Écouter les changements de connexion
    window.addEventListener("offline", handleOffline);
    window.addEventListener("online", handleOnline);

    // Nettoyage des événements
    return () => {
      window.removeEventListener("offline", handleOffline);
      window.removeEventListener("online", handleOnline);
    };
  }, []);

  // =========================================================
  // HEADER SCROLL EFFECT
  // =========================================================
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };

    handleScroll();

    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  // ================= WAVEFORM ANIMATION =================
  useEffect(() => {
    // Même logique pendant l'enregistrement et la lecture
    if (!isRecording && !isPlayingPreview) return;

    const interval = setInterval(() => {
      setWaveform(
        Array.from({ length: 35 }, () =>
          Math.floor(Math.random() * 35) + 5
        )
      );
    }, 120);

    return () => clearInterval(interval);

  }, [isRecording, isPlayingPreview]);

  useEffect(() => {
    return () => {
      if (mediaRecorderRef.current?.state !== "inactive") {
        mediaRecorderRef.current?.stop();
      }

      audioStreamRef.current?.getTracks().forEach((track) => {
        track.stop();
      });

      if (recordedAudioUrl) {
        URL.revokeObjectURL(recordedAudioUrl);
      }
    };
  }, [recordedAudioUrl]);

  // ================= RECORDING TIMER =================
  useEffect(() => {
    if (!isRecording) return;

    const interval = setInterval(() => {
      setRecordTime((prev) => prev + 1);
    }, 1000);

    return () => clearInterval(interval);

  }, [isRecording]);

  // =====================================================
  // LOAD EXERCISES FROM API
  // =====================================================
  useEffect(() => {
    if (!showExercises || !activeLevel) {
      return;
    }

    let cancelled = false;

    const fetchExercises = async () => {
      try {
        setExercisesLoading(true);
        setExercisesError("");

        // -------------------------------------------------
        // API TYPE
        // Vocabulary -> vocabulary
        // Grammar    -> grammar
        // Listening  -> listening
        // Speaking   -> speaking
        // -------------------------------------------------

        const type =
          activeExerciseSection.toLowerCase();

        // -------------------------------------------------
        // API LANGUAGE
        // -------------------------------------------------

        const languageMap = {
          "english-us": "English",
          french: "French",
          spanish: "Spanish",
          chinese: "Chinese",
        };

        const language =
          languageMap[selectedLanguage.id] ||
          selectedLanguage.name;

        // -------------------------------------------------
        // API LEVEL
        // -------------------------------------------------

        // L'API utilise par exemple :
        // A1, A2, B1...
        // HSK1, HSK2...
        //
        // Le Home peut afficher "HSK 1"
        // donc on retire simplement l'espace.

        const level =
          String(activeLevel)
            .replace(/\s+/g, "")
            .trim();

        // -------------------------------------------------
        // REQUEST
        // -------------------------------------------------

        const params = new URLSearchParams();

        params.append("type", type);
        params.append("language", language);
        params.append("level", level);

        const response = await axios.get(
          `${API_URL}/api/fluentia/exercises?${params.toString()}`,
          {
            headers: {
              Authorization: `Bearer ${getFluentiaToken()}`,
            },
          }
        );

        if (!response.data?.success) {
          throw new Error(
            response.data?.message ||
              "Unable to load exercises."
          );
        }

        const apiExercises =
          response.data.exercises || [];

        if (cancelled) {
          return;
        }

        // -------------------------------------------------
        // NORMALIZE API DATA
        // -------------------------------------------------
        //
        // Le moteur actuel de Fluentia utilise :
        //
        // {
        //   question,
        //   answers,
        //   correctAnswer
        // }
        //
        // On transforme donc la réponse API dans ce format.
        // -------------------------------------------------

        const normalizedExercises =
          apiExercises
            .map((item) => {

              // -------------------------------------------
              // QUESTIONS
              // -------------------------------------------

              const firstQuestion =
                item.questions?.[0] || null;

              const question =
                item.question ||
                firstQuestion?.question ||
                "";

              // -------------------------------------------
              // ANSWERS
              // -------------------------------------------

              let answers = [];

              if (
                Array.isArray(
                  item.answers
                )
              ) {
                answers = item.answers;
              } else if (
                typeof item.answers === "string"
              ) {
                try {
                  answers =
                    JSON.parse(item.answers);
                } catch {
                  answers = [];
                }
              }

              if (
                answers.length === 0 &&
                Array.isArray(
                  firstQuestion?.options
                )
              ) {
                answers =
                  firstQuestion.options.map(
                    (option) =>
                      option.option_text
                  );
              }

              // -------------------------------------------
              // CORRECT ANSWER
              // -------------------------------------------

              let correctAnswer =
                item.correct_answer ||
                item.correctAnswer ||
                "";

              if (
                !correctAnswer &&
                Array.isArray(
                  firstQuestion?.options
                )
              ) {
                const correctOption =
                  firstQuestion.options.find(
                    (option) =>
                      option.is_correct === 1 ||
                      option.is_correct === true
                  );

                correctAnswer =
                  correctOption?.option_text ||
                  "";
              }

              // -------------------------------------------
              // SPEAKING SENTENCE
              // -------------------------------------------

              const sentence =
                item.sentence ||
                "";

              // -------------------------------------------
              // AUDIO
              // -------------------------------------------

              const audioUrl =
                item.audio_url
                  ? item.audio_url.startsWith("http")
                    ? item.audio_url
                    : `${API_URL}${item.audio_url}`
                  : null;

              // -------------------------------------------
              // RETURN SAME FORMAT AS OLD exerciseBank
              // -------------------------------------------

              return {
                id: item.id,

                question,

                answers,

                correctAnswer,

                sentence,

                audioUrl,

                language:
                  item.language_name ||
                  language,

                level:
                  item.level_code ||
                  level,

                type:
                  item.type ||
                  type,
              };
            })
            .filter((exercise) => {

              // Pour Vocabulary / Grammar / Listening,
              // une question et des réponses sont nécessaires.

              if (
                type === "vocabulary" ||
                type === "grammar" ||
                type === "listening"
              ) {
                return (
                  exercise.question &&
                  exercise.answers.length > 0
                );
              }

              // Speaking nécessite une phrase.
              if (type === "speaking") {
                return Boolean(
                  exercise.sentence
                );
              }

              return false;
            });

        setExercises(
          normalizedExercises
        );

        // Réinitialiser l'exercice après le chargement
        setExerciseIndex(0);
        setSelectedAnswer(null);
        setAnswerStatus(null);
        setExerciseScore(0);
        setAnsweredCount(0);
        setExerciseCompleted(false);
        setExerciseHistory([]);

      } catch (error) {

        if (!cancelled) {

          console.error(
            "❌ Error loading exercises:",
            error
          );

          setExercisesError(
            error.response?.data?.message ||
              error.message ||
              "Unable to load exercises."
          );

          setExercises([]);
        }

      } finally {

        if (!cancelled) {
          setExercisesLoading(false);
        }

      }
    };

    fetchExercises();

    return () => {
      cancelled = true;
    };

  }, [showExercises, activeExerciseSection, activeLevel, selectedLanguage.id,]);

  // =====================================================
  // LOAD LESSONS FROM API
  // =====================================================
  useEffect(() => {
    if (!showLesson || !activeLevel) {
      return;
    }

    let cancelled = false;

    const fetchLessons = async () => {
      try {
        setLessonsLoading(true);
        setLessonsError("");

        const response = await axios.get(
          `${API_URL}/api/fluentia/lessons`,
          {
            params: {
              section: activeLessonSection,
            },
            headers: {
              Authorization: `Bearer ${getFluentiaToken()}`,
            },
          }
        );

        if (!response.data?.success) {
          throw new Error(
            response.data?.message ||
              "Unable to load lessons."
          );
        }

        const apiLessons =
          response.data.lessons || [];

        if (cancelled) {
          return;
        }

        // -------------------------------------------------
        // API LANGUAGE NAME
        // AdminDashboard utilise :
        // English / French / Spanish / Chinese
        // -------------------------------------------------

        const apiLanguageName =
          selectedLanguage.id === "english-us"
            ? "English"
            : selectedLanguage.id === "french"
            ? "French"
            : selectedLanguage.id === "spanish"
            ? "Spanish"
            : "Chinese";

        // -------------------------------------------------
        // NORMALIZE LEVEL
        // Home utilise "HSK 1"
        // Admin/API utilise "HSK1"
        // -------------------------------------------------

        const normalizedActiveLevel =
          String(activeLevel)
            .replace(/\s+/g, "")
            .toLowerCase();

        // -------------------------------------------------
        // FILTER CURRENT LANGUAGE + LEVEL
        // -------------------------------------------------

        const filteredLessons =
          apiLessons.filter((lesson) => {
            const lessonLanguage =
              String(
                lesson.language_name || ""
              )
                .trim()
                .toLowerCase();

            const lessonLevel =
              String(
                lesson.level_code ||
                  lesson.level ||
                  ""
              )
                .replace(/\s+/g, "")
                .trim()
                .toLowerCase();

            return (
              lessonLanguage ===
                apiLanguageName.toLowerCase() &&
              lessonLevel ===
                normalizedActiveLevel
            );
          });

        setLessons(filteredLessons);
      } catch (error) {
        if (!cancelled) {
          console.error(
            "❌ Error loading lessons:",
            error
          );

          setLessonsError(
            error.response?.data?.message ||
              error.message ||
              "Unable to load lessons."
          );

          setLessons([]);
        }
      } finally {
        if (!cancelled) {
          setLessonsLoading(false);
        }
      }
    };

    fetchLessons();

    return () => {
      cancelled = true;
    };
  }, [showLesson, activeLessonSection, activeLevel, selectedLanguage.id,]);

  const [authForm, setAuthForm] = useState({
    name: "",
    email: "",
    password: "",
    gender: "",
  });

  const [rememberMe, setRememberMe] = useState(false);
  const [acceptTerms, setAcceptTerms] = useState(false);

  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState("");

  const [notification, setNotification] = useState(null);

  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const savedUser =
        localStorage.getItem("fluentiaUser") ||
        sessionStorage.getItem("fluentiaUser");

      return savedUser ? JSON.parse(savedUser) : null;
    } catch (error) {
      return null;
    }
  });
  // ================= FLUENTIA DYNAMIC USER LINK =================
  const [fluentiaLink, setFluentiaLink] = useState("");
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  useEffect(() => {
    if (!notification) return;

    const timer = setTimeout(() => {
      setNotification(null);
    }, 3500);

    return () => clearTimeout(timer);
  }, [notification]);

  const showNotification = (type, message) => {
    setNotification({
      type,
      message,
    });
  };

  // ==========================================
  // FLUENTIA AUTHENTICATION + INTERNET GUARD
  // ==========================================

  const getFluentiaToken = () => {
    return (
      localStorage.getItem("fluentiaToken") ||
      sessionStorage.getItem("fluentiaToken")
    );
  };

  const requireFluentiaAuth = () => {

    // Vérifier la connexion Internet
    if (!navigator.onLine) {
      showNotification(
        "error",
        "Aucune connexion Internet ! Veuillez vérifier votre réseau et réessayer."
      );

      return null;
    }

    // Vérifier l'authentification
    const token = getFluentiaToken();

    if (!currentUser || !token) {
      showNotification(
        "error",
        "Accès réservé aux membres ! Connectez-vous ou inscrivez-vous pour continuer."
      );

      return null;
    }

    return token;
  };

  const [showAbout, setShowAbout] = useState(false);

  const openAbout = () => {
    setShowAbout(true);
    setAuthMode(null);
    setShowLevels(false);
    setIsMenuOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const closeAbout = () => {
    setShowAbout(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const openAuth = (mode) => {
    setAuthMode(mode);
    setShowPassword(false);
    setAuthError("");
    // setShowConfirmPassword(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const closeAuth = () => {
    setAuthMode(null);
    setShowPassword(false);
    setAuthError("");
    // setShowConfirmPassword(false);
  };

  // État du menu rotatif latéral
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [rotationAngle, setRotationAngle] = useState(0);

  const handleStart = (language) => {
    setSelectedLanguage(language);

    setShowLevels(true);
    setShowLesson(false);
    setShowExercises(false);

    setActiveLevel(null);

    resetExercise();

    setTimeout(() => {
      document
        .getElementById("language-levels")
        ?.scrollIntoView({
          behavior: "smooth",
        });
    }, 100);
  };

  const openLearning = (section = "Vocabulary") => {
    // Vérification obligatoire de l'authentification
    if (!requireFluentiaAuth()) {
      return;
    }
    setActiveLessonSection(section);
    setShowLesson(true);
    setShowLevels(false);
    // setActiveLevel(null);

    setTimeout(() => {
      document
        .getElementById("lesson-section")
        ?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
    }, 100);
  };

  const closeLearning = () => {
    setShowLesson(false);
    setShowLevels(true);

    setTimeout(() => {
      document
        .getElementById("language-levels")
        ?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
    }, 100);
  };

  const openExercises = (section = "Vocabulary") => {
    // Vérification obligatoire de l'authentification
    if (!requireFluentiaAuth()) {
      return;
    }
    setActiveExerciseSection(section);

    resetExercise();

    setShowExercises(true);
    setShowLesson(false);
    setShowLevels(false);

    setTimeout(() => {
      document
        .getElementById("exercises-section")
        ?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
    }, 100);
  };

  const closeExercises = () => {
    setShowExercises(false);
    setShowLesson(false);
    setShowLevels(true);

    resetExercise();

    setTimeout(() => {
      document
        .getElementById("language-levels")
        ?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
    }, 100);
  };
  // =====================================================
  // EXERCISE ENGINE
  // =====================================================

  const currentExerciseQuestions =
  exercises || [];

  const currentExercise =
  currentExerciseQuestions[exerciseIndex];

  const totalExerciseQuestions =
  currentExerciseQuestions.length;

  const hasCurrentExercise =
  Boolean(currentExercise);

  const exercisePercentage =
  totalExerciseQuestions > 0
    ? Math.round(
        (answeredCount /
          totalExerciseQuestions) *
          100
      )
    : 0;


  // =====================================================
  // RESET CURRENT EXERCISE
  // =====================================================

  const resetExercise = () => {
  setExerciseIndex(0);
  setSelectedAnswer(null);
  setAnswerStatus(null);
  setExerciseScore(0);
  setAnsweredCount(0);
  setExerciseCompleted(false);
  setExerciseHistory([]);
  setSpokenText("");
  setIsListening(false);

  if (recognitionRef.current) {
    try {
      recognitionRef.current.stop();
    } catch (error) {
      // Recognition already stopped
    }
  }
  };


  // =====================================================
  // CHANGE EXERCISE CATEGORY
  // =====================================================

  const changeExerciseSection = (section) => {
  setActiveExerciseSection(section);
  resetExercise();
  };


  // =====================================================
  // SAVE USER PROGRESS
  // =====================================================

  const saveExerciseProgress = (
  section,
  score,
  answered,
  total
  ) => {
  const userId =
    currentUser?.id ||
    currentUser?.email ||
    "guest";

  const progressKey =
    `${userId}_${selectedLanguage.id}_${activeLevel}_${section}`;

  const percentage =
    total > 0
      ? Math.round((answered / total) * 100)
      : 0;

  const progressData = {
    userId,
    language: selectedLanguage.id,
    level: activeLevel,
    section,
    score,
    answered,
    total,
    percentage,
    completed: answered >= total,
    updatedAt: new Date().toISOString(),
  };

  setExerciseProgress((prev) => ({
    ...prev,
    [progressKey]: progressData,
  }));

  try {
    const existing =
      JSON.parse(
        localStorage.getItem(
          "fluentiaExerciseProgress"
        )
      ) || {};

    existing[progressKey] = progressData;

    localStorage.setItem(
      "fluentiaExerciseProgress",
      JSON.stringify(existing)
    );
  } catch (error) {
    console.error(
      "Unable to save exercise progress:",
      error
    );
  }
  };


  // =====================================================
  // LOAD USER PROGRESS
  // =====================================================

  useEffect(() => {
  try {
    const saved =
      JSON.parse(
        localStorage.getItem(
          "fluentiaExerciseProgress"
        )
      ) || {};

    setExerciseProgress(saved);
  } catch (error) {
    console.error(
      "Unable to load exercise progress:",
      error
    );
  }
  }, []);


  // =====================================================
  // RESET WHEN CATEGORY / LEVEL CHANGES
  // =====================================================

  useEffect(() => {
  if (!showExercises) return;

  resetExercise();
  }, [
  activeExerciseSection,
  activeLevel,
  selectedLanguage.id,
  ]);

  // =====================================================
  // VALIDATE ANSWER
  // =====================================================

  const validateAnswer = () => {
    if (!selectedAnswer || answerStatus) {
      return;
    }

    const isCorrect =
      selectedAnswer === currentExercise.correctAnswer;

    const newScore =
      isCorrect
        ? exerciseScore + 1
        : exerciseScore;

    const newAnsweredCount =
      answeredCount + 1;

    setAnswerStatus(
      isCorrect
        ? "correct"
        : "incorrect"
    );

    setExerciseScore(newScore);
    setAnsweredCount(newAnsweredCount);

    setExerciseHistory((prev) => [
      ...prev,
      {
        question: currentExercise.question,
        selectedAnswer,
        correctAnswer:
          currentExercise.correctAnswer,
        correct: isCorrect,
      },
    ]);

    saveExerciseProgress(
      activeExerciseSection,
      newScore,
      newAnsweredCount,
      totalExerciseQuestions
    );
  };

  // =====================================================
  // NEXT QUESTION
  // =====================================================

  const nextExerciseQuestion = () => {
    const nextIndex = exerciseIndex + 1;

    if (nextIndex >= totalExerciseQuestions) {
      setExerciseCompleted(true);

      saveExerciseProgress(
        activeExerciseSection,
        exerciseScore,
        answeredCount,
        totalExerciseQuestions
      );

      return;
    }

    setExerciseIndex(nextIndex);
    setSelectedAnswer(null);
    setAnswerStatus(null);
    setSpokenText("");
  };

  // =====================================================
  // TEXT TO SPEECH — LISTENING
  // =====================================================

  const playListeningAudio = () => {
    if (!currentExercise?.audioText) {
      return;
    }

    if (!("speechSynthesis" in window)) {
      showNotification(
        "error",
        "Text-to-speech is not supported by this browser."
      );
      return;
    }

    window.speechSynthesis.cancel();

    const utterance =
      new SpeechSynthesisUtterance(
        currentExercise.audioText
      );

    utterance.lang =
      selectedLanguage.id === "english-us"
        ? "en-US"
        : selectedLanguage.id === "french"
        ? "fr-FR"
        : selectedLanguage.id === "spanish"
        ? "es-ES"
        : "zh-CN";

    utterance.rate = 0.85;

    window.speechSynthesis.speak(
      utterance
    );
  };

  // =====================================================
  // SPEAKING — TEXT TO SPEECH
  // =====================================================

  const playSpeakingSentence = () => {
    if (!currentExercise?.sentence) {
      return;
    }

    if (!("speechSynthesis" in window)) {
      showNotification(
        "error",
        "Text-to-speech is not supported by this browser."
      );
      return;
    }

    window.speechSynthesis.cancel();

    const utterance =
      new SpeechSynthesisUtterance(
        currentExercise.sentence
      );

    utterance.lang =
      selectedLanguage.id === "english-us"
        ? "en-US"
        : selectedLanguage.id === "french"
        ? "fr-FR"
        : selectedLanguage.id === "spanish"
        ? "es-ES"
        : "zh-CN";

    utterance.rate = 0.85;

    window.speechSynthesis.speak(
      utterance
    );
  };

  // =====================================================
  // SPEAKING — SPEECH RECOGNITION
  // =====================================================

  const startSpeakingExercise = () => {
    const SpeechRecognition =
      window.SpeechRecognition ||
      window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setSpeakingSupported(false);

      showNotification(
        "error",
        "Speech recognition is not supported by this browser. Please use Chrome or Edge."
      );

      return;
    }

    if (isListening) {
      return;
    }

    const recognition =
      new SpeechRecognition();

    recognition.lang =
      selectedLanguage.id === "english-us"
        ? "en-US"
        : selectedLanguage.id === "french"
        ? "fr-FR"
        : selectedLanguage.id === "spanish"
        ? "es-ES"
        : "zh-CN";

    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognitionRef.current = recognition;

    setSpokenText("");
    setIsListening(true);

    recognition.onresult = (event) => {
      const transcript =
        event.results[0][0].transcript;

      setSpokenText(transcript);
    };

    recognition.onerror = (event) => {
      console.error(
        "Speech recognition error:",
        event.error
      );

      setIsListening(false);

      showNotification(
        "error",
        "We couldn't understand your voice. Please try again."
      );
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.start();
  };

  // =====================================================
  // NORMALIZE SPEECH
  // =====================================================

  const normalizeSpeech = (text) => {
    return text
      .toLowerCase()
      .trim()
      .replace(/[.,!?;:'"]/g, "")
      .replace(/\s+/g, " ");
  };


  // =====================================================
  // VALIDATE SPEAKING
  // =====================================================

  const validateSpeaking = () => {
    if (!spokenText || answerStatus) {
      return;
    }

    const expected =
      normalizeSpeech(
        currentExercise.sentence
      );

    const spoken =
      normalizeSpeech(
        spokenText
      );

    const expectedWords =
      expected.split(" ");

    const spokenWords =
      spoken.split(" ");

    const matchedWords =
      spokenWords.filter((word) =>
        expectedWords.includes(word)
      ).length;

    const similarity =
      expectedWords.length > 0
        ? matchedWords / expectedWords.length
        : 0;

    const isCorrect =
      similarity >= 0.7;

    const newScore =
      isCorrect
        ? exerciseScore + 1
        : exerciseScore;

    const newAnsweredCount =
      answeredCount + 1;

    setAnswerStatus(
      isCorrect
        ? "correct"
        : "incorrect"
    );

    setExerciseScore(newScore);
    setAnsweredCount(newAnsweredCount);

    setExerciseHistory((prev) => [
      ...prev,
      {
        question: currentExercise.sentence,
        selectedAnswer: spokenText,
        correctAnswer:
          currentExercise.sentence,
        correct: isCorrect,
      },
    ]);

    saveExerciseProgress(
      "Speaking",
      newScore,
      newAnsweredCount,
      totalExerciseQuestions
    );
  };



  const handleRotate = (direction) => {
    const step = 360 / navItems.length;
    setRotationAngle((prev) => (direction === "next" ? prev - step : prev + step));
  };

  const handleAuthSubmit = async (e) => {
    e.preventDefault();

    setAuthError("");

    const name = authForm.name.trim();
    const email = authForm.email.trim().toLowerCase();
    const password = authForm.password;

    // ================= VALIDATION =================

    if (authMode === "signup" && !name) {
      setAuthError("Veuillez entrer votre nom.");
      return;
    }

    if (authMode === "signup" && !authForm.gender) {
      setAuthError("Veuillez sélectionner votre genre.");
      return;
    }

    if (!email || !password) {
      setAuthError(
        "Veuillez remplir votre adresse e-mail et votre mot de passe."
      );
      return;
    }

    if (authMode === "signup" && !acceptTerms) {
      setAuthError(
        "Vous devez accepter les conditions et la politique de confidentialité."
      );
      return;
    }

    setAuthLoading(true);

    try {
      // ================= ENDPOINT =================

      const endpoint =
        authMode === "login"
          ? "/api/fluentia/auth/login"
          : "/api/fluentia/auth/register";

      // ================= DATA =================

      const data =
        authMode === "login"
          ? {
              email,
              password,
            }
          : {
              name,
              email,
              password,
              gender: authForm.gender,
            };

      // ================= REQUEST =================

      const response = await axios.post(
        `${API_URL}${endpoint}`,
        data
      );

      const result = response.data;

      // ================= STORAGE =================

      const storage =
        authMode === "login" && !rememberMe
          ? sessionStorage
          : localStorage;

      storage.setItem(
        "fluentiaToken",
        result.token
      );

      storage.setItem(
        "fluentiaUser",
        JSON.stringify(result.user)
      );

      // Supprimer une ancienne session éventuelle
      const otherStorage =
        storage === localStorage
          ? sessionStorage
          : localStorage;

      otherStorage.removeItem("fluentiaToken");
      otherStorage.removeItem("fluentiaUser");

      // ================= USER =================

      setCurrentUser(result.user);

      // ================= DYNAMIC USER LINK =================

      // Vérifier que le backend a bien retourné le lien
      if (!result.fluentiaLink || typeof result.fluentiaLink !== "string") {
        throw new Error(
          "Le serveur n'a pas retourné un lien Fluentia valide."
        );
      }

      // Analyser le lien retourné par le backend
      const linkUrl = new URL(
        result.fluentiaLink,
        window.location.origin
      );

      // Récupérer le token depuis les deux formats possibles :
      // Ancien : /u/TOKEN
      // Nouveau : /fluentia#home/u/TOKEN

      const pathMatch = linkUrl.pathname.match(/^\/u\/([^/]+)$/);

      const hashMatch = linkUrl.hash.match(/\/u\/([^/]+)$/);

      const tokenMatch = pathMatch || hashMatch;

      if (!tokenMatch || !tokenMatch[1]) {
        console.error("Lien Fluentia reçu :", result.fluentiaLink);

        throw new Error(
          "Le format du lien Fluentia est invalide."
        );
      }

      // Récupérer le token sécurisé
      const secureToken = tokenMatch[1];

      // Conserver le lien dynamique
      setFluentiaLink(result.fluentiaLink);

      // Construire l'URL Fluentia définitive
      window.history.replaceState(
        {},
        "",
        `/fluentia#home/u/${secureToken}`
      );

      // ================= NOTIFICATION =================

      showNotification(
        "success",
        authMode === "login"
          ? `Utilisateur connecté : ${result.user.name}`
          : `Utilisateur inscrit : ${result.user.name}`
      );

      // ================= RESET =================

      setAuthForm({
        name: "",
        email: "",
        password: "",
        gender: "",
      });

      setRememberMe(false);
      setAcceptTerms(false);

      closeAuth();

    } catch (error) {
      console.error("FLUENTIA AUTH ERROR:", error);

      const message =
        error.response?.data?.message ||
        "Une erreur est survenue. Veuillez réessayer.";

      setAuthError(message);

      showNotification(
        "error",
        message
      );

    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = () => {
    // Supprimer uniquement les données Fluentia
    localStorage.removeItem("fluentiaToken");
    localStorage.removeItem("fluentiaUser");

    sessionStorage.removeItem("fluentiaToken");
    sessionStorage.removeItem("fluentiaUser");

    // Supprimer le lien dynamique de la session React
    setFluentiaLink("");

    // Revenir à la page d'accueil sans recharger React
    window.history.replaceState(
      {},
      "",
      "/fluentia"
    );

    setCurrentUser(null);
    setShowProfileMenu(false);
    setIsMenuOpen(false);

    showNotification(
      "success",
      "Utilisateur déconnecté de Fluentia."
    );
  };


  // ==========================================
  // FLUENTIA DYNAMIC NAVIGATION
  // ==========================================

  // Récupérer le suffixe sécurisé de l'utilisateur
  const getSecureUserSuffix = () => {
    const match = window.location.hash.match(
      /\/u\/[^/]+$/
    );

    return match ? match[0] : "";
  };

  // Naviguer entre les sections Fluentia
  const navigateFluentiaSection = (section) => {
    const secureUserSuffix = getSecureUserSuffix();

    // Mettre à jour l'URL sans recharger la page
    window.history.pushState(
      {},
      "",
      `/fluentia#${section}${secureUserSuffix}`
    );

    // Mettre à jour le menu actif
    setActiveNav(`#${section}`);

    // Faire défiler vers la section sélectionnée
    document.getElementById(section)?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white overflow-hidden">

      <AnimatePresence>
        {notification && (
          <motion.div
            initial={{
              opacity: 0,
              y: -20,
              x: 20,
            }}
            animate={{
              opacity: 1,
              y: 0,
              x: 0,
            }}
            exit={{
              opacity: 0,
              y: -20,
              x: 20,
            }}
            className="fixed top-6 right-6 z-[100] w-[min(380px,calc(100vw-2rem))]"
          >
            <div
              className={`flex items-start gap-3 rounded-2xl border p-4 backdrop-blur-2xl shadow-2xl ${
                notification.type === "success"
                  ? "border-emerald-500/20 bg-emerald-500/10"
                  : "border-red-500/20 bg-red-500/10"
              }`}
            >
              <div
                className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                  notification.type === "success"
                    ? "bg-emerald-500/15 text-emerald-400"
                    : "bg-red-500/15 text-red-400"
                }`}
              >
                {notification.type === "success" ? (
                  <CheckCircle2 size={19} />
                ) : (
                  <X size={19} />
                )}
              </div>

              <div className="flex-1">
                <p className="text-sm font-bold text-white">
                  {notification.type === "success"
                    ? "Success"
                    : "Error"}
                </p>

                <p className="text-xs text-slate-400 mt-1">
                  {notification.message}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setNotification(null)}
                className="text-slate-500 hover:text-white transition"
              >
                <X size={16} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Background decorations */}
      <div className="fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-blue-600/20 rounded-full blur-3xl" />
        <div className="absolute top-1/3 -right-40 w-96 h-96 bg-purple-600/20 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-1/3 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl" />
      </div>

      {/* =========================================================
          MENU 3D CAROUSEL — DROITE
          isMenuOpen, navItems, rotationAngle ou handleRotate
      ========================================================= */}

      {/* ================= NAVBAR ================= */}
      <header
        className={`
          fixed top-0 left-0 right-0 z-50
          px-4 sm:px-6 lg:px-10
          ${isScrolled ? "pt-1 shadow-xl shadow-blue-600/20" : "pt-3 shadow-none"}
          transition-all duration-300 ease-in-out
        `}
        style={{
          backdropFilter: isScrolled ? "blur(2px)" : "none",
          WebkitBackdropFilter: isScrolled ? "blur(2px)" : "none",
          backgroundColor: isScrolled
            ? "rgb(2 10 41 / 56%)"
            : "transparent",
        }}
      >
        <div className="max-w-[1450px] mx-auto flex items-center justify-between gap-4">

          {/* LOGO */}
          <a href="#home" className="flex items-center gap-3 shrink-0">
            <img
              src={`${process.env.REACT_APP_API_URL || "http://localhost:5000"}/uploads/Illustration3D/Emblème F néon en verre gélifié-1.png`}
              alt="Fluentia"
              className="w-12 h-12 object-contain"
            />
            <div className="">
              <h1 className="text-xl font-bold text-white tracking-wide">
                Fluentia
              </h1>
              <p className="text-[9px] uppercase tracking-[0.24em] text-cyan-400">
                Languages connect
              </p>
            </div>
          </a>


          {/* NAVIGATION FLOTTANTE DESKTOP */}
          <nav className="hidden xl:flex items-center gap-1 my-2 p-1.5 rounded-full border border-white/10 bg-slate-950/75 backdrop-blur-2xl shadow-[0_8px_35px_rgba(0,0,0,0.3)]">

          {[
            { label: "Home", href: "#home", icon: Home },
            { label: "Languages", href: "#languages", icon: Languages },
            { label: "AI Tutor", href: "#ai-tutor", icon: Bot },
            { label: "Progress", href: "#progress", icon: ChartNoAxesColumnIncreasing },
          ].map((item) => {
            const Icon = item.icon;
            const isActive = activeNav === item.href;

            return (
              <a
                key={item.label}
                href={`/fluentia${item.href}${getSecureUserSuffix()}`}
                // onClick={() => setActiveNav(item.href)}
                onClick={(e) => {
                  e.preventDefault();
                  navigateFluentiaSection(item.href.replace("#", ""));
                }}
                className={`flex items-center gap-2 px-4 py-3 rounded-full text-xs font-semibold transition-all duration-300 ${
                  isActive
                    ? "bg-gradient-to-r from-cyan-500 to-blue-500 text-white shadow-lg shadow-cyan-500/20"
                    : "text-slate-300 hover:text-white hover:bg-white/10"
                }`}
              >
                <Icon size={15} />
                {item.label}
              </a>
            );
          })}

          </nav>

          {/* ACTIONS */}
          <div className="flex items-center gap-2">

            {/* LANGUAGE */}
            <div className="relative">
              <button
                onClick={() => setShowLanguageMenu(!showLanguageMenu)}
                className="flex items-center gap-2 px-3 py-2.5 rounded-full border border-white/10 bg-white/5 text-slate-200 hover:bg-white/10 transition"
              >
                <Globe size={17} />
                <span className="hidden sm:inline text-xs font-semibold">EN</span>
                <ChevronDown size={13} />
              </button>

              {showLanguageMenu && (
                <div className="absolute right-0 mt-3 w-40 p-2 rounded-2xl border border-white/10 bg-slate-950/95 backdrop-blur-xl shadow-2xl">
                  {["English", "Français", "Español", "中文"].map((lang) => (
                    <button
                      key={lang}
                      onClick={() => setShowLanguageMenu(false)}
                      className="w-full text-left px-3 py-2.5 rounded-xl text-sm text-slate-300 hover:bg-cyan-500/10 hover:text-cyan-400 transition"
                    >
                      {lang}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* THEME */}
            <button
              type="button"
              title="Theme"
              className="hidden sm:flex w-10 h-10 items-center justify-center rounded-full border border-white/10 bg-white/5 text-slate-300 hover:text-cyan-400 hover:bg-white/10 transition"
            >
              <Moon size={17} />
            </button>

            {/* PROFILE */}
            {currentUser && (
              <div className="relative">
                <button
                  onClick={() => setShowProfileMenu(!showProfileMenu)}
                  className="w-10 h-10 rounded-full p-[2px] bg-gradient-to-br from-cyan-400 to-purple-500"
                >
                  <span className="w-full h-full flex items-center justify-center rounded-full bg-slate-900 text-white font-bold">
                    {currentUser.name?.charAt(0)?.toUpperCase() || <User size={17} />}
                  </span>
                </button>

                {showProfileMenu && (
                  <div className="absolute right-0 mt-3 w-60 p-3 rounded-2xl border border-white/10 bg-slate-950/95 backdrop-blur-xl shadow-2xl">
                    <div className="px-3 py-3 border-b border-white/10">
                      <p className="text-white font-semibold truncate">
                        {currentUser.name}
                      </p>
                      <p className="text-xs text-slate-400 truncate">
                        {currentUser.email}
                      </p>
                    </div>

                    <button
                      onClick={() => setShowProfileMenu(false)}
                      className="w-full flex items-center gap-3 px-3 py-3 mt-2 rounded-xl text-sm text-slate-300 hover:bg-white/5"
                    >
                      <User size={16} /> My Profile
                    </button>

                    <button
                      onClick={() => setShowProfileMenu(false)}
                      className="w-full flex items-center gap-3 px-3 py-3 rounded-xl text-sm text-slate-300 hover:bg-white/5"
                    >
                      <Settings size={16} /> Settings
                    </button>

                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-3 px-3 py-3 rounded-xl text-sm text-red-400 hover:bg-red-500/10"
                    >
                      <LogOut size={16} /> Logout
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* MOBILE MENU BUTTON */}
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="xl:hidden w-10 h-10 flex items-center justify-center rounded-full border border-white/10 bg-slate-950/80 text-white hover:text-cyan-400 transition"
              aria-label="Toggle menu"
            >
              {isMenuOpen ? <X size={21} /> : <Menu size={21} />}
            </button>
          </div>
        </div>

        {/* MOBILE / TABLET MENU */}
        <AnimatePresence>
          {isMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -25, rotateX: -12, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, rotateX: -8, scale: 0.96 }}
              transition={{
                type: "spring",
                stiffness: 180,
                damping: 20,
              }}
              style={{ transformPerspective: 1200 }}
              className="
                xl:hidden relative isolate overflow-hidden
                max-w-[1450px] mx-auto mt-4
                rounded-[28px] p-4 sm:p-6
                border border-cyan-300/20
                bg-[#071326]/95
                backdrop-blur-3xl
                shadow-[0_25px_70px_rgba(0,0,0,0.65)]
              "
            >
              {/* BACKGROUND 3D LIGHTS */}
              <div className="absolute inset-0 -z-10 overflow-hidden pointer-events-none">
                <div className="absolute -top-24 -left-20 w-64 h-64 rounded-full bg-blue-500/20 blur-[85px]" />
                <div className="absolute -bottom-24 -right-16 w-64 h-64 rounded-full bg-purple-500/20 blur-[85px]" />
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-52 h-52 rounded-full bg-cyan-400/10 blur-[80px]" />
              </div>

              {/* MENU HEADER */}
              <div className="relative flex items-center justify-between gap-3 mb-5">

                <div className="flex items-center gap-3 min-w-0">
                  <div className="
                    w-11 h-11 shrink-0 rounded-2xl
                    flex items-center justify-center
                    bg-gradient-to-br from-cyan-400 via-blue-500 to-indigo-600
                    shadow-[0_7px_0_#12366e,0_12px_25px_rgba(0,145,255,0.3)]
                    border border-white/20
                  ">
                    <Globe size={23} className="text-white" />
                  </div>

                  <div className="min-w-0">
                    <h3 className="text-sm sm:text-base font-black text-white tracking-wide">
                      Fluentia Navigation
                    </h3>
                    <p className="text-[10px] sm:text-xs text-cyan-300/70 tracking-wider uppercase">
                      Explore your learning world
                    </p>
                  </div>
                </div>

                <span className="
                  shrink-0 px-3 py-1.5 rounded-full
                  bg-cyan-400/10 border border-cyan-300/20
                  text-[9px] sm:text-[10px] font-bold
                  tracking-widest text-cyan-300
                ">
                  3D MENU
                </span>
              </div>

              {/* 3D NAVIGATION CARDS */}
              <nav className="relative grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">

                {[
                  {
                    label: "Home",
                    subtitle: "Discover Fluentia",
                    href: "#home",
                    icon: Home,
                    color: "from-blue-500 to-cyan-400",
                    shadow: "shadow-blue-500/20",
                  },
                  {
                    label: "Languages",
                    subtitle: "Explore languages",
                    href: "#languages",
                    icon: Languages,
                    color: "from-indigo-500 to-purple-500",
                    shadow: "shadow-purple-500/20",
                  },
                  {
                    label: "AI Tutor",
                    subtitle: "Meet your AI tutor",
                    href: "#ai-tutor",
                    icon: Bot,
                    color: "from-cyan-400 to-teal-500",
                    shadow: "shadow-cyan-500/20",
                  },
                  {
                    label: "Progress",
                    subtitle: "Track your journey",
                    href: "#progress",
                    icon: ChartNoAxesColumnIncreasing,
                    color: "from-orange-400 to-pink-500",
                    shadow: "shadow-orange-500/20",
                  },
                ].map((item, index) => {
                  const Icon = item.icon;

                  return (
                    <motion.a
                      key={item.label}
                      href={item.href}
                      initial={{ opacity: 0, y: 18 }}
                      animate={{
                        opacity: 1,
                        y: 0,
                        transition: {
                          delay: index * 0.06,
                        },
                      }}
                      whileHover={{
                        y: -6,
                        scale: 1.025,
                      }}
                      whileTap={{
                        scale: 0.95,
                        y: 2,
                      }}
                      onClick={() => setIsMenuOpen(false)}
                      className="
                        group relative min-w-0
                        flex flex-col items-start
                        p-3 sm:p-4
                        rounded-[22px]
                        border border-white/10
                        bg-gradient-to-br from-white/[0.10] to-white/[0.025]
                        backdrop-blur-xl
                        shadow-[0_7px_0_rgba(0,0,0,0.35),0_12px_25px_rgba(0,0,0,0.25)]
                        hover:border-cyan-300/40
                        transition-colors duration-300
                      "
                    >
                      {/* CARD LIGHT */}
                      <div className="
                        absolute top-0 right-0
                        w-20 h-20 rounded-full
                        bg-cyan-400/10 blur-2xl
                        pointer-events-none
                        group-hover:bg-cyan-400/20
                        transition
                      " />

                      {/* 3D ICON */}
                      <div className={`
                        relative w-11 h-11 sm:w-13 sm:h-13
                        rounded-2xl flex items-center justify-center
                        bg-gradient-to-br ${item.color}
                        border border-white/25
                        shadow-[0_5px_0_rgba(0,0,0,0.35),0_9px_18px_rgba(0,0,0,0.25)]
                        ${item.shadow}
                        group-hover:scale-110
                        group-hover:rotate-3
                        transition-all duration-300
                      `}>
                        <Icon
                          size={22}
                          strokeWidth={2.2}
                          className="text-white"
                        />
                      </div>

                      {/* TEXT */}
                      <div className="relative mt-4 min-w-0 w-full">
                        <p className="
                          text-sm sm:text-base
                          font-extrabold text-white
                          group-hover:text-cyan-300
                          transition-colors
                        ">
                          {item.label}
                        </p>

                        <p className="
                          mt-1 text-[10px] sm:text-xs
                          leading-relaxed text-slate-400
                        ">
                          {item.subtitle}
                        </p>
                      </div>

                      {/* ARROW */}
                      <div className="
                        absolute right-3 bottom-3
                        text-slate-500
                        group-hover:text-cyan-300
                        group-hover:translate-x-1
                        transition-all
                      ">
                        <ChevronRight size={16} />
                      </div>
                    </motion.a>
                  );
                })}

              </nav>

              {/* BOTTOM ACTION */}
              <motion.button
                type="button"
                whileHover={{ scale: 1.015, y: -2 }}
                whileTap={{ scale: 0.97 }}
                className="
                  relative w-full mt-5
                  flex items-center justify-center gap-3
                  py-3.5 px-4 rounded-2xl
                  bg-gradient-to-r from-cyan-500 via-blue-600 to-indigo-600
                  border border-white/20
                  text-white font-bold text-sm
                  shadow-[0_6px_0_#12366e,0_12px_25px_rgba(0,100,255,0.25)]
                  hover:brightness-110
                  transition-all duration-300
                  block sm:hidden
                "
              >
                <Moon size={19} />
                Theme
                <ChevronRight size={17} />
              </motion.button>

              {/* FOOTER */}
              <div className="
                flex items-center justify-center gap-2
                mt-5 pt-4
                border-t border-white/[0.08]
              ">
                <Sparkles size={13} className="text-cyan-400" />
                <span className="text-[9px] sm:text-[10px] text-slate-500 tracking-[0.18em] uppercase">
                  Languages connect · Fluentia
                </span>
              </div>

            </motion.div>
          )}
        </AnimatePresence>
      </header>


      {/* ================= ABOUT FLUENTIA ================= */}
      <AnimatePresence>
        {showAbout && (
          <motion.main
            key="about-fluentia"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.35 }}
            className="pt-20"
          >
            <section className="relative py-20 lg:py-28 min-h-[calc(100vh-5rem)]">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="max-w-4xl mx-auto text-center">
                  <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-blue-400/20 bg-blue-500/10 text-sm text-blue-300">
                    <Info size={16} />
                    About Fluentia
                  </div>

                  <h2 className="mt-7 text-5xl sm:text-6xl lg:text-7xl font-black tracking-tight leading-[0.95]">
                    Learn languages.
                    <br />
                    <span className="bg-gradient-to-r from-blue-400 via-purple-400 to-cyan-400 bg-clip-text text-transparent">
                      Connect with the world.
                    </span>
                  </h2>

                  <p className="mt-7 text-lg leading-8 text-slate-400 max-w-3xl mx-auto">
                    Fluentia is a modern language-learning platform designed to help
                    you build practical communication skills through structured
                    lessons, listening practice, vocabulary and real-life conversations.
                  </p>

                  <div className="mt-9 flex flex-col sm:flex-row justify-center gap-4">
                    <button
                      type="button"
                      onClick={closeAbout}
                      className="px-6 py-4 rounded-2xl bg-white text-slate-950 font-bold hover:bg-slate-200 transition inline-flex items-center justify-center gap-3"
                    >
                      <ChevronLeft size={18} />
                      Back to Fluentia
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setShowAbout(false);
                        setTimeout(() => {
                          document.getElementById("languages")?.scrollIntoView({ behavior: "smooth" });
                        }, 150);
                      }}
                      className="px-6 py-4 rounded-2xl bg-gradient-to-r from-blue-600 to-purple-600 font-bold hover:scale-[1.02] transition inline-flex items-center justify-center gap-3"
                    >
                      Explore languages
                      <ArrowRight size={18} />
                    </button>
                  </div>
                </div>

                <div className="mt-20 grid md:grid-cols-2 lg:grid-cols-4 gap-5">
                  {[
                    [Languages, "4 Languages", "English (US), French, Spanish and Chinese."],
                    [BookOpen, "Structured Learning", "Lessons organized around levels and practical skills."],
                    [MessageCircle, "Real Communication", "Practice useful language for everyday situations."],
                    [Trophy, "Progress & Goals", "Build consistency with objectives, progress and achievements."],
                  ].map(([Icon, title, description], index) => (
                    <motion.div
                      key={title}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.08 }}
                      whileHover={{ y: -6 }}
                      className="p-6 rounded-3xl border border-white/10 bg-white/[0.04] hover:bg-white/[0.07] transition"
                    >
                      <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center text-blue-400">
                        <Icon size={22} />
                      </div>
                      <h3 className="font-bold text-lg mt-6">{title}</h3>
                      <p className="text-sm text-slate-500 leading-6 mt-3">{description}</p>
                    </motion.div>
                  ))}
                </div>

                <div className="mt-20 grid lg:grid-cols-2 gap-6">
                  <div className="rounded-[2rem] border border-white/10 bg-gradient-to-br from-blue-500/10 to-purple-500/10 p-7 sm:p-9">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-2xl bg-blue-500/15 flex items-center justify-center text-blue-400">
                        <Globe2 size={22} />
                      </div>
                      <h3 className="text-2xl font-bold">Built for global communication</h3>
                    </div>
                    <p className="mt-5 text-slate-400 leading-7">
                      Fluentia focuses on helping learners move beyond memorization.
                      The goal is to understand, speak, listen and use a language naturally
                      in real situations.
                    </p>
                  </div>

                  <div className="rounded-[2rem] border border-white/10 bg-white/[0.04] p-7 sm:p-9">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-2xl bg-purple-500/15 flex items-center justify-center text-purple-400">
                        <Sparkles size={22} />
                      </div>
                      <h3 className="text-2xl font-bold">A learning experience that grows with you</h3>
                    </div>
                    <p className="mt-5 text-slate-400 leading-7">
                      Start at your current level, practice regularly and gradually build
                      confidence from beginner foundations to advanced communication.
                    </p>
                  </div>
                </div>

                <div className="mt-8 rounded-[2rem] border border-white/10 bg-slate-900/60 p-7 sm:p-10">
                  <div className="grid sm:grid-cols-3 gap-8 text-center">
                    <div><p className="text-4xl font-black">4</p><p className="text-sm text-slate-500 mt-2">Languages</p></div>
                    <div><p className="text-4xl font-black">550+</p><p className="text-sm text-slate-500 mt-2">Lessons</p></div>
                    <div><p className="text-4xl font-black">A1–C2</p><p className="text-sm text-slate-500 mt-2">CEFR levels</p></div>
                  </div>
                </div>
              </div>
            </section>
          </motion.main>
        )}
      </AnimatePresence>


      {/* ================= HERO ================= */}
      {!showAbout && (
        <main>
          {!showLesson && !showExercises && (
            <>
              <section id="home" className="relative isolate overflow-hidden pt-20 pb-16 lg:pt-28 lg:pb-24">

                {/* ================= 3D BACKGROUND ================= */}
                <div className="absolute inset-0 z-0 pointer-events-none"
                  style={{
                    backgroundImage:
                      "url('http://localhost:5000/uploads/Illustration3D/bg_1.JFIF')",
                    backgroundSize: "cover",
                    backgroundPosition: "center center",
                    backgroundRepeat: "no-repeat",
                  }}
                />

                {/* DARK OVERLAY */}
                <div className="absolute inset-0 z-[1] pointer-events-none bg-gradient-to-t from-transparent via-transparent to-[rgb(2_6_23)]" />
                <div className="absolute inset-0 z-[1] pointer-events-none bg-gradient-to-r from-[#050b25]/75 via-[#050b25]/25 to-[#050b25]/60" />
                <div className="absolute inset-0 z-[1] pointer-events-none bg-gradient-to-b from-transparent via-transparent to-[rgb(2_6_23)]" />

                {/* BACKGROUND OVERLAY */}
                <div className="absolute inset-0 -z-20 bg-[#050b25]/55" />
                <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#050b25]/85 via-[#050b25]/40 to-[#050b25]/65" />
                <div className="absolute inset-0 -z-10 bg-gradient-to-b from-[#050b25]/20 via-transparent to-[#050b25]/90" />

                {/* LIGHT EFFECTS */}
                <div className="absolute top-20 left-10 w-80 h-80 bg-purple-600/20 blur-[130px] rounded-full pointer-events-none" />
                <div className="absolute bottom-20 right-10 w-96 h-96 bg-blue-500/20 blur-[130px] rounded-full pointer-events-none" />

                <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                  <div className="grid lg:grid-cols-2 gap-14 items-center">
                    {/* Hero text */}
                    <motion.div
                      initial={{ opacity: 0, y: 30 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.7 }}
                    >
                      <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-white/10 bg-white/5 text-sm text-slate-300 mb-7">
                        <Sparkles size={15} className="text-yellow-400" />
                        <span>Learn languages. Connect with the world.</span>
                      </div>

                      <h2 className="text-5xl sm:text-6xl lg:text-7xl font-black tracking-tight leading-[0.95]">
                        Your language.
                        <br />

                        <span className="bg-gradient-to-r from-blue-400 via-purple-400 to-cyan-400 bg-clip-text text-transparent">
                          Your world.
                        </span>
                      </h2>

                      <p className="mt-7 max-w-xl text-lg leading-8 text-slate-400">
                        Learn English, French, Spanish and Chinese with Fluentia.
                        Build real communication skills through interactive lessons,
                        listening practice and conversations.
                      </p>

                      <div className="mt-9 flex flex-col sm:flex-row gap-4">
                        <button
                          onClick={() =>
                            document
                              .getElementById("languages")
                              ?.scrollIntoView({ behavior: "smooth" })
                          }
                          className="group px-6 py-4 rounded-2xl bg-gradient-to-r from-blue-600 to-purple-600 font-semibold flex items-center justify-center gap-3 hover:scale-[1.02] transition shadow-xl shadow-blue-600/20"
                        >
                          Start learning

                          <ArrowRight
                            size={19}
                            className="group-hover:translate-x-1 transition"
                          />
                        </button>

                        <button
                          type="button"
                          onClick={openAbout}
                          className="px-6 py-4 rounded-2xl border border-white/10 bg-white/5 hover:bg-white/10 transition flex items-center justify-center gap-3"
                        >
                          <Play size={18} fill="currentColor" />
                          Explore Fluentia
                        </button>
                      </div>

                      {/* Stats */}
                      <div className="mt-10 flex flex-wrap gap-8">
                        <div>
                          <p className="text-2xl font-bold">4</p>
                          <p className="text-sm text-slate-500">Languages</p>
                        </div>

                        <div>
                          <p className="text-2xl font-bold">550+</p>
                          <p className="text-sm text-slate-500">Lessons</p>
                        </div>

                        <div>
                          <p className="text-2xl font-bold">A1–C2</p>
                          <p className="text-sm text-slate-500">CEFR levels</p>
                        </div>
                      </div>
                    </motion.div>

                    {/* Hero visual / Authentication */}
                    <AnimatePresence mode="wait">
                      {!authMode ? (
                        <motion.div
                          key="hero-preview"
                          initial={{ opacity: 0, y: 30, scale: 0.94 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.96, y: -15 }}
                          transition={{ duration: 0.55, ease: "easeOut" }}
                          className="relative w-full max-w-xl mx-auto px-3 sm:px-5"
                        >
                          <div className="relative min-h-[540px] flex items-center justify-center">

                            {/* Ambient glow */}
                            <div className="absolute w-80 h-80 bg-blue-500/20 blur-[110px] rounded-full" />
                            <div className="absolute top-10 right-10 w-48 h-48 bg-purple-500/20 blur-[90px] rounded-full" />

                            {/* Main dashboard */}
                            <div className="relative z-10 w-full max-w-[440px] rounded-[2.5rem] border border-white/15 bg-white/[0.06] backdrop-blur-xl p-6 sm:p-7 shadow-[0_30px_100px_rgba(0,0,0,0.5)]">
                              <div
                                key="hero-preview"
                                initial={{ opacity: 0, scale: 0.9, y: 25 }}
                                animate={{ opacity: 1, scale: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.95 }}
                                transition={{ duration: 0.6 }}
                                className="relative w-full max-w-xl mx-auto"
                              >
                                <div className="relative min-h-[370px] flex flex-col items-center justify-center">

                                  {/* Background glow */}
                                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[350px] h-[350px] bg-blue-600/20 blur-[110px] rounded-full" />

                                  {/* Orbital rings */}
                                  <motion.div
                                    animate={{ rotate: 360 }}
                                    transition={{ duration: 35, repeat: Infinity, ease: "linear" }}
                                    className="absolute w-[300px] h-[300px] rounded-full border-2 border-blue-400/20"
                                  />

                                  <motion.div
                                    animate={{ rotate: -360 }}
                                    transition={{ duration: 45, repeat: Infinity, ease: "linear" }}
                                    className="absolute w-[400px] h-[400px] rounded-full border-2 border-purple-400/10"
                                  />

                                  {/* Main portal */}
                                  <div className="relative z-10 w-48 h-48 sm:w-72 sm:h-72 rounded-full flex items-center justify-center">

                                    <div className="absolute inset-0 rounded-full bg-gradient-to-br from-cyan-400/20 via-blue-600/30 to-purple-600/30 blur-xl" />

                                    <div className="relative w-full h-full rounded-full border border-white/20 bg-gradient-to-br from-blue-500/20 via-slate-950/90 to-purple-600/30 backdrop-blur-2xl shadow-[0_0_80px_rgba(59,130,246,0.25)] flex flex-col items-center justify-center">

                                      <motion.div
                                        animate={{ y: [0, -10, 0], rotate: [0, 5, 0] }}
                                        transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
                                        className="w-16 h-16 rounded-[1rem] bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center shadow-[0_0_45px_rgba(34,211,238,0.35)]"
                                      >
                                        <Languages size={28} className="text-white" />
                                      </motion.div>

                                      <h3 className="text-2xl font-black mt-5 tracking-tight">
                                        Fluentia
                                      </h3>

                                      <p className="text-xs text-cyan-300 tracking-[0.25em] uppercase mt-2">
                                        Languages connect
                                      </p>
                                    </div>
                                  </div>

                                  {/* Floating language cards */}
                                  <div
                                    animate={{ y: [0, -10, 0] }}
                                    transition={{ duration: 3.5, repeat: Infinity }}
                                    className="absolute top-0 right-0 sm:right-5 z-20 rounded-2xl border border-white/15 bg-slate-950/85 backdrop-blur-xl p-3 shadow-xl"
                                  >
                                    <div className="flex items-center gap-3">
                                      <span className="text-3xl">🇺🇸</span>
                                      <div>
                                        <p className="text-sm font-bold">English</p>
                                        <p className="text-[10px] text-cyan-400">A1 – C2</p>
                                      </div>
                                    </div>
                                  </div>

                                  <div
                                    animate={{ y: [0, 9, 0] }}
                                    transition={{ duration: 4, repeat: Infinity }}
                                    className="absolute top-20 left-0 sm:-left-3 z-20 rounded-2xl border border-white/15 bg-slate-950/85 backdrop-blur-xl p-3 shadow-xl"
                                  >
                                    <div className="flex items-center gap-3">
                                      <span className="text-3xl">🇫🇷</span>
                                      <div>
                                        <p className="text-sm font-bold">French</p>
                                        <p className="text-[10px] text-purple-400">A1 – C2</p>
                                      </div>
                                    </div>
                                  </div>

                                  <div
                                    animate={{ y: [0, -8, 0] }}
                                    transition={{ duration: 4.5, repeat: Infinity }}
                                    className="absolute bottom-44 right-0 sm:right-0 z-20 rounded-2xl border border-white/15 bg-slate-950/85 backdrop-blur-xl p-3 shadow-xl"
                                  >
                                    <div className="flex items-center gap-3">
                                      <span className="text-3xl">🇨🇳</span>
                                      <div>
                                        <p className="text-sm font-bold">Chinese</p>
                                        <p className="text-[10px] text-cyan-400">HSK 1 – 6</p>
                                      </div>
                                    </div>
                                  </div>

                                  <div
                                    animate={{ y: [0, 8, 0] }}
                                    transition={{ duration: 3.8, repeat: Infinity }}
                                    className="absolute bottom-16 left-0 sm:left-3 z-20 rounded-2xl border border-white/15 bg-slate-950/85 backdrop-blur-xl p-3 shadow-xl"
                                  >
                                    <div className="flex items-center gap-3">
                                      <span className="text-3xl">🇪🇸</span>
                                      <div>
                                        <p className="text-sm font-bold">Spanish</p>
                                        <p className="text-[10px] text-purple-400">A1 – C2</p>
                                      </div>
                                    </div>
                                  </div>

                                  {/* AI indicator */}
                                  <motion.div
                                    animate={{ scale: [1, 1.04, 1] }}
                                    transition={{ duration: 3, repeat: Infinity }}
                                    className="relative z-20 mt-10 flex items-center gap-2 px-4 py-2 rounded-full border border-purple-400/20 bg-purple-500/10 backdrop-blur-xl"
                                  >
                                    <Sparkles size={15} className="text-purple-400" />
                                    <span className="text-xs font-semibold text-purple-200">
                                      AI-powered language learning
                                    </span>
                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                                  </motion.div>

                                </div>

                                {/* Login action */}
                                <div className="flex items-center justify-center">
                                  <div className="relative z-20 w-full max-w-xs mt-6">

                                    <button
                                      type="button"
                                      onClick={() => {
                                        if (!currentUser) {
                                          openAuth("login");
                                        }
                                      }}
                                      className={`group w-full relative overflow-hidden rounded-2xl p-[1px] transition-all duration-300 ${
                                        currentUser
                                          ? "bg-gradient-to-r from-emerald-400 via-cyan-400 to-blue-500 shadow-[0_10px_35px_rgba(16,185,129,0.2)] cursor-default"
                                          : "bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-500 shadow-[0_10px_35px_rgba(59,130,246,0.3)] hover:shadow-[0_10px_45px_rgba(59,130,246,0.5)] hover:-translate-y-1"
                                      }`}
                                    >
                                      <span className="flex items-center justify-center gap-3 rounded-2xl bg-slate-950 px-6 py-4 text-white font-bold">

                                        {currentUser ? (
                                          <>
                                            <CheckCircle2
                                              size={20}
                                              className="text-emerald-400"
                                            />

                                            <span>Compte connecté</span>

                                            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                                          </>
                                        ) : (
                                          <>
                                            <LogIn
                                              size={19}
                                              className="text-cyan-300"
                                            />

                                            <span>Access your account</span>

                                            <ArrowRight
                                              size={18}
                                              className="group-hover:translate-x-1 transition-transform"
                                            />
                                          </>
                                        )}

                                      </span>
                                    </button>

                                    {!currentUser && (
                                      <p className="text-center text-xs text-slate-400 mt-4">
                                        New here?{" "}
                                        <button
                                          type="button"
                                          onClick={() => openAuth("signup")}
                                          className="text-cyan-400 hover:text-cyan-300 font-semibold"
                                        >
                                          Create an account
                                        </button>
                                      </p>
                                    )}

                                    {currentUser && (
                                      <p className="text-center text-xs text-emerald-400/80 mt-4">
                                        Welcome, {currentUser.name}!
                                      </p>
                                    )}

                                  </div>
                                </div>
                              </div>
                            </div>

                          </div>
                        </motion.div>
                      //   <motion.div
                      //   key="hero-preview"
                      //   initial={{ opacity: 0, scale: 0.9, y: 25 }}
                      //   animate={{ opacity: 1, scale: 1, y: 0 }}
                      //   exit={{ opacity: 0, scale: 0.95 }}
                      //   transition={{ duration: 0.6 }}
                      //   className="relative w-full max-w-xl mx-auto"
                      // >
                      //   <div className="relative min-h-[570px] flex flex-col items-center justify-center">

                      //     {/* Background glow */}
                      //     <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[350px] h-[350px] bg-blue-600/20 blur-[110px] rounded-full" />

                      //     {/* Orbital rings */}
                      //     <motion.div
                      //       animate={{ rotate: 360 }}
                      //       transition={{ duration: 35, repeat: Infinity, ease: "linear" }}
                      //       className="absolute w-[370px] h-[370px] rounded-full border border-blue-400/20"
                      //     />

                      //     <motion.div
                      //       animate={{ rotate: -360 }}
                      //       transition={{ duration: 45, repeat: Infinity, ease: "linear" }}
                      //       className="absolute w-[460px] h-[460px] rounded-full border border-purple-400/10"
                      //     />

                      //     {/* Main portal */}
                      //     <div className="relative z-10 w-64 h-64 sm:w-72 sm:h-72 rounded-full flex items-center justify-center">

                      //       <div className="absolute inset-0 rounded-full bg-gradient-to-br from-cyan-400/20 via-blue-600/30 to-purple-600/30 blur-xl" />

                      //       <div className="relative w-full h-full rounded-full border border-white/20 bg-gradient-to-br from-blue-500/20 via-slate-950/90 to-purple-600/30 backdrop-blur-2xl shadow-[0_0_80px_rgba(59,130,246,0.25)] flex flex-col items-center justify-center">

                      //         <motion.div
                      //           animate={{ y: [0, -10, 0], rotate: [0, 5, 0] }}
                      //           transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
                      //           className="w-24 h-24 rounded-[2rem] bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center shadow-[0_0_45px_rgba(34,211,238,0.35)]"
                      //         >
                      //           <Languages size={48} className="text-white" />
                      //         </motion.div>

                      //         <h3 className="text-3xl font-black mt-5 tracking-tight">
                      //           Fluentia
                      //         </h3>

                      //         <p className="text-xs text-cyan-300 tracking-[0.25em] uppercase mt-2">
                      //           Languages connect
                      //         </p>
                      //       </div>
                      //     </div>

                      //     {/* Floating language cards */}
                      //     <motion.div
                      //       animate={{ y: [0, -10, 0] }}
                      //       transition={{ duration: 3.5, repeat: Infinity }}
                      //       className="absolute top-12 right-0 sm:right-5 z-20 rounded-2xl border border-white/15 bg-slate-950/85 backdrop-blur-xl p-3 shadow-xl"
                      //     >
                      //       <div className="flex items-center gap-3">
                      //         <span className="text-3xl">🇺🇸</span>
                      //         <div>
                      //           <p className="text-sm font-bold">English</p>
                      //           <p className="text-[10px] text-cyan-400">A1 – C2</p>
                      //         </div>
                      //       </div>
                      //     </motion.div>

                      //     <motion.div
                      //       animate={{ y: [0, 9, 0] }}
                      //       transition={{ duration: 4, repeat: Infinity }}
                      //       className="absolute top-36 left-0 sm:-left-3 z-20 rounded-2xl border border-white/15 bg-slate-950/85 backdrop-blur-xl p-3 shadow-xl"
                      //     >
                      //       <div className="flex items-center gap-3">
                      //         <span className="text-3xl">🇫🇷</span>
                      //         <div>
                      //           <p className="text-sm font-bold">French</p>
                      //           <p className="text-[10px] text-purple-400">A1 – C2</p>
                      //         </div>
                      //       </div>
                      //     </motion.div>

                      //     <motion.div
                      //       animate={{ y: [0, -8, 0] }}
                      //       transition={{ duration: 4.5, repeat: Infinity }}
                      //       className="absolute bottom-36 right-0 sm:right-0 z-20 rounded-2xl border border-white/15 bg-slate-950/85 backdrop-blur-xl p-3 shadow-xl"
                      //     >
                      //       <div className="flex items-center gap-3">
                      //         <span className="text-3xl">🇨🇳</span>
                      //         <div>
                      //           <p className="text-sm font-bold">Chinese</p>
                      //           <p className="text-[10px] text-cyan-400">HSK 1 – 6</p>
                      //         </div>
                      //       </div>
                      //     </motion.div>

                      //     <motion.div
                      //       animate={{ y: [0, 8, 0] }}
                      //       transition={{ duration: 3.8, repeat: Infinity }}
                      //       className="absolute bottom-24 left-0 sm:left-3 z-20 rounded-2xl border border-white/15 bg-slate-950/85 backdrop-blur-xl p-3 shadow-xl"
                      //     >
                      //       <div className="flex items-center gap-3">
                      //         <span className="text-3xl">🇪🇸</span>
                      //         <div>
                      //           <p className="text-sm font-bold">Spanish</p>
                      //           <p className="text-[10px] text-purple-400">A1 – C2</p>
                      //         </div>
                      //       </div>
                      //     </motion.div>

                      //     {/* AI indicator */}
                      //     <motion.div
                      //       animate={{ scale: [1, 1.04, 1] }}
                      //       transition={{ duration: 3, repeat: Infinity }}
                      //       className="relative z-20 mt-10 flex items-center gap-2 px-4 py-2 rounded-full border border-purple-400/20 bg-purple-500/10 backdrop-blur-xl"
                      //     >
                      //       <Sparkles size={15} className="text-purple-400" />
                      //       <span className="text-xs font-semibold text-purple-200">
                      //         AI-powered language learning
                      //       </span>
                      //       <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                      //     </motion.div>

                      //     {/* Login action */}
                      //     <div className="relative z-20 w-full max-w-xs mt-6">
                      //       <button
                      //         type="button"
                      //         onClick={() => openAuth("login")}
                      //         className="group w-full relative overflow-hidden rounded-2xl p-[1px] bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-500 shadow-[0_10px_35px_rgba(59,130,246,0.3)] hover:shadow-[0_10px_45px_rgba(59,130,246,0.5)] transition-all duration-300 hover:-translate-y-1"
                      //       >
                      //         <span className="flex items-center justify-center gap-3 rounded-2xl bg-slate-950 px-6 py-4 text-white font-bold">
                      //           <LogIn size={19} className="text-cyan-300" />
                      //           Login to Fluentia
                      //           <ArrowRight
                      //             size={18}
                      //             className="group-hover:translate-x-1 transition-transform"
                      //           />
                      //         </span>
                      //       </button>

                      //       <p className="text-center text-xs text-slate-400 mt-4">
                      //         New here?{" "}
                      //         <button
                      //           type="button"
                      //           onClick={() => openAuth("signup")}
                      //           className="text-cyan-400 hover:text-cyan-300 font-semibold"
                      //         >
                      //           Create an account
                      //         </button>
                      //       </p>
                      //     </div>

                      //   </div>
                      // </motion.div>
                      ) : (
                        <motion.div
                          key={authMode}
                          initial={{ opacity: 0, x: 35, scale: 0.97 }}
                          animate={{ opacity: 1, x: 0, scale: 1 }}
                          exit={{ opacity: 0, x: -35, scale: 0.97 }}
                          transition={{ duration: 0.35 }}
                          className="relative max-w-lg mx-auto w-full"
                        >
                          <div className="max-w-[440px] rounded-[2rem] border border-white/10 bg-white/[0.07] backdrop-blur-2xl p-6 sm:p-8 shadow-[0_25px_80px_rgba(0,0,0,0.45)]">
                            <div className="flex items-start justify-between mb-7">
                              <div>
                                <div className="inline-flex items-center gap-2 text-blue-400 text-xs font-semibold uppercase tracking-[0.2em]">
                                  <Languages size={15} />
                                  Fluentia
                                </div>
                                <h3 className="text-3xl font-black mt-3">
                                  {authMode === "login"
                                    ? "Welcome back"
                                    : "Create your account"}
                                </h3>
                                <p className="text-sm text-slate-400 mt-2">
                                  {authMode === "login"
                                    ? "Continue your language learning journey."
                                    : "Start learning English, French, Spanish or Chinese."}
                                </p>
                              </div>

                              <button
                                type="button"
                                onClick={closeAuth}
                                className="p-2 rounded-xl bg-white/5 border border-white/10 text-slate-400 hover:text-white hover:bg-white/10 transition"
                                aria-label="Close authentication form"
                              >
                                <X size={18} />
                              </button>
                            </div>

                            <form
                              // onSubmit={(e) => e.preventDefault()}
                              onSubmit={handleAuthSubmit}
                              className="space-y-4"
                            >
                              {authMode === "signup" && (
                                <label className="block">
                                  <span className="text-xs font-medium text-slate-400 mb-2 block">
                                    Full name
                                  </span>
                                  <div className="relative">
                                    <User
                                      size={17}
                                      className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
                                    />
                                    <input
                                      type="text"
                                      autoComplete="name"
                                      placeholder="Your full name"
                                      value={authForm.name}
                                      onChange={(e) =>
                                        setAuthForm((prev) => ({
                                          ...prev,
                                          name: e.target.value,
                                        }))
                                      }
                                      className="w-full pl-11 pr-4 py-3.5 rounded-xl bg-slate-950/70 border border-white/10 text-white placeholder:text-slate-600 outline-none focus:border-blue-500/60 focus:ring-2 focus:ring-blue-500/10 transition"
                                    />
                                  </div>
                                </label>
                              )}

                              <label className="block">
                                <span className="text-xs font-medium text-slate-400 mb-2 block">
                                  Email address
                                </span>
                                <div className="relative">
                                  <Mail
                                    size={17}
                                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
                                  />
                                  <input
                                    type="email"
                                    autoComplete="email"
                                    placeholder="you@example.com"
                                    value={authForm.email}
                                    onChange={(e) =>
                                      setAuthForm((prev) => ({
                                        ...prev,
                                        email: e.target.value,
                                      }))
                                    }
                                    className="w-full pl-11 pr-4 py-3.5 rounded-xl bg-slate-950/70 border border-white/10 text-white placeholder:text-slate-600 outline-none focus:border-blue-500/60 focus:ring-2 focus:ring-blue-500/10 transition"
                                  />
                                </div>
                              </label>

                              <label className="block">
                                <span className="text-xs font-medium text-slate-400 mb-2 block">
                                  Password
                                </span>
                                <div className="relative">
                                  <Lock
                                    size={17}
                                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
                                  />
                                  <input
                                    type={showPassword ? "text" : "password"}
                                    autoComplete={
                                      authMode === "login"
                                        ? "current-password"
                                        : "new-password"
                                    }
                                    placeholder="••••••••"
                                    value={authForm.password}
                                    onChange={(e) =>
                                      setAuthForm((prev) => ({
                                        ...prev,
                                        password: e.target.value,
                                      }))
                                    }
                                    className="w-full pl-11 pr-12 py-3.5 rounded-xl bg-slate-950/70 border border-white/10 text-white placeholder:text-slate-600 outline-none focus:border-blue-500/60 focus:ring-2 focus:ring-blue-500/10 transition"
                                  />
                                  <button
                                    type="button"
                                    onClick={() => setShowPassword((prev) => !prev)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-slate-500 hover:text-white transition"
                                    aria-label={
                                      showPassword
                                        ? "Hide password"
                                        : "Show password"
                                    }
                                  >
                                    {showPassword ? (
                                      <EyeOff size={17} />
                                    ) : (
                                      <Eye size={17} />
                                    )}
                                  </button>
                                </div>
                              </label>

                              {authMode === "signup" && (
                                <label className="block">
                                  <span className="text-xs font-medium text-slate-400 mb-2 block">
                                    Gender
                                  </span>

                                  <div className="grid grid-cols-2 gap-3">
                                    {/* Homme */}
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setAuthForm((prev) => ({
                                          ...prev,
                                          gender: "male",
                                        }))
                                      }
                                      className={`relative flex items-center justify-center gap-2 py-3.5 rounded-xl border transition ${
                                        authForm.gender === "male"
                                          ? "border-blue-500 bg-blue-500/10 text-white ring-2 ring-blue-500/20"
                                          : "border-white/10 bg-slate-950/70 text-slate-400 hover:bg-white/5 hover:text-white"
                                      }`}
                                    >
                                      <span className="text-xl">👨</span>
                                      <span className="text-sm font-medium">Male</span>

                                      {authForm.gender === "male" && (
                                        <CheckCircle2
                                          size={16}
                                          className="absolute right-3 text-blue-400"
                                        />
                                      )}
                                    </button>

                                    {/* Femme */}
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setAuthForm((prev) => ({
                                          ...prev,
                                          gender: "female",
                                        }))
                                      }
                                      className={`relative flex items-center justify-center gap-2 py-3.5 rounded-xl border transition ${
                                        authForm.gender === "female"
                                          ? "border-pink-500 bg-pink-500/10 text-white ring-2 ring-pink-500/20"
                                          : "border-white/10 bg-slate-950/70 text-slate-400 hover:bg-white/5 hover:text-white"
                                      }`}
                                    >
                                      <span className="text-xl">👩</span>
                                      <span className="text-sm font-medium">Female</span>

                                      {authForm.gender === "female" && (
                                        <CheckCircle2
                                          size={16}
                                          className="absolute right-3 text-pink-400"
                                        />
                                      )}
                                    </button>
                                  </div>
                                </label>
                              )}

                              {/* {authMode === "signup" && (
                                <label className="block">
                                  <span className="text-xs font-medium text-slate-400 mb-2 block">
                                    Confirm password
                                  </span>
                                  <div className="relative">
                                    <Lock
                                      size={17}
                                      className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
                                    />
                                    <input
                                      type={
                                        showConfirmPassword ? "text" : "password"
                                      }
                                      autoComplete="new-password"
                                      placeholder="••••••••"
                                      className="w-full pl-11 pr-12 py-3.5 rounded-xl bg-slate-950/70 border border-white/10 text-white placeholder:text-slate-600 outline-none focus:border-blue-500/60 focus:ring-2 focus:ring-blue-500/10 transition"
                                    />
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setShowConfirmPassword((prev) => !prev)
                                      }
                                      className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-slate-500 hover:text-white transition"
                                      aria-label={
                                        showConfirmPassword
                                          ? "Hide confirm password"
                                          : "Show confirm password"
                                      }
                                    >
                                      {showConfirmPassword ? (
                                        <EyeOff size={17} />
                                      ) : (
                                        <Eye size={17} />
                                      )}
                                    </button>
                                  </div>
                                </label>
                              )} */}

                              {authMode === "login" && (
                                <div className="flex items-center justify-between text-xs">
                                  <label className="flex items-center gap-2 text-slate-500 cursor-pointer">
                                    <input
                                      type="checkbox"
                                      checked={rememberMe}
                                      onChange={(e) =>
                                        setRememberMe(e.target.checked)
                                      }
                                      className="rounded border-white/20 bg-slate-900 text-blue-500 focus:ring-blue-500"
                                    />
                                    Remember me
                                  </label>
                                  <button
                                    type="button"
                                    className="text-blue-400 hover:text-blue-300 transition"
                                  >
                                    Forgot password?
                                  </button>
                                </div>
                              )}

                              {authMode === "signup" && (
                                <label className="flex items-start gap-2 text-xs text-slate-500 cursor-pointer">
                                  <input
                                    type="checkbox"
                                    checked={acceptTerms}
                                    onChange={(e) =>
                                      setAcceptTerms(e.target.checked)
                                    }
                                    className="mt-0.5 rounded border-white/20 bg-slate-900 text-blue-500 focus:ring-blue-500"
                                  />
                                  <span>
                                    I agree to the terms and privacy policy.
                                  </span>
                                </label>
                              )}

                              {authError && (
                                <div className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">
                                  {authError}
                                </div>
                              )}

                              {/* <button
                                type="submit"
                                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 text-white font-bold flex items-center justify-center gap-2 hover:scale-[1.01] transition shadow-lg shadow-blue-600/20"
                              >
                                {authMode === "login" ? "Log in" : "Create account"}
                                <ArrowRight size={17} />
                              </button> */}
                              <button
                                type="submit"
                                disabled={authLoading}
                                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 text-white font-bold flex items-center justify-center gap-2 hover:scale-[1.01] transition shadow-lg shadow-blue-600/20 disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:scale-100"
                              >
                                {authLoading
                                  ? authMode === "login"
                                    ? "Logging in..."
                                    : "Creating account..."
                                  : authMode === "login"
                                    ? "Log in"
                                    : "Create account"}

                                {!authLoading && <ArrowRight size={17} />}
                              </button>
                            </form>

                            <div className="relative my-6">
                              <div className="absolute inset-0 flex items-center">
                                <div className="w-full border-t border-white/10" />
                              </div>
                              <div className="relative flex justify-center">
                                <span className="px-3 bg-slate-950/60 text-xs text-slate-600">
                                  OR
                                </span>
                              </div>
                            </div>

                            <button
                              type="button"
                              className="w-full py-3.5 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-sm font-semibold transition"
                            >
                              Continue with Google
                            </button>

                            <p className="text-center text-sm text-slate-500 mt-6">
                              {authMode === "login"
                                ? "Don't have an account?"
                                : "Already have an account?"}{" "}
                              <button
                                type="button"
                                onClick={() =>
                                  setAuthMode(
                                    authMode === "login" ? "signup" : "login"
                                  )
                                }
                                className="text-blue-400 hover:text-blue-300 font-semibold transition"
                              >
                                {authMode === "login" ? "Sign up" : "Log in"}
                              </button>
                            </p>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>

                  </div>
                </div>
              </section>

              {/* ================= LANGUAGES ================= */}
              {!showLesson && !showExercises && (
                <section id="languages" className="py-20 border-t border-white/5">
                  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-10">
                      <div>
                        <p className="text-sm font-semibold text-blue-400 uppercase tracking-widest">
                          Choose your language
                        </p>

                        <h2 className="text-3xl sm:text-4xl font-bold mt-3">
                          What do you want to learn?
                        </h2>

                        <p className="text-slate-400 mt-3 max-w-xl">
                          Choose a language and start your journey at your own pace.
                        </p>
                      </div>

                      <div className="flex items-center gap-2 text-sm text-slate-500">
                        <Globe2 size={17} />
                        4 languages available
                      </div>
                    </div>

                    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
                      {languages.map((language, index) => (
                        <motion.div
                          key={language.id}
                          initial={{ opacity: 0, y: 20 }}
                          whileInView={{ opacity: 1, y: 0 }}
                          viewport={{ once: true }}
                          transition={{ delay: index * 0.08 }}
                          whileHover={{ y: -6 }}
                          className="group rounded-3xl border border-white/10 bg-white/[0.04] hover:bg-white/[0.07] backdrop-blur-xl p-5 transition"
                        >
                          <div className="flex items-start justify-between">
                            <div className="text-4xl">{language.flag}</div>

                            {/* <span
                              className={`w-10 h-10 rounded-xl bg-gradient-to-br ${language.accent} opacity-20 group-hover:opacity-100 transition`}
                            /> */}
                            <img
                              src={`http://localhost:5000/uploads/flags/${language.flagImage}`}
                              alt={`${language.name} flag`}
                              className="w-14 h-14 shadow-lg transition-transform duration-300 group-hover:scale-110"
                            />
                            {/* <img src={`http://localhost:5000/uploads/flags/flag_american.png`} className="w-14 h-14" alt=""/> */}
                          </div>

                          <h3 className="text-xl font-bold mt-6">
                            {language.name}
                          </h3>

                          <p className="text-sm text-slate-500 mt-1">
                            {language.nativeName}
                          </p>

                          <p className="text-sm text-slate-400 leading-6 mt-4 min-h-[72px]">
                            {language.description}
                          </p>

                          <div className="mt-5">
                            <div className="flex justify-between text-xs mb-2">
                              <span className="text-slate-500">Your progress</span>
                              <span className="text-slate-300">
                                {language.progress}%
                              </span>
                            </div>

                            <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                              <div
                                style={{ width: `${language.progress}%` }}
                                className={`h-full rounded-full bg-gradient-to-r ${language.accent}`}
                              />
                            </div>
                          </div>

                          <div className="mt-5 flex items-center justify-between text-xs text-slate-500">
                            <span>{language.lessons} lessons</span>
                            <span>{language.levels.length} levels</span>
                          </div>

                          <button
                            onClick={() => handleStart(language)}
                            className="mt-5 w-full py-3 rounded-xl bg-white/5 hover:bg-white text-slate-300 hover:text-slate-950 font-semibold transition flex items-center justify-center gap-2"
                          >
                            Start learning
                            <ArrowRight size={16} />
                          </button>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                </section>
              )}

              {/* ================= LEVELS ================= */}
              {showLevels && !showLesson && (
                <section id="language-levels" className="py-20 border-t border-white/5">
                  <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-10">
                      <div className="flex items-center justify-center text-5xl">
                        {/* {selectedLanguage.flag} */}
                        <img
                              src={`http://localhost:5000/uploads/flags/${selectedLanguage.flagImage}`}
                              alt={`${selectedLanguage.name} flag`}
                              className="w-14 h-14 shadow-lg transition-transform duration-300 group-hover:scale-110"
                            />
                      </div>

                      <h2 className="text-3xl sm:text-4xl font-bold mt-5">
                        Choose your {selectedLanguage.name} level
                      </h2>

                      <p className="text-slate-400 mt-3">
                        Start where you feel comfortable and progress step by step.
                      </p>
                    </div>

                    {/* <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                      {selectedLanguage.levels.map((level, index) => (
                        <motion.button
                          key={level}
                          initial={{ opacity: 0, scale: 0.95 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: index * 0.07 }}
                          whileHover={{ scale: 1.03 }}
                          className="text-left p-5 rounded-2xl border border-white/10 bg-white/[0.04] hover:bg-white/[0.08] transition"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-2xl font-black">{level}</span>

                            <ChevronRight
                              size={19}
                              className="text-slate-500"
                            />
                          </div>

                          <p className="text-sm text-slate-500 mt-3">
                            {index === 0
                              ? "Beginner"
                              : index === 1
                              ? "Elementary"
                              : index === 2
                              ? "Intermediate"
                              : index === 3
                              ? "Upper intermediate"
                              : index === 4
                              ? "Advanced"
                              : "Proficient"}
                          </p>
                        </motion.button>
                      ))}
                    </div> */}
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                      {selectedLanguage.levels.map((level, index) => {
                        const isActive = activeLevel === level;

                        return (
                          <motion.div
                            key={level}
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: index * 0.07 }}
                            className="relative"
                          >
                            {/* ================= LEVEL CARD ================= */}
                            <motion.button
                              type="button"
                              onClick={() =>
                                setActiveLevel(isActive ? null : level)
                              }
                              whileHover={{ scale: 1.02 }}
                              whileTap={{ scale: 0.98 }}
                              className={`
                                w-full text-left p-5 rounded-2xl
                                border transition-all duration-300
                                ${
                                  isActive
                                    ? "border-blue-400/40 bg-blue-500/[0.10] shadow-lg shadow-blue-500/10"
                                    : "border-white/10 bg-white/[0.04] hover:bg-white/[0.08]"
                                }
                              `}
                            >
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                  <div
                                    className={`
                                      w-11 h-11 rounded-xl
                                      flex items-center justify-center
                                      font-black text-lg
                                      transition
                                      ${
                                        isActive
                                          ? "bg-blue-500/20 text-blue-300"
                                          : "bg-white/5 text-white"
                                      }
                                    `}
                                  >
                                    {level.startsWith("HSK")
                                      ? level.replace("HSK ", "")
                                      : level}
                                  </div>

                                  <div>
                                    <span className="block text-sm font-semibold text-white">
                                      {index === 0
                                        ? "Beginner"
                                        : index === 1
                                        ? "Elementary"
                                        : index === 2
                                        ? "Intermediate"
                                        : index === 3
                                        ? "Upper intermediate"
                                        : index === 4
                                        ? "Advanced"
                                        : "Proficient"}
                                    </span>

                                    <span className="text-xs text-slate-500">
                                      {level}
                                    </span>
                                  </div>
                                </div>

                                <motion.div
                                  animate={{
                                    rotate: isActive ? 90 : 0,
                                  }}
                                  transition={{ duration: 0.2 }}
                                >
                                  <ChevronRight
                                    size={19}
                                    className={
                                      isActive
                                        ? "text-blue-400"
                                        : "text-slate-500"
                                    }
                                  />
                                </motion.div>
                              </div>
                            </motion.button>

                            {/* ================= SUB MENU ================= */}
                            <AnimatePresence initial={false}>
                              {isActive && (
                                <motion.div
                                  initial={{
                                    opacity: 0,
                                    height: 0,
                                    y: -8,
                                  }}
                                  animate={{
                                    opacity: 1,
                                    height: "auto",
                                    y: 0,
                                  }}
                                  exit={{
                                    opacity: 0,
                                    height: 0,
                                    y: -8,
                                  }}
                                  transition={{
                                    duration: 0.25,
                                    ease: "easeOut",
                                  }}
                                  className="overflow-hidden"
                                >
                                  <div className="mt-2 p-2 rounded-2xl border border-white/10 bg-slate-900/90 backdrop-blur-xl shadow-xl">

                                    {/* LEARNING */}
                                    <button
                                      type="button"
                                      onClick={() => openLearning()}
                                      className="w-full flex items-center gap-3 px-3 py-3 rounded-xl hover:bg-white/10 transition text-left group"
                                    >
                                      <div className="w-9 h-9 rounded-lg bg-blue-500/10 flex items-center justify-center">
                                        <BookOpen
                                          size={17}
                                          className="text-blue-400"
                                        />
                                      </div>

                                      <div className="flex-1">
                                        <p className="text-sm font-semibold text-white">
                                          Learning
                                        </p>

                                        <p className="text-[11px] text-slate-500">
                                          Learn {level} step by step
                                        </p>
                                      </div>

                                      <ChevronRight
                                        size={15}
                                        className="text-slate-600 group-hover:text-white transition"
                                      />
                                    </button>

                                    {/* EXERCISES */}
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setActiveLevel(level);
                                        openExercises("Vocabulary");
                                      }}
                                      className="w-full flex items-center gap-3 px-3 py-3 rounded-xl hover:bg-white/10 transition text-left group"
                                    >
                                      <div className="w-9 h-9 rounded-lg bg-purple-500/10 flex items-center justify-center">
                                        <Zap
                                          size={17}
                                          className="text-purple-400"
                                        />
                                      </div>

                                      <div className="flex-1">
                                        <p className="text-sm font-semibold text-white">
                                          Exercises
                                        </p>

                                        <p className="text-[11px] text-slate-500">
                                          Practice your {level} skills
                                        </p>
                                      </div>

                                      <ChevronRight
                                        size={15}
                                        className="text-slate-600 group-hover:text-white transition"
                                      />
                                    </button>

                                  </div>
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </motion.div>
                        );
                      })}
                    </div>

                    {activeLevel && (
                      <div className="mt-8">
                        <FluentiaProgramPanel
                          languageId={selectedLanguage.id}
                          activeLevel={activeLevel}
                          onOpenLesson={(lesson) => {
                            console.log("Selected Fluentia lesson:", lesson);

                            // La sélection du programme est fonctionnelle.
                            // La connexion au contenu pédagogique existant
                            // sera ajoutée dans l'étape suivante.
                          }}
                        />
                      </div>
                    )}
                  </div>
                </section>
              )}

              {/* ================= FLUENTIA AI TUTOR ================= */}
              <section id="ai-tutor" className="relative isolate overflow-hidden border-t border-white/10 min-h-screen">
                {/* ================= 3D BACKGROUND ================= */}

                <div className="absolute inset-0 z-0 pointer-events-none"
                  style={{
                    backgroundImage:
                      "url('http://localhost:5000/uploads/Illustration3D/Apprendre_avec_IA_futuriste.PNG')",
                    backgroundSize: "cover",
                    backgroundPosition: "center center",
                    backgroundRepeat: "no-repeat",
                  }}
                />

                {/* DARK OVERLAY */}

                <div className="absolute inset-0 z-[1] pointer-events-none bg-gradient-to-t from-transparent via-transparent to-[rgb(2_6_23)]" />

                <div className="absolute inset-0 z-[1] pointer-events-none bg-gradient-to-r from-[#050b25]/75 via-[#050b25]/25 to-[#050b25]/60" />

                <div className="absolute inset-0 z-[1] pointer-events-none bg-gradient-to-b from-transparent via-transparent to-[rgb(2_6_23)]" />

                {/* BACKGROUND OVERLAY */}
                <div className="absolute inset-0 -z-20 bg-[#050b25]/55" />

                <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#050b25]/85 via-[#050b25]/40 to-[#050b25]/65" />

                <div className="absolute inset-0 -z-10 bg-gradient-to-b from-[#050b25]/20 via-transparent to-[#050b25]/90" />

                {/* LIGHT EFFECTS */}
                <div className="absolute top-20 left-10 w-80 h-80 bg-purple-600/20 blur-[130px] rounded-full pointer-events-none" />

                <div className="absolute bottom-20 right-10 w-96 h-96 bg-blue-500/20 blur-[130px] rounded-full pointer-events-none" />

                {/* MAIN CONTENT */}
                <div className="relative z-10 max-w-[1500px] mx-auto px-5 sm:px-8 lg:px-12 py-20 lg:py-24">

                  <div className="grid lg:grid-cols-[1fr_390px] xl:grid-cols-[1fr_420px] gap-10 xl:gap-16 items-center">

                    {/* LEFT CONTENT */}
                    <motion.div
                      initial={{ opacity: 0, x: -40 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.8 }}
                      className="max-w-2xl"
                    >

                      {/* BADGES */}
                      <div className="flex flex-wrap gap-3">

                        <span className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-purple-600/40 border border-purple-400/50 text-white text-sm font-bold backdrop-blur-xl">
                          <Sparkles size={17} />
                          FLUENTIA AI
                        </span>

                        <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-500/20 border border-blue-400/40 text-blue-200 text-sm backdrop-blur-xl">
                          <MessageCircle size={16} />
                          New experience
                        </span>

                      </div>

                      {/* TITLE */}
                      <h2 className="mt-8 text-4xl sm:text-5xl xl:text-6xl font-black leading-[1.12] tracking-tight text-white">

                        Meet your

                        <span className="block bg-gradient-to-r from-cyan-300 via-blue-400 to-purple-400 bg-clip-text text-transparent">
                          AI Language Tutor.
                        </span>

                      </h2>

                      {/* SUBTITLE */}
                      <h3 className="mt-5 text-xl sm:text-2xl font-bold text-white">
                        Learn naturally. Speak confidently.
                      </h3>

                      {/* DESCRIPTION */}
                      <p className="mt-5 text-sm sm:text-base leading-8 text-slate-200 max-w-xl">
                        Practice real conversations, improve your pronunciation,
                        understand grammar and discover new vocabulary with your
                        personal AI learning assistant.
                      </p>

                      {/* FEATURES */}
                      <div className="mt-8 space-y-4">

                        {[
                          {
                            icon: MessageCircle,
                            title: "Your personal learning companion",
                            color: "text-cyan-300",
                          },
                          {
                            icon: GraduationCap,
                            title: "Natural conversations",
                            color: "text-purple-300",
                          },
                          {
                            icon: Languages,
                            title: "Instant explanations and translations",
                            color: "text-blue-300",
                          },
                          {
                            icon: Mic,
                            title: "Speaking and pronunciation practice",
                            color: "text-pink-300",
                          },
                        ].map((item, index) => {

                          const Icon = item.icon;

                          return (
                            <motion.div
                              key={item.title}
                              initial={{ opacity: 0, x: -15 }}
                              whileInView={{ opacity: 1, x: 0 }}
                              viewport={{ once: true }}
                              transition={{ delay: index * 0.12 }}
                              className="flex items-center gap-4"
                            >

                              <div className="w-10 h-10 shrink-0 rounded-full bg-white/10 border border-white/20 backdrop-blur-xl flex items-center justify-center shadow-lg">
                                <Icon size={20} className={item.color} />
                              </div>

                              <span className="text-sm sm:text-base font-medium text-white">
                                {item.title}
                              </span>

                            </motion.div>
                          );
                        })}

                      </div>

                      {/* AVAILABLE LANGUAGES */}
                      <motion.div
                        whileHover={{ scale: 1.04 }}
                        whileTap={{ scale: 0.97 }}
                        className="mt-9 group px-8 py-4 rounded-full bg-gradient-to-r from-purple-600 via-blue-600 to-cyan-500 font-bold text-white shadow-xl shadow-blue-600/30 flex items-center gap-4"
                      >
                        <Globe size={20} />
                        Available in English, French, Spanish and Chinese
                      </motion.div>

                    </motion.div>


                    {/* RIGHT - SMALL GLASS CHAT CARD */}
                    <motion.div
                      initial={{ opacity: 0, x: 35, scale: 0.95 }}
                      whileInView={{ opacity: 0.75, x: 0, scale: 1 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.8 }}
                      className="w-full flex items-center justify-center"
                    >

                      <div className="relative rounded-[28px] border border-blue-400/40 bg-[#07132f]/75 backdrop-blur-2xl shadow-[0_0_50px_rgba(37,99,235,0.25)] overflow-hidden">

                        {/* CARD HEADER */}
                        <div className="px-5 py-4 flex items-center justify-between border-b border-white/10">

                          <div className="flex items-center gap-3">

                            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center shadow-lg shadow-blue-500/30">
                              <AudioLines size={20} className="text-white" />
                            </div>

                            <div>
                              <h3 className="text-sm font-bold text-white">
                                Fluentia AI Tutor
                              </h3>

                              <p className="text-[10px] text-emerald-400">
                                ● Online assistant
                              </p>
                            </div>

                          </div>

                          <Sparkles size={18} className="text-purple-300" />

                        </div>

                        {/* CHAT CONTENT */}
                        <div className="p-5 space-y-5">

                          <div className="text-center">
                            <span className="text-[10px] text-slate-400 uppercase tracking-widest">
                              Example conversation
                            </span>
                          </div>

                          {/* AI MESSAGE */}
                          <div className="flex items-start gap-2">

                            <div className="w-8 h-8 shrink-0 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center">
                              <Sparkles size={14} className="text-white" />
                            </div>

                            <div className="bg-white/[0.08] border border-white/10 rounded-2xl rounded-tl-sm p-3 max-w-[85%]">

                              <p className="text-[10px] text-cyan-300 font-bold mb-1">
                                LINA · AI TUTOR
                              </p>

                              <p className="text-xs leading-5 text-white">
                                Hi! 👋 How can I help you improve your English today?
                              </p>

                            </div>

                          </div>

                          {/* USER MESSAGE */}
                          <div className="flex justify-end">

                            <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl rounded-tr-sm p-3 max-w-[85%] shadow-lg shadow-blue-900/30">

                              <p className="text-xs leading-5 text-white">
                                Can you explain the present simple?
                              </p>

                            </div>

                          </div>

                          {/* AI RESPONSE */}
                          <div className="flex items-start gap-2">

                            <div className="w-8 h-8 shrink-0 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center">
                              <Sparkles size={14} className="text-white" />
                            </div>

                            <div className="bg-white/[0.08] border border-white/10 rounded-2xl rounded-tl-sm p-3 max-w-[85%]">

                              <p className="text-[10px] text-cyan-300 font-bold mb-1">
                                LINA · AI TUTOR
                              </p>

                              <p className="text-xs leading-5 text-white">
                                Of course! The present simple is used for habits,
                                routines and facts. ✨
                              </p>

                            </div>

                          </div>

                        </div>

                        {/* CHAT FOOTER */}
                        <div className="px-4 py-4 border-t border-white/10">

                          <button
                            type="button"
                            // onClick={() => setShowTutorModal(true)}
                            // onClick={() => setShowTutorSuggestions(true)}
                            onClick={() => {
                              if (!requireFluentiaAuth()) {
                                return;
                              }

                              setShowTutorSuggestions(true);
                            }}
                            className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 text-white text-sm font-bold hover:shadow-lg hover:shadow-blue-500/30 transition"
                          >

                            <MessageCircle size={16} />

                            Try Fluentia AI

                            <ArrowRight size={15} />

                          </button>

                        </div>

                        {/* TUTOR SUGGESTIONS */}
                        <AnimatePresence>
                          {showTutorSuggestions && (
                            <motion.div
                              initial={{ opacity: 0, height: 0, y: 15 }}
                              animate={{ opacity: 1, height: "auto", y: 0 }}
                              exit={{ opacity: 0, height: 0, y: 15 }}
                              transition={{ duration: 0.35 }}
                              className="border-t border-white/10 overflow-hidden"
                            >
                              <div className="p-4">

                                <div className="flex items-center justify-between mb-4">

                                  <div>
                                    <h4 className="text-sm font-bold text-white">
                                      Choose your AI Tutor
                                    </h4>

                                    <p className="text-[10px] text-slate-400 mt-1">
                                      Select your personal learning companion
                                    </p>
                                  </div>

                                  <Sparkles size={18} className="text-purple-300" />

                                </div>

                                <div className="grid grid-cols-4 gap-3">

                                  {tutors.map((tutor) => (
                                    <motion.button
                                      key={tutor.name}
                                      type="button"
                                      whileHover={{ y: -5, scale: 1.05 }}
                                      whileTap={{ scale: 0.95 }}
                                      onClick={() => handleSelectTutor(tutor)}
                                      className="group flex flex-col items-center gap-2 min-w-0"
                                      title={tutor.description}
                                    >

                                      <div className="relative w-14 h-14 rounded-full overflow-hidden border-2 border-white/15 bg-gradient-to-br from-blue-500/20 to-purple-500/20 group-hover:border-cyan-400 shadow-lg transition-all duration-300">

                                        <img
                                          src={tutor.image}
                                          alt={`${tutor.name} AI Tutor`}
                                          className="w-full h-full object-cover object-top"
                                        />

                                      </div>

                                      <span className="text-xs font-semibold text-slate-300 group-hover:text-cyan-300 transition-colors">
                                        {tutor.name}
                                      </span>

                                    </motion.button>
                                  ))}

                                </div>

                                <p className="text-[10px] text-slate-500 text-center mt-3">
                                  Your learning journey starts with the right tutor.
                                </p>

                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>

                      </div>

                    </motion.div>

                  </div>

                </div>

              </section>

              {/* ================== ACHIEVEMENT & REWARDS CENTER ================== */}
              <section id="progress" className="relative isolate overflow-hidden bg-[#050817] py-24 px-4 sm:px-6 lg:px-8">

                {/* ================= BACKGROUND EFFECTS ================= */}

                {/* <div className="absolute inset-0 -z-10 overflow-hidden pointer-events-none">

                  <div className="absolute -top-40 left-1/4 w-[450px] h-[450px] rounded-full bg-blue-600/[0.12] blur-[150px]" />

                  <div className="absolute top-1/3 -right-40 w-[450px] h-[450px] rounded-full bg-purple-600/[0.12] blur-[150px]" />

                  <div className="absolute -bottom-40 left-1/3 w-[400px] h-[400px] rounded-full bg-cyan-500/[0.07] blur-[140px]" />

                  <div
                    className="absolute inset-0 opacity-[0.035]"
                    style={{
                      backgroundImage:
                        "linear-gradient(rgba(148,163,184,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(148,163,184,0.3) 1px, transparent 1px)",
                      backgroundSize: "60px 60px"
                    }}
                  />

                </div> */}

                <div className="relative max-w-7xl mx-auto">

                  {/* ======================================================
                      01 — SECTION HEADER
                  ====================================================== */}

                  <div className="max-w-3xl mx-auto text-center mb-16">

                    <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-blue-500/10 to-purple-500/10 border border-blue-400/20 text-blue-300 text-xs font-bold uppercase tracking-[0.2em] mb-7">

                      <Sparkles size={15} />

                      Fluentia Rewards Center

                    </div>

                    <h2 className="text-4xl sm:text-5xl lg:text-6xl xl:text-7xl font-black tracking-tight text-white leading-[1.1]">

                      Unlock Your

                      <span className="block mt-2 bg-gradient-to-r from-blue-400 via-cyan-300 to-purple-500 bg-clip-text text-transparent">
                        Potential.
                      </span>

                    </h2>

                    <p className="max-w-2xl mx-auto mt-7 text-slate-400 text-base sm:text-lg leading-8">

                      Every milestone is a reason to celebrate.
                      Earn exclusive rewards, unlock special badges
                      and become a language learning champion.

                    </p>

                  </div>


                  {/* ======================================================
                      02 — MAIN 3D TROPHY CARD
                  ====================================================== */}

                  <div className="relative mb-8 overflow-hidden rounded-[32px] border border-blue-400/20 bg-gradient-to-br from-[#101F45] via-[#111832] to-[#20133D] shadow-[0_25px_80px_rgba(0,0,0,0.35)]">

                    {/* Card lighting */}

                    <div className="absolute -top-32 -right-20 w-96 h-96 rounded-full bg-blue-500/20 blur-[100px]" />

                    <div className="absolute -bottom-32 left-0 w-80 h-80 rounded-full bg-purple-500/20 blur-[100px]" />

                    <div className="absolute inset-0 bg-gradient-to-r from-blue-500/[0.04] via-transparent to-purple-500/[0.06]" />

                    <div className="relative z-10 grid lg:grid-cols-[1fr_0.85fr] items-center gap-8 lg:gap-4 p-7 sm:p-10 lg:p-14">

                      {/* LEFT — LEVEL INFORMATION */}

                      <div className="order-2 lg:order-1">

                        <div className="inline-flex items-center gap-2 text-cyan-300 text-xs font-bold uppercase tracking-[0.18em] mb-6">

                          <Crown size={16} />

                          Your Current Achievement

                        </div>

                        <h3 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white leading-tight">

                          Language
                          <span className="block text-cyan-300">
                            Explorer
                          </span>

                        </h3>

                        <p className="text-slate-400 text-sm sm:text-base leading-7 mt-5 max-w-md">

                          You are building something amazing!
                          Continue your journey and unlock new
                          milestones on your way to language mastery.

                        </p>

                        {/* Level badge */}

                        <div className="flex items-center gap-4 mt-8">

                          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-br from-blue-400 to-purple-600 flex items-center justify-center shadow-xl shadow-blue-500/20">
                            <GraduationCap size={38} className="text-white" />
                          </div>

                          <div>

                            <p className="text-xs text-slate-400 uppercase tracking-widest">
                              Current Level
                            </p>

                            <p className="text-xl font-black text-white mt-1">
                              Level 12
                            </p>

                            <p className="text-xs text-cyan-300 mt-1">
                              Language Explorer
                            </p>

                          </div>

                        </div>

                        {/* XP progress */}

                        <div className="mt-9 max-w-md">

                          <div className="flex justify-between items-center mb-3">

                            <span className="text-sm font-bold text-slate-300">
                              Experience Points
                            </span>

                            <span className="text-sm font-black text-cyan-300">
                              750 / 1,000 XP
                            </span>

                          </div>

                          <div className="h-3 rounded-full bg-[#070D20]/80 overflow-hidden border border-white/10">

                            <div className="h-full w-[75%] rounded-full bg-gradient-to-r from-blue-500 via-cyan-400 to-purple-500 shadow-[0_0_20px_rgba(34,211,238,0.5)]" />

                          </div>

                          <p className="text-xs text-slate-500 mt-3">
                            250 XP remaining to reach Level 13.
                          </p>

                        </div>

                      </div>


                      {/* RIGHT — 3D TROPHY */}

                      <div className="order-1 lg:order-2 relative flex items-center justify-center min-h-[280px] sm:min-h-[350px]">

                        {/* Outer circles */}

                        <div className="absolute w-64 h-64 sm:w-80 sm:h-80 rounded-full border border-blue-300/10" />

                        <div className="absolute w-52 h-52 sm:w-64 sm:h-64 rounded-full border border-dashed border-purple-300/20 animate-[spin_35s_linear_infinite]" />

                        <div className="absolute w-40 h-40 sm:w-52 sm:h-52 rounded-full bg-blue-500/20 blur-[70px]" />

                        {/* Floating stars */}

                        <div className="absolute top-8 left-12 text-amber-300 animate-pulse">
                          <Star size={23} fill="currentColor" />
                        </div>

                        <div className="absolute top-16 right-12 text-cyan-300 animate-pulse">
                          <Sparkles size={22} />
                        </div>

                        <div className="absolute bottom-14 left-10 text-purple-300">
                          <Star size={17} fill="currentColor" />
                        </div>

                        <div className="absolute bottom-10 right-12 text-amber-300">
                          <Sparkles size={20} />
                        </div>

                        {/* 3D Trophy body */}

                        <div className="relative z-10 flex flex-col items-center animate-[float_4s_ease-in-out_infinite]">

                          {/* Trophy handles */}

                          <div className="relative flex items-center justify-center">

                            <div className="absolute left-[-37px] top-8 w-16 h-20 border-[10px] border-amber-400 rounded-full shadow-[0_0_18px_rgba(251,191,36,0.3)]" />

                            <div className="absolute right-[-37px] top-8 w-16 h-20 border-[10px] border-amber-400 rounded-full shadow-[0_0_18px_rgba(251,191,36,0.3)]" />

                            {/* Main cup */}

                            <div
                              className="relative z-10 w-32 h-36 sm:w-40 sm:h-44 rounded-b-[45%] rounded-t-[22%] bg-gradient-to-br from-yellow-200 via-amber-400 to-yellow-700 border-4 border-amber-200/70 shadow-[inset_-12px_-12px_25px_rgba(120,53,15,0.35),inset_10px_8px_20px_rgba(255,255,255,0.4),0_15px_45px_rgba(245,158,11,0.3)] flex items-center justify-center"
                              style={{
                                clipPath: "polygon(0 0, 100% 0, 88% 76%, 65% 100%, 35% 100%, 12% 76%)"
                              }}
                            >

                              <div className="absolute inset-2 border border-white/30 rounded-t-2xl rounded-b-[45%]" />

                              <div className="absolute top-5 left-5 w-8 h-20 rounded-full bg-white/20 blur-md" />

                              <Star
                                size={58}
                                fill="#FFF7C2"
                                stroke="#FFF7C2"
                                className="drop-shadow-[0_3px_6px_rgba(120,53,15,0.4)]"
                              />

                            </div>

                          </div>

                          {/* Trophy stem */}

                          <div className="w-10 h-12 bg-gradient-to-r from-yellow-700 via-yellow-300 to-amber-600 shadow-lg" />

                          {/* Trophy base */}

                          <div className="w-24 h-5 rounded-md bg-gradient-to-r from-yellow-700 via-yellow-300 to-amber-700 shadow-lg" />

                          <div className="w-36 h-7 rounded-xl bg-gradient-to-b from-amber-300 via-yellow-600 to-amber-800 border border-yellow-200/50 shadow-[0_12px_30px_rgba(245,158,11,0.3)]" />

                          {/* Trophy caption */}

                          <div className="mt-5 text-center">

                            <p className="text-amber-300 text-xs font-black uppercase tracking-[0.3em]">
                              Achievement
                            </p>

                            <p className="text-white text-xl font-black mt-1">
                              Rising Champion
                            </p>

                          </div>

                        </div>

                      </div>

                    </div>

                  </div>

                  {currentUser && (
                    <>
                      {/* ======================================================
                          03 — THREE REWARD STATISTICS CARDS
                      ====================================================== */}

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-8">

                        {[
                          {
                            title: "Achievements",
                            value: "24",
                            description: "Milestones completed",
                            icon: Trophy,
                            color: "text-amber-400",
                            bg: "bg-amber-500/10",
                            glow: "group-hover:shadow-amber-500/10"
                          },
                          {
                            title: "Certificates",
                            value: "08",
                            description: "Certificates earned",
                            icon: Award,
                            color: "text-purple-400",
                            bg: "bg-purple-500/10",
                            glow: "group-hover:shadow-purple-500/10"
                          },
                          {
                            title: "Badges",
                            value: "16",
                            description: "Rewards unlocked",
                            icon: Medal,
                            color: "text-cyan-400",
                            bg: "bg-cyan-500/10",
                            glow: "group-hover:shadow-cyan-500/10"
                          }
                        ].map((item, index) => {

                          const Icon = item.icon;

                          return (

                            <div
                              key={index}
                              className={`group relative overflow-hidden p-6 sm:p-7 rounded-3xl border border-white/[0.08] bg-white/[0.035] backdrop-blur-xl hover:-translate-y-2 hover:border-white/20 hover:shadow-2xl ${item.glow} transition-all duration-300`}
                            >

                              <div className={`w-14 h-14 rounded-2xl ${item.bg} flex items-center justify-center mb-6 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300`}>

                                <Icon size={27} className={item.color} />

                              </div>

                              <div className="flex items-end justify-between gap-3">

                                <div>

                                  <p className="text-4xl font-black text-white">
                                    {item.value}
                                  </p>

                                  <h4 className="text-base font-bold text-slate-200 mt-2">
                                    {item.title}
                                  </h4>

                                  <p className="text-xs text-slate-500 mt-2">
                                    {item.description}
                                  </p>

                                </div>

                                <ArrowRight
                                  size={19}
                                  className="text-slate-600 group-hover:text-white group-hover:translate-x-1 transition-all"
                                />

                              </div>

                              <div className={`absolute -right-12 -bottom-12 w-36 h-36 rounded-full ${item.bg} blur-3xl opacity-0 group-hover:opacity-100 transition-opacity`} />

                            </div>

                          );

                        })}

                      </div>


                      {/* ======================================================
                          04 — NEXT REWARD PROGRESS
                      ====================================================== */}

                      <div className="relative overflow-hidden rounded-3xl border border-purple-400/20 bg-gradient-to-r from-[#111A38] via-[#151632] to-[#20133A] p-6 sm:p-8 mb-8">

                        <div className="absolute -right-20 -top-20 w-64 h-64 rounded-full bg-purple-500/10 blur-[90px]" />

                        <div className="relative z-10 grid md:grid-cols-[1fr_auto] items-center gap-6">

                          <div>

                            <div className="flex items-center gap-2 text-purple-300 text-xs font-bold uppercase tracking-widest mb-3">

                              <Target size={17} />

                              Your learning journey

                            </div>

                            <h3 className="text-2xl sm:text-3xl font-black text-white">
                              Keep your momentum going.
                            </h3>

                            <p className="text-sm text-slate-400 mt-3 max-w-xl leading-6">
                              Practice a little every day. Complete lessons, improve your vocabulary and build a consistent learning habit.
                            </p>

                            <div className="mt-7">

                              <div className="flex justify-between items-center mb-3">

                                <span className="text-sm font-bold text-slate-300">
                                  Reward Progress
                                </span>

                                <span className="text-sm font-black text-purple-300">
                                  14 / 20
                                </span>

                              </div>

                              <div className="h-3 rounded-full bg-slate-950/80 overflow-hidden border border-white/10">

                                <div className="h-full w-[70%] rounded-full bg-gradient-to-r from-purple-600 via-indigo-500 to-cyan-400 shadow-[0_0_20px_rgba(139,92,246,0.4)]" />

                              </div>

                              <p className="text-xs text-slate-500 mt-3">
                                Unlock your level and take a mention. (Weak / Passable / Pretty good / Good / Very good)
                              </p>

                            </div>

                          </div>

                          {/* Reward preview */}

                          <div className="flex flex-col items-center justify-center min-w-[150px]">

                            {/* Right content */}

                            <div className="relative flex items-center justify-center">

                              <div className="relative w-48 h-48 sm:w-56 sm:h-56 rounded-full border border-blue-400/20 bg-blue-500/[0.04] flex items-center justify-center">

                                <div className="absolute inset-3 rounded-full border border-purple-400/20 border-dashed animate-[spin_30s_linear_infinite]" />

                                <div className="absolute inset-8 rounded-full bg-gradient-to-br from-blue-500/20 to-purple-500/20 blur-xl" />

                                <div className="relative w-32 h-32 sm:w-40 sm:h-40 rounded-full bg-gradient-to-br from-blue-500 via-indigo-600 to-purple-700 flex flex-col items-center justify-center shadow-[0_0_60px_rgba(59,130,246,0.35)] border border-white/20">

                                  <Crown size={35} className="text-amber-300 mb-2" />

                                  <span className="text-3xl sm:text-4xl font-black text-white">
                                    12
                                  </span>

                                </div>

                                <div className="absolute -top-1 right-5 w-10 h-10 rounded-xl bg-slate-900 border border-amber-400/30 flex items-center justify-center shadow-xl">
                                  <Star size={19} className="text-amber-400" />
                                </div>

                                <div className="absolute bottom-5 -left-3 w-10 h-10 rounded-xl bg-slate-900 border border-cyan-400/30 flex items-center justify-center shadow-xl">
                                  <Zap size={19} className="text-cyan-400" />
                                </div>

                              </div>

                            </div>

                            <span className="text-sm font-bold text-white mt-4">
                              Pretty Good
                            </span>

                            <span className="text-xs text-purple-300 mt-1">
                              Congratulation
                            </span>

                          </div>

                        </div>

                      </div>


                      {/* ================= CERTIFICATES ================= */}

                      <div id="certificate-gallery" className="rounded-3xl border border-white/[0.08] bg-white/[0.035] backdrop-blur-xl p-6 mb-8 sm:p-8 shadow-xl shadow-black/10">

                        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">

                          <div>

                            <div className="flex items-center gap-2 mb-2">
                              <Award size={19} className="text-amber-400" />

                              <span className="text-xs font-bold text-amber-400 uppercase tracking-widest">
                                Your Accomplishments
                              </span>
                            </div>

                            <h3 className="text-2xl sm:text-3xl font-black text-white">
                              Certificates
                            </h3>

                            <p className="text-sm text-slate-500 mt-2">
                              Celebrate the language levels you have completed.
                            </p>

                          </div>

                          <div className="flex items-center gap-2 px-4 py-3 rounded-2xl bg-purple-500/[0.08] border border-purple-500/15">

                            <GraduationCap size={21} className="text-purple-400" />

                            <span className="text-sm font-bold text-purple-300">
                              8 Certificates
                            </span>

                          </div>

                        </div>

                        {/* CERTIFICATE CARDS */}

                        <div className="grid md:grid-cols-2 gap-5">

                          {[
                            {
                              language: "English",
                              flag: "🇺🇸",
                              level: "A1",
                              title: "Beginner Certificate",
                              description: "Successfully completed the English A1 program.",
                              status: "Earned",
                              gradient: "from-blue-500/20 via-cyan-500/10 to-transparent",
                              accent: "text-cyan-400",
                              icon: "🇺🇸"
                            },
                            {
                              language: "French",
                              flag: "🇫🇷",
                              level: "A2",
                              title: "Elementary Certificate",
                              description: "Continue your journey towards French mastery.",
                              status: "In Progress",
                              gradient: "from-purple-500/20 via-indigo-500/10 to-transparent",
                              accent: "text-purple-400",
                              icon: "🇫🇷"
                            },
                            {
                              language: "Spanish",
                              flag: "🇪🇸",
                              level: "A1",
                              title: "Beginner Certificate",
                              description: "Your next Spanish learning milestone.",
                              status: "In Progress",
                              gradient: "from-orange-500/20 via-amber-500/10 to-transparent",
                              accent: "text-orange-400",
                              icon: "🇪🇸"
                            },
                            {
                              language: "Chinese",
                              flag: "🇨🇳",
                              level: "HSK 1",
                              title: "Beginner Certificate",
                              description: "Your first milestone in Mandarin Chinese.",
                              status: "Locked",
                              gradient: "from-rose-500/20 via-pink-500/10 to-transparent",
                              accent: "text-rose-400",
                              icon: "🇨🇳"
                            }
                          ].map((certificate, index) => (

                            <div
                              key={index}
                              className={`group relative overflow-hidden rounded-2xl border border-white/[0.08] bg-gradient-to-br ${certificate.gradient} p-6 hover:border-white/20 transition-all duration-300`}
                            >

                              {/* Decorative circle */}

                              <div className="absolute -right-12 -top-12 w-40 h-40 rounded-full border border-white/[0.06]" />
                              <div className="absolute -right-5 -top-5 w-28 h-28 rounded-full border border-white/[0.06]" />

                              <div className="relative z-10">

                                <div className="flex items-center justify-between gap-3 mb-6">

                                  <div className="flex items-center gap-2">

                                    <div className="w-11 h-11 rounded-xl bg-slate-950/50 border border-white/10 flex items-center justify-center text-2xl">
                                      {certificate.icon}
                                    </div>

                                    <div>
                                      <p className="text-[10px] text-slate-400 uppercase tracking-widest">
                                        Fluentia Certificate
                                      </p>

                                      <p className="text-xs font-bold text-slate-300 mt-1">
                                        {certificate.language}
                                      </p>
                                    </div>

                                  </div>

                                  <div className={`w-11 h-11 rounded-xl bg-slate-950/40 border border-white/10 flex items-center justify-center ${certificate.accent}`}>
                                    <Award size={24} />
                                  </div>

                                </div>

                                <h4 className="text-2xl font-black text-white">
                                  {certificate.level}
                                </h4>

                                <h5 className="text-sm font-bold text-slate-200 mt-1">
                                  {certificate.title}
                                </h5>

                                <p className="text-xs text-slate-400 leading-6 mt-3">
                                  {certificate.description}
                                </p>

                                <div className="flex items-center justify-between gap-3 mt-6 pt-5 border-t border-white/10">

                                  <span className={`inline-flex items-center gap-1.5 text-xs font-bold ${
                                    certificate.status === "Earned"
                                      ? "text-emerald-400"
                                      : certificate.status === "In Progress"
                                      ? "text-amber-400"
                                      : "text-slate-500"
                                  }`}>

                                    {certificate.status === "Earned" ? (
                                      <CheckCircle2 size={14} />
                                    ) : certificate.status === "In Progress" ? (
                                      <Clock size={14} />
                                    ) : (
                                      <Lock size={14} />
                                    )}

                                    {certificate.status}

                                  </span>

                                  {certificate.status === "Earned" ? (

                                    <span className="inline-flex items-center gap-2 text-xs font-bold text-cyan-400">
                                      <ShieldCheck size={15} />
                                      Certified
                                    </span>

                                  ) : (

                                    <span className="text-xs text-slate-500 font-semibold">
                                      Keep learning
                                    </span>

                                  )}

                                </div>

                              </div>

                            </div>

                          ))}

                        </div>

                      </div>

                      {/* ================= LEARNING ANALYTICS ================= */}

                      <div className="grid lg:grid-cols-2 gap-6 mb-8">

                        {/* WEEKLY ACTIVITY CHART */}

                        <div className="rounded-3xl border border-white/[0.08] bg-white/[0.035] backdrop-blur-xl p-6 sm:p-8 shadow-xl shadow-black/10">

                          <div className="flex flex-wrap justify-between items-center gap-3 mb-8">

                            <div>
                              <h3 className="text-xl font-bold text-white">
                                Learning Activity
                              </h3>

                              <p className="text-sm text-slate-500 mt-2">
                                Your weekly learning performance
                              </p>
                            </div>

                            <div className="px-3 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold flex items-center gap-2">
                              <TrendingUp size={14} />
                              +18%
                            </div>

                          </div>

                          <div className="flex items-center gap-5 mb-6">

                            <div>
                              <p className="text-3xl font-black text-white">
                                18.1h
                              </p>

                              <p className="text-xs text-slate-500 mt-1">
                                Learning time
                              </p>
                            </div>

                            <div className="w-px h-10 bg-white/10" />

                            <div>
                              <p className="text-3xl font-black text-white">
                                32
                              </p>

                              <p className="text-xs text-slate-500 mt-1">
                                Lessons completed
                              </p>
                            </div>

                          </div>

                          {/* CSS BAR CHART */}

                          <div className="h-44 flex items-end justify-between gap-3 px-1">

                            {[
                              { day: "Mon", height: 45, hours: "1.5h" },
                              { day: "Tue", height: 75, hours: "2.5h" },
                              { day: "Wed", height: 55, hours: "1.8h" },
                              { day: "Thu", height: 90, hours: "3h" },
                              { day: "Fri", height: 65, hours: "2.3h" },
                              { day: "Sat", height: 100, hours: "4h" },
                              { day: "Sun", height: 80, hours: "3h" }
                            ].map((item, index) => (

                              <div
                                key={item.day}
                                className="flex-1 h-full flex flex-col items-center justify-end gap-3 group"
                              >

                                <div className="relative w-full h-full flex items-end justify-center">

                                  <div
                                    className={`w-full max-w-[38px] rounded-t-xl transition-all duration-500 group-hover:brightness-125 ${
                                      index === 5
                                        ? "bg-gradient-to-t from-purple-600 to-cyan-400 shadow-lg shadow-cyan-500/20"
                                        : "bg-gradient-to-t from-blue-700/80 to-blue-400/80"
                                    }`}
                                    style={{ height: `${item.height}%` }}
                                    title={`${item.hours} learning`}
                                  />

                                </div>

                                <span className={`text-[10px] sm:text-xs ${index === 5 ? "text-cyan-400 font-bold" : "text-slate-500"}`}>
                                  {item.day}
                                </span>

                              </div>

                            ))}

                          </div>

                          <div className="flex items-center justify-center gap-2 mt-7 text-xs text-slate-500">
                            <span className="w-2 h-2 rounded-full bg-blue-400" />
                            Weekly learning activity
                          </div>

                        </div>

                        {/* LANGUAGE PROGRESS */}

                        <div className="rounded-3xl border border-white/[0.08] bg-white/[0.035] backdrop-blur-xl p-6 sm:p-8 shadow-xl shadow-black/10">

                          <div className="mb-8">

                            <h3 className="text-xl font-bold text-white">
                              Progress by Language
                            </h3>

                            <p className="text-sm text-slate-500 mt-2">
                              Track your progress in each language.
                            </p>

                          </div>

                          <div className="space-y-7">

                            {[
                              {
                                name: "English (US)",
                                flag: "🇺🇸",
                                level: "A2",
                                progress: 72,
                                color: "from-blue-500 to-cyan-400"
                              },
                              {
                                name: "French",
                                flag: "🇫🇷",
                                level: "A2",
                                progress: 58,
                                color: "from-purple-500 to-indigo-400"
                              },
                              {
                                name: "Spanish",
                                flag: "🇪🇸",
                                level: "A1",
                                progress: 35,
                                color: "from-orange-500 to-amber-400"
                              },
                              {
                                name: "Chinese",
                                flag: "🇨🇳",
                                level: "HSK 1",
                                progress: 22,
                                color: "from-rose-500 to-pink-400"
                              }
                            ].map((language, index) => (

                              <div key={index}>

                                <div className="flex justify-between items-center mb-3">

                                  <div className="flex items-center gap-3">

                                    <span className="text-2xl">
                                      {language.flag}
                                    </span>

                                    <div>
                                      <h4 className="text-sm font-bold text-white">
                                        {language.name}
                                      </h4>

                                      <p className="text-xs text-slate-500 mt-1">
                                        Level {language.level}
                                      </p>
                                    </div>

                                  </div>

                                  <span className="text-sm font-black text-white">
                                    {language.progress}%
                                  </span>

                                </div>

                                <div className="h-2.5 rounded-full bg-slate-800 overflow-hidden">

                                  <div
                                    className={`h-full rounded-full bg-gradient-to-r ${language.color} transition-all duration-700`}
                                    style={{ width: `${language.progress}%` }}
                                  />

                                </div>

                              </div>

                            ))}

                          </div>

                          <div className="mt-8 p-4 rounded-2xl bg-blue-500/[0.07] border border-blue-500/10 flex items-center gap-3">

                            <Target size={22} className="text-cyan-400 shrink-0" />

                            <p className="text-xs text-slate-400 leading-5">
                              Keep practicing every day to reach your next language level.
                            </p>

                          </div>

                        </div>

                      </div>

                      {/* ======================================================
                          06 — YOUR REWARDS COLLECTION
                      ====================================================== */}

                      <div className="rounded-3xl border border-white/[0.08] bg-white/[0.035] backdrop-blur-xl p-6 sm:p-8 shadow-xl shadow-black/10">

                        {/* Collection header */}

                        <div className="flex flex-wrap items-center justify-between gap-5 mb-9">

                          <div>

                            <div className="flex items-center gap-2 text-amber-400 text-xs font-bold uppercase tracking-widest mb-2">

                              <Gift size={17} />

                              Your Personal Collection

                            </div>

                            <h3 className="text-2xl sm:text-3xl font-black text-white">
                              Your Rewards Collection
                            </h3>

                            <p className="text-sm text-slate-500 mt-2">
                              All your achievements, medals and exclusive rewards in one place.
                            </p>

                          </div>

                          <div className="flex items-center gap-3">

                            <div className="text-right">

                              <p className="text-2xl font-black text-white">
                                16 / 24
                              </p>

                              <p className="text-xs text-slate-500">
                                Rewards collected
                              </p>

                            </div>

                            <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-400/20 flex items-center justify-center">

                              <Crown size={25} className="text-amber-400" />

                            </div>

                          </div>

                        </div>

                        {/* Collection filters */}

                        <div className="flex flex-wrap gap-2 mb-7">

                          <span className="px-4 py-2 rounded-xl bg-blue-500/15 border border-blue-400/20 text-blue-300 text-xs font-bold">
                            All Rewards
                          </span>

                          <span className="px-4 py-2 rounded-xl bg-white/[0.04] border border-white/[0.06] text-slate-400 text-xs font-semibold">
                            Achievements
                          </span>

                          <span className="px-4 py-2 rounded-xl bg-white/[0.04] border border-white/[0.06] text-slate-400 text-xs font-semibold">
                            Badges
                          </span>

                          <span className="px-4 py-2 rounded-xl bg-white/[0.04] border border-white/[0.06] text-slate-400 text-xs font-semibold">
                            Locked
                          </span>

                        </div>

                        {/* Rewards grid */}

                        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">

                          {[
                            {
                              name: "First Steps",
                              desc: "Complete your first lesson",
                              icon: Star,
                              color: "text-amber-300",
                              bg: "from-amber-400/20 to-yellow-600/5",
                              unlocked: true
                            },
                            {
                              name: "Bookworm",
                              desc: "Complete 10 lessons",
                              icon: BookOpen,
                              color: "text-cyan-300",
                              bg: "from-cyan-400/20 to-blue-600/5",
                              unlocked: true
                            },
                            {
                              name: "Fast Learner",
                              desc: "Complete 5 lessons in a day",
                              icon: Zap,
                              color: "text-yellow-300",
                              bg: "from-yellow-400/20 to-orange-600/5",
                              unlocked: true
                            },
                            {
                              name: "Speaker Pro",
                              desc: "Complete 10 speaking tasks",
                              icon: Mic,
                              color: "text-purple-300",
                              bg: "from-purple-400/20 to-pink-600/5",
                              unlocked: true
                            },
                            {
                              name: "Grammar Master",
                              desc: "Master 20 grammar exercises",
                              icon: Brain,
                              color: "text-blue-300",
                              bg: "from-blue-400/20 to-indigo-600/5",
                              unlocked: true
                            },
                            {
                              name: "7-Day Streak",
                              desc: "Learn for 7 consecutive days",
                              icon: Flame,
                              color: "text-orange-300",
                              bg: "from-orange-400/20 to-red-600/5",
                              unlocked: true
                            },
                            {
                              name: "Perfect Score",
                              desc: "Get 100% in an exercise",
                              icon: Target,
                              color: "text-emerald-300",
                              bg: "from-emerald-400/20 to-teal-600/5",
                              unlocked: false
                            },
                            {
                              name: "Language Master",
                              desc: "Complete an entire language level",
                              icon: Crown,
                              color: "text-amber-300",
                              bg: "from-amber-400/20 to-purple-600/5",
                              unlocked: false
                            }
                          ].map((reward, index) => {

                            const Icon = reward.icon;

                            return (

                              <div
                                key={index}
                                className={`group relative overflow-hidden p-5 sm:p-6 rounded-2xl border text-center transition-all duration-300 ${
                                  reward.unlocked
                                    ? "bg-[#0B1329] border-white/[0.08] hover:border-blue-400/30 hover:-translate-y-2 hover:shadow-xl hover:shadow-blue-500/10"
                                    : "bg-[#080E1E] border-white/[0.04] opacity-55 hover:opacity-80"
                                }`}
                              >

                                <div className={`relative w-16 h-16 sm:w-20 sm:h-20 mx-auto rounded-[24px] bg-gradient-to-br ${reward.bg} border border-white/[0.08] flex items-center justify-center shadow-lg group-hover:scale-110 group-hover:rotate-3 transition-all duration-300`}>

                                  {reward.unlocked ? (

                                    <Icon size={32} className={reward.color} />

                                  ) : (

                                    <Lock size={28} className="text-slate-500" />

                                  )}

                                </div>

                                <h4 className="text-sm sm:text-base font-bold text-white mt-5">
                                  {reward.name}
                                </h4>

                                <p className="text-[10px] sm:text-xs text-slate-500 mt-2 leading-5 min-h-[40px]">
                                  {reward.desc}
                                </p>

                                <div className="mt-3">

                                  {reward.unlocked ? (

                                    <span className="inline-flex items-center gap-1.5 text-[10px] font-black text-emerald-400 uppercase tracking-wider">

                                      <CheckCircle2 size={12} />

                                      Unlocked

                                    </span>

                                  ) : (

                                    <span className="inline-flex items-center gap-1.5 text-[10px] font-black text-slate-500 uppercase tracking-wider">

                                      <Lock size={11} />

                                      Locked

                                    </span>

                                  )}

                                </div>

                              </div>

                            );

                          })}

                        </div>

                        {/* Collection bottom information */}

                        <div className="mt-8 p-5 rounded-2xl bg-gradient-to-r from-blue-500/[0.08] via-purple-500/[0.08] to-cyan-500/[0.08] border border-white/[0.07]">

                          <div className="flex flex-col sm:flex-row items-center justify-between gap-5">

                            <div className="flex items-center gap-4">

                              <div className="w-12 h-12 shrink-0 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-lg shadow-blue-500/20">

                                <ShieldCheck size={25} className="text-white" />

                              </div>

                              <div>

                                <h4 className="text-sm font-bold text-white">
                                  Keep building your collection!
                                </h4>

                                <p className="text-xs text-slate-500 mt-1">
                                  8 more rewards are waiting to be unlocked.
                                </p>

                              </div>

                            </div>

                            <div className="flex items-center gap-2 text-cyan-400 text-sm font-bold">

                              <Sparkles size={17} />

                              Keep Achieving

                            </div>

                          </div>

                        </div>

                      </div>
                    </>
                  )}


                  {/* ======================================================
                      07 — FINAL CALL TO ACTION
                  ====================================================== */}

                  <div className="relative mt-14 overflow-hidden rounded-[30px] border border-blue-500/20 bg-gradient-to-br from-[#101F46] via-[#15152F] to-[#21123D] p-9 sm:p-14 text-center">

                    <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-80 h-80 rounded-full bg-blue-500/15 blur-[100px]" />

                    <div className="relative z-10">

                      <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-xl shadow-blue-500/25 mb-7">

                        <Trophy size={30} className="text-white" />

                      </div>

                      <h3 className="text-2xl sm:text-4xl font-black text-white">
                        Every Achievement Starts with One Lesson.
                      </h3>

                      <p className="max-w-xl mx-auto mt-5 text-sm sm:text-base text-slate-400 leading-7">
                        Keep learning, unlock new rewards and turn
                        your language goals into real achievements.
                      </p>

                      <button
                        onClick={() =>
                          document.getElementById("languages")?.scrollIntoView({
                            behavior: "smooth"
                          })
                        }
                        className="mt-8 inline-flex items-center gap-3 px-8 py-4 rounded-2xl bg-gradient-to-r from-blue-600 to-purple-600 text-white font-bold shadow-xl shadow-blue-500/25 hover:shadow-blue-500/40 hover:-translate-y-1 transition-all duration-300"
                      >

                        Start Learning

                        <ArrowRight size={19} />

                      </button>

                    </div>

                  </div>

                </div>

              </section>

            </>
          )}

          {/* ================= LESSON SECTION ================= */}
          <AnimatePresence mode="wait">
            {showLesson && (
              <motion.section
                id="lesson-section"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 30 }}
                transition={{ duration: 0.35 }}
                className="min-h-screen pt-28 pb-20"
              >
                <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">

                  {/* ================= HEADER ================= */}
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-5 mb-10">

                    <div>

                      <button
                        type="button"
                        onClick={closeLearning}
                        className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white transition mb-5"
                      >
                        <ChevronLeft size={17} />
                        Back to levels
                      </button>

                      <div className="flex items-center gap-4">

                        <div className="text-5xl">
                          <img
                            src={`${API_URL}/uploads/flags/${selectedLanguage.flagImageChoose}`}
                            className="w-full h-20 object-cover rounded-xl shadow-lg"
                            alt={`${selectedLanguage.name} flag`}
                          />
                        </div>

                        <div>

                          <p className="text-sm text-blue-400 font-semibold uppercase tracking-widest">
                            {selectedLanguage.name}
                          </p>

                          <h2 className="text-3xl sm:text-4xl font-bold mt-1">
                            {activeLevel} Learning
                          </h2>

                          <p className="text-slate-400 mt-2">
                            Build your {selectedLanguage.name} skills step by step.
                          </p>

                        </div>

                      </div>

                    </div>

                    {/* LEVEL BADGE */}
                    <div className="self-start md:self-center px-4 py-2 rounded-xl border border-blue-400/20 bg-blue-500/10">

                      <span className="text-xs text-slate-400">
                        Current level
                      </span>

                      <p className="text-lg font-bold text-blue-300">
                        {activeLevel}
                      </p>

                    </div>

                  </div>


                  {/* ================= LESSON NAVIGATION ================= */}
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-10">

                    {[
                      {
                        id: "Vocabulary",
                        icon: BookOpen,
                        description: "Words & expressions",
                        color: "blue",
                      },
                      {
                        id: "Grammar",
                        icon: Languages,
                        description: "Rules & structures",
                        color: "purple",
                      },
                      {
                        id: "Listening",
                        icon: Headphones,
                        description: "Train your ear",
                        color: "cyan",
                      },
                      {
                        id: "Speaking",
                        icon: MessageCircle,
                        description: "Practice speaking",
                        color: "emerald",
                      },
                      {
                        id: "Reading",
                        icon: Eye,
                        description: "Understand texts",
                        color: "orange",
                      },
                    ].map((item) => {

                      const Icon = item.icon;

                      const isActive =
                        activeLessonSection === item.id;

                      return (
                        <motion.button
                          key={item.id}
                          type="button"
                          whileHover={{ y: -3 }}
                          whileTap={{ scale: 0.97 }}
                          onClick={() =>
                            setActiveLessonSection(item.id)
                          }
                          className={`
                            p-4 rounded-2xl border text-left transition-all
                            ${
                              isActive
                                ? "border-blue-400/40 bg-blue-500/10 shadow-lg shadow-blue-500/10"
                                : "border-white/10 bg-white/[0.04] hover:bg-white/[0.08]"
                            }
                          `}
                        >

                          <div
                            className={`
                              w-10 h-10 rounded-xl
                              flex items-center justify-center
                              mb-3
                              ${
                                isActive
                                  ? "bg-blue-500/20 text-blue-300"
                                  : "bg-white/5 text-slate-400"
                              }
                            `}
                          >
                            <Icon size={19} />
                          </div>

                          <p className="text-sm font-semibold text-white">
                            {item.id}
                          </p>

                          <p className="text-[11px] text-slate-500 mt-1">
                            {item.description}
                          </p>

                        </motion.button>
                      );
                    })}

                  </div>


                  {/* ================= ACTIVE LESSON ================= */}
                  <AnimatePresence mode="wait">

                    <motion.div
                      key={activeLessonSection}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      transition={{ duration: 0.25 }}
                    >

                      {/* ================= LOADING ================= */}
                      {lessonsLoading && (
                        <div className="rounded-3xl border border-white/10 bg-white/[0.04] backdrop-blur-xl p-10">

                          <div className="flex flex-col items-center justify-center text-center">

                            <div className="w-12 h-12 border-2 border-blue-400/30 border-t-blue-400 rounded-full animate-spin" />

                            <p className="text-sm text-slate-400 mt-5">
                              Loading {activeLessonSection.toLowerCase()} lessons...
                            </p>

                          </div>

                        </div>
                      )}


                      {/* ================= ERROR ================= */}
                      {!lessonsLoading && lessonsError && (
                        <div className="rounded-3xl border border-red-400/20 bg-red-500/10 p-8 text-center">

                          <CircleAlert
                            size={32}
                            className="mx-auto text-red-400"
                          />

                          <h3 className="text-lg font-semibold text-white mt-4">
                            Unable to load lessons
                          </h3>

                          <p className="text-sm text-red-300/80 mt-2">
                            {lessonsError}
                          </p>

                          <button
                            type="button"
                            onClick={() => {
                              setLessonsError("");
                              setActiveLessonSection(
                                activeLessonSection
                              );
                            }}
                            className="mt-5 px-5 py-2.5 rounded-xl border border-red-400/20 bg-red-500/10 text-red-300 hover:bg-red-500/20 transition text-sm"
                          >
                            Try again
                          </button>

                        </div>
                      )}


                      {/* ================= EMPTY ================= */}
                      {!lessonsLoading &&
                        !lessonsError &&
                        lessons.length === 0 && (
                          <div className="rounded-3xl border border-white/10 bg-white/[0.04] backdrop-blur-xl p-10">

                            <div className="flex flex-col items-center justify-center text-center">

                              <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center">

                                {activeLessonSection === "Vocabulary" && (
                                  <BookOpen
                                    size={30}
                                    className="text-slate-500"
                                  />
                                )}

                                {activeLessonSection === "Grammar" && (
                                  <Languages
                                    size={30}
                                    className="text-slate-500"
                                  />
                                )}

                                {activeLessonSection === "Listening" && (
                                  <Headphones
                                    size={30}
                                    className="text-slate-500"
                                  />
                                )}

                                {activeLessonSection === "Speaking" && (
                                  <MessageCircle
                                    size={30}
                                    className="text-slate-500"
                                  />
                                )}

                                {activeLessonSection === "Reading" && (
                                  <Eye
                                    size={30}
                                    className="text-slate-500"
                                  />
                                )}

                              </div>

                              <h3 className="text-xl font-bold text-white mt-6">
                                No {activeLessonSection.toLowerCase()} lesson found
                              </h3>

                              <p className="text-sm text-slate-500 max-w-lg mt-2">
                                There are no {activeLessonSection.toLowerCase()} lessons
                                available for {selectedLanguage.name} at level {activeLevel}.
                              </p>

                            </div>

                          </div>
                        )}


                      {/* ================= VOCABULARY ================= */}
                      {!lessonsLoading &&
                        !lessonsError &&
                        activeLessonSection === "Vocabulary" &&
                        lessons.length > 0 && (

                          <div className="rounded-3xl border border-white/10 bg-white/[0.04] backdrop-blur-xl p-6 sm:p-8">

                            <div className="flex items-center gap-3 mb-8">

                              <div className="w-12 h-12 rounded-2xl bg-blue-500/10 flex items-center justify-center">
                                <BookOpen
                                  size={22}
                                  className="text-blue-400"
                                />
                              </div>

                              <div>

                                <h3 className="text-2xl font-bold text-white">
                                  Vocabulary
                                </h3>

                                <p className="text-sm text-slate-500">
                                  Learn useful words and expressions.
                                </p>

                              </div>

                            </div>


                            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">

                              {lessons.map((lesson) => (

                                <motion.div
                                  key={lesson.id}
                                  layout
                                  whileHover={{ y: -3 }}
                                  className="
                                    p-5 rounded-2xl
                                    border border-white/10
                                    bg-white/[0.03]
                                    hover:bg-white/[0.07]
                                    transition
                                  "
                                >

                                  {/* WORD */}
                                  <p className="text-lg font-semibold text-white">
                                    {lesson.vocabulary_word ||
                                      lesson.word ||
                                      "Word unavailable"}
                                  </p>

                                  {/* TRANSLATION */}
                                  <p className="text-sm text-blue-400 mt-2">
                                    {lesson.vocabulary_translation ||
                                      lesson.translation ||
                                      "Translation unavailable"}
                                  </p>

                                  {/* INFORMATION */}
                                  <p className="text-xs text-slate-600 mt-3">
                                    {lesson.language_name || selectedLanguage.name}
                                    {" • "}
                                    {lesson.level_code || activeLevel}
                                  </p>

                                  {/* DESCRIPTION */}
                                  {lesson.description && (
                                    <p className="text-sm text-slate-500 mt-3 leading-6">
                                      {lesson.description}
                                    </p>
                                  )}

                                  <button
                                    type="button"
                                    className="
                                      mt-4 w-full
                                      flex items-center
                                      justify-center gap-2
                                      px-4 py-2.5
                                      rounded-xl
                                      border border-white/10
                                      bg-white/[0.03]
                                      text-xs text-slate-400
                                      hover:text-white
                                      hover:bg-white/[0.08]
                                      transition
                                    "
                                  >
                                    Learn word
                                    <ChevronRight size={14} />
                                  </button>

                                </motion.div>

                              ))}

                            </div>

                          </div>
                        )}


                      {/* ================= GRAMMAR ================= */}
                      {!lessonsLoading &&
                        !lessonsError &&
                        activeLessonSection === "Grammar" &&
                        lessons.length > 0 && (

                          <div className="rounded-3xl border border-white/10 bg-white/[0.04] backdrop-blur-xl p-6 sm:p-8">

                            <div className="flex items-center gap-3 mb-8">

                              <div className="w-12 h-12 rounded-2xl bg-purple-500/10 flex items-center justify-center">
                                <Languages
                                  size={22}
                                  className="text-purple-400"
                                />
                              </div>

                              <div>

                                <h3 className="text-2xl font-bold text-white">
                                  Grammar
                                </h3>

                                <p className="text-sm text-slate-500">
                                  Understand the structure of the language.
                                </p>

                              </div>

                            </div>


                            <div className="space-y-5">

                              {lessons.map((lesson) => {

                                let grammarContent = {};

                                try {
                                  grammarContent =
                                    typeof lesson.content === "string"
                                      ? JSON.parse(lesson.content)
                                      : lesson.content || {};
                                } catch {
                                  grammarContent = {};
                                }

                                return (
                                  <div
                                    key={lesson.id}
                                    className="
                                      p-6 rounded-2xl
                                      border border-white/10
                                      bg-slate-900/40
                                      hover:bg-slate-900/60
                                      transition
                                    "
                                  >

                                    {/* LANGUAGE + LEVEL */}
                                    <div className="flex flex-wrap items-center gap-2">

                                      <span className="px-3 py-1 rounded-full bg-purple-500/10 border border-purple-400/20 text-xs text-purple-400 font-semibold uppercase tracking-widest">
                                        {lesson.language_name ||
                                          selectedLanguage.name}
                                      </span>

                                      <span className="text-xs text-slate-400">
                                        {lesson.level_code || activeLevel}
                                      </span>

                                    </div>


                                    {/* TITLE */}
                                    <h4 className="text-xl font-bold text-white mt-3">
                                      {lesson.title ||
                                        "Untitled grammar lesson"}
                                    </h4>


                                    {/* DESCRIPTION */}
                                    {lesson.description && (
                                      <p className="text-slate-400 mt-3 leading-7">
                                        {lesson.description}
                                      </p>
                                    )}


                                    {/* EXAMPLE */}
                                    {(grammarContent.example_label ||
                                      grammarContent.example) && (

                                      <div className="
                                        mt-6 p-4 rounded-xl
                                        bg-white/5
                                        border border-white/5
                                      ">

                                        <p className="text-sm text-slate-400">
                                          {grammarContent.formul ||
                                            "Formul"}
                                        </p>

                                        <p className="text-lg font-semibold text-white mt-1">
                                          {grammarContent.example ||
                                            "Example unavailable"}
                                        </p>

                                      </div>
                                    )}

                                  </div>
                                );
                              })}

                            </div>

                          </div>
                        )}


                      {/* ================= LISTENING ================= */}
                      {!lessonsLoading &&
                        !lessonsError &&
                        activeLessonSection === "Listening" &&
                        lessons.length > 0 && (

                          <div className="rounded-3xl border border-white/10 bg-white/[0.04] backdrop-blur-xl p-6 sm:p-8">

                            <div className="flex items-center gap-3 mb-8">

                              <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 flex items-center justify-center">
                                <Headphones
                                  size={22}
                                  className="text-cyan-400"
                                />
                              </div>

                              <div>

                                <h3 className="text-2xl font-bold text-white">
                                  Listening
                                </h3>

                                <p className="text-sm text-slate-500">
                                  Train your listening comprehension.
                                </p>

                              </div>

                            </div>


                            <div className="space-y-6">

                              {lessons.map((lesson) => {

                                const audioUrl =
                                  lesson.audio_url
                                    ? lesson.audio_url.startsWith("http")
                                      ? lesson.audio_url
                                      : `${API_URL}${lesson.audio_url}`
                                    : null;

                                const transcript =
                                  lesson.transcript ||
                                  lesson.content ||
                                  "";

                                return (
                                  <div
                                    key={lesson.id}
                                    className="
                                      flex flex-col
                                      items-center
                                      justify-center
                                      text-center
                                      p-10
                                      rounded-2xl
                                      border border-white/10
                                      bg-slate-900/40
                                    "
                                  >

                                    <div className="w-20 h-20 rounded-full bg-cyan-500/10 flex items-center justify-center">
                                      <Volume2
                                        size={30}
                                        className="text-cyan-400"
                                      />
                                    </div>


                                    {/* TITLE */}
                                    <h4 className="text-xl font-bold text-white mt-6">
                                      {lesson.title ||
                                        "Listen and understand"}
                                    </h4>


                                    {/* DESCRIPTION */}
                                    <p className="text-slate-500 max-w-lg mt-2">
                                      {lesson.description ||
                                        "Listen to the audio and understand the meaning."}
                                    </p>


                                    {/* LANGUAGE + LEVEL */}
                                    <div className="flex flex-wrap items-center justify-center gap-2 mt-4">

                                      <span className="px-3 py-1 rounded-lg bg-blue-500/10 border border-blue-400/20 text-blue-300 text-xs font-medium">
                                        {lesson.language_name ||
                                          selectedLanguage.name}
                                      </span>

                                      <span className="px-3 py-1 rounded-lg bg-cyan-500/10 border border-cyan-400/20 text-cyan-300 text-xs font-medium">
                                        {lesson.level_code ||
                                          activeLevel}
                                      </span>

                                    </div>


                                    {/* AUDIO */}
                                    {audioUrl ? (

                                      <div className="w-full max-w-xl mt-6">

                                        <audio
                                          id={`listening-audio-${lesson.id}`}
                                          controls
                                          className="w-full"
                                          src={audioUrl}
                                        >
                                          Your browser does not support audio.
                                        </audio>

                                      </div>

                                    ) : (

                                      <div className="
                                        mt-6 px-4 py-3
                                        rounded-xl
                                        bg-slate-800/50
                                        border border-white/10
                                        text-sm text-slate-500
                                      ">
                                        No audio available for this lesson.
                                      </div>
                                    )}


                                    {/* TRANSCRIPT */}
                                    {transcript && (

                                      <div className="
                                        w-full max-w-xl
                                        mt-6 p-5
                                        rounded-2xl
                                        border border-white/10
                                        bg-white/[0.03]
                                        text-left
                                      ">

                                        <div className="flex items-center gap-2 mb-3">

                                          <MessageCircle
                                            size={16}
                                            className="text-cyan-400"
                                          />

                                          <span className="text-sm font-semibold text-white">
                                            Transcript
                                          </span>

                                        </div>

                                        <p className="text-sm leading-6 text-slate-400 whitespace-pre-line">
                                          {transcript}
                                        </p>

                                      </div>
                                    )}


                                    {/* START LISTENING */}
                                    {audioUrl && (

                                      <button
                                        type="button"
                                        onClick={() => {

                                          const audio =
                                            document.getElementById(
                                              `listening-audio-${lesson.id}`
                                            );

                                          if (audio) {
                                            audio.currentTime = 0;
                                            audio.play();
                                          }

                                        }}
                                        className="
                                          mt-6 px-6 py-3
                                          rounded-xl
                                          bg-cyan-500/10
                                          text-cyan-300
                                          border border-cyan-400/20
                                          hover:bg-cyan-500/20
                                          transition
                                        "
                                      >

                                        <span className="flex items-center gap-2">
                                          <Play size={17} />
                                          Start listening
                                        </span>

                                      </button>
                                    )}

                                  </div>
                                );
                              })}

                            </div>

                          </div>
                        )}


                      {/* ================= SPEAKING ================= */}
                      {!lessonsLoading &&
                        !lessonsError &&
                        activeLessonSection === "Speaking" &&
                        lessons.length > 0 && (

                          <div className="rounded-3xl border border-white/10 bg-white/[0.04] backdrop-blur-xl p-6 sm:p-8">

                            <div className="flex items-center gap-3 mb-8">

                              <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 flex items-center justify-center">
                                <MessageCircle
                                  size={22}
                                  className="text-emerald-400"
                                />
                              </div>

                              <div>

                                <h3 className="text-2xl font-bold text-white">
                                  Speaking
                                </h3>

                                <p className="text-sm text-slate-500">
                                  Practice pronunciation and speaking.
                                </p>

                              </div>

                            </div>


                            <div className="space-y-8">

                              {lessons.map((lesson) => {

                                let speakingContent = {};

                                try {
                                  speakingContent =
                                    typeof lesson.content === "string"
                                      ? JSON.parse(lesson.content)
                                      : lesson.content || {};
                                } catch {
                                  speakingContent = {};
                                }

                                const sentence =
                                  lesson.sentence ||
                                  speakingContent.sentence ||
                                  lesson.title ||
                                  "No sentence available.";

                                const audioUrl =
                                  lesson.audio_url
                                    ? lesson.audio_url.startsWith("http")
                                      ? lesson.audio_url
                                      : `${API_URL}${lesson.audio_url}`
                                    : null;

                                return (
                                  <div
                                    key={lesson.id}
                                    className="
                                      text-center
                                      p-10
                                      rounded-2xl
                                      border border-white/10
                                      bg-slate-900/40
                                    "
                                  >

                                    {/* LANGUAGE / LEVEL */}
                                    <div className="flex items-center justify-center gap-2 mb-4">

                                      <span className="px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-400/20 text-xs text-emerald-400">
                                        {lesson.language_name ||
                                          selectedLanguage.name}
                                      </span>

                                      <span className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs text-slate-400">
                                        {lesson.level_code ||
                                          activeLevel}
                                      </span>

                                    </div>


                                    {/* TITLE */}
                                    {lesson.title && (
                                      <h4 className="text-xl font-bold text-white mb-3">
                                        {lesson.title}
                                      </h4>
                                    )}


                                    {/* DESCRIPTION */}
                                    {lesson.description && (
                                      <p className="text-sm text-slate-500 max-w-lg mx-auto">
                                        {lesson.description}
                                      </p>
                                    )}


                                    {/* INSTRUCTION */}
                                    <p className="text-sm text-slate-500 mt-5">
                                      Repeat this sentence
                                    </p>


                                    {/* SENTENCE */}
                                    <p className="text-2xl font-semibold text-white mt-4">
                                      {sentence}
                                    </p>


                                    {/* AUDIO */}
                                    {audioUrl ? (

                                      <button
                                        type="button"
                                        onClick={() => {

                                          const audio =
                                            new Audio(audioUrl);

                                          audio.play().catch(
                                            (error) =>
                                              console.error(
                                                "Erreur lecture audio:",
                                                error
                                              )
                                          );

                                        }}
                                        className="
                                          mt-7
                                          w-16 h-16
                                          rounded-full
                                          bg-emerald-500/10
                                          border border-emerald-400/20
                                          text-emerald-400
                                          hover:bg-emerald-500/20
                                          transition
                                        "
                                      >
                                        <Volume2
                                          size={24}
                                          className="mx-auto"
                                        />
                                      </button>

                                    ) : (

                                      <div className="
                                        mt-7
                                        w-16 h-16 mx-auto
                                        rounded-full
                                        bg-slate-500/10
                                        border border-white/10
                                        text-slate-600
                                        flex items-center
                                        justify-center
                                      ">
                                        <Volume2 size={24} />
                                      </div>

                                    )}


                                    <p className="text-xs text-slate-600 mt-4">
                                      Speaking practice will use your microphone.
                                    </p>

                                  </div>
                                );

                              })}

                            </div>

                          </div>
                        )}


                      {/* ================= READING ================= */}
                      {!lessonsLoading &&
                        !lessonsError &&
                        activeLessonSection === "Reading" &&
                        lessons.length > 0 && (

                          <div className="rounded-3xl border border-white/10 bg-white/[0.04] backdrop-blur-xl p-6 sm:p-8">

                            <div className="flex items-center gap-3 mb-8">

                              <div className="w-12 h-12 rounded-2xl bg-orange-500/10 flex items-center justify-center">
                                <Eye
                                  size={22}
                                  className="text-orange-400"
                                />
                              </div>

                              <div>

                                <h3 className="text-2xl font-bold text-white">
                                  Reading
                                </h3>

                                <p className="text-sm text-slate-500">
                                  Improve your reading comprehension.
                                </p>

                              </div>

                            </div>


                            <div className="space-y-5">

                              {lessons.map((lesson) => {

                                const readingContent =
                                  typeof lesson.content === "string"
                                    ? lesson.content
                                    : lesson.content?.content ||
                                      lesson.reading_content ||
                                      "";

                                return (
                                  <article
                                    key={lesson.id}
                                    className="
                                      p-6 rounded-2xl
                                      border border-white/10
                                      bg-slate-900/40
                                      hover:bg-slate-900/60
                                      transition
                                    "
                                  >

                                    {/* LANGUAGE / LEVEL */}
                                    <div className="flex flex-wrap items-center gap-2">

                                      <span className="
                                        px-3 py-1
                                        rounded-full
                                        bg-orange-500/10
                                        border border-orange-400/20
                                        text-xs
                                        text-orange-400
                                        font-semibold
                                        uppercase
                                        tracking-widest
                                      ">
                                        {lesson.language_name ||
                                          selectedLanguage.name}
                                      </span>

                                      <span className="text-xs text-slate-400">
                                        {lesson.level_code ||
                                          activeLevel}
                                      </span>

                                    </div>


                                    {/* TITLE */}
                                    <h4 className="text-2xl font-bold text-white mt-3">
                                      {lesson.title ||
                                        "Reading lesson"}
                                    </h4>


                                    {/* DESCRIPTION */}
                                    {lesson.description && (
                                      <p className="text-slate-500 text-sm mt-3">
                                        {lesson.description}
                                      </p>
                                    )}


                                    {/* CONTENT */}
                                    <p className="
                                      text-slate-400
                                      leading-8
                                      mt-5
                                      whitespace-pre-line
                                    ">
                                      {readingContent ||
                                        "No reading content available."}
                                    </p>


                                    {/* START */}
                                    <button
                                      type="button"
                                      className="
                                        mt-6
                                        px-5 py-3
                                        rounded-xl
                                        bg-white/5
                                        hover:bg-white/10
                                        transition
                                        text-sm
                                        font-semibold
                                        text-white
                                      "
                                    >
                                      Start reading
                                    </button>

                                  </article>
                                );

                              })}

                            </div>

                          </div>
                        )}

                    </motion.div>

                  </AnimatePresence>

                </div>
              </motion.section>
            )}
          </AnimatePresence>

          {/* ================= EXERCISES SECTION ================= */}
          <AnimatePresence mode="wait">
            {showExercises && (
              <motion.section
                id="exercises-section"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 30 }}
                transition={{ duration: 0.35 }}
                className="min-h-screen pt-28 pb-20"
              >
                <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">

                  {/* ================= HEADER ================= */}
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-5 mb-10">

                    <div>

                      <button
                        type="button"
                        onClick={closeExercises}
                        className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white transition mb-5"
                      >
                        <ChevronLeft size={17} />
                        Back to levels
                      </button>

                      <div className="flex items-center gap-4">

                        <div className="text-5xl">
                          {/* {selectedLanguage.flagImageChoose} */}
                          <img
                            src={`http://localhost:5000/uploads/flags/${selectedLanguage.flagImageChoose}`}
                            className="w-full h-20 object-cover rounded-xl shadow-lg"
                            alt={`${selectedLanguage.name} flag`}
                          />
                        </div>

                        <div>

                          <p className="text-sm text-purple-400 font-semibold uppercase tracking-widest">
                            {selectedLanguage.name}
                          </p>

                          <h2 className="text-3xl sm:text-4xl font-bold mt-1">
                            {activeLevel} Exercises
                          </h2>

                          <p className="text-slate-400 mt-2">
                            Practice your {selectedLanguage.name} skills
                            through interactive exercises.
                          </p>

                        </div>

                      </div>

                    </div>

                    {/* Level badge */}
                    <div className="self-start md:self-center px-4 py-2 rounded-xl border border-purple-400/20 bg-purple-500/10">

                      <span className="text-xs text-slate-400">
                        Current level
                      </span>

                      <p className="text-lg font-bold text-purple-300">
                        {activeLevel}
                      </p>

                    </div>

                  </div>


                  {/* ================= EXERCISE NAVIGATION ================= */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-10">

                    {[
                      {
                        id: "Vocabulary",
                        icon: BookOpen,
                        description: "Practice words",
                        color: "blue",
                      },
                      {
                        id: "Grammar",
                        icon: Languages,
                        description: "Practice grammar",
                        color: "purple",
                      },
                      {
                        id: "Listening",
                        icon: Headphones,
                        description: "Train your ear",
                        color: "cyan",
                      },
                      {
                        id: "Speaking",
                        icon: MessageCircle,
                        description: "Practice speaking",
                        color: "emerald",
                      },
                    ].map((item) => {

                      const Icon = item.icon;

                      const isActive =
                        activeExerciseSection === item.id;

                      return (
                        <motion.button
                          key={item.id}
                          type="button"
                          whileHover={{ y: -3 }}
                          whileTap={{ scale: 0.97 }}
                          onClick={() =>
                            changeExerciseSection(item.id)
                          }
                          className={`
                            p-4 rounded-2xl border text-left transition-all
                            ${
                              isActive
                                ? "border-purple-400/40 bg-purple-500/10 shadow-lg shadow-purple-500/10"
                                : "border-white/10 bg-white/[0.04] hover:bg-white/[0.08]"
                            }
                          `}
                        >

                          <div
                            className={`
                              w-10 h-10 rounded-xl
                              flex items-center justify-center mb-3
                              ${
                                isActive
                                  ? "bg-purple-500/20 text-purple-300"
                                  : "bg-white/5 text-slate-400"
                              }
                            `}
                          >
                            <Icon size={19} />
                          </div>

                          <p className="text-sm font-semibold text-white">
                            {item.id}
                          </p>

                          <p className="text-[11px] text-slate-500 mt-1">
                            {item.description}
                          </p>

                        </motion.button>
                      );

                    })}

                  </div>


                  {/* ================= ACTIVE EXERCISE ================= */}
                  <AnimatePresence mode="wait">

                  <motion.div
                    key={activeExerciseSection}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.25 }}
                  >

                    {/* ================= LOADING ================= */}
                    {exercisesLoading && (
                      <div className="
                        rounded-3xl
                        border border-white/10
                        bg-white/[0.04]
                        backdrop-blur-xl
                        p-10
                      ">

                        <div className="
                          flex flex-col
                          items-center
                          justify-center
                          text-center
                        ">

                          <div className="
                            w-12 h-12
                            border-2
                            border-purple-400/30
                            border-t-purple-400
                            rounded-full
                            animate-spin
                          " />

                          <p className="text-sm text-slate-400 mt-5">
                            Loading {activeExerciseSection.toLowerCase()} exercises...
                          </p>

                        </div>

                      </div>
                    )}


                    {/* ================= ERROR ================= */}
                    {!exercisesLoading &&
                      exercisesError && (

                        <div className="
                          rounded-3xl
                          border border-red-400/20
                          bg-red-500/10
                          p-10
                          text-center
                        ">

                          <div className="
                            w-16 h-16
                            mx-auto
                            rounded-2xl
                            bg-red-500/10
                            flex items-center
                            justify-center
                          ">
                            <CircleAlert
                              size={28}
                              className="text-red-400"
                            />
                          </div>

                          <h3 className="
                            text-xl
                            font-bold
                            text-white
                            mt-5
                          ">
                            Unable to load exercises
                          </h3>

                          <p className="
                            text-sm
                            text-red-300/80
                            mt-2
                          ">
                            {exercisesError}
                          </p>

                          <button
                            type="button"
                            onClick={() => {
                              setExercisesError("");
                              setExercises([]);
                            }}
                            className="
                              mt-6
                              px-5 py-2.5
                              rounded-xl
                              border border-red-400/20
                              bg-red-500/10
                              text-red-300
                              hover:bg-red-500/20
                              transition
                              text-sm
                            "
                          >
                            Try again
                          </button>

                        </div>
                      )}


                    {/* ================= EMPTY ================= */}
                    {!exercisesLoading &&
                      !exercisesError &&
                      exercises.length === 0 && (

                        <div className="
                          rounded-3xl
                          border border-white/10
                          bg-white/[0.04]
                          backdrop-blur-xl
                          p-10
                        ">

                          <div className="
                            flex flex-col
                            items-center
                            justify-center
                            text-center
                          ">

                            <div className="
                              w-20 h-20
                              rounded-full
                              bg-white/5
                              flex items-center
                              justify-center
                            ">

                              {activeExerciseSection === "Vocabulary" && (
                                <BookOpen
                                  size={30}
                                  className="text-slate-500"
                                />
                              )}

                              {activeExerciseSection === "Grammar" && (
                                <Languages
                                  size={30}
                                  className="text-slate-500"
                                />
                              )}

                              {activeExerciseSection === "Listening" && (
                                <Headphones
                                  size={30}
                                  className="text-slate-500"
                                />
                              )}

                              {activeExerciseSection === "Speaking" && (
                                <MessageCircle
                                  size={30}
                                  className="text-slate-500"
                                />
                              )}

                            </div>

                            <h3 className="
                              text-xl
                              font-bold
                              text-white
                              mt-6
                            ">
                              No exercises available
                            </h3>

                            <p className="
                              text-sm
                              text-slate-500
                              max-w-lg
                              mt-2
                            ">
                              There are no{" "}
                              {activeExerciseSection.toLowerCase()}
                              {" "}exercises available for{" "}
                              {selectedLanguage.name}
                              {" "}at level{" "}
                              {activeLevel}.
                            </p>

                          </div>

                        </div>
                      )}


                    {/* ================= EXERCISE ================= */}
                    {!exercisesLoading &&
                      !exercisesError &&
                      exercises.length > 0 &&
                      hasCurrentExercise && (

                        <div className="
                          rounded-3xl
                          border border-white/10
                          bg-white/[0.04]
                          backdrop-blur-xl
                          p-6 sm:p-8
                        ">

                          {/* ================= HEADER ================= */}
                          <div className="
                            flex flex-col
                            sm:flex-row
                            sm:items-center
                            sm:justify-between
                            gap-4
                            mb-8
                          ">

                            <div className="flex items-center gap-3">

                              <div className={`
                                w-12 h-12
                                rounded-2xl
                                flex items-center
                                justify-center
                                ${
                                  activeExerciseSection === "Vocabulary"
                                    ? "bg-blue-500/10 text-blue-400"
                                    : activeExerciseSection === "Grammar"
                                    ? "bg-purple-500/10 text-purple-400"
                                    : activeExerciseSection === "Listening"
                                    ? "bg-cyan-500/10 text-cyan-400"
                                    : "bg-emerald-500/10 text-emerald-400"
                                }
                              `}>

                                {activeExerciseSection === "Vocabulary" && (
                                  <BookOpen size={22} />
                                )}

                                {activeExerciseSection === "Grammar" && (
                                  <Languages size={22} />
                                )}

                                {activeExerciseSection === "Listening" && (
                                  <Headphones size={22} />
                                )}

                                {activeExerciseSection === "Speaking" && (
                                  <MessageCircle size={22} />
                                )}

                              </div>

                              <div>

                                <h3 className="text-2xl font-bold">
                                  {activeExerciseSection} Exercise
                                </h3>

                                <p className="text-sm text-slate-500">
                                  Practice your{" "}
                                  {selectedLanguage.name}
                                  {" "}skills at{" "}
                                  {activeLevel}.
                                </p>

                              </div>

                            </div>


                            {/* SCORE */}
                            <div className="text-right">

                              <p className="text-xs text-slate-500">
                                Score
                              </p>

                              <p className={`
                                text-xl font-bold
                                ${
                                  activeExerciseSection === "Vocabulary"
                                    ? "text-blue-400"
                                    : activeExerciseSection === "Grammar"
                                    ? "text-purple-400"
                                    : activeExerciseSection === "Listening"
                                    ? "text-cyan-400"
                                    : "text-emerald-400"
                                }
                              `}>
                                {exerciseScore}/{totalExerciseQuestions}
                              </p>

                            </div>

                          </div>


                          {/* ================= PROGRESS ================= */}
                          {!exerciseCompleted && (

                            <div className="mb-6">

                              <div className="
                                flex
                                justify-between
                                text-xs
                                mb-2
                              ">

                                <span className="text-slate-500">
                                  Question {exerciseIndex + 1} of{" "}
                                  {totalExerciseQuestions}
                                </span>

                                <span className={
                                  activeExerciseSection === "Vocabulary"
                                    ? "text-blue-400"
                                    : activeExerciseSection === "Grammar"
                                    ? "text-purple-400"
                                    : activeExerciseSection === "Listening"
                                    ? "text-cyan-400"
                                    : "text-emerald-400"
                                }>
                                  {exercisePercentage}%
                                </span>

                              </div>


                              <div className="
                                h-2
                                rounded-full
                                bg-slate-800
                                overflow-hidden
                              ">

                                <motion.div
                                  initial={{ width: 0 }}
                                  animate={{
                                    width: `${exercisePercentage}%`,
                                  }}
                                  className={`
                                    h-full
                                    rounded-full
                                    bg-gradient-to-r
                                    ${
                                      activeExerciseSection === "Vocabulary"
                                        ? "from-blue-500 to-cyan-400"
                                        : activeExerciseSection === "Grammar"
                                        ? "from-purple-500 to-pink-400"
                                        : activeExerciseSection === "Listening"
                                        ? "from-cyan-500 to-blue-400"
                                        : "from-emerald-500 to-cyan-400"
                                    }
                                  `}
                                />

                              </div>

                            </div>
                          )}


                          {/* ================= COMPLETED ================= */}
                          {exerciseCompleted ? (

                            <ExerciseResult
                              score={exerciseScore}
                              total={totalExerciseQuestions}
                              onRetry={resetExercise}
                              onBack={closeExercises}
                            />

                          ) : (

                            <div>

                              {/* =================================================
                                  VOCABULARY / GRAMMAR
                              ================================================= */}
                              {(activeExerciseSection === "Vocabulary" ||
                                activeExerciseSection === "Grammar") && (

                                <div className="
                                  p-6
                                  rounded-2xl
                                  border border-white/10
                                  bg-slate-900/40
                                ">

                                  <p className={`
                                    text-xs
                                    uppercase
                                    tracking-widest
                                    font-semibold
                                    ${
                                      activeExerciseSection === "Vocabulary"
                                        ? "text-blue-400"
                                        : "text-purple-400"
                                    }
                                  `}>
                                    {activeExerciseSection}
                                  </p>


                                  {/* QUESTION */}
                                  <h4 className="
                                    text-xl
                                    font-bold
                                    mt-3
                                  ">
                                    {currentExercise.question}
                                  </h4>


                                  {/* ANSWERS */}
                                  <div className={`
                                    mt-6
                                    ${
                                      activeExerciseSection === "Vocabulary"
                                        ? "grid sm:grid-cols-2 gap-3"
                                        : "space-y-3"
                                    }
                                  `}>

                                    {currentExercise.answers.map(
                                      (answer, index) => {

                                        const isSelected =
                                          selectedAnswer === answer;

                                        const isCorrect =
                                          answerStatus &&
                                          answer ===
                                            currentExercise.correctAnswer;

                                        const isWrong =
                                          answerStatus === "incorrect" &&
                                          isSelected;

                                        return (

                                          <button
                                            key={`${currentExercise.id}-${index}`}
                                            type="button"
                                            disabled={!!answerStatus}
                                            onClick={() =>
                                              setSelectedAnswer(answer)
                                            }
                                            className={`
                                              p-4
                                              rounded-xl
                                              border
                                              text-left
                                              transition-all
                                              ${
                                                isCorrect
                                                  ? "border-emerald-400/50 bg-emerald-500/10 text-emerald-300"
                                                  : isWrong
                                                  ? "border-red-400/50 bg-red-500/10 text-red-300"
                                                  : isSelected
                                                  ? activeExerciseSection === "Vocabulary"
                                                    ? "border-blue-400/50 bg-blue-500/10 text-blue-300"
                                                    : "border-purple-400/50 bg-purple-500/10 text-purple-300"
                                                  : "border-white/10 bg-white/5 hover:bg-white/10"
                                              }
                                            `}
                                          >
                                            {answer}
                                          </button>

                                        );
                                      }
                                    )}

                                  </div>


                                  {/* ================= RESULT ================= */}
                                  <AnimatePresence>

                                    {answerStatus && (

                                      <motion.div
                                        initial={{
                                          opacity: 0,
                                          y: 10,
                                        }}
                                        animate={{
                                          opacity: 1,
                                          y: 0,
                                        }}
                                        className={`
                                          mt-6
                                          p-4
                                          rounded-xl
                                          border
                                          ${
                                            answerStatus === "correct"
                                              ? "border-emerald-400/20 bg-emerald-500/10"
                                              : "border-red-400/20 bg-red-500/10"
                                          }
                                        `}
                                      >

                                        <p className={
                                          answerStatus === "correct"
                                            ? "text-emerald-300 font-semibold"
                                            : "text-red-300 font-semibold"
                                        }>
                                          {answerStatus === "correct"
                                            ? "✓ Correct answer!"
                                            : "✕ Incorrect answer"}
                                        </p>


                                        {answerStatus === "incorrect" && (

                                          <p className="
                                            text-sm
                                            text-slate-400
                                            mt-1
                                          ">
                                            Correct answer:{" "}
                                            <span className="
                                              text-white
                                              font-semibold
                                            ">
                                              {currentExercise.correctAnswer}
                                            </span>
                                          </p>

                                        )}

                                      </motion.div>

                                    )}

                                  </AnimatePresence>


                                  {/* ================= ACTION ================= */}
                                  <div className="
                                    flex
                                    justify-end
                                    mt-6
                                  ">

                                    {!answerStatus ? (

                                      <button
                                        type="button"
                                        disabled={!selectedAnswer}
                                        onClick={validateAnswer}
                                        className={`
                                          px-6
                                          py-3
                                          rounded-xl
                                          text-white
                                          font-semibold
                                          transition
                                          disabled:opacity-40
                                          disabled:cursor-not-allowed
                                          ${
                                            activeExerciseSection === "Vocabulary"
                                              ? "bg-blue-500 hover:bg-blue-400"
                                              : "bg-purple-500 hover:bg-purple-400"
                                          }
                                        `}
                                      >
                                        Check answer
                                      </button>

                                    ) : (

                                      <button
                                        type="button"
                                        onClick={nextExerciseQuestion}
                                        className="
                                          px-6 py-3
                                          rounded-xl
                                          bg-white
                                          text-slate-950
                                          hover:bg-slate-200
                                          font-semibold
                                          transition
                                          flex items-center gap-2
                                        "
                                      >
                                        {exerciseIndex + 1 >=
                                        totalExerciseQuestions
                                          ? "Finish exercise"
                                          : "Next question"}

                                        <ChevronRight size={17} />

                                      </button>

                                    )}

                                  </div>

                                </div>
                              )}


                              {/* =================================================
                                  LISTENING
                              ================================================= */}
                              {activeExerciseSection === "Listening" && (

                                <div className="
                                  flex
                                  flex-col
                                  items-center
                                  text-center
                                  p-8
                                  rounded-2xl
                                  border border-white/10
                                  bg-slate-900/40
                                ">

                                  <p className="
                                    text-xs
                                    text-cyan-400
                                    uppercase
                                    tracking-widest
                                    font-semibold
                                  ">
                                    Listening
                                  </p>


                                  <h4 className="
                                    text-xl
                                    font-bold
                                    mt-3
                                  ">
                                    {currentExercise.question}
                                  </h4>


                                  {/* AUDIO */}
                                  <button
                                    type="button"
                                    onClick={() => {

                                      if (!currentExercise.audioUrl) {
                                        showNotification(
                                          "error",
                                          "No audio is available for this exercise."
                                        );
                                        return;
                                      }

                                      const audio =
                                        new Audio(
                                          currentExercise.audioUrl
                                        );

                                      audio.play().catch(
                                        (error) => {
                                          console.error(
                                            "Audio playback error:",
                                            error
                                          );

                                          showNotification(
                                            "error",
                                            "Unable to play the audio."
                                          );
                                        }
                                      );

                                    }}
                                    className="
                                      mt-7
                                      w-20 h-20
                                      rounded-full
                                      bg-cyan-500/10
                                      border border-cyan-400/20
                                      text-cyan-400
                                      hover:bg-cyan-500/20
                                      transition
                                      flex
                                      items-center
                                      justify-center
                                    "
                                  >
                                    <Volume2 size={30} />
                                  </button>


                                  <p className="
                                    text-xs
                                    text-slate-500
                                    mt-4
                                  ">
                                    Press the button to listen.
                                  </p>


                                  {/* ANSWERS */}
                                  <div className="
                                    grid
                                    sm:grid-cols-2
                                    gap-3
                                    w-full
                                    max-w-2xl
                                    mt-8
                                  ">

                                    {currentExercise.answers.map(
                                      (answer, index) => {

                                        const isSelected =
                                          selectedAnswer === answer;

                                        const isCorrect =
                                          answerStatus &&
                                          answer ===
                                            currentExercise.correctAnswer;

                                        const isWrong =
                                          answerStatus === "incorrect" &&
                                          isSelected;

                                        return (

                                          <button
                                            key={`${currentExercise.id}-${index}`}
                                            type="button"
                                            disabled={!!answerStatus}
                                            onClick={() =>
                                              setSelectedAnswer(answer)
                                            }
                                            className={`
                                              p-4
                                              rounded-xl
                                              border
                                              text-left
                                              transition-all
                                              ${
                                                isCorrect
                                                  ? "border-emerald-400/50 bg-emerald-500/10 text-emerald-300"
                                                  : isWrong
                                                  ? "border-red-400/50 bg-red-500/10 text-red-300"
                                                  : isSelected
                                                  ? "border-cyan-400/50 bg-cyan-500/10 text-cyan-300"
                                                  : "border-white/10 bg-white/5 hover:bg-cyan-500/10 hover:border-cyan-400/30"
                                              }
                                            `}
                                          >
                                            {answer}
                                          </button>

                                        );
                                      }
                                    )}

                                  </div>


                                  {/* RESULT */}
                                  <AnimatePresence>

                                    {answerStatus && (

                                      <motion.div
                                        initial={{
                                          opacity: 0,
                                          y: 10,
                                        }}
                                        animate={{
                                          opacity: 1,
                                          y: 0,
                                        }}
                                        className={`
                                          w-full
                                          max-w-2xl
                                          mt-6
                                          p-4
                                          rounded-xl
                                          border
                                          text-left
                                          ${
                                            answerStatus === "correct"
                                              ? "border-emerald-400/20 bg-emerald-500/10"
                                              : "border-red-400/20 bg-red-500/10"
                                          }
                                        `}
                                      >

                                        <p className={
                                          answerStatus === "correct"
                                            ? "text-emerald-300 font-semibold"
                                            : "text-red-300 font-semibold"
                                        }>
                                          {answerStatus === "correct"
                                            ? "✓ Correct answer!"
                                            : "✕ Incorrect answer"}
                                        </p>


                                        {answerStatus === "incorrect" && (

                                          <p className="
                                            text-sm
                                            text-slate-400
                                            mt-1
                                          ">
                                            Correct answer:{" "}
                                            <span className="
                                              text-white
                                              font-semibold
                                            ">
                                              {currentExercise.correctAnswer}
                                            </span>
                                          </p>

                                        )}

                                      </motion.div>

                                    )}

                                  </AnimatePresence>


                                  {/* ACTION */}
                                  <div className="flex justify-end w-full max-w-2xl mt-6">

                                    {!answerStatus ? (

                                      <button
                                        type="button"
                                        disabled={!selectedAnswer}
                                        onClick={validateAnswer}
                                        className="px-6 py-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 disabled:opacity-40 disabled:cursor-not-allowed text-slate-950 font-semibold transition">
                                        Check answer
                                      </button>

                                    ) : (

                                      <button
                                        type="button"
                                        onClick={nextExerciseQuestion}
                                        className="px-6 py-3 rounded-xl bg-white text-slate-950 hover:bg-slate-200 font-semibold transition flex items-center gap-2">
                                        {exerciseIndex + 1 >=
                                        totalExerciseQuestions
                                          ? "Finish exercise"
                                          : "Next question"}

                                        <ChevronRight size={17} />

                                      </button>

                                    )}

                                  </div>

                                </div>
                              )}


                              {/* =================================================
                                  SPEAKING
                              ================================================= */}
                              {activeExerciseSection === "Speaking" && (

                                <div className="text-center p-10 rounded-2xl border border-white/10 bg-slate-900/40">

                                  <p className="text-xs text-emerald-400 uppercase tracking-widest font-semibold">
                                    Speaking
                                  </p>


                                  <h4 className="text-sm text-slate-500 mt-5">
                                    Repeat this sentence
                                  </h4>


                                  <p className="text-2xl font-semibold text-white mt-4">
                                    {currentExercise.sentence}
                                  </p>


                                  {/* PLAY AUDIO */}
                                  {currentExercise.audioUrl && (

                                    <button
                                      type="button"
                                      onClick={() => {

                                        const audio =
                                          new Audio(
                                            currentExercise.audioUrl
                                          );

                                        audio.play().catch(
                                          (error) =>
                                            console.error(
                                              "Audio playback error:",
                                              error
                                            )
                                        );

                                      }}
                                      className="mt-7 w-16 h-16 rounded-full bg-emerald-500/10 border border-emerald-400/20 text-emerald-400 hover:bg-emerald-500/20 transition">

                                      <Volume2
                                        size={24}
                                        className="mx-auto"
                                      />

                                    </button>

                                  )}


                                  {/* MICROPHONE */}
                                  <button
                                    type="button"
                                    onClick={startSpeakingExercise}
                                    disabled={isListening}
                                    className={`mt-6 px-6 py-3 rounded-xl border transition flex items-center gap-2 mx-auto
                                      ${
                                        isListening
                                          ? "border-emerald-400/40 bg-emerald-500/20 text-emerald-300"
                                          : "border-emerald-400/20 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20"
                                      }
                                    `}
                                  >

                                    <Mic
                                      size={18}
                                    />

                                    {isListening
                                      ? "Listening..."
                                      : "Speak"}

                                  </button>


                                  {/* SPOKEN TEXT */}
                                  {spokenText && (

                                    <div className="max-w-xl mx-auto mt-6 p-4 rounded-xl bg-white/5 border border-white/10">

                                      <p className="text-xs text-slate-500 uppercase tracking-widest">
                                        Your answer
                                      </p>

                                      <p className="text-lg text-white mt-2">
                                        {spokenText}
                                      </p>

                                    </div>

                                  )}


                                  {/* VALIDATE SPEAKING */}
                                  {spokenText &&
                                    !answerStatus && (

                                      <button
                                        type="button"
                                        onClick={validateSpeaking}
                                        className="mt-5 px-6 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold transition">
                                        Check pronunciation
                                      </button>

                                    )}


                                  {/* SPEAKING RESULT */}
                                  {answerStatus && (

                                    <div className={`
                                      max-w-xl
                                      mx-auto
                                      mt-6
                                      p-4
                                      rounded-xl
                                      border
                                      text-left
                                      ${
                                        answerStatus === "correct"
                                          ? "border-emerald-400/20 bg-emerald-500/10"
                                          : "border-red-400/20 bg-red-500/10"
                                      }
                                    `}>

                                      <p className={
                                        answerStatus === "correct"
                                          ? "text-emerald-300 font-semibold"
                                          : "text-red-300 font-semibold"
                                      }>
                                        {answerStatus === "correct"
                                          ? "✓ Good pronunciation!"
                                          : "✕ Try again"}
                                      </p>

                                    </div>

                                  )}


                                  {/* NEXT */}
                                  {answerStatus && (

                                    <button
                                      type="button"
                                      onClick={nextExerciseQuestion}
                                      className="mt-6 px-6 py-3 rounded-xl bg-white text-slate-950 hover:bg-slate-200 font-semibold transition inline-flex items-center gap-2">
                                      {exerciseIndex + 1 >=
                                      totalExerciseQuestions
                                        ? "Finish exercise"
                                        : "Next question"}

                                      <ChevronRight
                                        size={17}
                                      />

                                    </button>

                                  )}

                                  <p className="
                                    text-xs
                                    text-slate-600
                                    mt-5
                                  ">
                                    Speaking practice uses your microphone.
                                  </p>

                                </div>
                              )}

                            </div>
                          )}

                        </div>
                      )}

                  </motion.div>

                  </AnimatePresence>

                </div>
              </motion.section>
            )}
          </AnimatePresence>
        </main>
      )}


      {/* ================= FLUENTIA AI TUTOR MODAL ================= */}
      <AnimatePresence>
        {showTutorModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-slate-950/90 backdrop-blur-xl flex items-center justify-center p-2 sm:p-5"
            onClick={() => setShowTutorModal(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 25 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 20 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-7xl h-[95vh] rounded-3xl border border-blue-400/20 bg-[#080e20] shadow-2xl shadow-blue-950/50 overflow-hidden flex flex-col"
            >

              {/* HEADER */}
              <div className="relative z-20 h-[76px] shrink-0 px-4 sm:px-7 flex items-center justify-between border-b border-white/[0.08] bg-slate-900/60">

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setShowTutorModal(false)}
                    className="w-10 h-10 rounded-xl flex items-center justify-center text-slate-400 hover:text-white transition-all"
                  >
                    <ChevronLeft size={20}/>
                  </button>

                  <div className="relative w-11 h-11 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
                    <AudioLines size={22} className="text-white" />
                  </div>

                  <div>
                    <h2 className="font-bold text-base sm:text-lg text-white">
                      Fluentia AI Assistant
                    </h2>

                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                      <p className="text-[11px] text-emerald-400">
                        Language learning assistant
                      </p>
                    </div>
                  </div>

                </div>

                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-400/30 to-purple-500/30 border border-blue-300/30 flex items-center justify-center shadow-[0_0_50px_rgba(59,130,246,0.25)]">
                  <span className="text-6xl sm:text-7xl">
                    <img
                      src={
                        selectedTutor === "Lina"
                          ? "http://localhost:5000/uploads/Illustration3D/Ambassadrice Fluentia en chemise bleue.png"
                          : selectedTutor === "Alex"
                          ? "http://localhost:5000/uploads/Illustration3D/Tuteur IA Fluentia souriant en 3D.png"
                          : selectedTutor === "Mia"
                          ? "http://localhost:5000/uploads/Illustration3D/Tutrice Fluentia en 3D lumineuse.png"
                          : "http://localhost:5000/uploads/Illustration3D/Jeune mascotte 3D avec idée lumineuse.png"
                      }
                      alt={`${selectedTutor} AI Tutor`}
                      className="w-full h-full object-contain object-bottom"
                    />
                  </span>
                </div>

              </div>


              {/* MODAL CONTENT */}
              <div className="flex-1 min-h-0 flex flex-col">

                {/* CHAT MESSAGES */}
                <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-7 space-y-5">
                  {/* TUTOR PRESENTATION */}
                  <div className="flex items-center justify-center">
                    <div className="relative shrink-0 w-[32%] h-full overflow-hidden rounded-2xl border-b border-white/[0.08] bg-gradient-to-br from-[#101b3c] via-[#10172b] to-[#17103b]">

                      {/* Background decorations */}
                      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_30%,rgba(59,130,246,0.22),transparent_55%)]" />

                      <div className="absolute -top-24 -left-20 w-64 h-64 rounded-full bg-blue-500/10 blur-3xl" />

                      <div className="absolute -bottom-24 -right-20 w-64 h-64 rounded-full bg-purple-500/10 blur-3xl" />

                      <div className="absolute inset-0 opacity-[0.04] bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:22px_22px]" />

                      <div className="relative z-10 h-full flex items-center justify-center">
                        <div className="text-center">
                          {/* Tutor illustration */}
                          <motion.div
                            animate={{ y: [0, -7, 0] }}
                            transition={{
                              duration: 3,
                              repeat: Infinity,
                              ease: "easeInOut",
                            }}
                            className="relative shrink-0 top-2 sm:w-48 sm:h-48 flex items-center justify-center"
                          >

                            <div className="absolute rounded-full bg-blue-500/20 blur-2xl" />
                            <div className="w-28 h-28 rounded-full bg-gradient-to-br from-blue-400/30 to-purple-500/30 border border-blue-300/30 flex items-center justify-center shadow-[0_0_50px_rgba(59,130,246,0.25)]">
                              <span className="text-6xl sm:text-7xl">
                                <img
                                  src={
                                    selectedTutor === "Lina"
                                      ? "http://localhost:5000/uploads/Illustration3D/Ambassadrice Fluentia en chemise bleue.png"
                                      : selectedTutor === "Alex"
                                      ? "http://localhost:5000/uploads/Illustration3D/Tuteur IA Fluentia souriant en 3D.png"
                                      : selectedTutor === "Mia"
                                      ? "http://localhost:5000/uploads/Illustration3D/Tutrice Fluentia en 3D lumineuse.png"
                                      : "http://localhost:5000/uploads/Illustration3D/Jeune mascotte 3D avec idée lumineuse.png"
                                  }
                                  alt={`${selectedTutor} AI Tutor`}
                                  className="relative z-10 w-full h-full object-contain object-bottom drop-shadow-[0_12px_20px_rgba(0,0,0,0.35)]"
                                />
                              </span>
                            </div>
                          </motion.div>
                          <h3 className="text-xl font-bold">
                            {selectedTutor}
                          </h3>

                          <p className="text-xs text-blue-300">
                            Your personal AI Tutor
                          </p>
                        </div>
                      </div>

                    </div>
                  </div>

                  {tutorMessages.map((message, index) => (

                    <motion.div
                      key={index}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`flex ${
                        message.role === "user"
                          ? "justify-end"
                          : "justify-start"
                      }`}
                    >

                      <div
                        className={`max-w-[88%] sm:max-w-[75%] rounded-2xl p-4 sm:p-5 ${
                          message.role === "user"
                            ? "bg-gradient-to-br from-blue-600 to-indigo-600 text-white rounded-br-md shadow-lg shadow-blue-900/20"
                            : "bg-slate-800/80 border border-white/[0.07] text-slate-200 rounded-bl-md"
                        }`}
                      >

                        {message.role === "assistant" && (
                          <p className="text-[10px] text-purple-300 font-bold tracking-wider mb-2">
                            {selectedTutor.toUpperCase()} · FLUENTIA AI
                          </p>
                        )}

                        {message.audioUrl ? (
                          <VoiceMessageBubble
                            audioUrl={message.audioUrl}
                            duration={message.duration}
                          />
                        ) : (
                          <p className="text-sm leading-7 whitespace-pre-wrap">
                            {message.content}
                          </p>
                        )}

                      </div>

                    </motion.div>

                  ))}


                  {tutorLoading && (
                    <div className="flex items-center gap-3 text-sm text-purple-300">

                      <div className="flex gap-1">
                        {[0, 1, 2].map((item) => (
                          <span
                            key={item}
                            className="w-2 h-2 rounded-full bg-purple-400 animate-bounce"
                            style={{ animationDelay: `${item * 150}ms` }}
                          />
                        ))}
                      </div>

                      {selectedTutor} is thinking...

                    </div>
                  )}

                </div>


                {/* CHAT TOOLS */}
                <div className="shrink-0 border-t border-white/[0.08] bg-slate-900/50 p-3 sm:p-5">

                  <div className="max-w-5xl mx-auto">

                    {/* Toolbar */}
                    <div className="flex items-center justify-between mb-3">

                      <button
                        type="button"
                        onClick={() => {
                          setTutorError("");
                          setTutorMessages([
                            {
                              role: "assistant",
                              content: `Hello! I'm ${selectedTutor}, your Fluentia AI Tutor. How can I help you today?`,
                            },
                          ]);
                        }}
                        className="text-xs text-slate-400 hover:text-white flex items-center gap-2 transition"
                      >
                        <ArrowRight size={14} />
                        New conversation
                      </button>

                      <button
                        type="button"
                        onClick={() => setShowTutorTranslation(!showTutorTranslation)}
                        className={`text-xs flex items-center gap-2 transition ${
                          showTutorTranslation
                            ? "text-cyan-300"
                            : "text-slate-400 hover:text-white"
                        }`}
                      >
                        <TranslateIcon size={15} />
                        {showTutorTranslation ? "Translation on" : "Translate"}
                      </button>

                    </div>

                    {/* Message input */}
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();

                        if (tutorLoading || isRecording) return;

                        // ENVOI DU MESSAGE VOCAL
                        if (recordedAudioBlob) {
                          const messageAudioUrl = URL.createObjectURL(recordedAudioBlob);

                          setTutorMessages((prev) => [
                            ...prev,
                            {
                              role: "user",
                              content: "Voice message",
                              audioUrl: messageAudioUrl,
                              audioBlob: recordedAudioBlob,
                              duration: playbackDuration,
                            },
                          ]);

                          // Réinitialiser l'aperçu
                          if (audioPreviewRef.current) {
                            audioPreviewRef.current.pause();
                          }

                          setRecordedAudioUrl(null);
                          setRecordedAudioBlob(null);
                          setIsPlayingPreview(false);
                          setPlaybackDuration(0);
                          setPlaybackRemaining(0);
                          setRecordTime(0);

                          return;
                        }

                        // ENVOI DU MESSAGE TEXTE
                        // const message = tutorInput.trim();

                        // if (!message) return;

                        // setTutorMessages((prev) => [
                        //   ...prev,
                        //   {
                        //     role: "user",
                        //     content: message,
                        //   },
                        // ]);

                        // setTutorInput("");
                        // ENVOI DU MESSAGE TEXTE VERS FLUENTIA AI
                        sendTutorMessage();
                      }}
                      className="flex items-center gap-2 sm:gap-3 rounded-2xl bg-[#070d1c] border border-white/10 p-2 focus-within:border-blue-500/50 focus-within:shadow-lg focus-within:shadow-blue-900/10 transition-all"
                    >
                      {/* CANCEL VOICE MESSAGE */}
                      {/* {recordedAudioUrl && !isRecording && (
                        <button
                          type="button"
                          onClick={cancelRecordedAudio}
                          title="Cancel voice message"
                          className="w-8 h-8 shrink-0 rounded-full flex items-center justify-center bg-red-500/10 text-red-400 hover:bg-red-500/20 hover:text-red-300 transition-all"
                        >
                          <X size={16} />
                        </button>
                      )} */}

                      {/* MICROPHONE / STOP / PLAY */}
                      {!recordedAudioUrl && (
                      <button
                        type="button"
                        onClick={
                          isRecording
                            ? stopRecording
                            : recordedAudioUrl
                            ? togglePreviewPlay
                            : startRecording
                        }
                        className={`w-10 h-10 sm:w-11 sm:h-11 shrink-0 rounded-xl flex items-center justify-center transition-all ${
                          isRecording
                            ? "bg-red-500/10"
                            : recordedAudioUrl
                            ? "bg-white"
                            : "bg-white/5 text-blue-300 hover:bg-blue-500/10"
                        }`}
                        title={
                          isRecording
                            ? "Stop recording"
                            : recordedAudioUrl
                            ? "Play recording"
                            : "Voice practice"
                        }
                      >

                        {isRecording ? (
                          <span className="w-5 h-5 rounded-full bg-red-500 animate-pulse" />
                        ) : recordedAudioUrl ? (
                          isPlayingPreview ? (
                            <Pause size={22} color="#4169E1" fill="#4169E1" />
                          ) : (
                            <Play size={22} color="#4169E1" fill="#4169E1" />
                          )
                        ) : (
                          <Mic size={20} />
                        )}

                      </button>)}


                      {/* NORMAL TEXT INPUT */}
                      {!isRecording && !recordedAudioUrl && (
                        <input
                          type="text"
                          value={tutorInput}
                          onChange={(e) => setTutorInput(e.target.value)}
                          placeholder={`Ask ${selectedTutor} something...`}
                          className="flex-1 min-w-0 bg-transparent outline-none text-sm text-white placeholder:text-slate-500"
                        />
                      )}


                      {/* RECORDING WAVEFORM */}
                      {isRecording && (
                        <div className="flex-1 min-w-0 flex items-center gap-1 overflow-hidden">

                          <div className="flex-1 flex items-center justify-center gap-[3px] h-10 overflow-hidden">

                            {waveform.map((h, i) => (
                              <span
                                key={i}
                                className="bg-white rounded-full transition-all duration-150 shrink-0"
                                style={{
                                  width: "4px",
                                  height: `${h}px`,
                                }}
                              />
                            ))}

                          </div>

                          <span className="text-sm font-semibold text-white tabular-nums shrink-0">
                            {Math.floor(recordTime / 60)
                              .toString()
                              .padStart(2, "0")}
                            :
                            {(recordTime % 60)
                              .toString()
                              .padStart(2, "0")}
                          </span>

                        </div>
                      )}


                      {/* AUDIO PREVIEW */}
                      {recordedAudioUrl && !isRecording && (
                        <div className="flex-1 min-w-0 flex items-center gap-2">

                          {/* CANCEL BUTTON */}
                          <button
                            type="button"
                            onClick={cancelRecordedAudio}
                            title="Cancel voice message"
                            className="w-8 h-8 shrink-0 rounded-full flex items-center justify-center bg-red-500/10 text-red-400 hover:bg-red-500/20 hover:text-red-300 transition-all"
                          >
                            <X size={17} />
                          </button>

                          {/* PLAY / PAUSE BUTTON */}
                          <button
                            type="button"
                            onClick={togglePreviewPlay}
                            title={isPlayingPreview ? "Pause recording" : "Play recording"}
                            className="w-10 h-10 shrink-0 rounded-xl bg-white flex items-center justify-center hover:scale-105 transition-all"
                          >
                            {isPlayingPreview ? (
                              <Pause size={22} color="#4169E1" fill="#4169E1" />
                            ) : (
                              <Play size={22} color="#4169E1" fill="#4169E1" />
                            )}
                          </button>

                          {/* WAVEFORM */}
                          <div className="flex-1 min-w-0">

                            <div className="flex items-center justify-center gap-[3px] h-10 overflow-hidden">

                              {waveform.map((h, i) => (
                                <span
                                  key={i}
                                  className="bg-blue-400 rounded-full shrink-0 transition-all duration-150"
                                  style={{
                                    width: "4px",
                                    height: `${h}px`,
                                  }}
                                />
                              ))}

                            </div>

                            <p className="text-center text-[10px] text-slate-400">
                              {isPlayingPreview ? "Playing voice message" : "Voice message ready"}
                            </p>

                          </div>

                          {/* PLAYBACK COUNTDOWN */}
                          <span className="text-xs font-semibold text-white tabular-nums shrink-0">
                            {Math.floor(playbackRemaining / 60)
                              .toString()
                              .padStart(2, "0")}
                            :
                            {(Math.floor(playbackRemaining) % 60)
                              .toString()
                              .padStart(2, "0")}
                          </span>

                          {/* AUDIO ELEMENT */}
                          <audio
                            ref={audioPreviewRef}
                            src={recordedAudioUrl}
                            onLoadedMetadata={(e) => {
                              const duration = Number.isFinite(e.currentTarget.duration)
                                ? e.currentTarget.duration
                                : 0;

                              setPlaybackDuration(duration);
                              setPlaybackRemaining(duration);
                            }}
                            onTimeUpdate={(e) => {
                              const audio = e.currentTarget;

                              setPlaybackRemaining(
                                Math.max(0, audio.duration - audio.currentTime)
                              );
                            }}
                            onPlay={() => setIsPlayingPreview(true)}
                            onPause={() => setIsPlayingPreview(false)}
                            onEnded={() => {
                              setIsPlayingPreview(false);
                              setPlaybackRemaining(0);
                            }}
                            className="hidden"
                          />

                        </div>
                      )}


                      {/* SEND BUTTON */}
                      <button
                        type="submit"
                        disabled={(!tutorInput.trim() && !recordedAudioBlob) || tutorLoading || isRecording}
                        className="w-10 h-10 sm:w-11 sm:h-11 shrink-0 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 flex items-center justify-center text-white shadow-lg shadow-blue-900/20 hover:scale-105 transition disabled:opacity-40 disabled:hover:scale-100"
                      >
                        <Send size={18} />
                      </button>

                    </form>

                    {/* FLUENTIA AI ERROR NOTIFICATION */}
                    <AnimatePresence>
                      {tutorError && (
                        <motion.div
                          initial={{ opacity: 0, y: 8, height: 0 }}
                          animate={{ opacity: 1, y: 0, height: "auto" }}
                          exit={{ opacity: 0, y: 8, height: 0 }}
                          className="overflow-hidden"
                        >
                          <div className="mt-3 flex items-start gap-3 p-3.5 rounded-xl
                            bg-red-500/[0.08] border border-red-500/20
                            shadow-lg shadow-red-950/10">

                            {/* ERROR ICON */}
                            <div className="w-8 h-8 shrink-0 rounded-lg
                              bg-red-500/10 flex items-center justify-center">

                              <span className="text-red-400 text-lg">⚠</span>
                            </div>

                            {/* ERROR MESSAGE */}
                            <div className="flex-1 min-w-0">

                              <p className="text-xs font-semibold text-red-300 mb-1">
                                Fluentia AI temporarily unavailable
                              </p>

                              <p className="text-xs leading-5 text-red-200/70">
                                {tutorError}
                              </p>

                              <button
                                type="button"
                                onClick={() => {
                                  setTutorError("");
                                }}
                                className="mt-2 text-[11px] font-semibold
                                  text-red-300 hover:text-white transition-colors"
                              >
                                Dismiss
                              </button>

                            </div>

                            {/* CLOSE BUTTON */}
                            <button
                              type="button"
                              onClick={() => setTutorError("")}
                              className="shrink-0 text-red-400/60
                                hover:text-red-300 transition-colors"
                              aria-label="Close error notification"
                            >
                              <X size={16} />
                            </button>

                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>

                  </div>

                </div>

              </div>

            </motion.div>

          </motion.div>
        )}
      </AnimatePresence>

      {/* ================= FOOTER ================= */}
      <footer className="border-t border-white/5 py-2">
        <div className="flex items-center justify-center">
          <p className="text-sm text-slate-600">
            © 2026 Fluentia. Languages connect the world.
          </p>
        </div>
      </footer>
    </div>
  );
}

export default FluentiaHome;
// FIN

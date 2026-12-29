export type TrackId = 'warga-aman' | 'cara-kerja-ai' | 'usaha-belajar';

export interface GlossaryNote {
  term: string;
  note: string;
}

export interface LearningModule {
  id: string;
  slug: string;
  route: string;
  track: TrackId;
  trackLabel: string;
  title: string;
  estimatedMinutes: number;
  baseSizeKb: number;
  audioPack?: {
    url: string;
    sizeKb: number;
    label?: string;
  };
  audioComingSoonNote?: string;
  printablePdfUrl: string;
  ogMeta: {
    title: string;
    description: string;
    imagePath: string;
  };
  cards: ModuleCard[];
  resultCard: ResultCardConfig;
}

export interface ResultCardConfig {
  mode: 'score_viral' | 'badge_export';
  headline: string;
  subcopy: string;
  primaryCta?: string;
  secondaryCta?: string;
  nextModuleHref?: string;
  nextModuleLabel?: string;
  facilitatorLinkLabel?: string;
  shareTextTemplate: string;
}

export type ModuleCard =
  | StoryCard
  | ChoiceQuizCard
  | RedFlagTapCard
  | WordPredictorCard
  | BiasDemoCard
  | PromptSandboxCard
  | FamilyPasswordCard;

export interface BaseCard {
  id: string;
  facilitatorNote?: string;
  glossary?: GlossaryNote[];
}

export interface NeedOption {
  id: string;
  label: string;
  desc: string;
  icon: 'warung' | 'belajar' | 'surat';
  tip: string;
}

export interface ComparisonSpec {
  vagueTitle: string;
  vaguePrompt: string;
  vagueOutput: string;
  vagueCritique: string;
  clearTitle: string;
  clearFormula: string;
  clearPrompt: string;
  clearOutput: string;
}

export interface StoryCard extends BaseCard {
  type: 'story';
  variant?: 'story' | 'checklist' | 'need_picker' | 'comparison';
  headline: string;
  body: string;
  svgAssetId?: string;
  ctaLabel: string;
  checklist?: Array<{
    title: string;
    desc: string;
  }>;
  needOptions?: NeedOption[];
  comparison?: ComparisonSpec;
  nextModuleHref?: string;
  nextModuleLabel?: string;
}

export interface ChoiceQuizCard extends BaseCard {
  type: 'choice_quiz';
  countsTowardScore?: boolean;
  headline?: string;
  scenarioSender?: string;
  scenarioTime?: string;
  scenarioBubble?: string;
  scenarioAudioNote?: string;
  svgAssetId?: string;
  prompt: string;
  options: Array<{
    id: string;
    label: string;
    isCorrect: boolean;
    feedback: string;
  }>;
}

export interface RedFlagTapCard extends BaseCard {
  type: 'redflag_tap';
  countsTowardScore?: boolean;
  linkedQuizCardId?: string;
  feedbackIfRight: string;
  feedbackIfWrong: string;
  instruction: string;
  messageSegments: Array<{
    text: string;
    isRedFlag: boolean;
    flagLabel?: string;
    reason?: string;
  }>;
  requiredTaps: number;
}

export interface WordPredictorCard extends BaseCard {
  type: 'word_predictor';
  headline: string;
  rounds: Array<{
    label: string;
    promptPrefix: string;
    isHallucinationTrap: boolean;
    chips: Array<{
      label: string;
      probabilityPct?: number;
      isBest: boolean;
    }>;
    explanation: string;
  }>;
}

export interface BiasDemoCard extends BaseCard {
  type: 'bias_demo';
  headline: string;
  prompt: string;
  trainingItems: string[];
  fixedTrainingItem: string;
  testItem: string;
  wrongPrediction: string;
  fixedPrediction: string;
  fixButtonLabel: string;
  takeaway: string;
}

export interface PromptSandboxCard extends BaseCard {
  type: 'prompt_sandbox';
  headline: string;
  instruction: string;
  formulaHint: string;
  rows: {
    productLabel: string;
    product: string[];
    audienceLabel: string;
    audience: string[];
    toneLabel: string;
    tone: string[];
  };
  // Key format: `${productIdx}-${audienceIdx}-${toneIdx}`
  precomputedOutputs: Record<string, { promptText: string; resultText: string }>;
}

export interface FamilyPasswordCard extends BaseCard {
  type: 'family_password_local';
  headline: string;
  body: string;
  suggestions: string[];
  customPlaceholder: string;
  answerPlaceholder: string;
  reminderText: string;
  privacyNote: string;
}

// Local-only device state stored in IndexedDB (zero PII transmitted)
export interface LocalProgressState {
  completedModules: Record<
    string,
    {
      score: number;
      maxScore: number;
      completedAtIso: string;
    }
  >;
  downloadedPacks: string[];
  pendingTelemetry: Array<{
    eventId: string;
    moduleId: string;
    score: number;
    maxScore: number;
    tsDay: string;
  }>;
}

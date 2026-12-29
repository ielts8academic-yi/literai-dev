import type { LearningModule, ModuleCard } from '../types/curriculum';
import type { Locale } from '../lib/i18n/ui';
import { StoryCardView } from './cards/StoryCardView';
import { ChoiceQuizCard } from './cards/ChoiceQuizCard';
import { RedFlagTapCard } from './cards/RedFlagTapCard';
import { WordPredictorCard } from './cards/WordPredictorCard';
import { BiasRobotCard } from './cards/BiasRobotCard';
import { PromptSandboxCard } from './cards/PromptSandboxCard';
import { FamilyPasswordCard } from './cards/FamilyPasswordCard';

export interface QuizAnswerState {
  optionId: string;
  isCorrect: boolean;
}

interface ModuleCardSwitchProps {
  card: ModuleCard;
  moduleData: LearningModule;
  lang: Locale;
  facilitatorMode: boolean;
  answers: Record<string, QuizAnswerState>;
  solvedRedFlags: Record<string, boolean>;
  onSelectAnswer: (cardId: string, optionId: string, isCorrect: boolean) => void;
  onSolveRedFlag: (cardId: string) => void;
  onAdvance: () => void;
}

export function ModuleCardSwitch({
  card,
  moduleData,
  lang,
  facilitatorMode,
  answers,
  solvedRedFlags,
  onSelectAnswer,
  onSolveRedFlag,
  onAdvance,
}: ModuleCardSwitchProps) {
  const isEn = lang === 'en';

  return (
    <div key={card.id} class="stage-step-enter">
      {card.type === 'story' && (
        <StoryCardView
          card={card}
          facilitatorMode={facilitatorMode}
          lang={lang}
          onAdvance={onAdvance}
        />
      )}

      {card.type === 'choice_quiz' && (
        <ChoiceQuizCard
          card={card}
          selectedOptionId={answers[card.id]?.optionId}
          facilitatorMode={facilitatorMode}
          audioPack={moduleData.audioPack}
          audioComingSoonNote={moduleData.audioComingSoonNote}
          lang={lang}
          onSelect={(optionId, isCorrect) => onSelectAnswer(card.id, optionId, isCorrect)}
          onNext={onAdvance}
        />
      )}

      {card.type === 'redflag_tap' && (
        <RedFlagTapCard
          card={card}
          linkedQuizWasCorrect={
            card.linkedQuizCardId ? answers[card.linkedQuizCardId]?.isCorrect : undefined
          }
          alreadySolved={Boolean(solvedRedFlags[card.id])}
          facilitatorMode={facilitatorMode}
          lang={lang}
          onSolved={() => onSolveRedFlag(card.id)}
          onNext={onAdvance}
        />
      )}

      {card.type === 'word_predictor' && (
        <WordPredictorCard
          card={card}
          facilitatorMode={facilitatorMode}
          lang={lang}
          onNext={onAdvance}
        />
      )}

      {card.type === 'bias_demo' && (
        <BiasRobotCard card={card} lang={lang} onNext={onAdvance} />
      )}

      {card.type === 'prompt_sandbox' && (
        <PromptSandboxCard card={card} lang={lang} onNext={onAdvance} />
      )}

      {card.type === 'family_password_local' && (
        <FamilyPasswordCard card={card} lang={lang} onNext={onAdvance} />
      )}

      {card.glossary && card.glossary.length > 0 && (
        <div class="glossary-wrap no-print">
          {card.glossary.map((g) => (
            <details key={g.term} class="glossary-item">
              <summary class="glossary-summary">
                {isEn ? `Term note: ${g.term}` : `Arti istilah: ${g.term}`}
              </summary>
              <p class="glossary-body">{g.note}</p>
            </details>
          ))}
        </div>
      )}

      {facilitatorMode && card.facilitatorNote && (
        <aside class="facilitator-note">
          <strong>{isEn ? 'Facilitator Note:' : 'Catatan Fasilitator:'}</strong>{' '}
          {card.facilitatorNote}
        </aside>
      )}
    </div>
  );
}

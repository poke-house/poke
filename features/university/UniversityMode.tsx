import React, { useState, useEffect, useMemo, useRef } from 'react';
import { GameState, Recipe, Language } from '../../types';
import { TranslationKey } from '../../translations';
import { RECIPES, PHASES_BOWL, PHASES_SMOOTHIE } from '../../constants';
import {
    IconCheck,
    IconHome,
    IconX,
    IconUniversity,
    IconRotate,
    IconArrowRight,
} from '../../components/Icons';
import { ChevronDown, ChevronUp, Lightbulb, BookOpen, CheckCircle2, AlertCircle } from 'lucide-react';
import UniversityBowl from '../../components/UniversityBowl';
import {
    useUniversityBowl,
    getAvailableSizes,
    formatStepInstruction,
    getIngredientCatalogForPhase,
    getQuantityOptionsForChoice,
    BowlSizeKey,
} from './useUniversityBowl';
import { playSound, playVictorySound, stopVictorySound } from '../../utils/sound';
import { SoundToggleButton } from '../../components/SoundToggleButton';

interface UniversityModeProps {
    gameState: GameState;
    setGameState: React.Dispatch<React.SetStateAction<GameState>>;
    resetToHome: () => void;
    t: (key: TranslationKey, params?: Record<string, string | number>) => string;
    language: string;
}

type CategoryKey = 'HOUSE' | 'GREEN' | 'SMOOTHIE';

export function UniversityMode({
    gameState,
    setGameState,
    resetToHome,
    t,
    language,
}: UniversityModeProps) {
    const lang: Language = language === 'en' ? 'en' : 'pt';
    const isEn = lang === 'en';

    // Unified single-screen selection state
    const [selectedCategory, setSelectedCategory] = useState<CategoryKey>('HOUSE');
    const [draftRecipe, setDraftRecipe] = useState<Recipe | null>(null);
    const [draftSize, setDraftSize] = useState<BowlSizeKey | null>(null);

    // UI toggles
    const [isAddedListOpen, setIsAddedListOpen] = useState(false);
    const [showFullRecipeSheet, setShowFullRecipeSheet] = useState(false);
    const [bowlAnimating, setBowlAnimating] = useState(false); // bloqueia "Adicionar" até a animação acabar
    const [replayToken, setReplayToken] = useState(0);         // "Rever passo"
    const [pendingFinish, setPendingFinish] = useState(false); // último passo: espera a animação antes do ecrã final

    // Só mostra o ecrã final depois de a animação do último ingrediente (ex. sésamo, nozes) terminar
    useEffect(() => {
        if (!pendingFinish || bowlAnimating) return;
        const t = setTimeout(() => {
            setPendingFinish(false);
            setGameState('UNIVERSITY_SUCCESS');
        }, 450);
        return () => clearTimeout(t);
    }, [pendingFinish, bowlAnimating]);
    const [showExitConfirm, setShowExitConfirm] = useState(false);
    const exitModalRef = useRef<HTMLDivElement>(null);
    const contentScrollRef = useRef<HTMLDivElement>(null);
    const feedbackBoxRef = useRef<HTMLDivElement>(null);
    const completionRunIdRef = useRef<number>(0);
    const playedVictoryRunIdRef = useRef<number | null>(null);

    // Memory practice local step state
    const [memSelectedIngredient, setMemSelectedIngredient] = useState<string | null>(null);
    const [memSelectedQuantity, setMemSelectedQuantity] = useState<string | null>(null);
    const [memStepValidated, setMemStepValidated] = useState(false);
    const [memOmittedOptional, setMemOmittedOptional] = useState(false);
    const [memError, setMemError] = useState<string | null>(null);
    const [memHintShown, setMemHintShown] = useState(false);

    const {
        selectedRecipe,
        selectedSize,
        mode,
        currentStepIndex,
        bowlStepsForIllustration,
        completedIllustrationCount,
        activeSteps,
        currentStep,
        absentSteps,
        addedItems,
        stepIssues,
        startUniversityLevel,
        advanceGuidedStep,
        startMemoryPractice,
        recordMemoryIssue,
        confirmMemoryStepAdded,
        advanceMemoryStep,
        resetUniversity,
    } = useUniversityBowl();

    // Escape key listener for exit confirmation
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape' && showExitConfirm) {
                setShowExitConfirm(false);
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [showExitConfirm]);

    // Focus trap inside exit modal
    useEffect(() => {
        if (showExitConfirm && exitModalRef.current) {
            const focusable = exitModalRef.current.querySelectorAll(
                'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
            );
            if (focusable.length > 0) {
                (focusable[0] as HTMLElement).focus();
            }
        }
    }, [showExitConfirm]);

    // Reset memory practice step inputs and scroll position to top whenever step, recipe, size, or mode changes
    useEffect(() => {
        setMemSelectedIngredient(null);
        setMemSelectedQuantity(null);
        setMemStepValidated(false);
        setMemOmittedOptional(false);
        setMemError(null);
        setMemHintShown(false);
        if (contentScrollRef.current) {
            contentScrollRef.current.scrollTo({ top: 0, behavior: 'auto' });
        }
    }, [currentStepIndex, selectedRecipe, selectedSize, mode, gameState]);

    // Ensure validation feedback (error/hint/success) is scrolled into view when displayed
    useEffect(() => {
        if ((memError || memStepValidated || memHintShown) && feedbackBoxRef.current) {
            feedbackBoxRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
    }, [memError, memStepValidated, memHintShown]);

    // Play victory jingle strictly once when the entire bowl is completed
    useEffect(() => {
        if (gameState !== 'UNIVERSITY_SUCCESS' || !selectedRecipe) return;
        const runId = completionRunIdRef.current;
        if (playedVictoryRunIdRef.current === runId) return;
        playedVictoryRunIdRef.current = runId;
        playVictorySound(`university:${selectedRecipe.id}:${selectedSize || 'default'}:${mode}:${runId}`);
    }, [gameState, selectedRecipe, selectedSize, mode]);

    // Selection screen helpers
    const categoryRecipes = useMemo(
        () => RECIPES.filter((r) => r.category === selectedCategory),
        [selectedCategory]
    );

    const draftAvailableSizes = useMemo(
        () => getAvailableSizes(draftRecipe),
        [draftRecipe]
    );

    const showSizeSelector = draftRecipe !== null && draftAvailableSizes.length > 1;

    const isSelectionComplete = useMemo(() => {
        if (!draftRecipe) return false;
        if (draftAvailableSizes.length > 1) {
            return draftSize !== null;
        }
        return true;
    }, [draftRecipe, draftAvailableSizes.length, draftSize]);

    const handleCategoryChange = (cat: CategoryKey) => {
        setSelectedCategory(cat);
        setDraftRecipe(null);
        setDraftSize(null);
    };

    const handleSelectRecipe = (recipe: Recipe) => {
        setDraftRecipe(recipe);
        const sizes = getAvailableSizes(recipe);
        if (sizes.length === 1) {
            setDraftSize(sizes[0]);
        } else {
            setDraftSize(null);
        }
    };

    const handleStartAssembly = () => {
        if (!draftRecipe || !isSelectionComplete) return;
        const sizes = getAvailableSizes(draftRecipe);
        const sizeToStart = sizes.length > 1 ? draftSize : sizes[0] || null;
        completionRunIdRef.current += 1;
        stopVictorySound();
        setIsAddedListOpen(false);
        setShowFullRecipeSheet(false);
        startUniversityLevel(draftRecipe, sizeToStart);
        setGameState('UNIVERSITY_PLAYING');
    };

    const handleStartMemoryMode = () => {
        completionRunIdRef.current += 1;
        stopVictorySound();
        setIsAddedListOpen(false);
        setShowFullRecipeSheet(false);
        startMemoryPractice();
        setGameState('UNIVERSITY_PLAYING');
    };

    const handleExit = () => {
        setPendingFinish(false);
        stopVictorySound();
        resetUniversity();
        setDraftRecipe(null);
        setDraftSize(null);
        setIsAddedListOpen(false);
        setShowFullRecipeSheet(false);
        setShowExitConfirm(false);
        resetToHome();
    };

    const getPhaseTitle = (phaseKey: string) => {
        const translated = t(('phase_' + phaseKey) as TranslationKey);
        if (translated && translated !== `phase_${phaseKey}`) return translated;
        const list = selectedRecipe?.category === 'SMOOTHIE' ? PHASES_SMOOTHIE : PHASES_BOWL;
        return list.find((p) => p.key === phaseKey)?.title || phaseKey;
    };

    const getSizeDisplayLabel = (recipe: Recipe | null, size: BowlSizeKey | null) => {
        if (!recipe) return '';
        if (recipe.category === 'SMOOTHIE') return 'Smoothie';
        if (size === 'Large') return 'Large';
        return 'Regular';
    };

    // Memoized ingredient alternatives for current memory step so order stays stable while selecting
    const memoryIngredientOptions = useMemo(() => {
        if (mode !== 'MEMORY' || !currentStep) return [];
        return getIngredientCatalogForPhase(currentStep.phase, currentStep.ingredientName);
    }, [mode, currentStep]);

    const memoryQuantityOptions = useMemo(() => {
        if (mode !== 'MEMORY' || !currentStep) return [];
        return getQuantityOptionsForChoice(currentStep.phase, memSelectedIngredient, currentStep);
    }, [mode, currentStep, memSelectedIngredient]);

    const handleSelectMemoryIngredient = (ing: string) => {
        if (memStepValidated) return;
        setMemSelectedIngredient(ing);
        setMemError(null);

        if (currentStep) {
            const nextQtyOptions = getQuantityOptionsForChoice(currentStep.phase, ing, currentStep);
            if (memSelectedQuantity && !nextQtyOptions.some((q) => q.key === memSelectedQuantity)) {
                setMemSelectedQuantity(null);
            }
        }
    };

    const handleSelectMemoryQuantity = (qtyKey: string) => {
        if (memStepValidated) return;
        setMemSelectedQuantity(qtyKey);
        setMemError(null);
    };

    const isMemoryAnswerFilled = useMemo(() => {
        if (!currentStep) return false;
        if (currentStep.phase === 'sesame') {
            return memSelectedIngredient !== null;
        }
        return memSelectedIngredient !== null && memSelectedQuantity !== null;
    }, [currentStep, memSelectedIngredient, memSelectedQuantity]);

    const handleValidateMemoryStep = () => {
        if (!currentStep || !isMemoryAnswerFilled || memStepValidated) return;

        let isCorrect = false;
        if (currentStep.phase === 'sesame') {
            isCorrect = memSelectedIngredient === currentStep.rawItem;
        } else {
            isCorrect =
                memSelectedIngredient === currentStep.ingredientName &&
                memSelectedQuantity === currentStep.quantityKey;
        }

        if (isCorrect) {
            playSound('happy');
            setMemError(null);
            setMemStepValidated(true);
            confirmMemoryStepAdded(currentStep, false);
        } else {
            playSound('sad');
            recordMemoryIssue(currentStep, 'error');
            if (currentStep.phase === 'sesame') {
                setMemError(
                    isEn
                        ? 'Incorrect answer. Check whether this recipe includes sesame and try again.'
                        : 'Resposta incorreta. Verifica se esta receita leva sésamo e tenta novamente.'
                );
            } else if (memSelectedIngredient !== currentStep.ingredientName) {
                setMemError(
                    isEn
                        ? 'The ingredient does not match this step. Adjust your selection and validate again.'
                        : 'O ingrediente não corresponde a este passo. Corrige a seleção e valida novamente.'
                );
            } else {
                setMemError(
                    isEn
                        ? 'The ingredient is right, but the quantity is wrong. Adjust the quantity and validate again.'
                        : 'O ingrediente está certo, mas a quantidade está incorreta. Corrige a quantidade e valida novamente.'
                );
            }
        }
    };

    const handleShowHint = () => {
        if (!currentStep || memStepValidated) return;
        setMemHintShown(true);
        recordMemoryIssue(currentStep, 'hint');
    };

    const handleOmitOptionalInMemory = () => {
        if (!currentStep || !currentStep.isOptional || memStepValidated) return;
        playSound('happy');
        setMemError(null);
        setMemOmittedOptional(true);
        setMemStepValidated(true);
        confirmMemoryStepAdded(currentStep, true);
    };

    const handleRetryMemoryStep = () => {
        setMemError(null);
        if (contentScrollRef.current) {
            contentScrollRef.current.scrollTo({ top: 0, behavior: 'smooth' });
        }
    };

    const handleAdvanceMemory = () => {
        if (!memStepValidated || bowlAnimating || pendingFinish) return;
        advanceMemoryStep(() => {
            setPendingFinish(true);
        });
    };

    const getGuidedButtonLabel = () => {
        if (!selectedRecipe || !currentStep) {
            return isEn ? 'Add to bowl' : 'Adicionar à bowl';
        }
        if (selectedRecipe.category === 'SMOOTHIE') {
            if (currentStep.phase === 'smoothie_mode') {
                return isEn ? 'Run blender' : 'Aplicar no blender';
            }
            return isEn ? 'Add to cup' : 'Adicionar ao copo';
        }
        if (currentStep.phase === 'sesame' && currentStep.rawItem === 'Não') {
            return isEn ? 'Confirm: no sesame' : 'Confirmar: sem sésamo';
        }
        return isEn ? 'Add to bowl' : 'Adicionar à bowl';
    };

    const renderSmoothieCup = (filledSteps: number, totalSteps: number) => {
        const pct = totalSteps > 0 ? Math.min(100, Math.round((filledSteps / totalSteps) * 100)) : 0;
        const color = selectedRecipe?.name.includes('Green')
            ? '#99CA5C'
            : selectedRecipe?.name.includes('Nutty')
            ? '#F3E39F'
            : selectedRecipe?.name.includes('Pink')
            ? '#FF83AF'
            : '#819EC5';

        return (
            <div className="flex flex-col items-center justify-center py-2">
                <div className="relative w-28 h-40 sm:w-32 sm:h-44 border-4 border-brand-charcoal rounded-b-3xl rounded-t-lg bg-white overflow-hidden shadow-sm">
                    <div
                        className="absolute bottom-0 left-0 w-full transition-all duration-500"
                        style={{ height: `${pct}%`, backgroundColor: color }}
                    >
                        <div className="absolute inset-0 opacity-25 bg-[radial-gradient(circle,_#fff_10%,_transparent_11%)] bg-[length:14px_14px]" />
                    </div>
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none px-2 text-center">
                        <span className="bg-white/95 border-2 border-brand-charcoal rounded px-2 py-0.5 text-[10px] font-condensed font-black uppercase text-brand-charcoal">
                            {selectedRecipe?.name.split(' ')[0]}
                        </span>
                    </div>
                </div>
            </div>
        );
    };

    const renderVisual = () => {
        if (!selectedRecipe) return null;
        if (selectedRecipe.category === 'SMOOTHIE') {
            return renderSmoothieCup(addedItems.length, activeSteps.length);
        }
        return (
            <div className="flex flex-col items-center gap-1.5 sm:gap-2">
                <div className="w-28 h-28 min-[375px]:w-32 min-[375px]:h-32 sm:w-44 sm:h-44 md:w-52 md:h-52 mx-auto">
                    <UniversityBowl
                        steps={bowlStepsForIllustration}
                        step={completedIllustrationCount}
                        isSalad={selectedRecipe.category === 'GREEN'}
                        scale={1}
                        zigLines={selectedSize === 'Large' ? 20 : 15}
                        replayToken={replayToken}
                        onAnimatingChange={setBowlAnimating}
                    />
                </div>
                {completedIllustrationCount > 0 && (
                    <button
                        type="button"
                        onClick={() => setReplayToken((n) => n + 1)}
                        disabled={bowlAnimating}
                        className="text-xs font-functional uppercase tracking-wider text-brand-charcoal bg-white border-2 border-brand-charcoal rounded-full px-3 py-1.5 shadow-[2px_2px_0px_#080D09] hover:bg-brand-butter/60 active:translate-y-0.5 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-wait min-h-[36px]"
                    >
                        ↻ {isEn ? 'Replay step' : 'Rever passo'}
                    </button>
                )}
            </div>
        );
    };

    const renderAddedDrawer = () => {
        return (
            <div className="border-t-2 border-brand-charcoal/15 pt-3 mt-2 w-full min-w-0">
                <button
                    type="button"
                    onClick={() => setIsAddedListOpen((prev) => !prev)}
                    aria-expanded={isAddedListOpen}
                    className="w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl border-2 border-brand-charcoal bg-brand-linen hover:bg-brand-butter/50 text-brand-charcoal font-body font-bold text-xs sm:text-sm transition-colors cursor-pointer min-h-[44px]"
                >
                    <span className="text-left break-words">
                        {isEn ? "See what I've added" : 'Ver o que já coloquei'} ({addedItems.length})
                    </span>
                    {isAddedListOpen ? <ChevronUp size={18} className="shrink-0" /> : <ChevronDown size={18} className="shrink-0" />}
                </button>

                {isAddedListOpen && (
                    <div className="mt-2 bg-brand-linen/60 border-2 border-brand-charcoal/25 rounded-xl p-3 space-y-1.5 max-h-44 overflow-y-auto custom-scroll">
                        {addedItems.length === 0 ? (
                            <p className="text-xs font-body text-brand-charcoal/60 italic">
                                {isEn ? 'Nothing added yet.' : 'Ainda não adicionaste nada.'}
                            </p>
                        ) : (
                            addedItems.map((item, idx) => (
                                <div
                                    key={`${item.stepIndex}-${idx}`}
                                    className="flex items-center justify-between gap-2 text-xs font-body bg-white px-2.5 py-1.5 rounded-lg border border-brand-charcoal/20"
                                >
                                    <span className="font-bold text-brand-charcoal break-words min-w-0">
                                        {item.ingredientName}
                                    </span>
                                    <span className="font-condensed text-brand-burgundy uppercase tracking-wider shrink-0">
                                        {isEn ? item.quantityLabelEn : item.quantityLabelPt}
                                    </span>
                                </div>
                            ))
                        )}
                    </div>
                )}
            </div>
        );
    };

    const renderFullRecipeSheet = () => {
        if (!selectedRecipe) return null;
        return (
            <div className="mt-4 bg-brand-linen/70 border-2 border-brand-charcoal rounded-2xl p-4 text-left space-y-4 w-full min-w-0">
                <div className="flex items-center justify-between gap-2 border-b border-brand-charcoal/15 pb-2">
                    <h4 className="font-display font-black text-sm text-brand-charcoal">
                        {isEn ? 'Full Recipe Sheet' : 'Ficha Completa da Receita'}
                    </h4>
                    <span className="text-xs font-functional uppercase tracking-wider text-brand-burgundy">
                        {getSizeDisplayLabel(selectedRecipe, selectedSize)}
                    </span>
                </div>

                <div className="space-y-1.5">
                    <p className="text-[11px] font-functional uppercase tracking-wider text-brand-charcoal/70">
                        {isEn ? 'Added items' : 'Itens adicionados'} ({addedItems.length})
                    </p>
                    {addedItems.length === 0 ? (
                        <p className="text-xs font-body text-brand-charcoal/60 italic">
                            {isEn ? 'No items added.' : 'Nenhum item adicionado.'}
                        </p>
                    ) : (
                        <ul className="space-y-1.5">
                            {addedItems.map((item, idx) => (
                                <li
                                    key={`${item.stepIndex}-${idx}`}
                                    className="flex items-center justify-between gap-2 text-xs font-body bg-white px-3 py-2 rounded-xl border border-brand-charcoal/20"
                                >
                                    <span className="font-bold text-brand-charcoal break-words min-w-0">
                                        <span className="text-brand-charcoal/55 mr-1.5">
                                            {getPhaseTitle(item.phase)}:
                                        </span>
                                        {item.ingredientName}
                                    </span>
                                    <span className="font-condensed text-brand-burgundy uppercase tracking-wider shrink-0">
                                        {isEn ? item.quantityLabelEn : item.quantityLabelPt}
                                    </span>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>

                {absentSteps.length > 0 && (
                    <div className="space-y-1.5 pt-2 border-t border-brand-charcoal/15">
                        <p className="text-[11px] font-functional uppercase tracking-wider text-brand-burgundy">
                            {isEn ? 'Not included in this recipe' : 'Ausências da receita (Não leva)'}
                        </p>
                        <ul className="space-y-1">
                            {absentSteps.map((abs) => (
                                <li
                                    key={abs.index}
                                    className="flex items-center justify-between gap-2 text-xs font-body bg-brand-sorbet/35 px-3 py-1.5 rounded-xl border border-brand-burgundy/25"
                                >
                                    <span className="font-bold text-brand-burgundy">
                                        {getPhaseTitle(abs.phase)}
                                    </span>
                                    <span className="font-condensed uppercase tracking-wider text-brand-burgundy">
                                        {abs.phase === 'sesame'
                                            ? isEn
                                                ? 'No'
                                                : 'Não'
                                            : isEn
                                            ? 'None'
                                            : 'Não leva'}
                                    </span>
                                </li>
                            ))}
                        </ul>
                    </div>
                )}
            </div>
        );
    };

    const isPlayingActive = gameState === 'UNIVERSITY_PLAYING' && Boolean(selectedRecipe) && Boolean(currentStep);
    const isLastActiveStep = currentStepIndex >= activeSteps.length - 1;

    return (
        <div
            className={`${
                isPlayingActive ? 'safe-screen-top' : 'safe-screen'
            } fixed inset-0 w-full app-viewport font-sans text-brand-charcoal flex flex-col overflow-hidden bg-brand-linen ${
                isPlayingActive ? 'px-2 pt-2 pb-0 sm:p-4 md:p-6' : 'px-3 py-2.5 sm:p-4 md:p-6'
            } select-none`}
        >
            {/* Compact Top Brand Bar (hidden on small screens during active assembly to maximize workspace) */}
            <div
                className={`max-w-3xl w-full mx-auto flex items-center justify-between gap-2 mb-2 sm:mb-4 shrink-0 ${
                    isPlayingActive ? 'hidden sm:flex' : 'flex'
                }`}
            >
                <div className="flex items-center gap-2 min-w-0">
                    <div className="bg-brand-mochi text-white p-2 rounded-xl border-2 border-brand-charcoal shadow-[2px_2px_0px_#080D09] shrink-0">
                        <IconUniversity size={20} />
                    </div>
                    <h1 className="text-base sm:text-xl font-display font-black leading-tight text-brand-charcoal truncate">
                        {t('university_title')}
                    </h1>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                    <SoundToggleButton language={language} compact />
                    {gameState !== 'UNIVERSITY_PLAYING' && (
                        <button
                            type="button"
                            onClick={() => {
                                stopVictorySound();
                                resetToHome();
                            }}
                            className="bg-brand-butter hover:bg-brand-butter/90 text-brand-charcoal px-3 py-2 rounded-full font-functional text-xs sm:text-sm uppercase tracking-wider border-2 border-brand-charcoal transition-all shadow-[2px_2px_0px_#080D09] flex items-center gap-1.5 active:translate-y-0.5 shrink-0 cursor-pointer min-h-[44px]"
                            aria-label={t('btn_menu_main')}
                        >
                            <IconHome size={16} />
                            <span className="hidden min-[390px]:inline">{t('btn_menu')}</span>
                        </button>
                    )}
                </div>
            </div>

            {/* Main View Container */}
            <div
                className={`max-w-3xl w-full mx-auto flex-1 min-h-0 flex flex-col justify-start items-center ${
                    isPlayingActive
                        ? 'overflow-hidden pb-0 sm:pb-2'
                        : 'overflow-y-auto overflow-x-hidden custom-scroll pb-4'
                }`}
            >
                {/* 1. UNIFIED SELECTION SCREEN (Category + Recipe + Conditional Size + CTA) */}
                {gameState === 'UNIVERSITY_SELECT' && (
                    <div className="w-full bg-white border-3 border-brand-charcoal rounded-[24px] shadow-[5px_5px_0px_#080D09] p-3.5 sm:p-6 space-y-4 sm:space-y-5 min-w-0">
                        {/* Category Selector */}
                        <div className="space-y-2">
                            <span className="block font-functional text-xs uppercase tracking-wider text-brand-burgundy">
                                {isEn ? '1. Category' : '1. Categoria'}
                            </span>
                            <div className="grid grid-cols-3 gap-2">
                                {(
                                    [
                                        { key: 'HOUSE', label: 'House Bowls', emoji: '🐟' },
                                        { key: 'GREEN', label: 'Green Bowls', emoji: '🥗' },
                                        { key: 'SMOOTHIE', label: 'Smoothies', emoji: '🥤' },
                                    ] as const
                                ).map((cat) => {
                                    const active = selectedCategory === cat.key;
                                    return (
                                        <button
                                            key={cat.key}
                                            type="button"
                                            onClick={() => handleCategoryChange(cat.key)}
                                            className={`px-2 py-2.5 rounded-xl border-2 font-body font-bold text-xs sm:text-sm transition-all cursor-pointer flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5 min-w-0 min-h-[48px] text-center leading-tight ${
                                                active
                                                    ? 'bg-brand-butter border-brand-charcoal text-brand-charcoal shadow-[3px_3px_0px_#080D09]'
                                                    : 'bg-brand-linen/60 border-brand-charcoal/25 text-brand-charcoal hover:border-brand-charcoal'
                                            }`}
                                        >
                                            <span aria-hidden="true">{cat.emoji}</span>
                                            <span className="break-words">{cat.label}</span>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Recipe Selector */}
                        <div className="space-y-2">
                            <span className="block font-functional text-xs uppercase tracking-wider text-brand-burgundy">
                                {isEn ? '2. Recipe' : '2. Receita'}
                            </span>
                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                                {categoryRecipes.map((recipe) => {
                                    const active = draftRecipe?.id === recipe.id;
                                    return (
                                        <button
                                            key={recipe.id}
                                            type="button"
                                            onClick={() => handleSelectRecipe(recipe)}
                                            className={`px-3 py-2.5 rounded-xl border-2 text-left font-body font-bold text-xs sm:text-sm transition-all cursor-pointer min-w-0 min-h-[48px] flex items-center justify-between gap-1.5 ${
                                                active
                                                    ? 'bg-brand-sorbet border-brand-charcoal text-brand-burgundy shadow-[3px_3px_0px_#080D09]'
                                                    : 'bg-brand-linen/40 border-brand-charcoal/25 text-brand-charcoal hover:border-brand-charcoal'
                                            }`}
                                        >
                                            <span className="break-words leading-snug">{recipe.name}</span>
                                            {active && (
                                                <span className="bg-brand-mochi text-white p-0.5 rounded-full border border-brand-charcoal shrink-0">
                                                    <IconCheck size={12} />
                                                </span>
                                            )}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Conditional Size Selector (ONLY when recipe has more than 1 size) */}
                        {showSizeSelector && (
                            <div className="space-y-2 pt-1 border-t-2 border-brand-charcoal/10">
                                <span className="block font-functional text-xs uppercase tracking-wider text-brand-burgundy">
                                    {isEn ? '3. Size' : '3. Tamanho'}
                                </span>
                                <div className="grid grid-cols-2 gap-2.5">
                                    {draftAvailableSizes.map((sizeOpt) => {
                                        const active = draftSize === sizeOpt;
                                        return (
                                            <button
                                                key={sizeOpt}
                                                type="button"
                                                onClick={() => setDraftSize(sizeOpt)}
                                                className={`px-3 py-3 rounded-xl border-2 font-display font-black text-sm transition-all cursor-pointer flex items-center justify-center gap-2 min-h-[48px] ${
                                                    active
                                                        ? 'bg-brand-butter border-brand-charcoal text-brand-charcoal shadow-[3px_3px_0px_#080D09]'
                                                        : 'bg-white border-brand-charcoal/30 text-brand-charcoal hover:border-brand-charcoal'
                                                }`}
                                            >
                                                <span>{sizeOpt}</span>
                                                {active && (
                                                    <span className="bg-brand-mochi text-white p-0.5 rounded-full border border-brand-charcoal">
                                                        <IconCheck size={12} />
                                                    </span>
                                                )}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        )}

                        {/* Start Assembly Button */}
                        <div className="pt-2">
                            <button
                                type="button"
                                disabled={!isSelectionComplete}
                                onClick={handleStartAssembly}
                                className={`w-full py-3.5 px-5 rounded-full border-2 border-brand-charcoal font-functional text-base sm:text-lg uppercase tracking-wider flex items-center justify-center gap-2 transition-all min-h-[48px] ${
                                    isSelectionComplete
                                        ? 'bg-brand-butter hover:bg-brand-butter/90 text-brand-charcoal shadow-[4px_4px_0px_#080D09] active:translate-y-0.5 cursor-pointer'
                                        : 'bg-gray-200 text-gray-500 border-gray-400 cursor-not-allowed opacity-70'
                                }`}
                            >
                                <span>{isEn ? 'Start assembly' : 'Começar a montagem'}</span>
                                <IconArrowRight size={18} />
                            </button>
                        </div>
                    </div>
                )}

                {/* 2. ACTIVE ASSEMBLY / MEMORY PRACTICE SCREEN — 3-REGION ARCHITECTURE */}
                {gameState === 'UNIVERSITY_PLAYING' && selectedRecipe && currentStep && (
                    <div
                        className="w-full flex-1 min-h-0 bg-white border-3 border-brand-charcoal rounded-t-[20px] rounded-b-none sm:rounded-[24px] shadow-[5px_5px_0px_#080D09] flex flex-col overflow-hidden min-w-0"
                        id="university-active-shell"
                    >
                        {/* REGION A: COMPACT HEADER (shrink-0) */}
                        <header className="bg-brand-linen border-b-2 border-brand-charcoal px-3 py-2 sm:px-5 sm:py-3 flex items-center justify-between gap-2 shrink-0">
                            <div className="min-w-0 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                                <span className="font-display text-sm sm:text-base font-black text-brand-charcoal truncate max-w-[160px] min-[390px]:max-w-none">
                                    {selectedRecipe.name}
                                </span>
                                <span className="text-[11px] sm:text-xs font-functional uppercase tracking-wider text-brand-burgundy shrink-0">
                                    {getSizeDisplayLabel(selectedRecipe, selectedSize)}
                                </span>
                            </div>

                            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                                <span className="font-condensed font-black uppercase text-[11px] sm:text-sm tracking-wider text-brand-charcoal bg-brand-butter py-1 px-2 sm:px-2.5 rounded-full border border-brand-charcoal whitespace-nowrap">
                                    {isEn
                                        ? `Step ${currentStepIndex + 1} of ${activeSteps.length}`
                                        : `Passo ${currentStepIndex + 1} de ${activeSteps.length}`}
                                </span>
                                <div className="sm:hidden">
                                    <SoundToggleButton language={language} compact />
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setShowExitConfirm(true)}
                                    className="text-brand-charcoal hover:text-brand-tomato transition-colors min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg cursor-pointer"
                                    aria-label={isEn ? 'Exit training' : 'Sair do treino'}
                                >
                                    <IconX size={18} />
                                </button>
                            </div>
                        </header>

                        {/* REGION B: MAIN SCROLLABLE CONTENT (flex-1 min-h-0 overflow-y-auto) */}
                        <div className="flex-1 min-h-0 flex flex-col md:flex-row md:divide-x-2 divide-brand-charcoal overflow-hidden">
                            {/* Desktop/Tablet Left Illustration Column */}
                            <div className="hidden md:flex bg-brand-linen/30 p-5 items-center justify-center md:w-[40%] shrink-0 overflow-y-auto custom-scroll">
                                {renderVisual()}
                            </div>

                            {/* Scrollable Interactive Content Area (on mobile, illustration scrolls smoothly with options) */}
                            <div
                                ref={contentScrollRef}
                                className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden custom-scroll min-w-0"
                                id="university-content-scroll"
                            >
                                {/* Mobile Illustration (accompanies scroll naturally so options & controls never starve) */}
                                <div className="md:hidden bg-brand-linen/30 border-b-2 border-brand-charcoal/15 px-3 py-2 flex items-center justify-center">
                                    {renderVisual()}
                                </div>

                                <div className="p-3 sm:p-5 pb-6 space-y-3.5 min-w-0">
                                    {mode === 'GUIDED' ? (
                                        /* GUIDED ASSEMBLY */
                                        <div className="space-y-3">
                                            <div className="space-y-1">
                                                <span className="text-xs font-functional uppercase tracking-wider text-brand-burgundy block">
                                                    {getPhaseTitle(currentStep.phase)}
                                                </span>
                                                <h2 className="font-display text-base sm:text-xl font-black text-brand-charcoal leading-snug break-words">
                                                    {formatStepInstruction(currentStep, lang)}
                                                </h2>
                                            </div>

                                            {currentStep.isOptional && (
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        advanceGuidedStep(true, () => {
                                                            setGameState('UNIVERSITY_SUCCESS');
                                                        })
                                                    }
                                                    className="w-full py-2.5 px-4 rounded-xl border-2 border-brand-charcoal/40 bg-brand-linen/70 hover:bg-brand-sorbet/40 text-brand-charcoal font-body font-bold text-xs sm:text-sm transition-colors cursor-pointer min-h-[44px]"
                                                >
                                                    {isEn ? 'Skip optional ingredient' : 'Omitir ingrediente opcional'}
                                                </button>
                                            )}
                                        </div>
                                    ) : (
                                        /* MEMORY PRACTICE */
                                        <div className="space-y-3 min-w-0">
                                            <div className="space-y-0.5">
                                                <div className="flex items-center justify-between gap-2">
                                                    <span className="text-xs font-functional uppercase tracking-wider text-brand-burgundy">
                                                        {getPhaseTitle(currentStep.phase)}
                                                    </span>
                                                    <span className="text-[11px] sm:text-xs font-body font-bold text-brand-charcoal/60">
                                                        {isEn ? 'Memory practice' : 'Prática de memória'}
                                                    </span>
                                                </div>
                                                <h2 className="font-display text-base sm:text-lg font-black text-brand-charcoal leading-snug">
                                                    {currentStep.phase === 'sesame'
                                                        ? isEn
                                                            ? 'Does this recipe include sesame?'
                                                            : 'Esta receita leva sésamo?'
                                                        : isEn
                                                        ? 'Choose the ingredient and quantity'
                                                        : 'Escolhe o ingrediente e a quantidade'}
                                                </h2>
                                            </div>

                                            {currentStep.phase === 'sesame' ? (
                                                /* Sesame Yes/No Selector */
                                                <div className="grid grid-cols-2 gap-2.5">
                                                    {(['Sim', 'Não'] as const).map((opt) => {
                                                        const selected = memSelectedIngredient === opt;
                                                        const label =
                                                            opt === 'Sim'
                                                                ? isEn
                                                                    ? 'Yes'
                                                                    : 'Sim'
                                                                : isEn
                                                                ? 'No'
                                                                : 'Não';
                                                        return (
                                                            <button
                                                                key={opt}
                                                                type="button"
                                                                disabled={memStepValidated}
                                                                onClick={() => handleSelectMemoryIngredient(opt)}
                                                                className={`p-3 rounded-xl border-2 font-body font-bold text-sm transition-all cursor-pointer min-h-[46px] flex items-center justify-center gap-1.5 ${
                                                                    selected
                                                                        ? 'bg-brand-butter border-brand-charcoal text-brand-charcoal shadow-[3px_3px_0px_#080D09]'
                                                                        : 'bg-brand-linen/40 border-brand-charcoal/30 text-brand-charcoal hover:border-brand-charcoal'
                                                                } ${memStepValidated ? 'opacity-80 cursor-default' : ''}`}
                                                            >
                                                                <span>{label}</span>
                                                                {selected && <IconCheck size={14} />}
                                                            </button>
                                                        );
                                                    })}
                                                </div>
                                            ) : (
                                                /* Ingredient + Quantity Selectors */
                                                <div className="space-y-3 min-w-0">
                                                    <div className="space-y-1.5">
                                                        <span className="block text-[11px] font-functional uppercase tracking-wider text-brand-charcoal/70">
                                                            {isEn ? 'Ingredient' : 'Ingrediente'}
                                                        </span>
                                                        <div className="grid grid-cols-1 min-[340px]:grid-cols-2 gap-2">
                                                            {memoryIngredientOptions.map((ing) => {
                                                                const selected = memSelectedIngredient === ing;
                                                                return (
                                                                    <button
                                                                        key={ing}
                                                                        type="button"
                                                                        disabled={memStepValidated}
                                                                        onClick={() => handleSelectMemoryIngredient(ing)}
                                                                        className={`px-2.5 py-2 rounded-xl border-2 text-left font-body font-bold text-xs sm:text-sm transition-all cursor-pointer min-w-0 min-h-[44px] flex items-center justify-between gap-1 ${
                                                                            selected
                                                                                ? 'bg-brand-butter border-brand-charcoal text-brand-charcoal shadow-[2px_2px_0px_#080D09]'
                                                                                : 'bg-brand-linen/40 border-brand-charcoal/25 text-brand-charcoal hover:border-brand-charcoal'
                                                                        } ${memStepValidated ? 'opacity-80 cursor-default' : ''}`}
                                                                    >
                                                                        <span className="break-words leading-tight">{ing}</span>
                                                                        {selected && (
                                                                            <IconCheck size={12} className="shrink-0" />
                                                                        )}
                                                                    </button>
                                                                );
                                                            })}
                                                        </div>
                                                    </div>

                                                    <div className="space-y-1.5">
                                                        <span className="block text-[11px] font-functional uppercase tracking-wider text-brand-charcoal/70">
                                                            {isEn ? 'Quantity' : 'Quantidade'}
                                                        </span>
                                                        {memoryQuantityOptions.length === 0 ? (
                                                            <p className="text-xs font-body text-brand-charcoal/55 italic py-1">
                                                                {isEn
                                                                    ? 'Select an ingredient above first.'
                                                                    : 'Seleciona primeiro o ingrediente acima.'}
                                                            </p>
                                                        ) : (
                                                            <div className="grid grid-cols-1 min-[340px]:grid-cols-2 gap-2">
                                                                {memoryQuantityOptions.map((qty) => {
                                                                    const selected = memSelectedQuantity === qty.key;
                                                                    return (
                                                                        <button
                                                                            key={qty.key}
                                                                            type="button"
                                                                            disabled={memStepValidated}
                                                                            onClick={() => handleSelectMemoryQuantity(qty.key)}
                                                                            className={`px-2.5 py-2 rounded-xl border-2 text-left font-body font-bold text-xs sm:text-sm transition-all cursor-pointer min-w-0 min-h-[44px] flex items-center justify-between gap-1 ${
                                                                                selected
                                                                                    ? 'bg-brand-sorbet border-brand-charcoal text-brand-burgundy shadow-[2px_2px_0px_#080D09]'
                                                                                    : 'bg-white border-brand-charcoal/25 text-brand-charcoal hover:border-brand-charcoal'
                                                                            } ${memStepValidated ? 'opacity-80 cursor-default' : ''}`}
                                                                        >
                                                                            <span className="break-words leading-tight">
                                                                                {isEn ? qty.labelEn : qty.labelPt}
                                                                            </span>
                                                                            {selected && (
                                                                                <IconCheck size={12} className="shrink-0" />
                                                                            )}
                                                                        </button>
                                                                    );
                                                                })}
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            )}

                                            {/* Secondary Actions (Hint & Optional Omit) */}
                                            {!memStepValidated && (
                                                <div className="flex flex-wrap gap-2 pt-0.5">
                                                    <button
                                                        type="button"
                                                        onClick={handleShowHint}
                                                        className="flex-1 min-w-[130px] py-2.5 px-3.5 rounded-xl border-2 border-brand-charcoal bg-brand-linen hover:bg-brand-butter/50 text-brand-charcoal font-body font-bold text-xs sm:text-sm transition-colors cursor-pointer flex items-center justify-center gap-1.5 min-h-[44px]"
                                                    >
                                                        <Lightbulb size={15} />
                                                        <span>{isEn ? 'Show hint' : 'Mostrar dica'}</span>
                                                    </button>

                                                    {currentStep.isOptional && (
                                                        <button
                                                            type="button"
                                                            onClick={handleOmitOptionalInMemory}
                                                            className="flex-1 min-w-[160px] py-2.5 px-3.5 rounded-xl border-2 border-brand-charcoal/35 bg-white hover:bg-brand-sorbet/30 text-brand-charcoal font-body font-bold text-xs transition-colors cursor-pointer min-h-[44px]"
                                                        >
                                                            {isEn ? 'Skip optional ingredient' : 'Omitir ingrediente opcional'}
                                                        </button>
                                                    )}
                                                </div>
                                            )}

                                            {/* Feedback Region (Hint / Error / Success) */}
                                            <div ref={feedbackBoxRef} className="space-y-2">
                                                {memHintShown && (
                                                    <div className="bg-brand-butter/60 border-2 border-brand-charcoal rounded-xl p-2.5 text-xs font-body text-brand-charcoal flex items-start gap-2">
                                                        <Lightbulb size={16} className="shrink-0 mt-0.5 text-brand-burgundy" />
                                                        <span className="font-bold break-words">
                                                            {isEn ? 'Hint: ' : 'Dica: '}
                                                            {formatStepInstruction(currentStep, lang)}
                                                        </span>
                                                    </div>
                                                )}

                                                {memError && !memStepValidated && (
                                                    <div
                                                        role="alert"
                                                        className="bg-brand-tomato/12 border-2 border-brand-tomato rounded-xl p-2.5 text-xs font-body text-brand-charcoal flex items-start gap-2"
                                                    >
                                                        <AlertCircle size={16} className="shrink-0 mt-0.5 text-brand-tomato" />
                                                        <span className="font-bold break-words">{memError}</span>
                                                    </div>
                                                )}

                                                {memStepValidated && (
                                                    <div
                                                        role="status"
                                                        className="bg-brand-olives/20 border-2 border-brand-charcoal rounded-xl p-2.5 text-xs font-body font-bold text-brand-charcoal flex items-center gap-2"
                                                    >
                                                        <CheckCircle2 size={16} className="shrink-0 text-brand-charcoal" />
                                                        <span>
                                                            {memOmittedOptional
                                                                ? isEn
                                                                    ? 'Optional ingredient omitted.'
                                                                    : 'Ingrediente opcional omitido.'
                                                                : currentStep.phase === 'sesame' && currentStep.rawItem === 'Não'
                                                                ? isEn
                                                                    ? 'Correct! This recipe does not include sesame.'
                                                                    : 'Correto! Esta receita não leva sésamo.'
                                                                : selectedRecipe.category === 'SMOOTHIE'
                                                                ? isEn
                                                                    ? 'Correct! Step confirmed.'
                                                                    : 'Correto! Passo confirmado.'
                                                                : isEn
                                                                ? 'Correct! Added to the bowl.'
                                                                : 'Correto! Adicionado à bowl.'}
                                                        </span>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    )}

                                    {/* Collapsed "Ver o que já coloquei" Section */}
                                    {renderAddedDrawer()}
                                </div>
                            </div>
                        </div>

                        {/* REGION C: PERSISTENT ACTION FOOTER (shrink-0, always visible, safe-footer inset) */}
                        <footer
                            className="shrink-0 border-t-2 border-brand-charcoal bg-brand-linen/95 backdrop-blur-sm px-3 pt-2.5 sm:px-5 sm:pt-3.5 safe-footer shadow-[0_-4px_10px_rgba(8,13,9,0.06)]"
                            id="university-action-footer"
                        >
                            {mode === 'GUIDED' ? (
                                <button
                                    type="button"
                                    disabled={bowlAnimating || pendingFinish}
                                    aria-busy={bowlAnimating || pendingFinish}
                                    onClick={() =>
                                        !bowlAnimating && !pendingFinish && advanceGuidedStep(false, () => {
                                            setPendingFinish(true);
                                        })
                                    }
                                    className="w-full py-3 sm:py-3.5 px-4 rounded-2xl border-2 border-brand-charcoal bg-brand-butter hover:bg-brand-butter/90 text-brand-charcoal font-functional text-base sm:text-lg uppercase tracking-wider shadow-[3px_3px_0px_#080D09] active:translate-y-0.5 transition-all cursor-pointer flex items-center justify-center gap-2 min-h-[48px] disabled:opacity-60 disabled:cursor-wait"
                                >
                                    <span>
                                        {bowlAnimating || pendingFinish
                                            ? isEn
                                                ? 'Adding…'
                                                : 'A adicionar…'
                                            : getGuidedButtonLabel()}
                                    </span>
                                    <IconArrowRight size={18} />
                                </button>
                            ) : memStepValidated ? (
                                /* States 5 & 6: Validated -> Next step / Finish recipe */
                                <button
                                    type="button"
                                    onClick={handleAdvanceMemory}
                                    disabled={bowlAnimating || pendingFinish}
                                    aria-busy={bowlAnimating || pendingFinish}
                                    className="w-full py-3 sm:py-3.5 px-4 rounded-2xl border-2 border-brand-charcoal bg-brand-olives hover:bg-brand-olives/90 text-brand-charcoal font-functional text-base uppercase tracking-wider shadow-[3px_3px_0px_#080D09] active:translate-y-0.5 transition-all cursor-pointer flex items-center justify-center gap-2 min-h-[48px] disabled:opacity-60 disabled:cursor-wait"
                                >
                                    <span>
                                        {!isLastActiveStep
                                            ? isEn
                                                ? 'Next step'
                                                : 'Próximo passo'
                                            : isEn
                                            ? 'Finish recipe'
                                            : 'Finalizar receita'}
                                    </span>
                                    <IconArrowRight size={18} />
                                </button>
                            ) : memError ? (
                                /* State 4: Incorrect validation -> Try again */
                                <button
                                    type="button"
                                    onClick={handleRetryMemoryStep}
                                    className="w-full py-3 sm:py-3.5 px-4 rounded-2xl border-2 border-brand-charcoal bg-brand-tomato hover:bg-brand-tomato/90 text-white font-functional text-base uppercase tracking-wider shadow-[3px_3px_0px_#080D09] active:translate-y-0.5 transition-all cursor-pointer flex items-center justify-center gap-2 min-h-[48px]"
                                >
                                    <IconRotate size={16} />
                                    <span>{isEn ? 'Try again' : 'Tentar novamente'}</span>
                                </button>
                            ) : (
                                /* States 1, 2 & 3: Unfilled (disabled), Partially filled (disabled), Filled (enabled) -> Validate step */
                                <button
                                    type="button"
                                    disabled={!isMemoryAnswerFilled}
                                    onClick={handleValidateMemoryStep}
                                    className={`w-full py-3 sm:py-3.5 px-4 rounded-2xl border-2 font-functional text-base uppercase tracking-wider transition-all min-h-[48px] flex items-center justify-center gap-2 ${
                                        isMemoryAnswerFilled
                                            ? 'bg-brand-butter hover:bg-brand-butter/90 border-brand-charcoal text-brand-charcoal shadow-[3px_3px_0px_#080D09] active:translate-y-0.5 cursor-pointer'
                                            : 'bg-gray-200 border-gray-400 text-gray-500 cursor-not-allowed opacity-75'
                                    }`}
                                >
                                    <span>{isEn ? 'Validate step' : 'Validar passo'}</span>
                                </button>
                            )}
                        </footer>
                    </div>
                )}

                {/* 3. COMPLETION SCREENS (Guided Complete & Memory Complete) */}
                {gameState === 'UNIVERSITY_SUCCESS' && selectedRecipe && (
                    <div className="w-full bg-white border-3 border-brand-charcoal rounded-[24px] shadow-[5px_5px_0px_#080D09] p-4 sm:p-7 text-center max-w-2xl min-w-0 space-y-5">
                        <div className="py-1">{renderVisual()}</div>

                        <div className="space-y-1">
                            <h2 className="text-xl sm:text-2xl font-display font-black text-brand-charcoal">
                                {mode === 'GUIDED'
                                    ? isEn
                                        ? 'Guided assembly complete!'
                                        : 'Montagem guiada concluída!'
                                    : isEn
                                    ? 'Memory practice complete!'
                                    : 'Prática de memória concluída!'}
                            </h2>
                            <p className="text-sm font-body font-bold text-brand-burgundy">
                                {selectedRecipe.name} • {getSizeDisplayLabel(selectedRecipe, selectedSize)}
                            </p>
                        </div>

                        {mode === 'GUIDED' ? (
                            <div className="space-y-3">
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                    <button
                                        type="button"
                                        onClick={handleStartMemoryMode}
                                        className="w-full py-3.5 px-4 rounded-full border-2 border-brand-charcoal bg-brand-butter hover:bg-brand-butter/90 text-brand-charcoal font-functional text-base uppercase tracking-wider shadow-[4px_4px_0px_#080D09] active:translate-y-0.5 transition-all cursor-pointer flex items-center justify-center gap-2 min-h-[48px]"
                                    >
                                        <span>{isEn ? 'Build from memory' : 'Montar de memória'}</span>
                                        <IconArrowRight size={18} />
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => setShowFullRecipeSheet((prev) => !prev)}
                                        className="w-full py-3.5 px-4 rounded-full border-2 border-brand-burgundy bg-brand-sorbet hover:bg-brand-sorbet/85 text-brand-burgundy font-functional text-base uppercase tracking-wider shadow-[4px_4px_0px_#561621] active:translate-y-0.5 transition-all cursor-pointer flex items-center justify-center gap-2 min-h-[48px]"
                                    >
                                        <BookOpen size={17} />
                                        <span>{isEn ? 'View full recipe' : 'Ver receita completa'}</span>
                                    </button>
                                </div>

                                {showFullRecipeSheet && renderFullRecipeSheet()}

                                <div className="flex flex-col sm:flex-row gap-2 pt-2">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            stopVictorySound();
                                            setShowFullRecipeSheet(false);
                                            setGameState('UNIVERSITY_SELECT');
                                        }}
                                        className="flex-1 py-2.5 px-4 rounded-xl border-2 border-brand-charcoal bg-brand-linen hover:bg-brand-linen/80 text-brand-charcoal font-body font-bold text-xs sm:text-sm cursor-pointer min-h-[44px]"
                                    >
                                        {isEn ? 'Choose another recipe' : 'Escolher outra receita'}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={handleExit}
                                        className="flex-1 py-2.5 px-4 rounded-xl border-2 border-brand-charcoal bg-white hover:bg-brand-linen/50 text-brand-charcoal font-body font-bold text-xs sm:text-sm cursor-pointer min-h-[44px]"
                                    >
                                        {t('btn_menu_main')}
                                    </button>
                                </div>
                            </div>
                        ) : (
                            /* MEMORY SUMMARY */
                            <div className="space-y-4">
                                <div className="bg-brand-linen/70 border-2 border-brand-charcoal rounded-2xl p-4 text-left space-y-2.5">
                                    <h3 className="font-display font-black text-sm text-brand-charcoal">
                                        {isEn ? 'Steps to review' : 'Passos para rever'}
                                    </h3>

                                    {stepIssues.length === 0 ? (
                                        <p className="text-xs sm:text-sm font-body font-bold text-brand-charcoal/80">
                                            {isEn
                                                ? 'Perfect run! No errors or hints needed.'
                                                : 'Montagem perfeita! Não houve erros nem pedidos de dica.'}
                                        </p>
                                    ) : (
                                        <ul className="space-y-2">
                                            {stepIssues.map((issue) => (
                                                <li
                                                    key={issue.stepIndex}
                                                    className="bg-white border border-brand-charcoal/30 rounded-xl p-3 space-y-1"
                                                >
                                                    <div className="flex items-center justify-between gap-2">
                                                        <span className="font-functional text-xs uppercase tracking-wider text-brand-burgundy">
                                                            {getPhaseTitle(issue.phase)}
                                                        </span>
                                                        <span className="text-[11px] font-body font-bold text-brand-charcoal/65">
                                                            {[
                                                                issue.hadError ? (isEn ? 'Error' : 'Erro') : null,
                                                                issue.usedHint ? (isEn ? 'Hint' : 'Dica') : null,
                                                            ]
                                                                .filter(Boolean)
                                                                .join(' • ')}
                                                        </span>
                                                    </div>
                                                    <p className="text-xs sm:text-sm font-body font-bold text-brand-charcoal break-words">
                                                        {isEn ? issue.instructionEn : issue.instructionPt}
                                                    </p>
                                                </li>
                                            ))}
                                        </ul>
                                    )}
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                    <button
                                        type="button"
                                        onClick={handleStartMemoryMode}
                                        className="w-full py-3.5 px-4 rounded-full border-2 border-brand-charcoal bg-brand-butter hover:bg-brand-butter/90 text-brand-charcoal font-functional text-base uppercase tracking-wider shadow-[4px_4px_0px_#080D09] active:translate-y-0.5 transition-all cursor-pointer flex items-center justify-center gap-2 min-h-[48px]"
                                    >
                                        <IconRotate size={16} />
                                        <span>{isEn ? 'Practice from memory again' : 'Repetir de memória'}</span>
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => setShowFullRecipeSheet((prev) => !prev)}
                                        className="w-full py-3.5 px-4 rounded-full border-2 border-brand-burgundy bg-brand-sorbet hover:bg-brand-sorbet/85 text-brand-burgundy font-functional text-base uppercase tracking-wider shadow-[4px_4px_0px_#561621] active:translate-y-0.5 transition-all cursor-pointer flex items-center justify-center gap-2 min-h-[48px]"
                                    >
                                        <BookOpen size={17} />
                                        <span>{isEn ? 'View full recipe' : 'Ver receita completa'}</span>
                                    </button>
                                </div>

                                {showFullRecipeSheet && renderFullRecipeSheet()}

                                <div className="flex flex-col sm:flex-row gap-2 pt-1">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setShowFullRecipeSheet(false);
                                            setGameState('UNIVERSITY_SELECT');
                                        }}
                                        className="flex-1 py-2.5 px-4 rounded-xl border-2 border-brand-charcoal bg-brand-linen hover:bg-brand-linen/80 text-brand-charcoal font-body font-bold text-xs sm:text-sm cursor-pointer min-h-[44px]"
                                    >
                                        {isEn ? 'Choose another recipe' : 'Escolher outra receita'}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={handleExit}
                                        className="flex-1 py-2.5 px-4 rounded-xl border-2 border-brand-charcoal bg-white hover:bg-brand-linen/50 text-brand-charcoal font-body font-bold text-xs sm:text-sm cursor-pointer min-h-[44px]"
                                    >
                                        {t('btn_menu_main')}
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* EXIT CONFIRMATION MODAL */}
            {showExitConfirm && (
                <div
                    className="fixed inset-0 z-[100] flex items-center justify-center bg-brand-charcoal/40 backdrop-blur-sm p-3 sm:p-4 overflow-y-auto custom-scroll"
                    role="dialog"
                    aria-modal="true"
                >
                    <div
                        ref={exitModalRef}
                        className="bg-white p-5 sm:p-6 rounded-[24px] shadow-[6px_6px_0px_#080D09] border-3 border-brand-charcoal max-w-sm w-full max-h-[calc(100dvh-2rem)] overflow-y-auto custom-scroll my-auto text-center"
                    >
                        <h3 className="text-lg font-display font-black text-brand-charcoal mb-2">
                            {t('university_exit_confirm_title')}
                        </h3>
                        <p className="text-xs font-body text-brand-charcoal/75 mb-6 font-semibold leading-relaxed">
                            {t('university_exit_confirm_description')}
                        </p>

                        <div className="space-y-2.5">
                            <button
                                type="button"
                                onClick={() => setShowExitConfirm(false)}
                                className="w-full min-h-[44px] py-3 rounded-xl border-2 border-brand-charcoal bg-brand-butter hover:bg-brand-butter/90 text-brand-charcoal font-functional text-sm uppercase tracking-wider shadow-[3px_3px_0px_#080D09] cursor-pointer"
                            >
                                {t('university_continue_training')}
                            </button>
                            <button
                                type="button"
                                onClick={handleExit}
                                className="w-full min-h-[44px] py-2.5 rounded-xl border-2 border-brand-charcoal bg-brand-linen hover:bg-brand-linen/80 text-brand-charcoal font-body font-bold text-xs uppercase cursor-pointer"
                            >
                                {t('university_leave_recipe')}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

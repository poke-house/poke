import { useState, useMemo, useCallback } from 'react';
import { Recipe, RecipePhaseKey, Language } from '../../types';
import { buildBowlSteps, columnSteps } from '../../utils/bowlSteps';
import { BowlColumnStep } from '../../components/UniversityBowl';
import { INGREDIENTS_DB, PHASES_BOWL, PHASES_SMOOTHIE } from '../../constants';
import { playSound } from '../../utils/sound';

export type BowlSizeKey = 'Regular' | 'Large';
export type UniversityStageMode = 'GUIDED' | 'MEMORY';

export type UnitType =
    | 'grams'
    | 'units'
    | 'portions'
    | 'ml'
    | 'measure'
    | 'cycles'
    | 'boolean'
    | 'none';

export interface ParsedUniversityStep {
    index: number;
    phase: RecipePhaseKey;
    rawItem: string;
    ingredientName: string;
    quantityLabelPt: string;
    quantityLabelEn: string;
    quantityKey: string;
    count: number;
    isAbsent: boolean;
    isOptional: boolean;
    unitType: UnitType;
}

export interface AddedStepRecord {
    stepIndex: number;
    phase: RecipePhaseKey;
    ingredientName: string;
    quantityLabelPt: string;
    quantityLabelEn: string;
}

export interface StepIssueRecord {
    stepIndex: number;
    phase: RecipePhaseKey;
    hadError: boolean;
    usedHint: boolean;
    instructionPt: string;
    instructionEn: string;
}

export function getAvailableSizes(recipe: Recipe | null): BowlSizeKey[] {
    if (!recipe || !recipe.variants) return [];
    return Object.keys(recipe.variants).filter(
        (key): key is BowlSizeKey => key === 'Regular' || key === 'Large'
    );
}

export function normalizeBaseIngredientName(name: string): string {
    if (name.trim().toLowerCase() === 'espinafres') return 'Espinafre';
    return name.trim();
}

export function parseRawIngredient(
    phase: RecipePhaseKey,
    rawItem: string
): { ingredientName: string; unitMeasure: string; unitType: UnitType } {
    if (rawItem === 'Não leva') {
        return { ingredientName: 'Não leva', unitMeasure: '', unitType: 'none' };
    }

    if (phase === 'sesame') {
        return { ingredientName: 'Sésamo', unitMeasure: rawItem, unitType: 'boolean' };
    }

    if (phase === 'base') {
        const gramMatch = rawItem.match(/^(\d+)\s*g\s+(.+)$/i);
        if (gramMatch) {
            return {
                ingredientName: normalizeBaseIngredientName(gramMatch[2]),
                unitMeasure: `${gramMatch[1]} g`,
                unitType: 'grams',
            };
        }
        return {
            ingredientName: normalizeBaseIngredientName(rawItem),
            unitMeasure: '',
            unitType: 'portions',
        };
    }

    if (phase === 'protein' && rawItem === 'Camarão Panado') {
        return { ingredientName: 'Camarão Panado', unitMeasure: 'unidades', unitType: 'units' };
    }

    if (phase === 'smoothie_liquid') {
        const mlMatch = rawItem.match(/^(.+?)\s+(\d+)\s*ml$/i);
        if (mlMatch) {
            return {
                ingredientName: mlMatch[1].trim(),
                unitMeasure: `${mlMatch[2]} ml`,
                unitType: 'ml',
            };
        }
        return { ingredientName: rawItem, unitMeasure: '', unitType: 'measure' };
    }

    if (phase === 'smoothie_mode') {
        return { ingredientName: rawItem, unitMeasure: 'ciclos', unitType: 'cycles' };
    }

    if (phase === 'smoothie_ingredients' || phase === 'smoothie_marbling') {
        const measureMatch = rawItem.match(/^(.+?)\s+((?:\d+\s+.*)|(?:TBSP\s+.*))$/i);
        if (measureMatch) {
            return {
                ingredientName: measureMatch[1].trim(),
                unitMeasure: measureMatch[2].trim(),
                unitType: 'measure',
            };
        }
        return { ingredientName: rawItem, unitMeasure: '', unitType: 'portions' };
    }

    return { ingredientName: rawItem, unitMeasure: '', unitType: 'portions' };
}

function translateMeasureToEn(measure: string): string {
    return measure
        .replace(/\bvoltas\b/gi, 'swirls')
        .replace(/\bvolta\b/gi, 'swirl')
        .replace(/\bgolpes\b/gi, 'dashes')
        .replace(/\bgolpe\b/gi, 'dash')
        .replace(/\bmetade espremida\b/gi, 'squeezed half')
        .replace(/\bunidades\b/gi, 'units')
        .replace(/\bunidade\b/gi, 'unit')
        .replace(/\bciclos\b/gi, 'cycles')
        .replace(/\bciclo\b/gi, 'cycle');
}

export function buildParsedStep(
    recipe: Recipe,
    phase: RecipePhaseKey,
    rawItem: string,
    count: number,
    index: number
): ParsedUniversityStep {
    const isAbsent =
        rawItem === 'Não leva' ||
        count === 0 ||
        (phase === 'sesame' && rawItem === 'Não');

    const isOptional =
        recipe.name.includes('Nutty Fit') &&
        rawItem.includes('Gotas de Chocolate');

    const parsed = parseRawIngredient(phase, rawItem);

    let quantityLabelPt = '';
    let quantityLabelEn = '';
    let quantityKey = '';

    if (parsed.unitType === 'none') {
        quantityLabelPt = 'Não leva';
        quantityLabelEn = 'None';
        quantityKey = 'none';
    } else if (parsed.unitType === 'boolean') {
        quantityLabelPt = rawItem === 'Sim' ? 'Sim' : 'Não';
        quantityLabelEn = rawItem === 'Sim' ? 'Yes' : 'No';
        quantityKey = rawItem;
    } else if (parsed.unitType === 'grams') {
        quantityLabelPt = count > 1 ? `${count} × ${parsed.unitMeasure}` : parsed.unitMeasure;
        quantityLabelEn = quantityLabelPt;
        quantityKey = quantityLabelPt;
    } else if (parsed.unitType === 'units') {
        quantityLabelPt = count === 1 ? '1 unidade' : `${count} unidades`;
        quantityLabelEn = count === 1 ? '1 unit' : `${count} units`;
        quantityKey = `${count} units`;
    } else if (parsed.unitType === 'ml') {
        quantityLabelPt = count > 1 ? `${count} × ${parsed.unitMeasure}` : parsed.unitMeasure;
        quantityLabelEn = quantityLabelPt;
        quantityKey = quantityLabelPt;
    } else if (parsed.unitType === 'cycles') {
        quantityLabelPt = count === 1 ? '1 ciclo' : `${count} ciclos`;
        quantityLabelEn = count === 1 ? '1 cycle' : `${count} cycles`;
        quantityKey = `${count} cycles`;
    } else if (parsed.unitType === 'measure') {
        const ptMeasure = count > 1 ? `${count} × ${parsed.unitMeasure}` : parsed.unitMeasure;
        quantityLabelPt = ptMeasure;
        quantityLabelEn = translateMeasureToEn(ptMeasure);
        quantityKey = ptMeasure;
    } else {
        quantityLabelPt = count === 1 ? '1 porção' : `${count} porções`;
        quantityLabelEn = count === 1 ? '1 portion' : `${count} portions`;
        quantityKey = `${count} portions`;
    }

    return {
        index,
        phase,
        rawItem,
        ingredientName: parsed.ingredientName,
        quantityLabelPt,
        quantityLabelEn,
        quantityKey,
        count,
        isAbsent,
        isOptional,
        unitType: parsed.unitType,
    };
}

export function formatStepInstruction(
    step: ParsedUniversityStep,
    language: Language
): string {
    const isEn = language === 'en';
    if (step.phase === 'sesame') {
        if (step.rawItem === 'Não') {
            return isEn ? 'Does not include sesame' : 'Não leva sésamo';
        }
        return isEn ? 'Add sesame' : 'Adiciona sésamo';
    }

    if (step.isAbsent) {
        const phasesList = step.phase.startsWith('smoothie_') ? PHASES_SMOOTHIE : PHASES_BOWL;
        const phaseTitle = phasesList.find((p) => p.key === step.phase)?.title || step.phase;
        return isEn ? `Does not include ${phaseTitle}` : `Não leva ${phaseTitle}`;
    }

    if (step.phase === 'smoothie_mode') {
        return isEn
            ? `Blend on ${step.ingredientName} (${step.quantityLabelEn})`
            : `Bater no ${step.ingredientName} (${step.quantityLabelPt})`;
    }

    const qty = isEn ? step.quantityLabelEn : step.quantityLabelPt;
    const isRiceGrams =
        step.unitType === 'grams' &&
        step.ingredientName.toLowerCase() === 'arroz de sushi';
    const displayName = !isEn && isRiceGrams ? 'arroz de sushi' : step.ingredientName;

    if (step.isOptional) {
        return isEn
            ? `Optional: add ${qty} of ${displayName}`
            : `Opcional: adiciona ${qty} de ${displayName}`;
    }

    return isEn ? `Add ${qty} of ${displayName}` : `Adiciona ${qty} de ${displayName}`;
}

export function getIngredientCatalogForPhase(
    phase: RecipePhaseKey,
    correctIngredient: string
): string[] {
    if (phase === 'sesame') {
        return ['Sim', 'Não'];
    }
    if (phase === 'smoothie_mode') {
        return ['Programa E', 'Programa A', 'Programa B', 'Programa C'];
    }

    const dbMap: Partial<Record<RecipePhaseKey, string[]>> = {
        base: INGREDIENTS_DB.bases,
        sauce_base: INGREDIENTS_DB.sauces_base,
        greens: INGREDIENTS_DB.greens,
        protein: INGREDIENTS_DB.proteins,
        sauce_final: INGREDIENTS_DB.sauces_final,
        crispy: INGREDIENTS_DB.crispies,
        smoothie_liquid: INGREDIENTS_DB.smoothie_liquid,
        smoothie_ingredients: INGREDIENTS_DB.smoothie_ingredients,
        smoothie_marbling: INGREDIENTS_DB.smoothie_marbling,
    };

    const rawList = dbMap[phase] || [];
    const seen = new Set<string>();
    const uniqueNames: string[] = [];

    for (const raw of rawList) {
        if (raw === 'Não leva' || raw === 'Não') continue;
        const parsed = parseRawIngredient(phase, raw);
        const name = parsed.ingredientName;
        if (!seen.has(name)) {
            seen.add(name);
            uniqueNames.push(name);
        }
    }

    if (!seen.has(correctIngredient)) {
        uniqueNames.push(correctIngredient);
    }

    const distractors = uniqueNames.filter((n) => n !== correctIngredient);
    const shuffledDistractors = [...distractors].sort(() => 0.5 - Math.random());
    const maxOptions = phase === 'smoothie_liquid' || phase === 'smoothie_marbling' ? uniqueNames.length : 6;
    const picked = [correctIngredient, ...shuffledDistractors.slice(0, Math.max(0, maxOptions - 1))];
    return picked.sort(() => 0.5 - Math.random());
}

export interface QuantityOption {
    key: string;
    labelPt: string;
    labelEn: string;
}

export function getQuantityOptionsForChoice(
    phase: RecipePhaseKey,
    selectedIngredient: string | null,
    expectedStep: ParsedUniversityStep
): QuantityOption[] {
    if (phase === 'sesame' || !selectedIngredient) return [];

    if (phase === 'base') {
        if (selectedIngredient.toLowerCase() === 'arroz de sushi') {
            return ['150 g', '180 g', '200 g', '250 g', '270 g', '300 g'].map((g) => ({
                key: g,
                labelPt: g,
                labelEn: g,
            }));
        }
        return [1, 2, 3, 4].map((n) => ({
            key: `${n} portions`,
            labelPt: n === 1 ? '1 porção' : `${n} porções`,
            labelEn: n === 1 ? '1 portion' : `${n} portions`,
        }));
    }

    if (phase === 'protein') {
        if (selectedIngredient === 'Camarão Panado') {
            return [4, 6, 8, 12].map((n) => ({
                key: `${n} units`,
                labelPt: `${n} unidades`,
                labelEn: `${n} units`,
            }));
        }
        return [1, 2, 3, 4].map((n) => ({
            key: `${n} portions`,
            labelPt: n === 1 ? '1 porção' : `${n} porções`,
            labelEn: n === 1 ? '1 portion' : `${n} portions`,
        }));
    }

    if (phase === 'sauce_base' || phase === 'greens' || phase === 'sauce_final' || phase === 'crispy') {
        const counts = phase === 'greens' ? [1, 2, 3, 4] : [1, 2, 3];
        return counts.map((n) => ({
            key: `${n} portions`,
            labelPt: n === 1 ? '1 porção' : `${n} porções`,
            labelEn: n === 1 ? '1 portion' : `${n} portions`,
        }));
    }

    if (phase === 'smoothie_liquid') {
        return ['100 ml', '150 ml', '200 ml', '250 ml'].map((ml) => ({
            key: ml,
            labelPt: ml,
            labelEn: ml,
        }));
    }

    if (phase === 'smoothie_mode') {
        return [1, 2, 3, 4].map((n) => ({
            key: `${n} cycles`,
            labelPt: n === 1 ? '1 ciclo' : `${n} ciclos`,
            labelEn: n === 1 ? '1 cycle' : `${n} cycles`,
        }));
    }

    if (phase === 'smoothie_marbling') {
        return [
            { key: '1 volta', labelPt: '1 volta', labelEn: '1 swirl' },
            { key: '2 voltas', labelPt: '2 voltas', labelEn: '2 swirls' },
            { key: '3 voltas', labelPt: '3 voltas', labelEn: '3 swirls' },
        ];
    }

    if (phase === 'smoothie_ingredients') {
        const matchingRaw = INGREDIENTS_DB.smoothie_ingredients.find(
            (r) => parseRawIngredient('smoothie_ingredients', r).ingredientName === selectedIngredient
        );
        const unitMeasure = matchingRaw
            ? parseRawIngredient('smoothie_ingredients', matchingRaw).unitMeasure
            : expectedStep.quantityKey;

        let candidates: string[] = [];
        if (/\b\d+\s*g\b/i.test(unitMeasure)) {
            candidates = ['10 g', '20 g', '30 g', '2 × 20 g'];
        } else if (/TSP|TBSP/i.test(unitMeasure)) {
            candidates = ['1 TSP 5 ml', '1 TBSP 15 ml', '2 × TBSP 15 ml', '2 × 1 TSP 5 ml'];
        } else if (/pack/i.test(unitMeasure)) {
            candidates = ['1 pack', '2 packs', '30 g', '1 TBSP 15 ml'];
        } else {
            candidates = ['1 volta', '3 voltas', '4 golpes', '1 metade espremida'];
        }

        if (
            selectedIngredient === expectedStep.ingredientName &&
            expectedStep.quantityKey &&
            !candidates.includes(expectedStep.quantityKey)
        ) {
            candidates = [expectedStep.quantityKey, ...candidates.slice(0, 3)];
        }

        return Array.from(new Set(candidates)).map((c) => ({
            key: c,
            labelPt: c,
            labelEn: translateMeasureToEn(c),
        }));
    }

    return [
        {
            key: expectedStep.quantityKey,
            labelPt: expectedStep.quantityLabelPt,
            labelEn: expectedStep.quantityLabelEn,
        },
    ];
}

export interface UseUniversityBowlResult {
    selectedRecipe: Recipe | null;
    selectedSize: BowlSizeKey | null;
    mode: UniversityStageMode;
    currentStepIndex: number;
    bowlStepsForIllustration: BowlColumnStep[];
    completedIllustrationCount: number;
    guidedSteps: ParsedUniversityStep[];
    memorySteps: ParsedUniversityStep[];
    activeSteps: ParsedUniversityStep[];
    currentStep: ParsedUniversityStep | null;
    absentSteps: ParsedUniversityStep[];
    addedItems: AddedStepRecord[];
    stepIssues: StepIssueRecord[];
    startUniversityLevel: (recipe: Recipe, size: BowlSizeKey | null) => void;
    advanceGuidedStep: (omitOptional: boolean, onComplete: () => void) => void;
    startMemoryPractice: () => void;
    recordMemoryIssue: (step: ParsedUniversityStep, type: 'error' | 'hint') => void;
    confirmMemoryStepAdded: (step: ParsedUniversityStep, omittedOptional?: boolean) => void;
    advanceMemoryStep: (onComplete: () => void) => void;
    resetUniversity: () => void;
}

export function useUniversityBowl(): UseUniversityBowlResult {
    const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);
    const [selectedSize, setSelectedSize] = useState<BowlSizeKey | null>(null);
    const [mode, setMode] = useState<UniversityStageMode>('GUIDED');
    const [currentStepIndex, setCurrentStepIndex] = useState<number>(0);
    const [completedIllustrationCount, setCompletedIllustrationCount] = useState<number>(0);
    const [addedItems, setAddedItems] = useState<AddedStepRecord[]>([]);
    const [stepIssuesMap, setStepIssuesMap] = useState<Record<number, StepIssueRecord>>({});

    // Build steps strictly from the selected variant (never deriving Large from Regular)
    const rawColumnSteps = useMemo(() => {
        if (!selectedRecipe) return [];
        if (selectedRecipe.category === 'SMOOTHIE' || !selectedRecipe.variants) {
            const built = buildBowlSteps(selectedRecipe);
            return columnSteps(built.steps, 'R');
        }
        const sizeKey: BowlSizeKey = selectedSize || getAvailableSizes(selectedRecipe)[0] || 'Regular';
        const chosenVariant = selectedRecipe.variants[sizeKey] || selectedRecipe.variants.Regular;
        const singleVariantRecipe: Recipe = {
            ...selectedRecipe,
            variants: chosenVariant ? { Regular: chosenVariant } : undefined,
        };
        const built = buildBowlSteps(singleVariantRecipe);
        return columnSteps(built.steps, 'R');
    }, [selectedRecipe, selectedSize]);

    const parsedAllSteps = useMemo(() => {
        if (!selectedRecipe) return [];
        return rawColumnSteps.map((st, idx) =>
            buildParsedStep(selectedRecipe, st.phase as RecipePhaseKey, st.item, st.count, idx)
        );
    }, [selectedRecipe, rawColumnSteps]);

    // Guided Assembly skips "Não leva", mas o passo do Sésamo aparece SEMPRE nas bowls
    // (Sim → animação do sésamo; Não → confirmar "sem sésamo"), para treinar a regra.
    const guidedSteps = useMemo(
        () => parsedAllSteps.filter((st) => !st.isAbsent || st.phase === 'sesame'),
        [parsedAllSteps]
    );

    // Memory Practice includes all non-"Não leva" steps, plus sesame (Sim/Não) for all bowls
    const memorySteps = useMemo(
        () =>
            parsedAllSteps.filter(
                (st) => st.rawItem !== 'Não leva' && st.count > 0 && (!st.isAbsent || st.phase === 'sesame')
            ),
        [parsedAllSteps]
    );

    const absentSteps = useMemo(
        () => parsedAllSteps.filter((st) => st.isAbsent),
        [parsedAllSteps]
    );

    const activeSteps = mode === 'GUIDED' ? guidedSteps : memorySteps;

    const currentStep = useMemo(() => {
        if (activeSteps.length === 0 || currentStepIndex >= activeSteps.length) return null;
        return activeSteps[currentStepIndex];
    }, [activeSteps, currentStepIndex]);

    // Keep the full step list stable for UniversityBowl so green wedges don't shift as steps are added
    const bowlStepsForIllustration = useMemo<BowlColumnStep[]>(() => {
        if (!selectedRecipe) return [];
        return activeSteps.map((s) => ({
            phase: s.phase,
            item: s.rawItem,
            count: s.count,
        }));
    }, [selectedRecipe, activeSteps]);

    const startUniversityLevel = useCallback((recipe: Recipe, size: BowlSizeKey | null) => {
        const available = getAvailableSizes(recipe);
        const resolvedSize = available.length > 0 ? (size || available[0]) : null;
        setSelectedRecipe(recipe);
        setSelectedSize(resolvedSize);
        setMode('GUIDED');
        setCurrentStepIndex(0);
        setCompletedIllustrationCount(0);
        setAddedItems([]);
        setStepIssuesMap({});
    }, []);

    const advanceGuidedStep = useCallback(
        (omitOptional: boolean, onComplete: () => void) => {
            const step = guidedSteps[currentStepIndex];
            if (!step) return;

            playSound('happy');

            const isNoSesame = step.phase === 'sesame' && step.rawItem === 'Não';
            if (!omitOptional && isNoSesame) {
                setCompletedIllustrationCount((prev) => prev + 1); // nada a desenhar, só avança
            } else if (!omitOptional) {
                setAddedItems((prev) => [
                    ...prev,
                    {
                        stepIndex: step.index,
                        phase: step.phase,
                        ingredientName: step.ingredientName,
                        quantityLabelPt: step.quantityLabelPt,
                        quantityLabelEn: step.quantityLabelEn,
                    },
                ]);
                setCompletedIllustrationCount((prev) => prev + 1);
            }

            if (currentStepIndex < guidedSteps.length - 1) {
                setCurrentStepIndex((prev) => prev + 1);
            } else {
                if (window.confetti) {
                    window.confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
                }
                onComplete();
            }
        },
        [guidedSteps, currentStepIndex]
    );

    const startMemoryPractice = useCallback(() => {
        setMode('MEMORY');
        setCurrentStepIndex(0);
        setCompletedIllustrationCount(0);
        setAddedItems([]);
        setStepIssuesMap({});
    }, []);

    const recordMemoryIssue = useCallback(
        (step: ParsedUniversityStep, type: 'error' | 'hint') => {
            setStepIssuesMap((prev) => {
                const existing = prev[step.index];
                return {
                    ...prev,
                    [step.index]: {
                        stepIndex: step.index,
                        phase: step.phase,
                        hadError: (existing?.hadError ?? false) || type === 'error',
                        usedHint: (existing?.usedHint ?? false) || type === 'hint',
                        instructionPt: formatStepInstruction(step, 'pt'),
                        instructionEn: formatStepInstruction(step, 'en'),
                    },
                };
            });
        },
        []
    );

    const confirmMemoryStepAdded = useCallback(
        (step: ParsedUniversityStep, omittedOptional = false) => {
            if (omittedOptional) return;
            if (step.phase === 'sesame' && step.rawItem === 'Não') {
                return;
            }
            setAddedItems((prev) => {
                if (prev.some((item) => item.stepIndex === step.index)) return prev;
                return [
                    ...prev,
                    {
                        stepIndex: step.index,
                        phase: step.phase,
                        ingredientName: step.ingredientName,
                        quantityLabelPt: step.quantityLabelPt,
                        quantityLabelEn: step.quantityLabelEn,
                    },
                ];
            });
            setCompletedIllustrationCount((prev) => prev + 1);
        },
        []
    );

    const advanceMemoryStep = useCallback(
        (onComplete: () => void) => {
            if (currentStepIndex < memorySteps.length - 1) {
                setCurrentStepIndex((prev) => prev + 1);
            } else {
                playSound('happy');
                if (window.confetti) {
                    window.confetti({ particleCount: 120, spread: 75, origin: { y: 0.6 } });
                }
                onComplete();
            }
        },
        [currentStepIndex, memorySteps.length]
    );

    const resetUniversity = useCallback(() => {
        setSelectedRecipe(null);
        setSelectedSize(null);
        setMode('GUIDED');
        setCurrentStepIndex(0);
        setCompletedIllustrationCount(0);
        setAddedItems([]);
        setStepIssuesMap({});
    }, []);

    const stepIssues = useMemo(
        () => Object.values(stepIssuesMap).sort((a, b) => a.stepIndex - b.stepIndex),
        [stepIssuesMap]
    );

    return {
        selectedRecipe,
        selectedSize,
        mode,
        currentStepIndex,
        bowlStepsForIllustration,
        completedIllustrationCount,
        guidedSteps,
        memorySteps,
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
    };
}

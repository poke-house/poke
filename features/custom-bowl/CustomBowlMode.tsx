import React, { useEffect, useState, useRef } from 'react';
import { useCustomBowl } from './useCustomBowl';
import { calculateCustomBowlPrice, CUSTOM_STEPS } from './customBowl.utils';
import { INGREDIENTS_DB, CYO_HIDDEN_ITEMS } from '../../constants';
import { IconArrowLeft, IconArrowRight, IconHome, IconCheck, IconX, IconBowl } from '../../components/Icons';
import { PopupModal } from '../../components/Modals';
import { MessageBubble } from '../../components/MessageBubble';
import { SpeechBubble } from '../../components/SpeechBubble';
import { Language } from '../../types';

interface CustomBowlModeProps {
    gameState: string;
    setGameState: (state: any) => void;
    resetToHome: () => void;
    t: (key: any, params?: any) => string;
    language: Language;
}

export function CustomBowlMode({
    gameState,
    setGameState,
    resetToHome,
    t,
    language
}: CustomBowlModeProps) {
    const {
        customPhase,
        paPersona,
        currentSelections,
        allSelections,
        resultMessage,
        showPopup,
        setShowPopup,
        startCustomBowl,
        handleCustomSize,
        handleCustomDining,
        handleCustomSesame,
        handleCustomNext,
        handleCustomBack,
        finishCustomBowl,
        handleCustomSelection,
        checkStepComplete
    } = useCustomBowl();

    const [showExitConfirm, setShowExitConfirm] = useState(false);
    const exitModalRef = useRef<HTMLDivElement>(null);
    const mainScrollRef = useRef<HTMLDivElement>(null);
    const optionsScrollRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (mainScrollRef.current) mainScrollRef.current.scrollTop = 0;
        if (optionsScrollRef.current) optionsScrollRef.current.scrollTop = 0;
    }, [customPhase]);

    // Focus trapping and Escape key support for exit modal (Accessibility)
    useEffect(() => {
        if (!showExitConfirm) return;

        const modalElement = exitModalRef.current;
        if (!modalElement) return;

        // Save previous active element to restore later
        const previousActiveElement = document.activeElement as HTMLElement;

        // Query all focusable elements inside the modal
        const focusableSelector = 'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';
        const focusableElements = modalElement.querySelectorAll(focusableSelector);
        const firstFocusable = focusableElements[0] as HTMLElement;
        const lastFocusable = focusableElements[focusableElements.length - 1] as HTMLElement;

        // Set initial focus to the first interactive button
        if (firstFocusable) {
            firstFocusable.focus();
        }

        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                setShowExitConfirm(false);
                return;
            }

            if (e.key === 'Tab') {
                if (e.shiftKey) {
                    if (document.activeElement === firstFocusable) {
                        lastFocusable?.focus();
                        e.preventDefault();
                    }
                } else {
                    if (document.activeElement === lastFocusable) {
                        firstFocusable?.focus();
                        e.preventDefault();
                    }
                }
            }
        };

        window.addEventListener('keydown', handleKeyDown);

        return () => {
            window.removeEventListener('keydown', handleKeyDown);
            if (previousActiveElement && typeof previousActiveElement.focus === 'function') {
                previousActiveElement.focus();
            }
        };
    }, [showExitConfirm]);

    useEffect(() => {
        startCustomBowl();
    }, []);

    // Price calculation
    const priceDetails = calculateCustomBowlPrice(allSelections, currentSelections, customPhase);

    const size = (allSelections['size'] as string) || "Regular";

    const getPhaseName = (phase: number): string => {
        if (phase === 2) return t('phase_dining');
        if (phase === 3) return t('phase_size');
        if (phase === 4) return t('phase_base');
        if (phase === 5) return t('phase_greens');
        if (phase === 6) return t('phase_protein');
        if (phase === 7) return t('phase_sauce_final');
        if (phase === 8) return t('phase_crispy');
        if (phase === 9) return t('phase_sesame');
        if (phase === 10) return t('custom_bowl_review_order');
        return "";
    };

    const handleExitClick = () => {
        if (customPhase > 1 && customPhase < 11) {
            setShowExitConfirm(true);
        } else {
            resetToHome();
        }
    };

    const handleBackClick = () => {
        handleCustomBack(handleExitClick);
    };

    const formatSelectionList = (items: unknown, stripRiceWeight = false): string => {
        if (!items) return "";
        const list = Array.isArray(items) ? items : [String(items)];
        const cleaned = list
            .map(item => String(item).trim())
            .filter(Boolean)
            .map(item => (stripRiceWeight && item.includes("Arroz de sushi") ? "Arroz de sushi" : item));
        return cleaned.join(", ");
    };

    const formatDiningLabel = (dining: unknown): string => {
        if (dining === "Takeaway") return t('custom_bowl_takeaway');
        if (dining === "Eat In") return t('custom_bowl_dine_in');
        return "";
    };

    const renderGreenSection = (title: string, items: string[]) => (
        <div className="mb-6 last:mb-0" id={`green-section-${title.toLowerCase().replace(/\s+/g, '-')}`}>
            <h4 className="text-brand-charcoal font-bold text-xs mb-3 px-1 uppercase tracking-wider opacity-70 border-b border-brand-charcoal/10 pb-1">
                {title}
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {items.map(ing => {
                    const count = currentSelections.filter(i => i === ing).length;
                    const isSelected = currentSelections.includes(ing);
                    const isAbacate = ing === "Abacate" || ing === "Guacamole";
                    const isOtherPremium = ["Philadelphia", "Wakame", "Manga"].includes(ing);
                    
                    return (
                        <button
                            key={ing}
                            id={`btn-ing-${ing.toLowerCase().replace(/\s+/g, '-')}`}
                            onClick={() => handleCustomSelection(ing, 'green', t)}
                            className={`group relative p-4 rounded-button border-2 text-left transition-all flex items-center justify-between cursor-pointer ${
                                isSelected
                                    ? "bg-brand-butter border-brand-charcoal text-brand-charcoal shadow-[2px_2px_0px_0px_#080D09]"
                                    : "bg-white border-brand-charcoal/15 text-brand-charcoal hover:border-brand-charcoal/40 hover:bg-brand-linen"
                            }`}
                        >
                            <div className="flex flex-col">
                                <span className="font-body font-bold text-sm leading-tight">{ing}</span>
                                {(isAbacate || isOtherPremium) && (
                                    <span className="text-[10px] font-mono text-brand-burgundy/80 mt-0.5">
                                        Premium (+{isAbacate ? "1.00" : "0.30"}€)
                                    </span>
                                )}
                            </div>
                            {isSelected && (
                                <div className="bg-brand-charcoal text-brand-butter w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs shrink-0 shadow-sm animate-scale-in">
                                    {count > 0 ? count : <IconCheck size={14} />}
                                </div>
                            )}
                        </button>
                    );
                })}
            </div>
        </div>
    );

    const renderCustomBowlContent = () => {
        switch (customPhase) {
            case 1:
                return (
                    <div className="w-full max-w-2xl mx-auto my-auto flex flex-col items-center text-center gap-5 sm:gap-6 py-2 animate-fade-in" id="cb-step-1">
                        <div className="space-y-2">
                            <span className="inline-flex items-center px-3.5 py-1 rounded-full bg-brand-butter border-2 border-brand-charcoal font-display font-black text-xs sm:text-sm uppercase tracking-wider text-brand-charcoal shadow-[2px_2px_0px_0px_#080D09]">
                                {t('cb_phase1_subtitle')}
                            </span>
                            <h2 className="font-display font-black text-2xl sm:text-3xl text-brand-charcoal leading-tight">
                                {t('cb_phase1_title')}
                            </h2>
                        </div>

                        <div className="w-full bg-brand-linen border-2 border-brand-charcoal rounded-button p-4 sm:p-5 text-left space-y-2.5 shadow-[3px_3px_0px_0px_#080D09]">
                            <p className="font-body font-bold text-sm sm:text-base text-brand-charcoal leading-relaxed">
                                {t('cb_phase1_p1')}
                            </p>
                            <p className="font-body font-bold text-sm sm:text-base text-brand-charcoal/90 leading-relaxed">
                                {t('cb_phase1_p2')}
                            </p>
                            <p className="font-body font-bold text-sm sm:text-base text-brand-burgundy leading-relaxed">
                                {t('cb_phase1_p3')}
                            </p>
                        </div>

                        <div className="w-full bg-brand-sorbet/65 border-2 border-brand-charcoal rounded-button p-3.5 sm:p-4 flex items-center gap-3.5 text-left shadow-[3px_3px_0px_0px_#080D09]">
                            <div className="w-14 h-14 sm:w-16 sm:h-16 bg-brand-butter border-2 border-brand-charcoal rounded-full flex items-center justify-center text-3xl sm:text-4xl shrink-0 shadow-[2px_2px_0px_0px_#080D09] training-attention-once">
                                {paPersona.emoji}
                            </div>
                            <div className="min-w-0">
                                <span className="inline-block text-[11px] font-functional uppercase tracking-wider text-brand-burgundy font-bold">
                                    {t('cb_collaborator_role')}
                                </span>
                                <h3 className="font-display font-black text-lg sm:text-xl text-brand-charcoal leading-tight truncate">
                                    {paPersona.name}
                                </h3>
                                <p className="font-body font-bold text-xs sm:text-sm text-brand-charcoal/85 mt-0.5 leading-snug">
                                    {t('cb_intro', { name: paPersona.name })}
                                </p>
                            </div>
                        </div>

                        <button
                            id="btn-cb-start"
                            onClick={handleCustomNext}
                            className="w-full sm:w-auto min-h-[48px] bg-brand-sorbet text-brand-charcoal px-8 py-3.5 rounded-button border-2 border-brand-charcoal font-display font-black text-base sm:text-lg shadow-[4px_4px_0px_0px_#080D09] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_#080D09] active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-2"
                        >
                            <span>{t('cb_phase1_cta')}</span>
                            <IconArrowRight size={18} />
                        </button>
                    </div>
                );
            case 2:
                return (
                    <div className="flex flex-col items-center justify-center min-h-[260px] sm:min-h-[320px] p-3 sm:p-6 text-center space-y-6 animate-fade-in" id="cb-step-2">
                        <div className="max-w-md w-full">
                            <h3 className="font-display font-bold text-sm sm:text-base text-brand-charcoal mb-3 uppercase tracking-wider opacity-60">
                                {t('phase_dining')}
                            </h3>
                            <MessageBubble className="bg-white border-2 border-brand-charcoal text-brand-charcoal shadow-[4px_4px_0px_0px_#080D09] text-sm sm:text-base" text={t('cb_here_togo')} />
                        </div>
                        <div className="flex flex-col sm:flex-row gap-3.5 w-full max-w-sm">
                            <button
                                id="btn-cb-here"
                                onClick={() => handleCustomDining("Eat In")}
                                className="flex-1 min-h-[52px] bg-white text-brand-charcoal p-4 rounded-button border-2 border-brand-charcoal font-display font-black text-base sm:text-lg shadow-[4px_4px_0px_0px_#080D09] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_#080D09] active:scale-95 transition-all cursor-pointer"
                            >
                                {t('cb_btn_here')}
                            </button>
                            <button
                                id="btn-cb-togo"
                                onClick={() => setShowPopup({
                                    msg: t('cb_togo_confirm'),
                                    callback: () => {
                                        setShowPopup(null);
                                        handleCustomDining("Takeaway");
                                    }
                                })}
                                className="flex-1 min-h-[52px] bg-brand-butter text-brand-charcoal p-4 rounded-button border-2 border-brand-charcoal font-display font-black text-base sm:text-lg shadow-[4px_4px_0px_0px_#080D09] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_#080D09] active:scale-95 transition-all cursor-pointer"
                            >
                                {t('cb_btn_togo')}
                            </button>
                        </div>
                    </div>
                );
            case 3:
                return (
                    <div className="flex flex-col items-center justify-center h-full min-h-[350px] p-6 text-center space-y-8 animate-fade-in" id="cb-step-3">
                        <div className="max-w-md w-full">
                            <h3 className="font-display font-bold text-lg text-brand-charcoal mb-4 uppercase tracking-wider opacity-60">
                                {t('phase_size')}
                            </h3>
                            <MessageBubble className="bg-white border-2 border-brand-charcoal text-brand-charcoal shadow-[4px_4px_0px_0px_#080D09] text-base" text={t('cb_size_q')} />
                        </div>
                        <div className="flex flex-col sm:flex-row gap-4 w-full max-w-sm">
                            <button
                                id="btn-cb-size-large"
                                onClick={() => handleCustomSize("Large")}
                                className="flex-1 bg-brand-sorbet text-brand-charcoal p-5 rounded-button border-2 border-brand-charcoal font-display font-black text-xl shadow-[4px_4px_0px_0px_#080D09] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_#080D09] active:scale-95 transition-all cursor-pointer flex flex-col items-center"
                            >
                                <span className="text-xl">LARGE</span>
                                <span className="text-xs font-mono font-bold mt-1 opacity-70">12.90€ Base</span>
                            </button>
                            <button
                                id="btn-cb-size-regular"
                                onClick={() => handleCustomSize("Regular")}
                                className="flex-1 bg-white text-brand-charcoal p-5 rounded-button border-2 border-brand-charcoal font-display font-black text-xl shadow-[4px_4px_0px_0px_#080D09] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_#080D09] active:scale-95 transition-all cursor-pointer flex flex-col items-center"
                            >
                                <span className="text-xl">REGULAR</span>
                                <span className="text-xs font-mono font-bold mt-1 opacity-70">9.90€ Base</span>
                            </button>
                        </div>
                    </div>
                );
            case 4: {
                const sizeForBases = (allSelections['size'] as string) || "Regular";
                const filteredBases = INGREDIENTS_DB.bases.filter(b => {
                    if (b.includes("Arroz de sushi")) {
                        if (sizeForBases === "Regular" && b === "180g Arroz de sushi") return true;
                        if (sizeForBases === "Large" && b === "270g Arroz de sushi") return true;
                        return false;
                    }
                    return true;
                });
                return (
                    <div className="flex flex-col h-full animate-fade-in" id="cb-step-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                            {filteredBases.map(ing => {
                                const isSelected = currentSelections.includes(ing);
                                return (
                                    <button
                                        key={ing}
                                        id={`btn-ing-${ing.toLowerCase().replace(/\s+/g, '-')}`}
                                        onClick={() => handleCustomSelection(ing, 'base', t)}
                                        className={`group p-4 rounded-button border-2 text-left transition-all flex items-center justify-between cursor-pointer ${
                                            isSelected
                                                ? "bg-brand-butter border-brand-charcoal text-brand-charcoal shadow-[2px_2px_0px_0px_#080D09]"
                                                : "bg-white border-brand-charcoal/15 text-brand-charcoal hover:border-brand-charcoal/40 hover:bg-brand-linen"
                                        }`}
                                    >
                                        <span className="font-body font-bold text-sm leading-tight">
                                            {ing.includes("Arroz de sushi") ? "Arroz de sushi" : ing}
                                        </span>
                                        {isSelected && (
                                            <div className="bg-brand-charcoal text-brand-butter w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs shrink-0 shadow-sm animate-scale-in">
                                                <IconCheck size={14} />
                                            </div>
                                        )}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                );
            }
            case 5:
                return (
                    <div className="flex flex-col h-full animate-fade-in" id="cb-step-5">
                        {renderGreenSection(t('sec_naturals'), ["Hummus", "Abacaxi", "Edamame", "Tomate Cherry", "Couve roxa", "Courgette", "Cenoura", "Grana Padano", "Pepino", "Feta", "Azeitonas", "Cebola Roxa", "Morangos"])}
                        {renderGreenSection(t('sec_cooked'), ["Batata Doce com Alecrim", "Couve-Flor Temperada", "Abóbora Assada", "Milho"])}
                        {renderGreenSection(t('sec_premium'), ["Abacate", "Guacamole", "Philadelphia", "Wakame", "Manga"])}
                    </div>
                );
            case 6:
                return (
                    <div className="flex flex-col h-full animate-fade-in" id="cb-step-6">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                            {INGREDIENTS_DB.proteins.filter(p => p !== "Wakame" && p !== "Feta").map(ing => { /* Feta: proteína só na Roasted Pumpkin & Feta; no CYO continua nos greens */
                                const isSelected = currentSelections.includes(ing);
                                const isExpensive = ing === "Salmão Braseado";
                                return (
                                    <button
                                        key={ing}
                                        id={`btn-ing-${ing.toLowerCase().replace(/\s+/g, '-')}`}
                                        onClick={() => handleCustomSelection(ing, 'protein', t)}
                                        className={`group p-4 rounded-button border-2 text-left transition-all flex items-center justify-between cursor-pointer ${
                                            isSelected
                                                ? "bg-brand-butter border-brand-charcoal text-brand-charcoal shadow-[2px_2px_0px_0px_#080D09]"
                                                : "bg-white border-brand-charcoal/15 text-brand-charcoal hover:border-brand-charcoal/40 hover:bg-brand-linen"
                                        }`}
                                    >
                                        <div className="flex flex-col">
                                            <span className="font-body font-bold text-sm leading-tight">{ing}</span>
                                            {isExpensive && (
                                                <span className="text-[10px] font-mono text-brand-burgundy/80 mt-0.5">
                                                    Premium (+0.50€)
                                                </span>
                                            )}
                                        </div>
                                        {isSelected && (
                                            <div className="bg-brand-charcoal text-brand-butter w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs shrink-0 shadow-sm animate-scale-in">
                                                <IconCheck size={14} />
                                            </div>
                                        )}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                );
            case 7:
                return (
                    <div className="flex flex-col h-full animate-fade-in" id="cb-step-7">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                            {INGREDIENTS_DB.sauces_final.map(ing => {
                                const isSelected = currentSelections.includes(ing);
                                const isAvo = ing === "Creme de Abacate";
                                return (
                                    <button
                                        key={ing}
                                        id={`btn-ing-${ing.toLowerCase().replace(/\s+/g, '-')}`}
                                        onClick={() => handleCustomSelection(ing, 'sauce', t)}
                                        className={`group p-4 rounded-button border-2 text-left transition-all flex items-center justify-between cursor-pointer ${
                                            isSelected
                                                ? "bg-brand-butter border-brand-charcoal text-brand-charcoal shadow-[2px_2px_0px_0px_#080D09]"
                                                : "bg-white border-brand-charcoal/15 text-brand-charcoal hover:border-brand-charcoal/40 hover:bg-brand-linen"
                                        }`}
                                    >
                                        <div className="flex flex-col">
                                            <span className="font-body font-bold text-sm leading-tight">{ing}</span>
                                            {isAvo && (
                                                <span className="text-[10px] font-mono text-brand-burgundy/80 mt-0.5">
                                                    Premium (+0.30€)
                                                </span>
                                            )}
                                        </div>
                                        {isSelected && (
                                            <div className="bg-brand-charcoal text-brand-butter w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs shrink-0 shadow-sm animate-scale-in">
                                                <IconCheck size={14} />
                                            </div>
                                        )}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                );
            case 8:
                return (
                    <div className="flex flex-col h-full animate-fade-in" id="cb-step-8">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                            {INGREDIENTS_DB.crispies.filter(c => !CYO_HIDDEN_ITEMS.includes(c)).map(ing => {
                                const isSelected = currentSelections.includes(ing);
                                return (
                                    <button
                                        key={ing}
                                        id={`btn-ing-${ing.toLowerCase().replace(/\s+/g, '-')}`}
                                        onClick={() => handleCustomSelection(ing, 'crispy', t)}
                                        className={`group p-4 rounded-button border-2 text-left transition-all flex items-center justify-between cursor-pointer ${
                                            isSelected
                                                ? "bg-brand-butter border-brand-charcoal text-brand-charcoal shadow-[2px_2px_0px_0px_#080D09]"
                                                : "bg-white border-brand-charcoal/15 text-brand-charcoal hover:border-brand-charcoal/40 hover:bg-brand-linen"
                                        }`}
                                    >
                                        <span className="font-body font-bold text-sm leading-tight">{ing}</span>
                                        {isSelected && (
                                            <div className="bg-brand-charcoal text-brand-butter w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs shrink-0 shadow-sm animate-scale-in">
                                                <IconCheck size={14} />
                                            </div>
                                        )}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                );
            case 9:
                return (
                    <div className="flex flex-col items-center justify-center h-full min-h-[350px] p-6 text-center space-y-8 animate-fade-in" id="cb-step-9">
                        <div className="max-w-md w-full">
                            <h3 className="font-display font-bold text-lg text-brand-charcoal mb-4 uppercase tracking-wider opacity-60">
                                {t('phase_sesame')}
                            </h3>
                            <MessageBubble className="bg-white border-2 border-brand-charcoal text-brand-charcoal shadow-[4px_4px_0px_0px_#080D09] text-base" text={t('cb_sesame_q')} />
                        </div>
                        <div className="flex flex-col sm:flex-row gap-4 w-full max-w-sm">
                            <button
                                id="btn-cb-sesame-yes"
                                onClick={() => handleCustomSesame("Yes")}
                                className="flex-1 bg-brand-butter text-brand-charcoal p-4 rounded-button border-2 border-brand-charcoal font-display font-bold text-lg shadow-[4px_4px_0px_0px_#080D09] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_#080D09] active:scale-95 transition-all cursor-pointer"
                            >
                                {t('cb_btn_yes')}
                            </button>
                            <button
                                id="btn-cb-sesame-no"
                                onClick={() => handleCustomSesame("No")}
                                className="flex-1 bg-white text-brand-charcoal p-4 rounded-button border-2 border-brand-charcoal font-display font-bold text-lg shadow-[4px_4px_0px_0px_#080D09] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_#080D09] active:scale-95 transition-all cursor-pointer"
                            >
                                {t('cb_btn_no')}
                            </button>
                        </div>
                    </div>
                );
            case 10: {
                const baseText = formatSelectionList(allSelections.base, true);
                const greensText = formatSelectionList(allSelections.green);
                const proteinText = formatSelectionList(allSelections.protein);
                const sauceText = formatSelectionList(allSelections.sauce);
                const crispyText = formatSelectionList(allSelections.crispy);

                return (
                    <div className="flex flex-col animate-fade-in" id="cb-step-10">
                        <div className="bg-brand-linen rounded-button border-2 border-brand-charcoal p-4 sm:p-6 space-y-5 shadow-[4px_4px_0px_0px_#080D09]">
                            <div className="flex items-center gap-3.5 border-b border-brand-charcoal/10 pb-3.5">
                                <span className="text-3xl sm:text-4xl shrink-0">{paPersona.emoji}</span>
                                <div className="min-w-0">
                                    <h4 className="font-display font-black text-base sm:text-lg text-brand-charcoal leading-tight">
                                        {t('cb_phase11_sec1_title')}
                                    </h4>
                                    <p className="text-xs font-body font-bold text-brand-burgundy/85 mt-0.5">
                                        {size === "Large" ? "Large Bowl" : "Regular Bowl"} • {formatDiningLabel(allSelections.dining)}
                                    </p>
                                    <p className="text-[11px] font-body font-bold text-brand-charcoal/65 mt-0.5">
                                        {paPersona.name} · {t('cb_collaborator_role')}
                                    </p>
                                </div>
                            </div>
                            
                            <div className="space-y-3">
                                <h5 className="font-display font-bold text-xs sm:text-sm text-brand-charcoal uppercase tracking-wider">
                                    {t('custom_bowl_review_order')}
                                </h5>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm font-body font-bold text-brand-charcoal/90">
                                    {baseText && (
                                        <div className="bg-white p-3 rounded-button border border-brand-charcoal/10">
                                            <span className="text-xs opacity-60 block">{t('phase_base')}</span>
                                            <span>{baseText}</span>
                                        </div>
                                    )}
                                    {greensText && (
                                        <div className="bg-white p-3 rounded-button border border-brand-charcoal/10">
                                            <span className="text-xs opacity-60 block">{t('phase_greens')}</span>
                                            <span>{greensText}</span>
                                        </div>
                                    )}
                                    {proteinText && (
                                        <div className="bg-white p-3 rounded-button border border-brand-charcoal/10">
                                            <span className="text-xs opacity-60 block">{t('phase_protein')}</span>
                                            <span>{proteinText}</span>
                                        </div>
                                    )}
                                    {sauceText && (
                                        <div className="bg-white p-3 rounded-button border border-brand-charcoal/10">
                                            <span className="text-xs opacity-60 block">{t('phase_sauce_final')}</span>
                                            <span>{sauceText}</span>
                                        </div>
                                    )}
                                    {crispyText && (
                                        <div className="bg-white p-3 rounded-button border border-brand-charcoal/10">
                                            <span className="text-xs opacity-60 block">{t('phase_crispy')}</span>
                                            <span>{crispyText}</span>
                                        </div>
                                    )}
                                    {allSelections.sesame && (
                                        <div className="bg-white p-3 rounded-button border border-brand-charcoal/10">
                                            <span className="text-xs opacity-60 block">{t('phase_sesame')}</span>
                                            <span>{allSelections.sesame === "Yes" ? t('cb_btn_yes') : t('cb_btn_no')}</span>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Pricing breakdown inside review */}
                            <div className="border-t border-brand-charcoal/10 pt-4 space-y-2">
                                <div className="flex justify-between text-xs font-body font-bold text-brand-charcoal/60">
                                    <span>Base ({size})</span>
                                    <span>{priceDetails.basePrice.toFixed(2)}€</span>
                                </div>
                                {priceDetails.dineInTakeawayFee > 0 && (
                                    <div className="flex justify-between text-xs font-body font-bold text-brand-charcoal/60">
                                        <span>{t('custom_bowl_takeaway')}</span>
                                        <span>+{priceDetails.dineInTakeawayFee.toFixed(2)}€</span>
                                    </div>
                                )}
                                {priceDetails.premiumAddons > 0 && (
                                    <div className="flex justify-between text-xs font-body font-bold text-brand-charcoal/60">
                                        <span>{t('cb_premium_items')}</span>
                                        <span>+{priceDetails.premiumAddons.toFixed(2)}€</span>
                                    </div>
                                )}
                                {priceDetails.extraAddons > 0 && (
                                    <div className="flex justify-between text-xs font-body font-bold text-brand-charcoal/60">
                                        <span>{t('cb_extra_items')}</span>
                                        <span>+{priceDetails.extraAddons.toFixed(2)}€</span>
                                    </div>
                                )}
                                <div className="flex justify-between text-base font-display font-black text-brand-charcoal pt-2 border-t border-dashed border-brand-charcoal/10">
                                    <span>Total</span>
                                    <span>{priceDetails.total.toFixed(2)}€</span>
                                </div>
                            </div>

                            <button
                                id="btn-cb-complete-order"
                                onClick={finishCustomBowl}
                                className="w-full min-h-[48px] bg-brand-sorbet text-brand-charcoal p-4 rounded-button border-2 border-brand-charcoal font-display font-black text-base sm:text-lg shadow-[4px_4px_0px_0px_#080D09] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_#080D09] active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-2"
                            >
                                <IconCheck size={20} />
                                {t('custom_bowl_complete_order')}
                            </button>
                        </div>
                    </div>
                );
            }
            case 11: {
                const summaryItems: { label: string; value: string }[] = [];
                const diningLabel = formatDiningLabel(allSelections.dining);
                if (diningLabel) summaryItems.push({ label: t('phase_dining'), value: diningLabel });
                if (allSelections.size) summaryItems.push({ label: t('phase_size'), value: String(allSelections.size) });
                const baseText = formatSelectionList(allSelections.base, true);
                if (baseText) summaryItems.push({ label: t('phase_base'), value: baseText });
                const greensText = formatSelectionList(allSelections.green);
                if (greensText) summaryItems.push({ label: t('phase_greens'), value: greensText });
                const proteinText = formatSelectionList(allSelections.protein);
                if (proteinText) summaryItems.push({ label: t('phase_protein'), value: proteinText });
                const sauceText = formatSelectionList(allSelections.sauce);
                if (sauceText) summaryItems.push({ label: t('phase_sauce_final'), value: sauceText });
                const crispyText = formatSelectionList(allSelections.crispy);
                if (crispyText) summaryItems.push({ label: t('phase_crispy'), value: crispyText });
                if (allSelections.sesame) {
                    summaryItems.push({
                        label: t('phase_sesame'),
                        value: allSelections.sesame === "Yes" ? t('cb_btn_yes') : t('cb_btn_no')
                    });
                }

                const serviceFlowSteps = [
                    t('cb_phase11_flow_1'),
                    t('cb_phase11_flow_2'),
                    t('cb_phase11_flow_3'),
                    t('cb_phase11_flow_4'),
                    t('cb_phase11_flow_5'),
                    t('cb_phase11_flow_6'),
                    t('cb_phase11_flow_7'),
                    t('cb_phase11_flow_8')
                ];

                return (
                    <div className="w-full max-w-3xl mx-auto flex flex-col gap-5 sm:gap-6 py-2 animate-slide-up" id="cb-step-11">
                        {/* Completion Hero */}
                        <div className="flex flex-col items-center text-center gap-2.5">
                            <div className="w-16 h-16 sm:w-20 sm:h-20 bg-brand-butter border-4 border-brand-charcoal rounded-full flex items-center justify-center text-3xl sm:text-4xl shadow-[4px_4px_0px_0px_#080D09] training-attention-once">
                                🎉
                            </div>
                            <h2 className="font-display font-black text-2xl sm:text-3xl text-brand-charcoal leading-tight">
                                {t('cb_phase11_title')}
                            </h2>
                            <p className="font-body font-bold text-sm sm:text-base text-brand-burgundy max-w-xl leading-snug">
                                {t('cb_phase11_subtitle')}
                            </p>
                        </div>

                        {/* Section 1: O teu pedido (compact summary of actual choices only) */}
                        <section className="bg-brand-linen border-2 border-brand-charcoal rounded-button p-4 sm:p-5 shadow-[4px_4px_0px_0px_#080D09] space-y-3.5 text-left">
                            <div className="flex items-center justify-between gap-2 border-b border-brand-charcoal/15 pb-2.5">
                                <h3 className="font-display font-black text-base sm:text-lg text-brand-charcoal uppercase tracking-wide">
                                    {t('cb_phase11_sec1_title')}
                                </h3>
                                <span className="font-display font-black text-sm sm:text-base text-brand-charcoal bg-brand-butter px-3 py-1 rounded-full border-2 border-brand-charcoal">
                                    {priceDetails.total.toFixed(2)}€
                                </span>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                {summaryItems.map(item => (
                                    <div key={item.label} className="bg-white border border-brand-charcoal/15 rounded-xl px-3 py-2">
                                        <span className="block font-functional text-[11px] uppercase tracking-wider text-brand-burgundy/75">
                                            {item.label}
                                        </span>
                                        <span className="block font-body font-bold text-xs sm:text-sm text-brand-charcoal leading-snug break-words">
                                            {item.value}
                                        </span>
                                    </div>
                                ))}
                            </div>

                            {priceDetails.breakdown.length > 0 && (
                                <div className="bg-white border border-brand-charcoal/15 rounded-xl p-3 space-y-1.5">
                                    <span className="block font-functional text-[11px] uppercase tracking-wider text-brand-burgundy/80">
                                        {t('cb_phase11_extras')}
                                    </span>
                                    <div className="space-y-1">
                                        {priceDetails.breakdown.map((extra, idx) => (
                                            <div key={`${extra.name}-${idx}`} className="flex items-center justify-between gap-2 text-xs font-body font-bold text-brand-charcoal/85">
                                                <span className="break-words">{extra.name}</span>
                                                <span className="shrink-0 font-mono">+{extra.price.toFixed(2)}€</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </section>

                        {/* Section 2: Agora és tu a atender (numbered visual service flow) */}
                        <section className="bg-white border-2 border-brand-charcoal rounded-button p-4 sm:p-5 shadow-[4px_4px_0px_0px_#080D09] space-y-3.5 text-left">
                            <h3 className="font-display font-black text-base sm:text-lg text-brand-charcoal uppercase tracking-wide border-b border-brand-charcoal/15 pb-2.5">
                                {t('cb_phase11_sec2_title')}
                            </h3>
                            <ol className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                {serviceFlowSteps.map((stepText, idx) => (
                                    <li key={idx} className="flex items-start gap-2.5 bg-brand-linen/70 border border-brand-charcoal/15 rounded-xl p-2.5">
                                        <span className="w-6 h-6 rounded-full bg-brand-butter border-2 border-brand-charcoal text-brand-charcoal font-display font-black text-xs flex items-center justify-center shrink-0 mt-0.5">
                                            {idx + 1}
                                        </span>
                                        <span className="font-body font-bold text-xs sm:text-sm text-brand-charcoal leading-snug">
                                            {stepText}
                                        </span>
                                    </li>
                                ))}
                            </ol>
                        </section>

                        {/* Section 3: Pedagogical learning message */}
                        <div className="bg-brand-sorbet/70 border-2 border-brand-charcoal rounded-button p-4 text-center shadow-[3px_3px_0px_0px_#080D09]">
                            <p className="font-body font-black text-sm sm:text-base text-brand-burgundy leading-relaxed">
                                {t('cb_phase11_learning')}
                            </p>
                        </div>

                        {/* Actions */}
                        <div className="flex flex-col sm:flex-row gap-3 w-full">
                            <button
                                id="btn-cb-restart"
                                onClick={startCustomBowl}
                                className="flex-1 min-h-[48px] bg-brand-butter text-brand-charcoal px-5 py-3.5 rounded-button border-2 border-brand-charcoal font-display font-black text-sm sm:text-base shadow-[4px_4px_0px_0px_#080D09] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_#080D09] active:scale-95 transition-all cursor-pointer"
                            >
                                {t('cb_phase11_btn_new')}
                            </button>
                            <button
                                id="btn-cb-home-success"
                                onClick={resetToHome}
                                className="flex-1 min-h-[48px] bg-white text-brand-charcoal px-5 py-3.5 rounded-button border-2 border-brand-charcoal font-display font-black text-sm sm:text-base shadow-[4px_4px_0px_0px_#080D09] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_#080D09] active:scale-95 transition-all cursor-pointer"
                            >
                                {t('cb_phase11_btn_menu')}
                            </button>
                        </div>
                    </div>
                );
            }
            default:
                return null;
        }
    };

    // Calculate interactive progress percent and dynamic active items indicator
    const currentStepIndex = CUSTOM_STEPS.findIndex(s => s.phase === customPhase);
    const hasProgress = currentStepIndex >= 0;
    const progressPercent = hasProgress ? ((currentStepIndex + 1) / CUSTOM_STEPS.length) * 100 : 0;

    const currentStepLimit = customPhase === 4 ? 2 : customPhase === 5 ? (size === "Large" ? 5 : 4) : customPhase === 6 ? (size === "Large" ? 3 : 2) : customPhase === 7 ? 1 : customPhase === 8 ? 2 : 0;

    return (
        <div className="w-full h-full min-h-0 max-w-6xl flex flex-col overflow-hidden relative px-3 py-3 md:px-4 md:py-4" id="custom-bowl-container">
            {showPopup && (
                <PopupModal
                    message={showPopup.msg}
                    onConfirm={showPopup.callback}
                    t={t}
                />
            )}

            {/* Exit confirmation modal */}
            {showExitConfirm && (
                <div className="fixed inset-0 bg-brand-charcoal/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
                    <div ref={exitModalRef} className="bg-white rounded-button border-4 border-brand-charcoal p-5 sm:p-6 max-w-sm w-full max-h-[calc(100dvh-2rem)] overflow-y-auto my-auto shadow-[8px_8px_0px_0px_#080D09] text-center space-y-5">
                        <div className="text-4xl">⚠️</div>
                        <div className="space-y-2">
                            <h3 className="font-display font-black text-xl text-brand-charcoal">
                                {t('custom_bowl_exit_confirm_title')}
                            </h3>
                            <p className="font-body font-bold text-brand-burgundy/80 text-sm">
                                {t('custom_bowl_exit_confirm_description')}
                            </p>
                        </div>
                        <div className="flex flex-col gap-3">
                            <button
                                id="btn-cb-exit-cancel"
                                onClick={() => setShowExitConfirm(false)}
                                className="w-full min-h-[44px] bg-brand-charcoal text-white p-3 rounded-button font-display font-bold text-sm shadow-[4px_4px_0px_0px_#000] active:scale-95 transition-all cursor-pointer"
                            >
                                {t('custom_bowl_continue_order')}
                            </button>
                            <button
                                id="btn-cb-exit-confirm"
                                onClick={() => {
                                    setShowExitConfirm(false);
                                    resetToHome();
                                }}
                                className="w-full min-h-[44px] bg-white text-brand-charcoal border-2 border-brand-charcoal p-3 rounded-button font-display font-bold text-sm shadow-[4px_4px_0px_0px_#080D09] hover:bg-brand-linen active:scale-95 transition-all cursor-pointer"
                            >
                                {t('custom_bowl_leave_order')}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Layout Wrapper */}
            <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
                {/* Modern Compact Header */}
                <header className="bg-white border-2 border-brand-charcoal rounded-button p-3 md:p-4 mb-3 md:mb-4 flex items-center justify-between gap-2 shadow-[4px_4px_0px_0px_#080D09] shrink-0">
                    <div className="flex items-center gap-2 md:gap-3 min-w-0">
                        <div className="w-10 h-10 bg-brand-butter border-2 border-brand-charcoal rounded-button flex items-center justify-center text-xl shadow-[2px_2px_0px_0px_#080D09] shrink-0">
                            <IconBowl size={20} className="text-brand-charcoal" />
                        </div>
                        <div className="min-w-0">
                            <h1 className="font-display font-black text-base md:text-lg text-brand-charcoal leading-none truncate">
                                {t('custom_bowl_title')}
                            </h1>
                            <p className="hidden min-[390px]:block text-[11px] md:text-xs font-body font-bold text-brand-burgundy/80 mt-1 leading-tight">
                                {t('custom_bowl_objective')}
                            </p>
                        </div>
                    </div>
                    <button
                        onClick={handleExitClick}
                        aria-label={t('custom_bowl_leave_order')}
                        className="min-w-[44px] min-h-[44px] border-2 border-brand-charcoal rounded-button flex items-center justify-center bg-white hover:bg-brand-linen transition-colors shadow-[2px_2px_0px_0px_#080D09] cursor-pointer shrink-0"
                    >
                        <IconX size={18} className="text-brand-charcoal" />
                    </button>
                </header>

                {/* Progress Indicator Bar */}
                {hasProgress && (
                    <div className="bg-white border-2 border-brand-charcoal rounded-button p-3 md:p-4 mb-3 md:mb-4 shadow-[4px_4px_0px_0px_#080D09] space-y-2 md:space-y-3 shrink-0">
                        <div className="flex justify-between items-center text-xs font-display font-black text-brand-charcoal">
                            <span className="uppercase tracking-wider">{getPhaseName(customPhase)}</span>
                            <span>{t('custom_bowl_step_of', { current: currentStepIndex + 1, total: CUSTOM_STEPS.length })}</span>
                        </div>
                        <div className="w-full bg-brand-linen border-2 border-brand-charcoal h-3.5 sm:h-4 rounded-full overflow-hidden p-0.5 shadow-inner">
                            <div
                                className="bg-brand-butter border-r-2 border-brand-charcoal h-full rounded-full transition-all duration-300"
                                style={{ width: `${progressPercent}%` }}
                            />
                        </div>
                    </div>
                )}

                {/* Two Column Layout for ordering steps */}
                {customPhase >= 2 && customPhase <= 10 ? (
                    <div ref={mainScrollRef} className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-3 md:gap-4 overflow-y-auto lg:overflow-hidden custom-scroll pb-2 lg:pb-0">
                        {/* Left Column: Collaborator Guidance and Running Order Summary */}
                        <div className="lg:col-span-4 flex flex-col gap-3 md:gap-4 lg:overflow-y-auto custom-scroll lg:pr-1 lg:pb-4 shrink-0">
                            {/* Collaborator Speech bubble */}
                            <div className="space-y-1.5 sm:space-y-2">
                                <h3 className="font-display font-black text-xs text-brand-charcoal/60 uppercase tracking-wider px-1">
                                    {t('cb_service_guide_heading')}
                                </h3>
                                <SpeechBubble
                                    speakerName={paPersona.name}
                                    speakerEmoji={paPersona.emoji}
                                    speakerRole={t('cb_collaborator_role')}
                                    variant="butter"
                                    message={
                                        <div>
                                            {customPhase === 2 && t('cb_here_togo')}
                                            {customPhase === 3 && t('cb_size_q')}
                                            {customPhase === 4 && t('cb_base_q')}
                                            {customPhase === 5 && t('cb_greens_q', { limit: size === "Large" ? 5 : 4 })}
                                            {customPhase === 6 && t('cb_protein_q', { limit: size === "Large" ? 3 : 2 })}
                                            {customPhase === 7 && t('cb_sauce_q')}
                                            {customPhase === 8 && t('cb_crispy_q')}
                                            {customPhase === 9 && t('cb_sesame_q')}
                                            {customPhase === 10 && t('custom_bowl_review_order')}
                                        </div>
                                    }
                                />
                            </div>

                            {/* Running Order Summary Card (Desktop) */}
                            <div className="hidden lg:flex bg-white border-2 border-brand-charcoal rounded-button p-4 shadow-[4px_4px_0px_0px_#080D09] flex-1 min-h-0 flex-col">
                                <h3 className="font-display font-black text-xs text-brand-charcoal/50 uppercase tracking-wider mb-3">
                                    {t('custom_bowl_order_summary')}
                                </h3>
                                
                                <div className="flex-1 overflow-y-auto space-y-3 text-xs font-body font-bold text-brand-charcoal/90 pr-1">
                                    <div className="flex justify-between border-b border-brand-charcoal/5 pb-2">
                                        <span className="opacity-60">{t('phase_size')}</span>
                                        <span>{allSelections.size ? String(allSelections.size).toUpperCase() : "-"}</span>
                                    </div>
                                    <div className="flex justify-between border-b border-brand-charcoal/5 pb-2">
                                        <span className="opacity-60">{t('phase_dining')}</span>
                                        <span>{allSelections.dining ? formatDiningLabel(allSelections.dining) : "-"}</span>
                                    </div>
                                    <div className="flex justify-between border-b border-brand-charcoal/5 pb-2">
                                        <span className="opacity-60">{t('phase_base')}</span>
                                        <span className="text-right truncate max-w-[150px]">
                                            {formatSelectionList(allSelections.base, true) || "-"}
                                        </span>
                                    </div>
                                    <div className="flex justify-between border-b border-brand-charcoal/5 pb-2">
                                        <span className="opacity-60">{t('phase_greens')}</span>
                                        <span className="text-right truncate max-w-[150px]">
                                            {formatSelectionList(allSelections.green) || "-"}
                                        </span>
                                    </div>
                                    <div className="flex justify-between border-b border-brand-charcoal/5 pb-2">
                                        <span className="opacity-60">{t('phase_protein')}</span>
                                        <span className="text-right truncate max-w-[150px]">
                                            {formatSelectionList(allSelections.protein) || "-"}
                                        </span>
                                    </div>
                                    <div className="flex justify-between border-b border-brand-charcoal/5 pb-2">
                                        <span className="opacity-60">{t('phase_sauce_final')}</span>
                                        <span className="text-right truncate max-w-[150px]">
                                            {formatSelectionList(allSelections.sauce) || "-"}
                                        </span>
                                    </div>
                                    <div className="flex justify-between border-b border-brand-charcoal/5 pb-2">
                                        <span className="opacity-60">{t('phase_crispy')}</span>
                                        <span className="text-right truncate max-w-[150px]">
                                            {formatSelectionList(allSelections.crispy) || "-"}
                                        </span>
                                    </div>
                                    <div className="flex justify-between pb-2">
                                        <span className="opacity-60">{t('phase_sesame')}</span>
                                        <span>{allSelections.sesame ? (allSelections.sesame === "Yes" ? t('cb_btn_yes') : t('cb_btn_no')) : "-"}</span>
                                    </div>
                                </div>

                                <div className="border-t-2 border-brand-charcoal pt-3 mt-3 flex justify-between items-center">
                                    <span className="font-display font-black text-xs text-brand-charcoal/60 uppercase">
                                        {t('custom_bowl_current_total')}
                                    </span>
                                    <span className="font-display font-black text-lg text-brand-charcoal">
                                        {priceDetails.total.toFixed(2)}€
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Right Column: Choices Grid */}
                        <div className="lg:col-span-8 bg-white border-2 border-brand-charcoal rounded-button p-4 md:p-6 shadow-[4px_4px_0px_0px_#080D09] flex flex-col overflow-visible lg:overflow-hidden min-h-fit lg:min-h-0">
                            {/* Option Header / Item tracker */}
                            {currentStepLimit > 0 && (
                                <div className="flex justify-between items-center mb-3 sm:mb-4 shrink-0 border-b border-brand-charcoal/10 pb-2">
                                    <span className="font-display font-black text-xs uppercase text-brand-charcoal/60">
                                        {getPhaseName(customPhase)}
                                    </span>
                                    <span className="font-mono text-xs font-bold text-brand-burgundy bg-brand-sorbet px-2.5 py-1 border-2 border-brand-charcoal rounded-full">
                                        {currentSelections.length} / {currentStepLimit}
                                    </span>
                                </div>
                            )}

                            {/* Options Scroll Container */}
                            <div ref={optionsScrollRef} className="flex-1 lg:overflow-y-auto custom-scroll pr-0.5">
                                {renderCustomBowlContent()}
                            </div>

                            {/* Right Column Bottom Actions */}
                            {customPhase >= 4 && customPhase < 9 && (
                                <div className="flex items-center justify-between gap-3 border-t border-brand-charcoal/10 pt-3.5 mt-4 shrink-0">
                                    <button
                                        id="btn-cb-back"
                                        onClick={handleBackClick}
                                        className="min-h-[44px] flex items-center gap-2 font-display font-bold text-sm text-brand-charcoal px-4 py-2 border-2 border-brand-charcoal rounded-button bg-white hover:bg-brand-linen active:scale-95 transition-all cursor-pointer"
                                    >
                                        <IconArrowLeft size={16} />
                                        {t('btn_undo')}
                                    </button>
                                    
                                    <button
                                        id="btn-cb-next"
                                        onClick={() => {
                                            if (checkStepComplete()) handleCustomNext();
                                        }}
                                        disabled={!checkStepComplete()}
                                        className={`min-h-[44px] flex items-center gap-2 font-display font-black text-sm px-5 py-2.5 rounded-button border-2 border-brand-charcoal transition-all shadow-[2px_2px_0px_0px_#080D09] cursor-pointer ${
                                            checkStepComplete()
                                                ? "bg-brand-butter text-brand-charcoal hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[1px_1px_0px_0px_#080D09]"
                                                : "bg-gray-100 text-gray-400 border-gray-300 shadow-none cursor-not-allowed"
                                        }`}
                                    >
                                        {t('btn_continue')}
                                        <IconArrowRight size={16} />
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                ) : (
                    /* Intro & Pedagogical Completion screens take full scrollable container */
                    <div ref={mainScrollRef} className="flex-1 min-h-0 bg-white border-2 border-brand-charcoal rounded-button p-4 sm:p-6 md:p-8 shadow-[4px_4px_0px_0px_#080D09] flex flex-col overflow-y-auto overflow-x-hidden custom-scroll">
                        {renderCustomBowlContent()}
                    </div>
                )}
            </div>
        </div>
    );
}

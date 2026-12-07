
import { IngredientDB, Recipe, Theme, Phase, BilingualMessage, QuizQuestion } from './types';

export const SUCCESS_MESSAGES: BilingualMessage[] = [
    { pt: "Ficou perfeita! 🤩", en: "It turned out perfect! 🤩" },
    { pt: "Estudou direitinho! ✅", en: "You studied well! ✅" },
    { pt: "Igualzinha ao SOP! 📚", en: "Just like the SOP! 📚" },
    { pt: "Que mente de titânio! 🧠", en: "What a titanium mind! 🧠" }
];

export const FAIL_MESSAGES: BilingualMessage[] = [
    { pt: "Algo não tá legal. 🤨", en: "Something is not right. 🤨" },
    { pt: "O cliente vai reclamar. 🤦🏻‍♂️", en: "The customer will complain. 🤦🏻‍♂️" },
    { pt: "Precisamos revisar o SOP. 📚", en: "We need to review the SOP. 📚" }
];

export const PA_NAMES = { MALE: ["Pedro", "Paulo", "Francisco", "Heitor", "Marcelo", "José"], FEMALE: ["Inês", "Eliz", "Melissa", "Mariana", "Vilma", "Bruna"] };
export const PA_EMOJIS = { MALE: ["👨", "🧔🏻", "👨🏿", "👨🏿‍🦰"], FEMALE: ["👩🏻", "👩🏻‍🦰", "👩🏿", "👩"] };

export const FINAL_CUSTOM_PHRASES: BilingualMessage[] = [
    { pt: "Uau! Ficou linda sua bowl!", en: "Wow! Your bowl looks beautiful!" },
    { pt: "Bom apetite!", en: "Enjoy your meal!" },
    { pt: "Prontinho! Experimente um dos nosso sumos.", en: "All done! Try one of our smoothies." },
    { pt: "Seu rosto é famíliar, já é nosso cliente né?", en: "Your face is familiar, you're a regular right?" },
    { pt: "Muito obrigado, volte mais vezes!", en: "Thank you very much, come back soon!" }
];

export const RUSH_MESSAGES = [
    { threshold: 2, msg: { pt: "Foi tranquilo hoje 🤙", en: "Easy day today 🤙" } },
    { threshold: 5, msg: { pt: "O delivery deu uma pegada hoje ein! 🛵", en: "Delivery was intense today! 🛵" } },
    { threshold: 10, msg: { pt: "Gente, tem promoção ativa? 🤔", en: "Guys, is there an active promo? 🤔" } },
    { threshold: 15, msg: { pt: "2x1 de Chicken 😮", en: "2 for 1 Chicken 😮" } },
    { threshold: 20, msg: { pt: "🆘 Benedita liberou uma promoção!!", en: "🆘 Benedita released a promo!!" } },
    { threshold: 25, msg: { pt: "🔥modo On Fire ON🔥", en: "🔥On Fire Mode ON🔥" } }
];

// Menu Review a que o jogo corresponde. Atualizar a cada nova MR.
export const MENU_VERSION = { code: "MR11", label: "Menu Review 11", season: "A/W 2026", goLive: "21/10/2026" };

// Itens que saíram do menu CYO (Create Your Own) mas continuam em receitas fixas.
// Ficam no INGREDIENTS_DB para os modos de treino, mas não aparecem no Custom Bowl.
export const CYO_HIDDEN_ITEMS = ["Chilli Flakes", "Lima"]; // MR11: Chilli Flakes só Spicy Tuna/Avo Toast; Lima só The Caesar/Avo Toast

export const CHANGELOG = [
    { version: "5.40", date: "Dez 2026", changes: [
        "Menu atualizado para o MR11 (A/W 2026, go-live 21/10).",
        "Novas receitas: Roasted Pumpkin & Feta (Poke) e Super Protein (Salad).",
        "The Caesar atualizada (SB-TC-02): Alface, Azeite, Abacate, 3 Frango, Cebola Frita e Lima.",
        "Novos ingredientes: Espelta, Alface, Couve-Flor Temperada, Abóbora Assada, Sweet Sésamo e Platatine.",
        "Removidos: Hummus & Avo, Exotic Salmon, Grilled Halloumi, Lime & Mango Shrimp, Arroz Preto, Mix Salad, Coconut Basmati, Brócolos, Espargos, Salmon Filet (Miso Glazed), Halloumi, Iogurte & Ervas, Miso, Bacon e Croutons.",
        "Chilli Flakes e Lima saem do Custom Bowl (ficam só na Spicy Tuna e na The Caesar).",
        "Roasted Pumpkin & Feta: Feta é a proteína (2 Regular / 3 Large), no centro da bowl.",
        "Quiz atualizado com perguntas do MR11."
    ] },
    { version: "5.30", date: "Anterior", changes: ["SOP Update: Sushi Rice agora é medido em gramas (180g Regular / 270g Large).", "Removido termo 'Arroz de sushi' genérico para evitar confusão.", "Melhoria na lógica de alternativas: opções de peso similares aparecem nos testes."] },
    { version: "5.25", date: "Anterior", changes: ["Correção visual do modo University no Mobile.", "Cards 3D agora são responsivos e cabem lado a lado no celular."] },
    { version: "5.20", date: "Anterior", changes: ["Novo modo: 🎓 University.", "Aprenda as receitas passo a passo.", "Visualização em pilha de ingredientes."] }
];

export const QUIZ_QUESTIONS: QuizQuestion[] = [
    { id: 1, question: "Qual é a proteína principal da Cozy Chicken?", options: ["Frango Vietnamita", "Frango Teriyaki", "Frango Grelhado", "Tofu"] },
    { id: 2, question: "Quais são os dois novos Appetizers introduzidos no MR9?", options: ["Hummus & Croutons e Egg & Spinach", "Edamame e Seaweed", "Tosta de Abacate e Salmão", "Batata Doce e Molho"] },
    { id: 3, question: "O \"Egg & Spinach\" contém quantos ovos?", options: ["2", "1", "3", "4"] },
    { id: 4, question: "Onde foi fundada a Poke House?", options: ["Milão", "Los Angeles", "Lisboa", "Londres"] },
    { id: 5, question: "O que significa \"Poke\" em havaiano?", options: ["Cortado em cubos", "Peixe fresco", "Arroz cozido", "Prato de peixe"] },
    { id: 6, question: "O Sésamo conta como um dos 2 Toppings incluídos?", options: ["Não", "Sim"] },
    { id: 7, question: "Quantos Mochis vêm na promoção de 3.50?", options: ["2 Mochis", "1 Mochi", "3 Mochis", "4 Mochis"] },
    { id: 8, question: "O que significa FOH?", options: ["Front of House", "Full of House", "Fresh of House", "Fast of House"] },
    { id: 9, question: "O que significa BOH?", options: ["Back of House", "Best of House", "Base of House", "Big of House"] },
    { id: 10, question: "O que é um \"Tiger\"?", options: ["Recipiente de arroz", "Um tipo de molho", "Uma faca", "Uma bowl"] },
    { id: 11, question: "Qual a validade das Proteínas Juicy?", options: ["2 horas", "4 horas", "24 horas", "30 minutos"] },
    { id: 12, question: "Qual o peso de um scoop de Salmão?", options: ["45g - Scoop 1/36", "30g - Scoop 1/50", "60g - Scoop 1/20", "90g - Scoop 1/8"] },
    { id: 13, question: "O que é a Poke House Squad?", options: ["Programa de Fidelidade", "Nome da equipa", "Prato especial", "App de descontos"] },
    { id: 14, question: "O que o cliente ganha a cada 10 pokes comprados na Squad?", options: ["Um poke grátis", "Uma bebida", "Um topping", "Um desconto de 50%"] },
    { id: 15, question: "O que significa HACCP?", options: ["Análise de Perigos e Pontos Críticos de Controle", "Higiene Alimentar e Controlo de Cozinha", "Manual de Segurança Alimentar", "Regras de Limpeza Profissional"] },
    { id: 16, question: "Qual a temperatura correta dos frigoríficos?", options: ["0 a 4 graus", "-18 graus", "10 graus", "20 graus"] },
    { id: 17, question: "É permitido usar anéis ou pulseiras na linha?", options: ["Não", "Sim"] },
    { id: 18, question: "Quais as principais plataformas de delivery?", options: ["Glovo, Uber Eats, Bolt", "Deliveroo, Just Eat", "Glovo, Zomato", "Uber Eats, Foodpanda"] },
    { id: 19, question: "O que deve ser escrito, prioritariamente, na tampa da bowl de delivery?", options: ["Nome do cliente e um coração", "Nome do estafeta", "Número do pedido", "Nome da bowl"] },
    { id: 20, question: "Qual a cor da T-shirt do Poke Artist?", options: ["Azul com logótipo", "Branca com logótipo", "Preta com logótipo", "Rosa com logótipo"] },
    { id: 21, question: "Qual a cor da T-shirt do Store Manager?", options: ["Branca com logótipo", "Azul com logótipo", "Preta com logótipo", "Cinzenta com logótipo"] },
    { id: 22, question: "O que significa \"Be Honest, Stay Humble\"?", options: ["Ser honesto, manter-se humilde", "Ser rápido, ser limpo", "Trabalhar muito, sorrir", "Ser pontual, respeitar"] },
    { id: 23, question: "Quais são as duas novas Poke Bowls de Inverno?", options: ["Velvet Garden e Cozy Chicken", "Winter Salmon e Spicy Chicken", "Garden Mix e Hot Tuna", "Sweet Potato e Crispy Chicken"] },
    { id: 24, question: "Qual é a porção de Alface (Salad Base)?", options: ["1 pinça / 30 g", "1 pinça / 35 g", "2 pinças / 45 g", "1 scoop 1/20"] },
    { id: 25, question: "Qual é o scoop utilizado para o Hummus na categoria Green?", options: ["Scoop 1/36 Rasa", "Scoop 1/20 Cheia", "Scoop 1/50 Rasa", "Scoop 1/36 Cheia"] },
    { id: 26, question: "Qual é a gramagem de uma porção de Pickle Cebola?", options: ["20g / 1 pinça", "10g / 1 colher", "30g / 1 scoop", "40g / 2 pinças"] },
    { id: 27, question: "Qual scoop se usa para a Cenoura, Sésamo e Soja (Warm)?", options: ["Scoop 1/20 Rasa", "Scoop 1/36 Cheia", "Pinça", "Scoop 1/8"] },
    { id: 28, question: "Qual a validade da Cenoura, Sésamo e Soja no balcão (warm)?", options: ["4 horas", "2 horas", "8 horas", "24 horas"] },
    { id: 30, question: "Qual é a porção de Frango Congelado (Warm)?", options: ["1 pinça de frango / 45g", "1 scoop 1/20 / 50g", "2 pinças de frango", "1 colher de servir"] },
    { id: 31, question: "Quantos pedaços compõem uma porção de Camarão Panado?", options: ["4 pedaços / 33g", "2 pedaços / 15g", "6 pedaços / 50g", "8 pedaços / 66g"] },
    { id: 32, question: "Qual a porção padrão do Molho?", options: ["15/20 zig zag", "3 voltas", "5 gotas", "2 colheres"] },
    { id: 33, question: "Qual a Proteína usada nos Smoothies?", options: ["Proteína de Baunilha", "Proteína de Chocolate", "Proteína de Morango", "Whey Neutra"] },
    { id: 34, question: "Qual o scoop para a Cebola Crocante?", options: ["Scoop 1/50 Rasa", "Scoop 1/36 Cheia", "Colher de sopa", "Mão"] },
    { id: 35, question: "Qual a quantidade de Amêndoa por porção?", options: ["1 Scoop 1/50 Rasa", "1 Scoop 1/36 Rasa", "1 colher de chá", "2 pinçadas"] },
    { id: 36, question: "É permitido armazenar caixas de papelão no frigorífico?", options: ["Não", "Sim"] },
    { id: 37, question: "Na bowl \"Cozy Chicken\", quantas pinças de espinafre se usam?", options: ["2 pinças", "1 pinça", "3 pinças", "4 pinças"] },
    { id: 38, question: "Quanto vai de arroz de sushi na bowl regular?", options: ["180g", "150g", "200g", "250g"] },
    { id: 39, question: "Quanto vai de arroz de sushi na bowl large?", options: ["270g", "300g", "350g", "400g"] },
    { id: 41, question: "Qual molho usamos na base Espinafres?", options: ["Azeite", "Vinagrete", "Molho Ponzu", "Molho Teriyaki"] },
    { id: 42, question: "Na Create Your Own Salad, que tempero acompanha a base Alface?", options: ["Vinagrete", "Azeite de Limão", "Molho Caesar", "Molho de Soja"] },
    { id: 43, question: "O camarão panado contém glúten?", options: ["Sim", "Não"] },
    { id: 44, question: "O que significa \"Waste\"?", options: ["Desperdício/Lixo", "Limpeza", "Armazenamento", "Produção"] },
    { id: 45, question: "O que se coloca no fundo da \"Sweet Potatoes\" appetizer?", options: ["15 zig zag de Sriracha Mayo", "3 voltas de Molho Teriyaki", "Uma cama de alface", "1 scoop de Hummus"] },
    { id: 46, question: "Em que ano foi fundada a Poke House?", options: ["2018", "2015", "2016", "2020"] },
    { id: 47, question: "Quem são os dois fundadores?", options: ["Matteo Pichi e Vittoria Zanetti", "Marco Rossi e Giulia Bianchi", "João Silva e Maria Costa", "Luca Verdi e Anna Neri"] },
    { id: 48, question: "Quantas proteínas estão incluídas numa Bowl Regular?", options: ["2 proteínas", "1 proteína", "3 proteínas", "4 proteínas"] },
    { id: 49, question: "Quantas proteínas estão incluídas numa Bowl Large?", options: ["3 proteínas", "2 proteínas", "4 proteínas", "5 proteínas"] },
    { id: 50, question: "Quantos Greens estão incluídos numa Bowl Regular?", options: ["4 greens", "2 greens", "3 greens", "5 greens"] },
    { id: 51, question: "Quantos Greens estão incluídos numa Bowl Large?", options: ["5 greens", "3 greens", "4 greens", "6 greens"] },
    { id: 52, question: "Quantos Toppings (Crispy) estão incluídos em qualquer tamanho?", options: ["2 toppings", "1 topping", "3 toppings", "4 toppings"] },
    { id: 53, question: "Qual molho vai na HB Vegetarian?", options: ["Hortelã e Manjericão", "Molho Teriyaki", "Molho Ponzu", "Spicy Mayo"] },
    { id: 54, question: "Quais molhos vão na HB Crispy Shrimp?", options: ["Teriyaki e Sriracha Mayo", "Ponzu e Spicy Mayo", "Molho Especial e Creme de Abacate", "Azeite de Limão e Soja"] },
    { id: 55, question: "Quantas folhas de alga nori correspondem a UMA porção?", options: ["5", "3", "1", "4"] },
    { id: 57, question: "Qual a melhor loja de Poke do mundo?", options: ["Poke House", "Outra", "Nenhuma", "Todas"] },
    { id: 61, question: "Que queijo é usado na \"Velvet Garden\"?", options: ["Feta Crumble", "Grana Padano", "Philadelphia", "Mozzarella"] },
    { id: 63, question: "Quantos scoops de Hummus leva o Appetizer \"Hummus & Croutons\"?", options: ["4 scoops", "2 scoops", "3 scoops", "5 scoops"] },
    { id: 64, question: "Na \"Avocado House Toast\", o que se usa para espalhar o abacate?", options: ["Um garfo", "Uma faca", "Uma colher", "Uma espátula"] },
    { id: 65, question: "Quantas vezes o Green Glow bate no Programa E?", options: ["2 vezes", "1 vez", "3 vezes", "4 vezes"] },
    { id: 66, question: "Qual smoothie leva Raspberry Cream na marmorização?", options: ["Tropical Boost", "Nutty Fit", "Green Glow", "Pink Crush"] },
    { id: 67, question: "Quantas pinças de frango leva a bowl \"The Caesar\"?", options: ["3 pinças", "2 pinças", "1 pinça", "4 pinças"] },
    { id: 68, question: "Qual smoothie tem Gotas de Chocolate como ingrediente opcional?", options: ["Nutty Fit", "Tropical Boost", "Green Glow", "Pink Crush"] },
    { id: 70, question: "Qual smoothie bate 3 vezes no Programa E?", options: ["Tropical Boost", "Green Glow", "Nutty Fit", "Pink Crush"] },
    { id: 71, question: "Qual smoothie não leva marmorização?", options: ["Green Glow", "Tropical Boost", "Nutty Fit", "Pink Crush"] },
    { id: 72, question: "Qual aplicativo usamos para imprimir labels?", options: ["iFlares", "Jolt", "Labely", "iFlares BackOffice"] },
    { id: 73, question: "Qual smoothie leva Leite de Coco?", options: ["Tropical Boost", "Green Glow", "Nutty Fit", "Pink Crush"] },
    { id: 74, question: "Qual smoothie leva Leite de Aveia e Yogurt na marmorização?", options: ["Pink Crush", "Nutty Fit", "Green Glow", "Tropical Boost"] },
    // ---- MR11 (A/W 2026) ----
    { id: 75, question: "Qual é a base da nova \"Roasted Pumpkin & Feta\"?", options: ["Espelta", "Quinoa", "Arroz basmati", "Arroz de sushi"] },
    { id: 76, question: "Quantos scoops de Espelta leva a \"Roasted Pumpkin & Feta\" Regular?", options: ["2 scoops 1/8 (75 g cada)", "1 scoop 1/8", "3 scoops 1/8", "2 scoops 1/20"] },
    { id: 94, question: "Qual é a proteína da \"Roasted Pumpkin & Feta\"?", options: ["Feta Crumble", "Frango", "Tofu Grelhado", "Ovo"] },
    { id: 77, question: "Quantos scoops de Feta Crumble leva a \"Roasted Pumpkin & Feta\" Large?", options: ["3 scoops 1/36", "2 scoops 1/36", "1 scoop 1/36", "4 scoops 1/36"] },
    { id: 78, question: "Que crispy finaliza a \"Roasted Pumpkin & Feta\"?", options: ["Nozes com Mel", "Amêndoa", "Platatine", "Cebola Frita"] },
    { id: 79, question: "Qual a validade (DLC) da Espelta na linha?", options: ["5 horas", "4 horas", "2 horas", "24 horas"] },
    { id: 80, question: "Qual o scoop e a porção da Couve-Flor Temperada?", options: ["1/20 Level - 40 g", "1/36 Level - 30 g", "1/8 Level - 75 g", "1/50 Level - 15 g"] },
    { id: 81, question: "Qual o scoop e a porção da Abóbora Assada?", options: ["1/36 Level - 30 g", "1/20 Level - 40 g", "1/8 Level - 75 g", "1/50 Level - 15 g"] },
    { id: 82, question: "Qual a validade da Couve-Flor Temperada e da Abóbora Assada no banho-maria?", options: ["4 horas", "2 horas", "8 horas", "24 horas"] },
    { id: 83, question: "Que temperatura se deve registar ao tirar do Unox/Airfryer os produtos quentes?", options: ["Acima de 63 ºC", "Acima de 40 ºC", "Acima de 75 ºC", "Acima de 100 ºC"] },
    { id: 84, question: "Qual é a proteína da nova \"Super Protein\"?", options: ["Frango Teriyaki (3 pinças)", "Frango (2 pinças)", "Salmão (2 scoops)", "Tofu Grelhado"] },
    { id: 85, question: "Qual é a base da \"Super Protein\"?", options: ["Quinoa + 2 pinças de Espinafres", "Alface + Espinafres", "Espelta + Espinafres", "Arroz basmati + Alface"] },
    { id: 86, question: "Qual é o novo molho (dressing) do MR11?", options: ["Sweet Sésamo", "Sésamo Shoyu", "Miso", "Spicy Peanuts"] },
    { id: 87, question: "Quantos biberons enche um pack de Sweet Sésamo (1 kg)?", options: ["2 e meio", "1", "2", "3"] },
    { id: 88, question: "Na nova \"The Caesar\", quantas vezes se mexe a salada com o Creamy Caesar?", options: ["20 vezes", "10 vezes", "5 vezes", "30 vezes"] },
    { id: 89, question: "Na nova \"The Caesar\", o que vai no centro no fim da montagem?", options: ["Cebola Frita", "Croutons", "Bacon", "Platatine"] },
    { id: 90, question: "Qual o programa da Airfryer para a Espelta?", options: ["Reheat 170º - 4 min", "Roast 200º - 5 min", "Max Crisp 240º - 10 min", "Roast 190º - 8 min"] },
    { id: 91, question: "Qual a porção de Platatine?", options: ["15 g", "10 g", "20 g", "30 g"] },
    { id: 92, question: "A Espelta, a Couve-Flor, a Abóbora e a Roasted Pumpkin & Feta existem no Menu Small?", options: ["Não", "Sim"] },
    { id: 93, question: "A Lima continua no Create Your Own como crispy?", options: ["Não, só na The Caesar e na Avo Toast", "Sim, como antes", "Só nas Poke Bowls", "Só na Spicy Tuna"] }
];

export const INGREDIENTS_DB: IngredientDB = {
    sizes: ["Regular", "Large"],
    bases: ["180g Arroz de sushi", "270g Arroz de sushi", "150g Arroz de sushi", "200g Arroz de sushi", "250g Arroz de sushi", "300g Arroz de sushi", "Espelta", "Quinoa", "Arroz basmati", "Espinafres", "Alface"],
    sauces_base: ["Azeite", "Azeite + Sal", "Azeite de Limão", "Vinagrete", "Ponzu", "Sriracha Mayo", "Não leva"],
    greens: ["Batata Doce com Alecrim", "Couve-Flor Temperada", "Abóbora Assada", "Milho", "Abacaxi", "Edamame", "Tomate Cherry", "Couve roxa", "Courgette", "Cenoura", "Grana Padano", "Pepino", "Feta", "Azeitonas", "Abacate", "Philadelphia", "Wakame", "Manga", "Hummus", "Guacamole", "Cebola Roxa", "Morangos"],
    proteins: ["Salmão Braseado", "Camarão Panado", "Frango", "Frango Teriyaki", "Camarão c/ Lima e Tomilho", "Juicy Salmon", "Juicy Tuna", "Salmão", "Atum", "Tofu Grelhado", "Ovo", "Feta", "Não leva", "Wakame"],
    sauces_final: ["Creamy Caesar", "Creme de Abacate", "Spicy Peanuts", "Mel", "Chipotle", "Sésamo Shoyu", "Sriracha Mayo", "Azeite", "Azeite de Limão", "Manjericão e Hortelã", "Vinagrete", "Soja", "Teriyaki", "Ponzu", "Sweet Sésamo"],
    crispies: ["Ervilhas Wasabi", "Algas Nori", "Amêndoa", "Platatine", "Batata Doce Crocante", "Cebola Crocante", "Nozes com Mel", "Ceboleto", "Chilli Flakes", "Lima", "Não leva"],
    sesame: ["Sim", "Não"],
    smoothie_liquid: ["Água 100 ml", "Leite de Aveia 200 ml", "Leite de Coco 200 ml"],
    smoothie_ingredients: ["Espinafre 30 g", "Pepino 20 g", "Gengibre em fatias 10 g", "Tâmara sem caroço 20 g", "Colagénio 1 TSP 5 ml", "Lima 1 metade espremida", "Green Glow mix 1 pack", "Sedano 30 g", "Sal 1 volta", "Canela 4 golpes", "Peanut Butter 3 voltas", "Vanilla Protein 1 TSP 5 ml", "Flocos de Aveia TBSP 15 ml", "Gotas de Chocolate 1 TBSP 15 ml", "Nutty Fit 1 pack", "Pink Crush 1 pack", "Tropical Boost 1 pack"],
    smoothie_mode: ["Programa E"],
    smoothie_marbling: ["Não leva", "Yogurt 1 volta", "Peanut Butter 1 volta", "Raspberry Cream 1 volta"]
};

export const RECIPES: Recipe[] = [
    { id: 1, category: "HOUSE", name: "Sunny Salmon 🌞", variants: { "Regular": { base: ["180g Arroz de sushi"], sauce_base: ["Não leva"], greens: ["Abacate", "Edamame", "Couve roxa"], protein: ["Juicy Salmon", "Juicy Salmon"], sauce_final: ["Ponzu", "Azeite", "Creme de Abacate"], crispy: ["Não leva"], sesame: ["Sim"] }, "Large": { base: ["270g Arroz de sushi"], sauce_base: ["Não leva"], greens: ["Abacate", "Couve roxa", "Couve roxa", "Edamame", "Edamame"], protein: ["Juicy Salmon", "Juicy Salmon", "Juicy Salmon"], sauce_final: ["Ponzu", "Azeite", "Creme de Abacate"], crispy: ["Não leva"], sesame: ["Sim"] } } },
    { id: 2, category: "HOUSE", name: "Spicy Tuna 🐟", variants: { "Regular": { base: ["180g Arroz de sushi"], sauce_base: ["Não leva"], greens: ["Cenoura", "Couve roxa", "Pepino"], protein: ["Atum", "Atum", "Wakame"], sauce_final: ["Ponzu", "Spicy Peanuts"], crispy: ["Cebola Crocante", "Chilli Flakes"], sesame: ["Sim"] }, "Large": { base: ["270g Arroz de sushi"], sauce_base: ["Não leva"], greens: ["Cenoura", "Couve roxa", "Couve roxa", "Pepino", "Pepino"], protein: ["Atum", "Atum", "Atum", "Wakame"], sauce_final: ["Ponzu", "Spicy Peanuts"], crispy: ["Cebola Crocante", "Chilli Flakes"], sesame: ["Sim"] } } },
    { id: 4, category: "HOUSE", name: "Chicken 🐔", variants: { "Regular": { base: ["180g Arroz de sushi"], sauce_base: ["Não leva"], greens: ["Couve roxa", "Tomate Cherry", "Courgette"], protein: ["Frango Teriyaki", "Frango Teriyaki"], sauce_final: ["Teriyaki", "Sriracha Mayo"], crispy: ["Amêndoa"], sesame: ["Sim"] }, "Large": { base: ["270g Arroz de sushi"], sauce_base: ["Não leva"], greens: ["Couve roxa", "Couve roxa", "Tomate Cherry", "Courgette", "Courgette"], protein: ["Frango Teriyaki", "Frango Teriyaki", "Frango Teriyaki"], sauce_final: ["Teriyaki", "Sriracha Mayo"], crispy: ["Amêndoa"], sesame: ["Sim"] } } },
    { id: 5, category: "HOUSE", name: "Fire Salmon 🔥", variants: { "Regular": { base: ["180g Arroz de sushi"], sauce_base: ["Sriracha Mayo"], greens: ["Edamame", "Tomate Cherry", "Pepino"], protein: ["Salmão", "Salmão"], sauce_final: ["Sriracha Mayo"], crispy: ["Cebola Crocante", "Chilli Flakes"], sesame: ["Sim"] }, "Large": { base: ["270g Arroz de sushi"], sauce_base: ["Sriracha Mayo"], greens: ["Edamame", "Tomate Cherry", "Pepino", "Pepino"], protein: ["Salmão", "Salmão", "Salmão"], sauce_final: ["Sriracha Mayo"], crispy: ["Cebola Crocante", "Chilli Flakes"], sesame: ["Sim"] } } },
    { id: 6, category: "HOUSE", name: "Mixed Seas 🌊", variants: { "Regular": { base: ["180g Arroz de sushi"], sauce_base: ["Não leva"], greens: ["Cenoura", "Cebola Roxa", "Manga", "Wakame"], protein: ["Atum", "Salmão"], sauce_final: ["Ponzu"], crispy: ["Ervilhas Wasabi"], sesame: ["Sim"] }, "Large": { base: ["270g Arroz de sushi"], sauce_base: ["Não leva"], greens: ["Cenoura", "Cenoura", "Cebola Roxa", "Wakame", "Manga"], protein: ["Atum", "Salmão", "Salmão"], sauce_final: ["Ponzu"], crispy: ["Ervilhas Wasabi"], sesame: ["Sim"] } } },
    { id: 7, category: "HOUSE", name: "Crispy Shrimp 🦐", variants: { "Regular": { base: ["180g Arroz de sushi"], sauce_base: ["Não leva"], greens: ["Abacate", "Philadelphia", "Manga", "Pepino"], protein: Array(8).fill("Camarão Panado"), sauce_final: ["Teriyaki", "Sriracha Mayo"], crispy: ["Algas Nori"], sesame: ["Sim"] }, "Large": { base: ["270g Arroz de sushi"], sauce_base: ["Não leva"], greens: ["Abacate", "Philadelphia", "Manga", "Pepino", "Pepino"], protein: Array(12).fill("Camarão Panado"), sauce_final: ["Teriyaki", "Sriracha Mayo"], crispy: ["Algas Nori"], sesame: ["Sim"] } } },
    { id: 8, category: "HOUSE", name: "Sushi Bowl 🍣", variants: { "Regular": { base: ["180g Arroz de sushi"], sauce_base: ["Não leva"], greens: ["Abacate", "Edamame", "Philadelphia", "Morangos"], protein: ["Salmão Braseado", "Salmão Braseado"], sauce_final: ["Teriyaki"], crispy: ["Cebola Crocante"], sesame: ["Sim"] }, "Large": { base: ["270g Arroz de sushi"], sauce_base: ["Não leva"], greens: ["Abacate", "Morangos", "Philadelphia", "Edamame", "Edamame"], protein: ["Salmão Braseado", "Salmão Braseado", "Salmão Braseado"], sauce_final: ["Teriyaki"], crispy: ["Cebola Crocante"], sesame: ["Sim"] } } },
    { id: 17, category: "HOUSE", name: "Roasted Pumpkin & Feta 🎃", variants: { "Regular": { base: ["Espelta", "Espelta"], sauce_base: ["Não leva"], greens: ["Couve-Flor Temperada", "Abóbora Assada", "Abacate", "Azeitonas"], protein: ["Feta", "Feta"], sauce_final: ["Azeite de Limão"], crispy: ["Nozes com Mel"], sesame: ["Não"] }, "Large": { base: ["Espelta", "Espelta", "Espelta"], sauce_base: ["Não leva"], greens: ["Couve-Flor Temperada", "Abóbora Assada", "Abóbora Assada", "Abacate", "Azeitonas"], protein: ["Feta", "Feta", "Feta"], sauce_final: ["Azeite de Limão"], crispy: ["Nozes com Mel"], sesame: ["Não"] } } },
    { id: 9, category: "GREEN", name: "The Caesar 🥗", variants: { "Regular": { base: ["Alface", "Alface", "Alface"], sauce_base: ["Azeite"], greens: ["Abacate", "Tomate Cherry", "Tomate Cherry", "Grana Padano"], protein: ["Frango", "Frango", "Frango"], sauce_final: ["Creamy Caesar"], crispy: ["Cebola Crocante", "Lima"], sesame: ["Não"] } } },
    { id: 18, category: "GREEN", name: "Super Protein 💪", variants: { "Regular": { base: ["Quinoa", "Espinafres", "Espinafres"], sauce_base: ["Azeite de Limão"], greens: ["Abacate", "Edamame", "Tomate Cherry", "Grana Padano"], protein: ["Frango Teriyaki", "Frango Teriyaki", "Frango Teriyaki"], sauce_final: ["Não leva"], crispy: ["Amêndoa"], sesame: ["Sim"] } } },
    { id: 13, category: "SMOOTHIE", name: "Green Glow 💚", smoothie_liquid: ["Água 100 ml"], smoothie_ingredients: ["Espinafre 30 g", "Pepino 20 g", "Pepino 20 g", "Gengibre em fatias 10 g", "Tâmara sem caroço 20 g", "Colagénio 1 TSP 5 ml", "Lima 1 metade espremida", "Green Glow mix 1 pack", "Sedano 30 g"], smoothie_mode: ["Programa E", "Programa E"], smoothie_marbling: ["Não leva"] },
    { id: 14, category: "SMOOTHIE", name: "Nutty Fit 🥜", smoothie_liquid: ["Leite de Aveia 200 ml"], smoothie_ingredients: ["Sal 1 volta", "Canela 4 golpes", "Peanut Butter 3 voltas", "Vanilla Protein 1 TSP 5 ml", "Flocos de Aveia TBSP 15 ml", "Flocos de Aveia TBSP 15 ml", "Gotas de Chocolate 1 TBSP 15 ml", "Nutty Fit 1 pack"], smoothie_mode: ["Programa E", "Programa E"], smoothie_marbling: ["Yogurt 1 volta", "Peanut Butter 1 volta"] },
    { id: 15, category: "SMOOTHIE", name: "Pink Crush 🩷", smoothie_liquid: ["Leite de Aveia 200 ml"], smoothie_ingredients: ["Vanilla Protein 1 TSP 5 ml", "Tâmara sem caroço 20 g", "Pink Crush 1 pack"], smoothie_mode: ["Programa E", "Programa E"], smoothie_marbling: ["Yogurt 1 volta"] },
    { id: 16, category: "SMOOTHIE", name: "Tropical Boost 🌴", smoothie_liquid: ["Leite de Coco 200 ml"], smoothie_ingredients: ["Colagénio 1 TSP 5 ml", "Lima 1 metade espremida", "Tropical Boost 1 pack"], smoothie_mode: ["Programa E", "Programa E", "Programa E"], smoothie_marbling: ["Yogurt 1 volta", "Raspberry Cream 1 volta"] }
];

export const PHASES_BOWL: Phase[] = [{ key: "size", title: "Tamanho" }, { key: "base", title: "Base" }, { key: "sauce_base", title: "Molho da base" }, { key: "greens", title: "Greens" }, { key: "protein", title: "Proteína" }, { key: "sauce_final", title: "Molho final" }, { key: "crispy", title: "Crispy" }, { key: "sesame", title: "Sésamo" }];
export const PHASES_SMOOTHIE: Phase[] = [{ key: "smoothie_liquid", title: "Líquido base" }, { key: "smoothie_ingredients", title: "Ingredientes" }, { key: "smoothie_mode", title: "Modo do Blender" }, { key: "smoothie_marbling", title: "Marmorização" }];

export const THEMES: { [key: string]: Theme } = {
    HOUSE: {
        bg: "bg-pastel-blue-50/95", 
        border: "border-transparent",
        text: "text-pastel-blue-text",
        btn_default: "bg-pastel-blue-100 text-pastel-blue-text hover:bg-pastel-blue-200 shadow-sm",
        btn_active: "bg-pastel-blue-300 text-pastel-blue-text shadow-inner",
        binary: ["bg-pastel-blue-100 text-pastel-blue-text shadow-sm", "bg-pastel-blue-300 text-pastel-blue-text shadow-sm"]
    },
    GREEN: {
        bg: "bg-pastel-pink-50/95", 
        border: "border-pastel-pink-300",
        text: "text-pastel-pink-text",
        btn_default: "bg-pastel-pink-100 text-pastel-pink-text hover:bg-pastel-pink-200 shadow-sm",
        btn_active: "bg-pastel-pink-300 text-pastel-pink-text shadow-inner",
        binary: ["bg-pastel-yellow-100 text-pastel-yellow-text", "bg-pastel-blue-100 text-pastel-blue-text"]
    },
    SMOOTHIE: {
        bg: "bg-pastel-yellow-50/95",
        border: "border-pastel-yellow-300",
        text: "text-pastel-yellow-text",
        btn_default: "bg-pastel-yellow-100 text-pastel-yellow-text hover:bg-pastel-yellow-200 shadow-sm",
        btn_active: "bg-pastel-yellow-300 text-pastel-yellow-text shadow-inner",
        binary: ["bg-pastel-pink-100 text-pastel-pink-text", "bg-pastel-blue-100 text-pastel-blue-text"]
    },
    QUIZ: {
        bg: "bg-emerald-50/95",
        border: "border-emerald-200",
        text: "text-emerald-900",
        btn_default: "bg-emerald-50 text-emerald-900 border border-emerald-100 hover:bg-emerald-100 shadow-sm",
        btn_active: "bg-emerald-500 text-white shadow-md",
        binary: ["bg-emerald-100 text-emerald-900", "bg-emerald-200 text-emerald-900"]
    }
};

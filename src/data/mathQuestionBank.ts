import type { AppLanguage } from '../i18n/types';
import type { Localized, QuestionBank } from '../attestation/bank';
import type { CognitiveLevel, SectionId } from '../attestation/spec2026';
import type { CustomTest, DiscussionTopic, MathQuestion, MathTopic } from '../types';

export const TOPIC_LABELS: Record<MathTopic, string> = {
  algebra: 'Algebra hám teńlemeler',
  analysis: 'Funkciyalar hám analiz',
  geometry: 'Planimetriya',
  stereometry: 'Stereometriya',
  trigonometry: 'Trigonometriya',
  methodology: 'Metodika hám pedagogika',
};

export const TOPIC_SHORT_LABELS: Record<MathTopic, string> = {
  algebra: 'Algebra',
  analysis: 'Analiz',
  geometry: 'Planimetriya',
  stereometry: 'Stereometriya',
  trigonometry: 'Trigonometriya',
  methodology: 'Metodika',
};

export const DISCUSSION_TOPIC_LABELS: Record<DiscussionTopic, string> = {
  ...TOPIC_LABELS,
  general: 'Ulıwma pikirler',
};

export const ALL_TOPICS: MathTopic[] = [
  'algebra',
  'analysis',
  'geometry',
  'stereometry',
  'trigonometry',
  'methodology',
];

interface LocalizedQuestionText {
  prompt: string;
  options: [string, string, string, string];
  explanation: string;
}

interface TrilingualQuestion {
  id: string;
  topic: MathTopic;
  difficulty: 'easy' | 'medium' | 'hard';
  correctIndex: number;
  text: Record<AppLanguage, LocalizedQuestionText>;
}

const TRILINGUAL_BANK: TrilingualQuestion[] = [
  // --- ALGEBRA (6) ---
  {
    id: 'alg-1',
    topic: 'algebra',
    difficulty: 'medium',
    correctIndex: 0,
    text: {
      kaa: {
        prompt: 'log₂(x − 3) + log₂(x − 5) = 3 teńlemeniń haqıyqıy korenlerin tabıń.',
        options: ['x = 7', 'x = 1 hám x = 7', 'x = 6', 'x = 8'],
        explanation: 'Anıqlanıw oblastı: x > 5. (x − 3)(x − 5) = 8 ⇒ x² − 8x + 7 = 0 ⇒ x₁ = 1 (kirmeydi), x₂ = 7.',
      },
      uz: {
        prompt: 'log₂(x − 3) + log₂(x − 5) = 3 tenglamaning haqiqiy ildizlarini toping.',
        options: ['x = 7', 'x = 1 va x = 7', 'x = 6', 'x = 8'],
        explanation: 'Aniqlanish sohasi: x > 5. (x − 3)(x − 5) = 8 ⇒ x² − 8x + 7 = 0 ⇒ x₁ = 1 (sohaga kirmaydi), x₂ = 7.',
      },
      ru: {
        prompt: 'Найдите действительные корни уравнения log₂(x − 3) + log₂(x − 5) = 3.',
        options: ['x = 7', 'x = 1 и x = 7', 'x = 6', 'x = 8'],
        explanation: 'ОДЗ: x > 5. (x − 3)(x − 5) = 8 ⇒ x² − 8x + 7 = 0 ⇒ x₁ = 1 (не подходит), x₂ = 7.',
      },
    },
  },
  {
    id: 'alg-2',
    topic: 'algebra',
    difficulty: 'medium',
    correctIndex: 0,
    text: {
      kaa: {
        prompt: 'x² − 6x + a = 0 teńlemeniń korenleri x₁² + x₂² = 26 shártin qanaatlandırsa, a mánisin tabıń.',
        options: ['a = 5', 'a = 4', 'a = 6', 'a = 10'],
        explanation: 'Viyet teoreması: x₁ + x₂ = 6, x₁·x₂ = a. 36 − 2a = 26 ⇒ a = 5.',
      },
      uz: {
        prompt: 'x² − 6x + a = 0 tenglama ildizlari x₁² + x₂² = 26 shartni qanoatlantirsa, a parametrini toping.',
        options: ['a = 5', 'a = 4', 'a = 6', 'a = 10'],
        explanation: 'Viyet teoremasi: x₁ + x₂ = 6, x₁·x₂ = a. 36 − 2a = 26 ⇒ a = 5.',
      },
      ru: {
        prompt: 'Корни уравнения x² − 6x + a = 0 удовлетворяют условию x₁² + x₂² = 26. Найдите a.',
        options: ['a = 5', 'a = 4', 'a = 6', 'a = 10'],
        explanation: 'По теореме Виета: x₁ + x₂ = 6, x₁·x₂ = a. 36 − 2a = 26 ⇒ a = 5.',
      },
    },
  },
  {
    id: 'alg-3',
    topic: 'algebra',
    difficulty: 'easy',
    correctIndex: 1,
    text: {
      kaa: {
        prompt: '3^(2x − 1) = 27^(x − 2) kórsetkishli teńlemeni sheshiń.',
        options: ['x = 3', 'x = 5', 'x = 4', 'x = 2'],
        explanation: '27^(x − 2) = 3^(3x − 6). Tiykarları teń: 2x − 1 = 3x − 6 ⇒ x = 5.',
      },
      uz: {
        prompt: '3^(2x − 1) = 27^(x − 2) ko‘rsatkichli tenglamani yeching.',
        options: ['x = 3', 'x = 5', 'x = 4', 'x = 2'],
        explanation: '27^(x − 2) = 3^(3x − 6). Asoslar teng: 2x − 1 = 3x − 6 ⇒ x = 5.',
      },
      ru: {
        prompt: 'Решите показательное уравнение 3^(2x − 1) = 27^(x − 2).',
        options: ['x = 3', 'x = 5', 'x = 4', 'x = 2'],
        explanation: '27^(x − 2) = 3^(3x − 6). Приравниваем показатели: 2x − 1 = 3x − 6 ⇒ x = 5.',
      },
    },
  },
  {
    id: 'alg-4',
    topic: 'algebra',
    difficulty: 'hard',
    correctIndex: 1,
    text: {
      kaa: {
        prompt: '|2x − 5| ≤ 7 teńsizliktiń pútin sheshimleriniń qosındısın tabıń.',
        options: ['18', '20', '21', '15'],
        explanation: '−7 ≤ 2x − 5 ≤ 7 ⇒ −1 ≤ x ≤ 6. Pútin sheshimler qosındısı: −1 + 0 + 1 + 2 + 3 + 4 + 5 + 6 = 20.',
      },
      uz: {
        prompt: '|2x − 5| ≤ 7 tengsizlikning butun yechimlari yig‘indisini toping.',
        options: ['18', '20', '21', '15'],
        explanation: '−7 ≤ 2x − 5 ≤ 7 ⇒ −1 ≤ x ≤ 6. Butun yechimlar yig‘indisi: −1 + 0 + 1 + 2 + 3 + 4 + 5 + 6 = 20.',
      },
      ru: {
        prompt: 'Найдите сумму всех целых решений неравенства |2x − 5| ≤ 7.',
        options: ['18', '20', '21', '15'],
        explanation: '−7 ≤ 2x − 5 ≤ 7 ⇒ −1 ≤ x ≤ 6. Сумма целых решений: −1 + 0 + 1 + 2 + 3 + 4 + 5 + 6 = 20.',
      },
    },
  },
  {
    id: 'alg-5',
    topic: 'algebra',
    difficulty: 'medium',
    correctIndex: 1,
    text: {
      kaa: {
        prompt: 'Arifmetikalıq progressiyada a₁ = 4 hám d = 3 bolsa, dáslepki 10 aǵzasınıń qosındısı S₁₀ neshege teń?',
        options: ['165', '175', '185', '155'],
        explanation: 'S₁₀ = (2a₁ + 9d)/2 · 10 = (8 + 27) · 5 = 175.',
      },
      uz: {
        prompt: 'Arifmetik progressiyada a₁ = 4 va d = 3 bo‘lsa, dastlabki 10 ta had yig‘indisi S₁₀ nechaga teng?',
        options: ['165', '175', '185', '155'],
        explanation: 'S₁₀ = (2a₁ + 9d)/2 · 10 = (8 + 27) · 5 = 175.',
      },
      ru: {
        prompt: 'В арифметической прогрессии a₁ = 4 и d = 3. Найдите сумму первых 10 членов S₁₀.',
        options: ['165', '175', '185', '155'],
        explanation: 'S₁₀ = (2a₁ + 9d)/2 · 10 = (8 + 27) · 5 = 175.',
      },
    },
  },
  {
    id: 'alg-6',
    topic: 'algebra',
    difficulty: 'hard',
    correctIndex: 1,
    text: {
      kaa: {
        prompt: '√(x + 7) = x + 1 irracional teńlemeniń korenin tabıń.',
        options: ['x = −3 hám x = 2', 'x = 2', 'x = 3', 'x = 1'],
        explanation: 'x ≥ −1. x + 7 = x² + 2x + 1 ⇒ x² + x − 6 = 0 ⇒ x₁ = 2, x₂ = −3 (jaramsız). Juwap: x = 2.',
      },
      uz: {
        prompt: '√(x + 7) = x + 1 irratsional tenglamaning ildizini toping.',
        options: ['x = −3 va x = 2', 'x = 2', 'x = 3', 'x = 1'],
        explanation: 'x ≥ −1. x + 7 = x² + 2x + 1 ⇒ x² + x − 6 = 0 ⇒ x₁ = 2, x₂ = −3 (yaroqsiz). Javob: x = 2.',
      },
      ru: {
        prompt: 'Найдите корень иррационального уравнения √(x + 7) = x + 1.',
        options: ['x = −3 и x = 2', 'x = 2', 'x = 3', 'x = 1'],
        explanation: 'x ≥ −1. x + 7 = x² + 2x + 1 ⇒ x² + x − 6 = 0 ⇒ x₁ = 2, x₂ = −3 (посторонний). Ответ: x = 2.',
      },
    },
  },

  // --- ANALYSIS (6) ---
  {
    id: 'ana-1',
    topic: 'analysis',
    difficulty: 'medium',
    correctIndex: 0,
    text: {
      kaa: {
        prompt: 'f(x) = x³ − 3x² + 5 funkciyasınıń [−1; 3] kesindisindegi eń kishi mánisin tabıń.',
        options: ['1', '0', '5', '−1'],
        explanation: "f'(x) = 3x² − 6x = 0 ⇒ x = 0, 2. f(−1) = 1, f(0) = 5, f(2) = 1, f(3) = 5. Eń kishi mánis: 1.",
      },
      uz: {
        prompt: 'f(x) = x³ − 3x² + 5 funksiyaning [−1; 3] kesmadagi eng kichik qiymatini toping.',
        options: ['1', '0', '5', '−1'],
        explanation: "f'(x) = 3x² − 6x = 0 ⇒ x = 0, 2. f(−1) = 1, f(0) = 5, f(2) = 1, f(3) = 5. Eng kichik qiymat: 1.",
      },
      ru: {
        prompt: 'Найдите наименьшее значение функции f(x) = x³ − 3x² + 5 на отрезке [−1; 3].',
        options: ['1', '0', '5', '−1'],
        explanation: "f'(x) = 3x² − 6x = 0 ⇒ x = 0, 2. f(−1) = 1, f(0) = 5, f(2) = 1, f(3) = 5. Наименьшее: 1.",
      },
    },
  },
  {
    id: 'ana-2',
    topic: 'analysis',
    difficulty: 'medium',
    correctIndex: 1,
    text: {
      kaa: {
        prompt: '∫₀² (3x² + 2x) dx anıq integralınıń mánisin esaplań.',
        options: ['10', '12', '14', '8'],
        explanation: 'F(x) = x³ + x². F(2) − F(0) = (8 + 4) − 0 = 12.',
      },
      uz: {
        prompt: '∫₀² (3x² + 2x) dx aniq integral qiymatini hisoblang.',
        options: ['10', '12', '14', '8'],
        explanation: 'F(x) = x³ + x². F(2) − F(0) = (8 + 4) − 0 = 12.',
      },
      ru: {
        prompt: 'Вычислите определённый интеграл ∫₀² (3x² + 2x) dx.',
        options: ['10', '12', '14', '8'],
        explanation: 'Первообразная F(x) = x³ + x². F(2) − F(0) = (8 + 4) − 0 = 12.',
      },
    },
  },
  {
    id: 'ana-3',
    topic: 'analysis',
    difficulty: 'easy',
    correctIndex: 0,
    text: {
      kaa: {
        prompt: 'y = ln(2x − 6) funkciyasınıń anıqlanıw oblastın tabıń.',
        options: ['(3; +∞)', '[3; +∞)', '(−∞; 3)', '(0; +∞)'],
        explanation: '2x − 6 > 0 ⇒ x > 3, yaǵnıy (3; +∞).',
      },
      uz: {
        prompt: 'y = ln(2x − 6) funksiyaning aniqlanish sohasini toping.',
        options: ['(3; +∞)', '[3; +∞)', '(−∞; 3)', '(0; +∞)'],
        explanation: '2x − 6 > 0 ⇒ x > 3, ya’ni (3; +∞).',
      },
      ru: {
        prompt: 'Найдите область определения функции y = ln(2x − 6).',
        options: ['(3; +∞)', '[3; +∞)', '(−∞; 3)', '(0; +∞)'],
        explanation: 'Аргумент логарифма положителен: 2x − 6 > 0 ⇒ x > 3, то есть (3; +∞).',
      },
    },
  },
  {
    id: 'ana-4',
    topic: 'analysis',
    difficulty: 'hard',
    correctIndex: 1,
    text: {
      kaa: {
        prompt: 'y = x² − 4x + 5 parabolasına x₀ = 3 noqatında ótkerilgen urınbanıń múyeshlik koefficienti k neshege teń?',
        options: ['k = 1', 'k = 2', 'k = 3', 'k = −2'],
        explanation: "k = y'(x₀). y'(x) = 2x − 4 ⇒ k = 2·3 − 4 = 2.",
      },
      uz: {
        prompt: 'y = x² − 4x + 5 parabolaga x₀ = 3 nuqtada o‘tkazilgan urinmaning burchak koeffitsiyenti k nechaga teng?',
        options: ['k = 1', 'k = 2', 'k = 3', 'k = −2'],
        explanation: "k = y'(x₀). y'(x) = 2x − 4 ⇒ k = 2·3 − 4 = 2.",
      },
      ru: {
        prompt: 'Найдите угловой коэффициент k касательной к параболе y = x² − 4x + 5 в точке x₀ = 3.',
        options: ['k = 1', 'k = 2', 'k = 3', 'k = −2'],
        explanation: "k = y'(x₀). y'(x) = 2x − 4 ⇒ k = 2·3 − 4 = 2.",
      },
    },
  },
  {
    id: 'ana-5',
    topic: 'analysis',
    difficulty: 'medium',
    correctIndex: 1,
    text: {
      kaa: {
        prompt: 'lim(x→2) (x² − 4) / (x − 2) shegin (limitin) esaplań.',
        options: ['2', '4', '0', 'Shegi joq'],
        explanation: '(x² − 4)/(x − 2) = x + 2 (x ≠ 2). x → 2 bolǵanda 2 + 2 = 4.',
      },
      uz: {
        prompt: 'lim(x→2) (x² − 4) / (x − 2) limitni hisoblang.',
        options: ['2', '4', '0', 'Limit mavjud emas'],
        explanation: '(x² − 4)/(x − 2) = x + 2 (x ≠ 2). x → 2 bo‘lganda 2 + 2 = 4.',
      },
      ru: {
        prompt: 'Вычислите предел lim(x→2) (x² − 4) / (x − 2).',
        options: ['2', '4', '0', 'Предела нет'],
        explanation: '(x² − 4)/(x − 2) = x + 2 при x ≠ 2. При x → 2 получаем 2 + 2 = 4.',
      },
    },
  },
  {
    id: 'ana-6',
    topic: 'analysis',
    difficulty: 'hard',
    correctIndex: 1,
    text: {
      kaa: {
        prompt: "y = e^(2x) · x funkciyasınıń x = 0 noqatındaǵı tuwındısı y'(0) neshege teń?",
        options: ['0', '1', '2', 'e'],
        explanation: "y'(x) = e^(2x)(2x + 1). y'(0) = e⁰·(0 + 1) = 1.",
      },
      uz: {
        prompt: "y = e^(2x) · x funksiyaning x = 0 nuqtadagi hosilasi y'(0) nechaga teng?",
        options: ['0', '1', '2', 'e'],
        explanation: "y'(x) = e^(2x)(2x + 1). y'(0) = e⁰·(0 + 1) = 1.",
      },
      ru: {
        prompt: "Найдите значение производной функции y = e^(2x) · x в точке x = 0.",
        options: ['0', '1', '2', 'e'],
        explanation: "y'(x) = e^(2x)(2x + 1). Подставляем x = 0: y'(0) = 1.",
      },
    },
  },

  // --- GEOMETRY (6) ---
  {
    id: 'geo-1',
    topic: 'geometry',
    difficulty: 'easy',
    correctIndex: 0,
    text: {
      kaa: {
        prompt: 'Tárepleri 13 cm, 14 cm hám 15 cm bolǵan úshmúyeshliktiń maydanın tabıń.',
        options: ['84 cm²', '78 cm²', '91 cm²', '72 cm²'],
        explanation: 'p = 21. Geron formulası: S = √(21·8·7·6) = 84 cm².',
      },
      uz: {
        prompt: 'Tomonlari 13 sm, 14 sm va 15 sm bo‘lgan uchburchakning yuzini toping.',
        options: ['84 sm²', '78 sm²', '91 sm²', '72 sm²'],
        explanation: 'p = 21. Geron formulasi: S = √(21·8·7·6) = 84 sm².',
      },
      ru: {
        prompt: 'Найдите площадь треугольника со сторонами 13 см, 14 см и 15 см.',
        options: ['84 см²', '78 см²', '91 см²', '72 см²'],
        explanation: 'Полупериметр p = 21. По формуле Герона S = √(21·8·7·6) = 84 см².',
      },
    },
  },
  {
    id: 'geo-2',
    topic: 'geometry',
    difficulty: 'medium',
    correctIndex: 1,
    text: {
      kaa: {
        prompt: 'Radiusı R = 10 cm bolǵan sheńberge ishley sızılǵan 60° múyeshke qarsı xorda uzınlıǵın tabıń.',
        options: ['10 cm', '10√3 cm', '5√3 cm', '20 cm'],
        explanation: 'Sinuslar teoreması: a = 2R·sin 60° = 20·(√3/2) = 10√3 cm.',
      },
      uz: {
        prompt: 'Radiusi R = 10 sm bo‘lgan aylanaga ichki chizilgan 60° burchak qarshisidagi vatar uzunligini toping.',
        options: ['10 sm', '10√3 sm', '5√3 sm', '20 sm'],
        explanation: 'Sinuslar teoremasi: a = 2R·sin 60° = 20·(√3/2) = 10√3 sm.',
      },
      ru: {
        prompt: 'Найдите длину хорды окружности радиуса R = 10 см, стягивающей вписанный угол 60°.',
        options: ['10 см', '10√3 см', '5√3 см', '20 см'],
        explanation: 'По теореме синусов: a = 2R·sin 60° = 20·(√3/2) = 10√3 см.',
      },
    },
  },
  {
    id: 'geo-3',
    topic: 'geometry',
    difficulty: 'medium',
    correctIndex: 0,
    text: {
      kaa: {
        prompt: 'Teń qaptallı trapeciyanıń tiykarları 8 cm hám 18 cm, biyikligi 12 cm. Qaptal tárepin tabıń.',
        options: ['13 cm', '14 cm', '15 cm', '12.5 cm'],
        explanation: 'Proekciyası (18 − 8)/2 = 5 cm. Pifagor teoreması: c = √(12² + 5²) = 13 cm.',
      },
      uz: {
        prompt: 'Teng yonli trapetsiyaning asoslari 8 sm va 18 sm, balandligi 12 sm. Yon tomonini toping.',
        options: ['13 sm', '14 sm', '15 sm', '12.5 sm'],
        explanation: 'Proyeksiyasi (18 − 8)/2 = 5 sm. Pifagor teoremasi: c = √(12² + 5²) = 13 sm.',
      },
      ru: {
        prompt: 'Основания равнобедренной трапеции 8 см и 18 см, высота 12 см. Найдите боковую сторону.',
        options: ['13 см', '14 см', '15 см', '12.5 см'],
        explanation: 'Проекция боковой стороны (18 − 8)/2 = 5 см. По теореме Пифагора c = √(12² + 5²) = 13 см.',
      },
    },
  },
  {
    id: 'geo-4',
    topic: 'geometry',
    difficulty: 'hard',
    correctIndex: 3,
    text: {
      kaa: {
        prompt: 'a⃗ = (3; −4) hám b⃗ = (8; 6) vektorları arasındaǵı múyeshti tabıń.',
        options: ['30°', '45°', '60°', '90°'],
        explanation: 'Skalyar kóbeyme: 3·8 + (−4)·6 = 0 ⇒ vektorlar perpendikulyar, múyesh 90°.',
      },
      uz: {
        prompt: 'a⃗ = (3; −4) va b⃗ = (8; 6) vektorlar orasidagi burchakni toping.',
        options: ['30°', '45°', '60°', '90°'],
        explanation: 'Skalyar ko‘paytma: 3·8 + (−4)·6 = 0 ⇒ vektorlar perpendikulyar, burchak 90°.',
      },
      ru: {
        prompt: 'Найдите угол между векторами a⃗ = (3; −4) и b⃗ = (8; 6).',
        options: ['30°', '45°', '60°', '90°'],
        explanation: 'Скалярное произведение: 3·8 + (−4)·6 = 0 ⇒ векторы перпендикулярны, угол 90°.',
      },
    },
  },
  {
    id: 'geo-5',
    topic: 'geometry',
    difficulty: 'medium',
    correctIndex: 0,
    text: {
      kaa: {
        prompt: 'Rombtiń diagonalları 10 cm hám 24 cm. Onıń perimetrin tabıń.',
        options: ['52 cm', '48 cm', '60 cm', '56 cm'],
        explanation: 'Yarım diagonallar 5 hám 12 cm. Tárepi a = √(5² + 12²) = 13 cm. P = 4·13 = 52 cm.',
      },
      uz: {
        prompt: 'Rombning diagonallari 10 sm va 24 sm. Uning perimetrini toping.',
        options: ['52 sm', '48 sm', '60 sm', '56 sm'],
        explanation: 'Yarim diagonallar 5 va 12 sm. Tomoni a = √(5² + 12²) = 13 sm. P = 4·13 = 52 sm.',
      },
      ru: {
        prompt: 'Диагонали ромба равны 10 см и 24 см. Найдите его периметр.',
        options: ['52 см', '48 см', '60 см', '56 см'],
        explanation: 'Половины диагоналей 5 и 12 см. Сторона a = √(5² + 12²) = 13 см. P = 4·13 = 52 см.',
      },
    },
  },
  {
    id: 'geo-6',
    topic: 'geometry',
    difficulty: 'easy',
    correctIndex: 0,
    text: {
      kaa: {
        prompt: 'Tuwrı múyeshli úshmúyeshliktiń gipotenuzasına túsirilgen medianası 7.5 cm bolsa, gipotenuza uzınlıǵı neshe cm?',
        options: ['15 cm', '12 cm', '14 cm', '10 cm'],
        explanation: 'Mediana gipotenuzanıń yarımına teń: c = 2·7.5 = 15 cm.',
      },
      uz: {
        prompt: 'To‘g‘ri burchakli uchburchak gipotenuzasiga tushirilgan mediana 7.5 sm bo‘lsa, gipotenuza uzunligi necha sm?',
        options: ['15 sm', '12 sm', '14 sm', '10 sm'],
        explanation: 'Mediana gipotenuzaning yarmiga teng: c = 2·7.5 = 15 sm.',
      },
      ru: {
        prompt: 'Медиана, проведённая к гипотенузе прямоугольного треугольника, равна 7.5 см. Найдите гипотенузу.',
        options: ['15 см', '12 см', '14 см', '10 см'],
        explanation: 'Медиана равна половине гипотенузы: c = 2·7.5 = 15 см.',
      },
    },
  },

  // --- STEREOMETRY (5) ---
  {
    id: 'ste-1',
    topic: 'stereometry',
    difficulty: 'medium',
    correctIndex: 0,
    text: {
      kaa: {
        prompt: 'Kubtıń tolıq betiniń maydanı 150 cm² bolsa, onıń kólemin (V) tabıń.',
        options: ['125 cm³', '100 cm³', '216 cm³', '64 cm³'],
        explanation: '6a² = 150 ⇒ a = 5 cm. V = a³ = 125 cm³.',
      },
      uz: {
        prompt: 'Kubning to‘la sirti yuzi 150 sm² bo‘lsa, uning hajmini (V) toping.',
        options: ['125 sm³', '100 sm³', '216 sm³', '64 sm³'],
        explanation: '6a² = 150 ⇒ a = 5 sm. V = a³ = 125 sm³.',
      },
      ru: {
        prompt: 'Площадь полной поверхности куба равна 150 см². Найдите его объём.',
        options: ['125 см³', '100 см³', '216 см³', '64 см³'],
        explanation: '6a² = 150 ⇒ a = 5 см. V = a³ = 125 см³.',
      },
    },
  },
  {
    id: 'ste-2',
    topic: 'stereometry',
    difficulty: 'medium',
    correctIndex: 1,
    text: {
      kaa: {
        prompt: 'Konustıń tiykar radiusı R = 6 cm, biyikligi h = 8 cm. Qaptal betiniń maydanın tabıń.',
        options: ['48π cm²', '60π cm²', '80π cm²', '96π cm²'],
        explanation: 'l = √(6² + 8²) = 10 cm. S = πRl = 60π cm².',
      },
      uz: {
        prompt: 'Konus asosining radiusi R = 6 sm, balandligi h = 8 sm. Yon sirti yuzini toping.',
        options: ['48π sm²', '60π sm²', '80π sm²', '96π sm²'],
        explanation: 'l = √(6² + 8²) = 10 sm. S = πRl = 60π sm².',
      },
      ru: {
        prompt: 'Радиус основания конуса R = 6 см, высота h = 8 см. Найдите площадь боковой поверхности.',
        options: ['48π см²', '60π см²', '80π см²', '96π см²'],
        explanation: 'Образующая l = √(6² + 8²) = 10 см. S = πRl = 60π см².',
      },
    },
  },
  {
    id: 'ste-3',
    topic: 'stereometry',
    difficulty: 'hard',
    correctIndex: 0,
    text: {
      kaa: {
        prompt: 'Durıs tórtmúyeshli piramidanıń tiykar tárepi 6 cm, biyikligi 4 cm. Kólemin tabıń.',
        options: ['48 cm³', '72 cm³', '36 cm³', '96 cm³'],
        explanation: 'S = 6² = 36 cm². V = (1/3)·36·4 = 48 cm³.',
      },
      uz: {
        prompt: 'Muntazam to‘rtburchakli piramida asosining tomoni 6 sm, balandligi 4 sm. Hajmini toping.',
        options: ['48 sm³', '72 sm³', '36 sm³', '96 sm³'],
        explanation: 'S = 6² = 36 sm². V = (1/3)·36·4 = 48 sm³.',
      },
      ru: {
        prompt: 'Сторона основания правильной четырёхугольной пирамиды 6 см, высота 4 см. Найдите объём.',
        options: ['48 см³', '72 см³', '36 см³', '96 см³'],
        explanation: 'S = 6² = 36 см². V = (1/3)·36·4 = 48 см³.',
      },
    },
  },
  {
    id: 'ste-4',
    topic: 'stereometry',
    difficulty: 'easy',
    correctIndex: 3,
    text: {
      kaa: {
        prompt: 'Shardıń radiusı 2 ese arttırılsa, onıń kólemi neshe ese artadı?',
        options: ['2 ese', '4 ese', '6 ese', '8 ese'],
        explanation: 'V = (4/3)πR³ ⇒ (2R)³ = 8R³, yaǵnıy 8 ese artadı.',
      },
      uz: {
        prompt: 'Sharning radiusi 2 marta orttirilsa, uning hajmi necha marta ortadi?',
        options: ['2 marta', '4 marta', '6 marta', '8 marta'],
        explanation: 'V = (4/3)πR³ ⇒ (2R)³ = 8R³, ya’ni 8 marta ortadi.',
      },
      ru: {
        prompt: 'Во сколько раз увеличится объём шара, если его радиус увеличить в 2 раза?',
        options: ['В 2 раза', 'В 4 раза', 'В 6 раз', 'В 8 раз'],
        explanation: 'V = (4/3)πR³ ⇒ при 2R объём увеличивается в 2³ = 8 раз.',
      },
    },
  },
  {
    id: 'ste-5',
    topic: 'stereometry',
    difficulty: 'medium',
    correctIndex: 1,
    text: {
      kaa: {
        prompt: 'Cilindrdiń tiykar radiusı 4 cm hám biyikligi 5 cm bolsa, kólemin tabıń.',
        options: ['40π cm³', '80π cm³', '20π cm³', '60π cm³'],
        explanation: 'V = πR²h = π·16·5 = 80π cm³.',
      },
      uz: {
        prompt: 'Silindr asosining radiusi 4 sm va balandligi 5 sm bo‘lsa, hajmini toping.',
        options: ['40π sm³', '80π sm³', '20π sm³', '60π sm³'],
        explanation: 'V = πR²h = π·16·5 = 80π sm³.',
      },
      ru: {
        prompt: 'Радиус основания цилиндра 4 см, высота 5 см. Найдите его объём.',
        options: ['40π см³', '80π см³', '20π см³', '60π см³'],
        explanation: 'V = πR²h = π·16·5 = 80π см³.',
      },
    },
  },

  // --- TRIGONOMETRY (6) ---
  {
    id: 'tri-1',
    topic: 'trigonometry',
    difficulty: 'medium',
    correctIndex: 1,
    text: {
      kaa: {
        prompt: 'Eger sin α = 3/5 hám α ∈ (π/2; π) bolsa, cos α mánisin tabıń.',
        options: ['4/5', '−4/5', '−3/4', '3/4'],
        explanation: 'II sherekte cos α < 0. cos α = −√(1 − 9/25) = −4/5.',
      },
      uz: {
        prompt: 'Agar sin α = 3/5 va α ∈ (π/2; π) bo‘lsa, cos α qiymatini toping.',
        options: ['4/5', '−4/5', '−3/4', '3/4'],
        explanation: 'II chorakda cos α < 0. cos α = −√(1 − 9/25) = −4/5.',
      },
      ru: {
        prompt: 'Если sin α = 3/5 и α ∈ (π/2; π), найдите cos α.',
        options: ['4/5', '−4/5', '−3/4', '3/4'],
        explanation: 'Во II четверти cos α < 0. cos α = −√(1 − 9/25) = −4/5.',
      },
    },
  },
  {
    id: 'tri-2',
    topic: 'trigonometry',
    difficulty: 'easy',
    correctIndex: 1,
    text: {
      kaa: {
        prompt: 'sin²15° + cos²15° + tg 45° ańlatpasınıń mánisin tabıń.',
        options: ['1', '2', '3', '√2'],
        explanation: 'sin²15° + cos²15° = 1, tg 45° = 1 ⇒ 1 + 1 = 2.',
      },
      uz: {
        prompt: 'sin²15° + cos²15° + tg 45° ifodaning qiymatini toping.',
        options: ['1', '2', '3', '√2'],
        explanation: 'sin²15° + cos²15° = 1, tg 45° = 1 ⇒ 1 + 1 = 2.',
      },
      ru: {
        prompt: 'Найдите значение выражения sin²15° + cos²15° + tg 45°.',
        options: ['1', '2', '3', '√2'],
        explanation: 'sin²15° + cos²15° = 1 и tg 45° = 1 ⇒ 1 + 1 = 2.',
      },
    },
  },
  {
    id: 'tri-3',
    topic: 'trigonometry',
    difficulty: 'medium',
    correctIndex: 1,
    text: {
      kaa: {
        prompt: '2cos x − √3 = 0 teńlemeniń [0; 2π] kesindisindegi korenleriniń sanı neshew?',
        options: ['1', '2', '3', '4'],
        explanation: 'cos x = √3/2 ⇒ x₁ = π/6 hám x₂ = 11π/6. Jámi 2 koren.',
      },
      uz: {
        prompt: '2cos x − √3 = 0 tenglamaning [0; 2π] kesmadagi ildizlari soni nechta?',
        options: ['1', '2', '3', '4'],
        explanation: 'cos x = √3/2 ⇒ x₁ = π/6 va x₂ = 11π/6. Jami 2 ta ildiz.',
      },
      ru: {
        prompt: 'Сколько корней имеет уравнение 2cos x − √3 = 0 на отрезке [0; 2π]?',
        options: ['1', '2', '3', '4'],
        explanation: 'cos x = √3/2 ⇒ x₁ = π/6 и x₂ = 11π/6. Всего 2 корня.',
      },
    },
  },
  {
    id: 'tri-4',
    topic: 'trigonometry',
    difficulty: 'hard',
    correctIndex: 0,
    text: {
      kaa: {
        prompt: 'sin 2α / (1 + cos 2α) ańlatpasın ápiwayılastırıń.',
        options: ['tg α', 'ctg α', 'sin α', 'cos α'],
        explanation: '(2sin α cos α) / (2cos²α) = tg α.',
      },
      uz: {
        prompt: 'sin 2α / (1 + cos 2α) ifodani soddalashtiring.',
        options: ['tg α', 'ctg α', 'sin α', 'cos α'],
        explanation: '(2sin α cos α) / (2cos²α) = tg α.',
      },
      ru: {
        prompt: 'Упростите выражение sin 2α / (1 + cos 2α).',
        options: ['tg α', 'ctg α', 'sin α', 'cos α'],
        explanation: '(2sin α cos α) / (2cos²α) = tg α.',
      },
    },
  },
  {
    id: 'tri-5',
    topic: 'trigonometry',
    difficulty: 'medium',
    correctIndex: 0,
    text: {
      kaa: {
        prompt: 'y = 3sin(2x) − 1 funkciyasınıń mánisler oblastın tabıń.',
        options: ['[−4; 2]', '[−3; 3]', '[−2; 4]', '[−1; 3]'],
        explanation: '−1 ≤ sin(2x) ≤ 1 ⇒ −3 ≤ 3sin(2x) ≤ 3 ⇒ −4 ≤ y ≤ 2.',
      },
      uz: {
        prompt: 'y = 3sin(2x) − 1 funksiyaning qiymatlar sohasini toping.',
        options: ['[−4; 2]', '[−3; 3]', '[−2; 4]', '[−1; 3]'],
        explanation: '−1 ≤ sin(2x) ≤ 1 ⇒ −3 ≤ 3sin(2x) ≤ 3 ⇒ −4 ≤ y ≤ 2.',
      },
      ru: {
        prompt: 'Найдите множество значений функции y = 3sin(2x) − 1.',
        options: ['[−4; 2]', '[−3; 3]', '[−2; 4]', '[−1; 3]'],
        explanation: '−1 ≤ sin(2x) ≤ 1 ⇒ −3 ≤ 3sin(2x) ≤ 3 ⇒ −4 ≤ y ≤ 2.',
      },
    },
  },
  {
    id: 'tri-6',
    topic: 'trigonometry',
    difficulty: 'medium',
    correctIndex: 1,
    text: {
      kaa: {
        prompt: 'arcsin(1/2) + arccos(1/2) qosındısın esaplań.',
        options: ['π/3', 'π/2', '2π/3', 'π'],
        explanation: 'π/6 + π/3 = π/2.',
      },
      uz: {
        prompt: 'arcsin(1/2) + arccos(1/2) yig‘indisini hisoblang.',
        options: ['π/3', 'π/2', '2π/3', 'π'],
        explanation: 'π/6 + π/3 = π/2.',
      },
      ru: {
        prompt: 'Вычислите сумму arcsin(1/2) + arccos(1/2).',
        options: ['π/3', 'π/2', '2π/3', 'π'],
        explanation: 'π/6 + π/3 = π/2.',
      },
    },
  },

  // --- METHODOLOGY (6) ---
  {
    id: 'met-1',
    topic: 'methodology',
    difficulty: 'easy',
    correctIndex: 1,
    text: {
      kaa: {
        prompt: 'Blum taksonomiyası boyınsha "Qollanıw" basqıshına qaysı oqıw tapsırması sáykes keledi?',
        options: [
          'Pifagor teoremasınıń anıqlamasın yadtan aytıp beriw',
          'Berilgen ámeliy máseleni sheshiwde Pifagor teoremasın paydalanıw',
          'Teoremanıń jańa dálillew usılın oylap tabıw',
          'Eki túrli sheshim usılın salıstırıp bahalaw',
        ],
        explanation: 'Qollanıw basqıshında oqıwshı úyrengen teoremalardı jańa ámeliy jaǵdaylarda qollanadı.',
      },
      uz: {
        prompt: 'Blum taksonomiyasining "Qo‘llash" bosqichiga qaysi o‘quv topshirig‘i mos keladi?',
        options: [
          'Pifagor teoremasi ta’rifini yoddan aytib berish',
          'Berilgan amaliy masalani yechishda Pifagor teoremasidan foydalanish',
          'Teoremaning yangi isbot usulini o‘ylab topish',
          'Ikki xil yechim usulini solishtirib baholash',
        ],
        explanation: 'Qo‘llash bosqichida o‘quvchi o‘rgangan formulalarni yangi amaliy vaziyatlarda qo‘llaydi.',
      },
      ru: {
        prompt: 'Какое задание соответствует уровню «Применение» по таксономии Блума?',
        options: [
          'Воспроизвести формулировку теоремы Пифагора наизусть',
          'Использовать теорему Пифагора для решения практической задачи',
          'Придумать новый способ доказательства теоремы',
          'Сравнить и оценить два различных способа решения',
        ],
        explanation: 'На уровне применения ученик использует изученные правила и теоремы в практических задачах.',
      },
    },
  },
  {
    id: 'met-2',
    topic: 'methodology',
    difficulty: 'medium',
    correctIndex: 1,
    text: {
      kaa: {
        prompt: 'Matematika sabaǵında formativ (qáliplestiriwshi) bahalawdıń tiykarǵı maqseti ne?',
        options: [
          'Sherek juwmaǵında qatań baha qoyıw',
          'Oqıw procesinde kemshiliklerdi tez anıqlap, keri baylanıs beriw',
          'Tek eń kúshli oqıwshılardı tańlap alıw',
          'Sabaq waqtın qısqartıw',
        ],
        explanation: 'Formativ bahalaw sabaq barısında túsiniw dárejesin baqlap, derlik sol waqıtta keri baylanıs beredi.',
      },
      uz: {
        prompt: 'Matematika darsida formativ (shakllantiruvchi) baholashning asosiy maqsadi nima?',
        options: [
          'Chorak yakunida qat’iy baho qo‘yish',
          'O‘quv jarayonida kamchiliklarni tez aniqlab, qayta aloqa berish',
          'Faqat eng kuchli o‘quvchilarni saralash',
          'Dars vaqtini qisqartirish',
        ],
        explanation: 'Formativ baholash dars davomida o‘zlashtirishni kuzatib, o‘z vaqtida metodik qayta aloqa beradi.',
      },
      ru: {
        prompt: 'Какова основная цель формативного оценивания на уроке математики?',
        options: [
          'Выставление итоговой отметки за четверть',
          'Оперативное выявление пробелов и предоставление обратной связи в ходе обучения',
          'Отбор только самых сильных учащихся',
          'Сокращение длительности урока',
        ],
        explanation: 'Формативное оценивание отслеживает понимание в процессе урока и даёт своевременную обратную связь.',
      },
    },
  },
  {
    id: 'met-3',
    topic: 'methodology',
    difficulty: 'medium',
    correctIndex: 1,
    text: {
      kaa: {
        prompt: '"Skaffolding" (tayanısh kómek) usılı sabaqta qalay ámelge asırıladı?',
        options: [
          'Barlıq oqıwshılarǵa birdey olimpiada máselesin beriw',
          'Máseleni kishi basqıshlarǵa bólip, kórsetpelerdi áste-aqırın azaytıw',
          'Tayar juwaptı dárhal taxtaǵa jazıp beriw',
          'Sorawlarǵa ulıwma juwap bermew',
        ],
        explanation: 'Skaffolding — oqıwshı óz betinshe sheshiw kónlikpesin iyelegenge shekem basqıshpa-basqısh tayanısh beriw.',
      },
      uz: {
        prompt: '"Skaffolding" (tayanch yordam) usuli darsda qanday amalga oshiriladi?',
        options: [
          'Barcha o‘quvchilarga bir xil olimpiada masalasini berish',
          'Masalani kichik bosqichlarga bo‘lib, ko‘rsatmalarni asta-sekin kamaytirish',
          'Tayyor javobni darhol doskaga yozib berish',
          'Savollarga umuman javob bermaslik',
        ],
        explanation: 'Skaffolding — o‘quvchi mustaqil yechish ko‘nikmasini egallaguncha bosqichma-bosqich yordam berish.',
      },
      ru: {
        prompt: 'Как реализуется метод скаффолдинга (опорной поддержки) на уроке?',
        options: [
          'Выдачей всем ученикам одинаковых олимпиадных задач',
          'Разбиением задачи на шаги с постепенным уменьшением подсказок',
          'Записью готового ответа на доске сразу в начале урока',
          'Полным отказом от ответов на вопросы учеников',
        ],
        explanation: 'Скаффолдинг предполагает пошаговую поддержку, которая постепенно снимается по мере роста самостоятельности.',
      },
    },
  },
  {
    id: 'met-4',
    topic: 'methodology',
    difficulty: 'medium',
    correctIndex: 1,
    text: {
      kaa: {
        prompt: 'PISA matematika sawatlılıǵı tapsırmalarınıń tiykarǵı ózgesheligi nede?',
        options: [
          'Tek formulalardı yadlawdı tekseredi',
          'Real turmıslıq kontekstte matematikalıq modellestiriw hám logikalıq pikirlewdi bahalaydı',
          'Kalkulyatordan paydalanıwdı qadaǵan etedi',
          'Tek stereometriya bóliminen ibarat',
        ],
        explanation: 'PISA tapsırmaları turmıslıq jaǵdaylardı matematikalıq tilge awdarıp sheshiwge baǵdarlanǵan.',
      },
      uz: {
        prompt: 'PISA matematika savodxonligi topshiriqlarining asosiy xususiyati nimada?',
        options: [
          'Faqat formulalarni yodlashni tekshiradi',
          'Real hayotiy kontekstda matematik modellashtirish va mantiqiy fikrlashni baholaydi',
          'Kalkulyatordan foydalanishni taqiqlaydi',
          'Faqat stereometriya bo‘limidan iborat',
        ],
        explanation: 'PISA topshiriqlari hayotiy vaziyatlarni matematik modelga o‘tkazib yechishga yo‘naltirilgan.',
      },
      ru: {
        prompt: 'В чём главная особенность заданий математической грамотности PISA?',
        options: [
          'Проверка исключительно заучивания формул',
          'Оценка математического моделирования и логики в реальных жизненных контекстах',
          'Запрет на использование калькулятора',
          'Охват только раздела стереометрии',
        ],
        explanation: 'Задания PISA направлены на перевод реальных жизненных ситуаций на язык математики и интерпретацию результата.',
      },
    },
  },
  {
    id: 'met-5',
    topic: 'methodology',
    difficulty: 'easy',
    correctIndex: 0,
    text: {
      kaa: {
        prompt: 'Differencial (túrli dárejeli) oqıtıw principiniń tiykarı nede?',
        options: [
          'Hár bir oqıwshınıń tayarlıq dárejesine sáykes tapsırma hám pát tańlaw',
          'Barlıq klassqa bir ǵana qıyınlıqtaǵı test beriw',
          'Sabaqtı tek lekciya formasında ótiw',
          'Úy tapsırmasın ulıwma bermeslik',
        ],
        explanation: 'Differencial oqıtıw oqıwshılardıń bilim dárejesine qaray tapsırmalardı beyimlestiriwdi názerde tutadı.',
      },
      uz: {
        prompt: 'Differensial (tabaqalashtirilgan) o‘qitish tamoyilining asosi nimada?',
        options: [
          'Har bir o‘quvchining tayyorgarlik darajasiga mos topshiriq va sur’at tanlash',
          'Butun sinfga faqat bir xil qiyinlikdagi test berish',
          'Darsni faqat ma’ruza shaklida o‘tish',
          'Uy vazifasini umuman bermaslik',
        ],
        explanation: 'Differensial o‘qitish topshiriqlarni o‘quvchilarning bilim darajasiga moslashtirishni nazarda tutadi.',
      },
      ru: {
        prompt: 'В чём состоит принцип дифференцированного обучения?',
        options: [
          'Подбор заданий и темпа в соответствии с уровнем подготовки каждого ученика',
          'Выдача всему классу теста только одного уровня сложности',
          'Проведение урока исключительно в формате лекции',
          'Полный отказ от домашних заданий',
        ],
        explanation: 'Дифференцированное обучение адаптирует сложность и темп работы под индивидуальные возможности учеников.',
      },
    },
  },
  {
    id: 'met-6',
    topic: 'methodology',
    difficulty: 'hard',
    correctIndex: 1,
    text: {
      kaa: {
        prompt: 'Atestaciya diagnostikasında "qáteler analizi" metodı muǵallimge qanday payda beredi?',
        options: [
          'Tek ulıwma balldı esaplap shıǵadı',
          'Sistemalı qaytalanatuǵın konceptual qátelerdi anıqlap, maqsetli qaytaw jobalawǵa járdem beredi',
          'Test waqtın 2 esege arttıradı',
          'Tek pedagogika bólimine qollanıladı',
        ],
        explanation: 'Qáteler analizi qaysı tema hám túsinikte turaqlı qáte ketip atırǵanın kórsetip beredi.',
      },
      uz: {
        prompt: 'Attestatsiya diagnostikasida "xatolar tahlili" metodi o‘qituvchiga qanday foyda beradi?',
        options: [
          'Faqat umumiy ballni hisoblab chiqadi',
          'Tizimli takrorlanadigan konseptual xatolarni aniqlab, maqsadli takrorlashni rejalashtiradi',
          'Test vaqtini 2 barobar oshiradi',
          'Faqat pedagogika bo‘limiga qo‘llaniladi',
        ],
        explanation: 'Xatolar tahlili qaysi mavzu va tushunchada barqaror xato ketayotganini aniq ko‘rsatadi.',
      },
      ru: {
        prompt: 'Какую пользу даёт метод «анализа ошибок» при диагностике к аттестации?',
        options: [
          'Подсчитывает только общий балл',
          'Выявляет системные концептуальные пробелы для адресного повторения',
          'Увеличивает время теста в 2 раза',
          'Применяется только к разделу педагогики',
        ],
        explanation: 'Анализ ошибок показывает конкретные темы и понятия, в которых возникают повторяющиеся ошибки.',
      },
    },
  },
];

export function getMathQuestionBank(lang: AppLanguage = 'kaa'): MathQuestion[] {
  return TRILINGUAL_BANK.map((q) => ({
    id: q.id,
    topic: q.topic,
    difficulty: q.difficulty,
    correctIndex: q.correctIndex,
    prompt: q.text[lang].prompt,
    options: q.text[lang].options,
    explanation: q.text[lang].explanation,
  }));
}

/** Where each question belongs in the 2026 specification; not yet checked by the methodist. */
const SPEC_PLACE: Record<string, [SectionId, CognitiveLevel]> = {
  'alg-1': ['equations', 'apply'],
  'alg-2': ['equations', 'apply'],
  'alg-3': ['equations', 'apply'],
  'alg-4': ['equations', 'apply'],
  'alg-5': ['progressions', 'apply'],
  'alg-6': ['equations', 'apply'],
  'ana-1': ['analysis', 'apply'],
  'ana-2': ['analysis', 'apply'],
  'ana-3': ['analysis', 'apply'],
  'ana-4': ['analysis', 'apply'],
  'ana-5': ['analysis', 'apply'],
  'ana-6': ['analysis', 'apply'],
  'geo-1': ['planimetry', 'apply'],
  'geo-2': ['planimetry', 'apply'],
  'geo-3': ['planimetry', 'apply'],
  'geo-4': ['stereometry', 'apply'],
  'geo-5': ['planimetry', 'apply'],
  'geo-6': ['planimetry', 'apply'],
  'ste-1': ['stereometry', 'apply'],
  'ste-2': ['stereometry', 'apply'],
  'ste-3': ['stereometry', 'apply'],
  'ste-4': ['stereometry', 'apply'],
  'ste-5': ['stereometry', 'apply'],
  'tri-1': ['expressions', 'apply'],
  'tri-2': ['expressions', 'apply'],
  'tri-3': ['equations', 'apply'],
  'tri-4': ['expressions', 'apply'],
  'tri-5': ['analysis', 'apply'],
  'tri-6': ['expressions', 'apply'],
  'met-1': ['pedagogy', 'know'],
  'met-2': ['method', 'know'],
  'met-3': ['pedagogy', 'know'],
  'met-4': ['method', 'know'],
  'met-5': ['pedagogy', 'know'],
  'met-6': ['method', 'know'],
};

/** The specification section of one of these questions. */
export function starterSection(id: string): SectionId {
  return SPEC_PLACE[id][0];
}

/** The same questions as a practice bank, for the step-by-step tasks. */
export function getStarterPracticeBank(): QuestionBank {
  const perLang = (pick: (text: LocalizedQuestionText) => string, q: TrilingualQuestion): Localized => ({
    kaa: pick(q.text.kaa),
    uz: pick(q.text.uz),
    ru: pick(q.text.ru),
  });
  return {
    id: 'starter-practice',
    spec: 'matematika-2026',
    title: { kaa: 'Dáslepki sorawlar', uz: 'Dastlabki savollar', ru: 'Начальные вопросы' },
    use: 'practice',
    status: 'draft',
    questions: TRILINGUAL_BANK.map((q) => {
      const [section, level] = SPEC_PLACE[q.id];
      const options = [0, 1, 2, 3].map((index) => perLang((text) => text.options[index], q));
      return {
        id: q.id,
        section,
        level,
        difficulty: q.difficulty,
        type: 'Y1',
        prompt: perLang((text) => text.prompt, q),
        correct: options[q.correctIndex],
        wrong: options.filter((_, index) => index !== q.correctIndex),
        solution: perLang((text) => text.explanation, q),
      };
    }),
  };
}

export const MATH_QUESTION_BANK: MathQuestion[] = getMathQuestionBank('kaa');

const BUILTIN_META: Record<
  AppLanguage,
  {
    dailyTitle: string;
    dailyDesc: string;
    weeklyTitle: string;
    weeklyDesc: string;
    fullTitle: string;
    fullDesc: string;
    algTitle: string;
    algDesc: string;
    anaTitle: string;
    anaDesc: string;
    geoTitle: string;
    geoDesc: string;
    triTitle: string;
    triDesc: string;
    metTitle: string;
    metDesc: string;
  }
> = {
  kaa: {
    dailyTitle: 'Kúnlik ekspress-shınıǵıw (6 soraw)',
    dailyDesc: 'Hár bir tiykarǵı bólimnen 1 sorawdan ibarat tez kúnlik qaytaw testi.',
    weeklyTitle: 'Háptelik baqlaw testi (12 soraw)',
    weeklyDesc: 'Algebra, analiz, geometriya, trigonometriya hám metodika boyınsha háptelik progres testi.',
    fullTitle: 'Tolıq atestaciya sınaw testi (24 soraw)',
    fullDesc: 'Real atestaciya formatına jaqınlastırılǵan keń qamrawlı 24 sorawlıq sınaw.',
    algTitle: 'Algebra hám teńlemeler — maqsetli shınıǵıw',
    algDesc: 'Logarifmlik, kórsetkishli, irracional teńlemeler hám progressiyalar.',
    anaTitle: 'Funkciyalar, tuwındı hám integral',
    anaDesc: 'Ekstremumlar, urınba, limitler hám anıq integral boyınsha tayarlıq.',
    geoTitle: 'Planimetriya hám stereometriya bloki',
    geoDesc: 'Úshmúyeshlik, trapeciya, vektorlar, konus hám piramida esapları.',
    triTitle: 'Trigonometriya — tez qaytaw',
    triDesc: 'Trigonometriyalıq teńlemeler, qos múyesh hám keri funkciyalar.',
    metTitle: 'Pedagogika hám matematika metodikası',
    metDesc: 'Blum taksonomiyası, PISA, formativ bahalaw hám qáteler analizi.',
  },
  uz: {
    dailyTitle: 'Kunlik ekspress-mashq (6 savol)',
    dailyDesc: 'Har bir asosiy bo‘limdan 1 tadan savoldan iborat tezkor kunlik takrorlash testi.',
    weeklyTitle: 'Haftalik nazorat testi (12 savol)',
    weeklyDesc: 'Algebra, tahlil, geometriya, trigonometriya va metodika bo‘yicha haftalik progress testi.',
    fullTitle: 'To‘liq attestatsiya sinov testi (24 savol)',
    fullDesc: 'Real attestatsiya formatiga yaqinlashtirilgan keng qamrovli 24 savollik sinov.',
    algTitle: 'Algebra va tenglamalar — maqsadli mashq',
    algDesc: 'Logarifmik, ko‘rsatkichli, irratsional tenglamalar va progressiyalar.',
    anaTitle: 'Funksiyalar, hosila va integral',
    anaDesc: 'Ekstremumlar, urinma, limitlar va aniq integral bo‘yicha tayyorgarlik.',
    geoTitle: 'Planimetriya va stereometriya bloki',
    geoDesc: 'Uchburchak, trapetsiya, vektorlar, konus va piramida masalalari.',
    triTitle: 'Trigonometriya — tezkor takrorlash',
    triDesc: 'Trigonometrik tenglamalar, qo‘sh burchak va teskari funksiyalar.',
    metTitle: 'Pedagogika va matematika metodikasi',
    metDesc: 'Blum taksonomiyasi, PISA, formativ baholash va xatolar tahlili.',
  },
  ru: {
    dailyTitle: 'Ежедневный экспресс-тренажёр (6 вопр.)',
    dailyDesc: 'Быстрое ежедневное повторение: по 1 задаче из каждого основного раздела.',
    weeklyTitle: 'Еженедельный контрольный тест (12 вопр.)',
    weeklyDesc: 'Проверка недельного прогресса по алгебре, анализу, геометрии, тригонометрии и методике.',
    fullTitle: 'Полный пробный тест аттестации (24 вопр.)',
    fullDesc: 'Комплексный пробный экзамен на 24 вопроса, приближенный к формату аттестации.',
    algTitle: 'Алгебра и уравнения — адресная практика',
    algDesc: 'Логарифмические, показательные, иррациональные уравнения и прогрессии.',
    anaTitle: 'Функции, производная и интеграл',
    anaDesc: 'Подготовка по экстремумам, касательной, пределам и определённому интегралу.',
    geoTitle: 'Блок планиметрии и стереометрии',
    geoDesc: 'Задачи на треугольники, трапеции, векторы, конус и пирамиду.',
    triTitle: 'Тригонометрия — быстрое повторение',
    triDesc: 'Тригонометрические уравнения, двойной угол и обратные функции.',
    metTitle: 'Педагогика и методика математики',
    metDesc: 'Таксономия Блума, PISA, формативное оценивание и анализ ошибок.',
  },
};

export function getBuiltInTests(lang: AppLanguage = 'kaa'): CustomTest[] {
  const bank = getMathQuestionBank(lang);
  const m = BUILTIN_META[lang];
  return [
    {
      id: 'builtin-daily-5',
      title: m.dailyTitle,
      description: m.dailyDesc,
      topic: 'all',
      cadence: 'daily',
      durationMin: 10,
      questions: [bank[0], bank[6], bank[12], bank[18], bank[23], bank[29]],
      authorId: 'system',
      cohortGroup: 'math-25',
      isBuiltIn: true,
    },
    {
      id: 'builtin-weekly-12',
      title: m.weeklyTitle,
      description: m.weeklyDesc,
      topic: 'all',
      cadence: 'weekly',
      durationMin: 20,
      questions: [
        bank[1],
        bank[3],
        bank[7],
        bank[9],
        bank[13],
        bank[15],
        bank[19],
        bank[20],
        bank[24],
        bank[26],
        bank[30],
        bank[32],
      ],
      authorId: 'system',
      cohortGroup: 'math-25',
      isBuiltIn: true,
    },
    {
      id: 'builtin-full-24',
      title: m.fullTitle,
      description: m.fullDesc,
      topic: 'all',
      cadence: 'full',
      durationMin: 40,
      questions: [
        ...bank.slice(0, 4),
        ...bank.slice(6, 10),
        ...bank.slice(12, 16),
        ...bank.slice(18, 22),
        ...bank.slice(23, 27),
        ...bank.slice(29, 33),
      ],
      authorId: 'system',
      cohortGroup: 'math-25',
      isBuiltIn: true,
    },
    {
      id: 'builtin-topic-algebra',
      title: m.algTitle,
      description: m.algDesc,
      topic: 'algebra',
      cadence: 'daily',
      durationMin: 12,
      questions: bank.filter((q) => q.topic === 'algebra'),
      authorId: 'system',
      cohortGroup: 'math-25',
      isBuiltIn: true,
    },
    {
      id: 'builtin-topic-analysis',
      title: m.anaTitle,
      description: m.anaDesc,
      topic: 'analysis',
      cadence: 'daily',
      durationMin: 12,
      questions: bank.filter((q) => q.topic === 'analysis'),
      authorId: 'system',
      cohortGroup: 'math-25',
      isBuiltIn: true,
    },
    {
      id: 'builtin-topic-geometry',
      title: m.geoTitle,
      description: m.geoDesc,
      topic: 'geometry',
      cadence: 'weekly',
      durationMin: 18,
      questions: [
        ...bank.filter((q) => q.topic === 'geometry'),
        ...bank.filter((q) => q.topic === 'stereometry').slice(0, 4),
      ],
      authorId: 'system',
      cohortGroup: 'math-25',
      isBuiltIn: true,
    },
    {
      id: 'builtin-topic-trigonometry',
      title: m.triTitle,
      description: m.triDesc,
      topic: 'trigonometry',
      cadence: 'daily',
      durationMin: 12,
      questions: bank.filter((q) => q.topic === 'trigonometry'),
      authorId: 'system',
      cohortGroup: 'math-25',
      isBuiltIn: true,
    },
    {
      id: 'builtin-topic-methodology',
      title: m.metTitle,
      description: m.metDesc,
      topic: 'methodology',
      cadence: 'daily',
      durationMin: 10,
      questions: bank.filter((q) => q.topic === 'methodology'),
      authorId: 'system',
      cohortGroup: 'math-25',
      isBuiltIn: true,
    },
  ];
}

/** Texts of the pages where admins manage tests and questions, and of scheduled tests. */
export interface ManageTexts {
  opensAtLabel: string;
  closesAtLabel: string;
  scheduleHint: string;
  contestHint: string;
  errSchedule: string;
  errClosed: string;
  errPermission: string;
  errSave: string;
  errLoad: string;
  editTestTitle: string;
  saveTestBtn: string;
  savedOk: string;
  editBtn: string;
  deleteBtn: string;
  restoreBtn: string;
  cancelBtn: string;
  confirmDelete: string;
  confirmYes: string;
  chosenTitle: (count: number, max: number) => string;
  removeBtn: string;
  saveQuestionBtn: string;
  testsTitle: (count: number) => string;
  manageBtn: string;
  newTestBtn: string;
  moveUp: string;
  moveDown: string;
  typeAria: string;
  noneOfType: string;
  orderHint: string;
  ownSource: string;
  deletedTitle: string;
  opens: (when: string) => string;
  closes: (when: string) => string;
  closed: (when: string) => string;
  upcomingBtn: string;
  closedBtn: string;
  startErrors: Record<'upcoming' | 'closed' | 'load', string>;
  submitError: string;
  questionsTitle: string;
  questionsDesc: string;
  placeLabel: string;
  places: Record<'practice' | 'diagnostic' | 'tests', string>;
  diagnosticHint: string;
  sectionLabel: string;
  searchLabel: string;
  notFound: string;
  editedTag: string;
  deletedTag: string;
  deleteTaskBtn: string;
  restoreTaskBtn: string;
  originalBtn: string;
  langNote: string;
  langNames: Record<'kaa' | 'uz' | 'ru', string>;
  promptField: string;
  correctField: string;
  wrongField: (n: number) => string;
  leftField: (n: number) => string;
  rightField: (n: number) => string;
  extraField: (n: number) => string;
  stepField: (n: number) => string;
  solutionField: string;
  showSteps: string;
  errQuestion: string;
  moreBtn: (left: number) => string;
  bankPrivate: string;
  bankDenied: string;
  bankEmpty: string;
  bankAddBtn: string;
  bankAdding: string;
  bankAdded: (count: number) => string;
  bankFileError: string;
}

export const MANAGE_TEXTS: Record<'kaa' | 'uz' | 'ru', ManageTexts> = {
  kaa: {
    opensAtLabel: 'Ashılatuǵın sáne hám waqıt',
    closesAtLabel: 'Jabılatuǵın sáne hám waqıt',
    scheduleHint: 'Tashkent waqtı. Bos qalsa, test birden ashıladı hám jabılmaydı. Ashılatuǵın waqıt qoyılsa, muǵallimler testti aldınnan kóredi, al sorawların tek sol waqıtta ala aladı.',
    contestHint: 'Tayar bazadaǵı sorawlardıń bir bólegi saytta burın ashıq bolǵan. Jarıs ushın jańa sorawlar qosqan maqul.',
    errSchedule: 'Jabılatuǵın waqıt ashılatuǵın waqıttan keyin bolıwı kerek.',
    errClosed: 'Jabılatuǵın waqıt ótip ketken. Keyingi waqıttı qoyıń.',
    errPermission: 'Saqlanbadı: baza ruqsat bermedi. Firebase qaǵıydaların jańalaw kerek bolıwı múmkin.',
    errSave: 'Saqlanbadı. Internetti tekserip, qayta basıń.',
    errLoad: 'Sorawlardı júklew múmkin bolmadı. Qayta basıń.',
    editTestTitle: 'Testti ózgertiw',
    saveTestBtn: 'Ózgerislerdi saqlaw',
    savedOk: 'Ózgerisler saqlandı.',
    editBtn: 'Ózgertiw',
    deleteBtn: 'Óshiriw',
    restoreBtn: 'Qaytarıw',
    cancelBtn: 'Biykarlaw',
    confirmDelete: 'Óshirilsin be?',
    confirmYes: 'Awa, óshiriw',
    chosenTitle: (count, max) => `Testtegi sorawlar: ${count}/${max}`,
    removeBtn: 'Testten alıp taslaw',
    saveQuestionBtn: 'Sorawdı saqlaw',
    testsTitle: (count) => `Barlıq testler (${count})`,
    manageBtn: 'Testlerdi basqarıw',
    newTestBtn: 'Jańa test',
    moveUp: 'Joqarı jılıstırıw',
    moveDown: 'Tómen jılıstırıw',
    typeAria: 'Testtiń túri',
    noneOfType: 'Bul túrde test joq.',
    orderHint: 'Muǵallimler testlerdi usı tártipte kóredi: birinshi kúnlik hám birinshi háptelik test bas betke shıǵadı. Ele ashılmaǵanları ashılıw waqtı boyınsha turadı.',
    ownSource: 'Sayttıń óz testi',
    deletedTitle: 'Óshirilgen testler',
    opens: (when) => `Ashıladı: ${when} (Tashkent waqtı)`,
    closes: (when) => `${when} ge shekem ashıq (Tashkent waqtı)`,
    closed: (when) => `Juwmaqlandı: ${when} (Tashkent waqtı)`,
    upcomingBtn: 'Ele ashılmaǵan',
    closedBtn: 'Juwmaqlanǵan',
    startErrors: {
      upcoming: 'Bul test ele ashılmaǵan.',
      closed: 'Bul testtiń waqtı ótip ketken.',
      load: 'Testti ashıw múmkin bolmadı. Internetti tekserip, qayta basıń.',
    },
    submitError: 'Nátiyje saqlanbadı. Internetti tekserip, «Testti juwmaqlaw» túymesin qayta basıń.',
    questionsTitle: 'Barlıq sorawlar hám tapsırmalar',
    questionsDesc: 'Platformanıń óz sorawların ózgertiw hám óshiriw. Óshirilgenin qálegen waqıtta qaytarıwǵa boladı.',
    placeLabel: 'Qay jerdegi sorawlar',
    places: {
      practice: 'Izbe-iz tapsırmalar',
      diagnostic: 'Diagnostika testi',
      tests: 'Test dúziw bazası',
    },
    diagnosticHint: 'Diagnostika sorawı óshirilse, sol bólimnen soraw kemeyedi.',
    sectionLabel: 'Bólim',
    searchLabel: 'Barlıq bólimlerden izlew',
    notFound: 'Soraw tabılmadı.',
    editedTag: 'Ózgertilgen',
    deletedTag: 'Óshirilgen',
    deleteTaskBtn: 'Tapsırmanı óshiriw',
    restoreTaskBtn: 'Tapsırmanı qaytarıw',
    originalBtn: 'Dáslepki túrine qaytarıw',
    langNote: 'Hár til bólek ózgertiledi: birewin ózgertseńiz, qalǵanların da kórip shıǵıń.',
    langNames: { kaa: 'Qaraqalpaqsha', uz: 'Ózbekshe', ru: 'Russha' },
    promptField: 'Soraw teksti',
    correctField: 'Durıs juwap',
    wrongField: (n) => `Nadurıs juwap ${n}`,
    leftField: (n) => `${n}-jup, shep tárepi`,
    rightField: (n) => `${n}-jup, oń tárepi`,
    extraField: (n) => `Artıqsha variant ${n}`,
    stepField: (n) => `${n}-qádem`,
    solutionField: 'Sheshimi',
    showSteps: 'Qádemlep sheshimdi de kórsetiw (soraw mánisi ózgerse, belgini alıp taslań)',
    errQuestion: 'Barlıq tillerde barlıq maydanlardı toltırıń. Juwap variantları birdey bolmawı kerek.',
    moreBtn: (left) => `Jáne kórsetiw (${left})`,
    bankPrivate: 'Bul bazanı tek adminler kóredi. Muǵallimler onnan tek járiyalanǵan testke kirgen sorawlardı kóredi.',
    bankDenied: 'Baza ashılmadı: Firebase qaǵıydaların jańalaw kerek.',
    bankEmpty: 'Baza ele bos. Sorawlar faylın júkleń.',
    bankAddBtn: 'Fayldan soraw qosıw',
    bankAdding: 'Júklenip atır...',
    bankAdded: (count) => `Bazaǵa júklendi: ${count} soraw.`,
    bankFileError: 'Bul fayl sáykes kelmeydi. Baza ushın tayarlanǵan .json fayldı tańlań.',
  },
  uz: {
    opensAtLabel: 'Ochiladigan sana va vaqt',
    closesAtLabel: 'Yopiladigan sana va vaqt',
    scheduleHint: 'Toshkent vaqti. Bo‘sh qolsa, test darhol ochiladi va yopilmaydi. Ochiladigan vaqt qo‘yilsa, o‘qituvchilar testni oldindan ko‘radi, savollarini esa faqat o‘sha vaqtda oladi.',
    contestHint: 'Tayyor bazadagi savollarning bir qismi saytda ilgari ochiq bo‘lgan. Musobaqa uchun yangi savollar qo‘shgan ma’qul.',
    errSchedule: 'Yopiladigan vaqt ochiladigan vaqtdan keyin bo‘lishi kerak.',
    errClosed: 'Yopiladigan vaqt o‘tib ketgan. Keyingi vaqtni qo‘ying.',
    errPermission: 'Saqlanmadi: baza ruxsat bermadi. Firebase qoidalarini yangilash kerak bo‘lishi mumkin.',
    errSave: 'Saqlanmadi. Internetni tekshirib, qayta bosing.',
    errLoad: 'Savollarni yuklab bo‘lmadi. Qayta bosing.',
    editTestTitle: 'Testni o‘zgartirish',
    saveTestBtn: 'O‘zgarishlarni saqlash',
    savedOk: 'O‘zgarishlar saqlandi.',
    editBtn: 'O‘zgartirish',
    deleteBtn: 'O‘chirish',
    restoreBtn: 'Qaytarish',
    cancelBtn: 'Bekor qilish',
    confirmDelete: 'O‘chirilsinmi?',
    confirmYes: 'Ha, o‘chirish',
    chosenTitle: (count, max) => `Testdagi savollar: ${count}/${max}`,
    removeBtn: 'Testdan olib tashlash',
    saveQuestionBtn: 'Savolni saqlash',
    testsTitle: (count) => `Barcha testlar (${count})`,
    manageBtn: 'Testlarni boshqarish',
    newTestBtn: 'Yangi test',
    moveUp: 'Yuqoriga surish',
    moveDown: 'Pastga surish',
    typeAria: 'Test turi',
    noneOfType: 'Bu turda test yo‘q.',
    orderHint: 'O‘qituvchilar testlarni shu tartibda ko‘radi: birinchi kunlik va birinchi haftalik test bosh sahifaga chiqadi. Hali ochilmaganlari ochilish vaqti bo‘yicha turadi.',
    ownSource: 'Saytning o‘z testi',
    deletedTitle: 'O‘chirilgan testlar',
    opens: (when) => `Ochiladi: ${when} (Toshkent vaqti)`,
    closes: (when) => `${when} gacha ochiq (Toshkent vaqti)`,
    closed: (when) => `Yakunlandi: ${when} (Toshkent vaqti)`,
    upcomingBtn: 'Hali ochilmagan',
    closedBtn: 'Yakunlangan',
    startErrors: {
      upcoming: 'Bu test hali ochilmagan.',
      closed: 'Bu testning vaqti o‘tib ketgan.',
      load: 'Testni ochib bo‘lmadi. Internetni tekshirib, qayta bosing.',
    },
    submitError: 'Natija saqlanmadi. Internetni tekshirib, testni yakunlash tugmasini qayta bosing.',
    questionsTitle: 'Barcha savollar va topshiriqlar',
    questionsDesc: 'Platformaning o‘z savollarini o‘zgartirish va o‘chirish. O‘chirilganini istalgan vaqtda qaytarish mumkin.',
    placeLabel: 'Qayerdagi savollar',
    places: {
      practice: 'Ketma-ket topshiriqlar',
      diagnostic: 'Diagnostika testi',
      tests: 'Test tuzish bazasi',
    },
    diagnosticHint: 'Diagnostika savoli o‘chirilsa, o‘sha bo‘limdan savol kamayadi.',
    sectionLabel: 'Bo‘lim',
    searchLabel: 'Barcha bo‘limlardan qidirish',
    notFound: 'Savol topilmadi.',
    editedTag: 'O‘zgartirilgan',
    deletedTag: 'O‘chirilgan',
    deleteTaskBtn: 'Topshiriqni o‘chirish',
    restoreTaskBtn: 'Topshiriqni qaytarish',
    originalBtn: 'Dastlabki holiga qaytarish',
    langNote: 'Har bir til alohida o‘zgartiriladi: birini o‘zgartirsangiz, qolganlarini ham ko‘rib chiqing.',
    langNames: { kaa: 'Qoraqalpoqcha', uz: 'O‘zbekcha', ru: 'Ruscha' },
    promptField: 'Savol matni',
    correctField: 'To‘g‘ri javob',
    wrongField: (n) => `Noto‘g‘ri javob ${n}`,
    leftField: (n) => `${n}-juftlik, chap tomoni`,
    rightField: (n) => `${n}-juftlik, o‘ng tomoni`,
    extraField: (n) => `Ortiqcha variant ${n}`,
    stepField: (n) => `${n}-qadam`,
    solutionField: 'Yechimi',
    showSteps: 'Qadamma-qadam yechimni ham ko‘rsatish (savol mazmuni o‘zgarsa, belgini olib tashlang)',
    errQuestion: 'Barcha tillarda barcha maydonlarni to‘ldiring. Javob variantlari bir xil bo‘lmasligi kerak.',
    moreBtn: (left) => `Yana ko‘rsatish (${left})`,
    bankPrivate: 'Bu bazani faqat adminlar ko‘radi. O‘qituvchilar undan faqat e’lon qilingan testga kirgan savollarni ko‘radi.',
    bankDenied: 'Baza ochilmadi: Firebase qoidalarini yangilash kerak.',
    bankEmpty: 'Baza hali bo‘sh. Savollar faylini yuklang.',
    bankAddBtn: 'Fayldan savol qo‘shish',
    bankAdding: 'Yuklanmoqda...',
    bankAdded: (count) => `Bazaga yuklandi: ${count} ta savol.`,
    bankFileError: 'Bu fayl mos kelmaydi. Baza uchun tayyorlangan .json faylni tanlang.',
  },
  ru: {
    opensAtLabel: 'Дата и время открытия',
    closesAtLabel: 'Дата и время закрытия',
    scheduleHint: 'По ташкентскому времени. Если оставить пустым, тест откроется сразу и не закроется. Если задать время открытия, учителя увидят тест заранее, а вопросы получат только в это время.',
    contestHint: 'Часть вопросов готовой базы раньше была открыта на сайте. Для соревнования лучше добавить новые вопросы.',
    errSchedule: 'Время закрытия должно быть позже времени открытия.',
    errClosed: 'Время закрытия уже прошло. Укажите более позднее.',
    errPermission: 'Не сохранено: база не дала разрешения. Возможно, нужно обновить правила Firebase.',
    errSave: 'Не сохранено. Проверьте интернет и нажмите ещё раз.',
    errLoad: 'Не удалось загрузить вопросы. Нажмите ещё раз.',
    editTestTitle: 'Изменить тест',
    saveTestBtn: 'Сохранить изменения',
    savedOk: 'Изменения сохранены.',
    editBtn: 'Изменить',
    deleteBtn: 'Удалить',
    restoreBtn: 'Вернуть',
    cancelBtn: 'Отмена',
    confirmDelete: 'Удалить?',
    confirmYes: 'Да, удалить',
    chosenTitle: (count, max) => `Вопросы теста: ${count}/${max}`,
    removeBtn: 'Убрать из теста',
    saveQuestionBtn: 'Сохранить вопрос',
    testsTitle: (count) => `Все тесты (${count})`,
    manageBtn: 'Управление тестами',
    newTestBtn: 'Новый тест',
    moveUp: 'Переместить выше',
    moveDown: 'Переместить ниже',
    typeAria: 'Тип теста',
    noneOfType: 'Тестов этого типа нет.',
    orderHint: 'Учителя видят тесты в этом порядке: первый ежедневный и первый недельный попадают на главную страницу. Ещё не открытые стоят по времени открытия.',
    ownSource: 'Тест самого сайта',
    deletedTitle: 'Удалённые тесты',
    opens: (when) => `Откроется: ${when} (по ташкентскому времени)`,
    closes: (when) => `Открыт до ${when} (по ташкентскому времени)`,
    closed: (when) => `Завершён: ${when} (по ташкентскому времени)`,
    upcomingBtn: 'Ещё не открыт',
    closedBtn: 'Завершён',
    startErrors: {
      upcoming: 'Этот тест ещё не открыт.',
      closed: 'Время этого теста прошло.',
      load: 'Не удалось открыть тест. Проверьте интернет и нажмите ещё раз.',
    },
    submitError: 'Результат не сохранён. Проверьте интернет и ещё раз нажмите кнопку завершения теста.',
    questionsTitle: 'Все вопросы и задания',
    questionsDesc: 'Изменение и удаление собственных вопросов платформы. Удалённое можно вернуть в любое время.',
    placeLabel: 'Где используются',
    places: {
      practice: 'Последовательные задания',
      diagnostic: 'Диагностический тест',
      tests: 'База для составления тестов',
    },
    diagnosticHint: 'Если удалить вопрос диагностики, в его разделе станет на вопрос меньше.',
    sectionLabel: 'Раздел',
    searchLabel: 'Поиск по всем разделам',
    notFound: 'Вопросы не найдены.',
    editedTag: 'Изменён',
    deletedTag: 'Удалён',
    deleteTaskBtn: 'Удалить задание',
    restoreTaskBtn: 'Вернуть задание',
    originalBtn: 'Вернуть исходный вид',
    langNote: 'Каждый язык меняется отдельно: изменив один, просмотрите и остальные.',
    langNames: { kaa: 'Каракалпакский', uz: 'Узбекский', ru: 'Русский' },
    promptField: 'Текст вопроса',
    correctField: 'Правильный ответ',
    wrongField: (n) => `Неправильный ответ ${n}`,
    leftField: (n) => `Пара ${n}, левая часть`,
    rightField: (n) => `Пара ${n}, правая часть`,
    extraField: (n) => `Лишний вариант ${n}`,
    stepField: (n) => `Шаг ${n}`,
    solutionField: 'Решение',
    showSteps: 'Показывать и пошаговое решение (если смысл вопроса изменился, снимите отметку)',
    errQuestion: 'Заполните все поля на всех языках. Варианты ответа не должны совпадать.',
    moreBtn: (left) => `Показать ещё (${left})`,
    bankPrivate: 'Эту базу видят только админы. Учителя видят из неё только вопросы опубликованных тестов.',
    bankDenied: 'База не открылась: нужно обновить правила Firebase.',
    bankEmpty: 'База пока пуста. Загрузите файл с вопросами.',
    bankAddBtn: 'Добавить вопросы из файла',
    bankAdding: 'Загрузка...',
    bankAdded: (count) => `Загружено в базу вопросов: ${count}.`,
    bankFileError: 'Этот файл не подходит. Выберите файл .json, подготовленный для базы.',
  },
};

// ********** Запуск приложения **********

const init = () => {
   restoreState();
   render();
}



// ********** Переключение темы **********

// Обновляет тему приложения в зависимости от текущего значения themeMode.
const renderTheme = () => {
   // Получаем текущий режим темы из state.
   const themeMode = state.settings.themeMode;

   // Получаем корневой HTML-элемент документа.
   const html = elements.html;

   // Если выбран светлый режим,
   // устанавливаем html элементу, атрибут data-theme со значением light.
   if (themeMode === 'light') {
      html.setAttribute('data-theme', 'light');
   }

   // Если выбран тёмный режим,
   // устанавливаем html элементу, атрибут data-theme со значением dark.
   else if (themeMode === 'dark') {
      html.setAttribute('data-theme', 'dark');
   }

   // Если выбран системный режим,
   // удаляем у html элемента, атрибут data-theme.
   // В этом случае тему определяют браузер и CSS
   // на основе системных настроек пользователя.
   else {
      html.removeAttribute('data-theme');
   }
};
/**
Можно мысленно читать сверху вниз:

themeMode
    ↓
какой режим выбран?
    ↓
light → data-theme="light"
dark  → data-theme="dark"
system → data-theme удаляется

После этого CSS самостоятельно применяет
соответствующую цветовую схему.
*/


// Обрабатывает нажатие кнопки переключения темы.
const handleThemeToggle = () => {

   // Создаём объект MediaQueryList для проверки
   // текущей системной цветовой схемы браузера.
   const prefersDark = window.matchMedia('(prefers-color-scheme: dark)');

   let newThemeMode;

   // Если приложение находится в системном режиме,
   // определяем тему, которую сейчас использует система.
   if (state.settings.themeMode === 'system') {

      // Если системная тема тёмная,
      // после нажатия переключаем приложение на светлую тему.
      if (prefersDark.matches) {
         newThemeMode = 'light';

         // Если системная тема светлая,
         // после нажатия переключаем приложение на тёмную тему.
      } else {
         newThemeMode = 'dark';
      }

      // Если сейчас выбрана светлая тема,
      // переключаем приложение на тёмную тему.
   } else if (state.settings.themeMode === 'light') {
      newThemeMode = 'dark';

      // Если сейчас выбрана тёмная тема,
      // переключаем приложение на светлую тему.
   } else if (state.settings.themeMode === 'dark') {
      newThemeMode = 'light';
   }

   // Создаём новое состояние приложения и сохраняем его в переменную state.
   state = {

      // Оператор ... копирует все свойства существующего state
      // в новый объект, чтобы сохранить tasks, ui и settings.
      ...state,

      // Создаём новый объект settings,
      // заменяя старый объект настроек новым.
      settings: {

         // Оператор ... копирует все существующие свойства старого settings,
         // чтобы сохранить language, themeMode, autoClean и confirmDelete.
         ...state.settings,

         // Задаём новое значение свойства themeMode,
         // используя значение, которое мы определили выше в newThemeMode.
         themeMode: newThemeMode,
      },
   };


   // Сохраняем изменённое состояние приложения
   // в localStorage.
   saveState();

   // Повторно рендерим приложение,
   // чтобы изменения state отобразились в DOM.
   render();
};


// Добавляем обработчик клика на кнопку переключения темы.
// При нажатии браузер вызывает handleThemeToggle().
elements.themeBtn.addEventListener('click', handleThemeToggle);




// ********** Смена языков **********

// Обновляет текстовые значения всех элементов интерфейса,
// у которых в HTML указан атрибут data-i18n.

// Общая задача функции:
// 1. Узнать выбранный язык.
// 2. Найти все элементы, которые нужно перевести.
// 3. Получить ключ перевода каждого элемента.
// 4. Найти по этому ключу нужный текст в объекте translations.
// 5. Записать найденный перевод обратно в DOM.
const renderTranslations = () => {

   // ===== БЛОК 1. Получение элементов для перевода =====
   // Находим все элементы DOM, у которых есть атрибут data-i18n.

   // Например:
   // <h1 data-i18n="tasks.title"></h1>
   // <button data-i18n="tasks.addButton"></button>

   // querySelectorAll() возвращает коллекцию всех найденных элементов.
   const translationElements = document.querySelectorAll('[data-i18n]');


   // ===== БЛОК 2. Определение текущего языка =====
   // Получаем текущий выбранный язык из state.

   // Например:
   // state.settings.language → "en"
   // или
   // state.settings.language → "ru"
   const lang = state.settings.language;

   // Обновляем атрибут lang у корневого элемента <html>,
   // чтобы скринридеры и другие инструменты правильно определяли язык документа.
   document.documentElement.lang = lang;


   // ===== БЛОК 3. Получение переводов выбранного языка =====
   // Получаем объект переводов именно выбранного языка.

   // Если:
   // lang = "en"

   // тогда:
   // translations[lang] → translations["en"]

   // Если:
   // lang = "ru"

   // тогда:
   // translations[lang] → translations["ru"]
   const langTranslations = translations[lang];


   // ===== БЛОК 4. Перебор элементов и получение ключей переводов =====
   // Проходим по каждому найденному DOM-элементу.

   // На каждой итерации переменная element
   // содержит один конкретный элемент.
   translationElements.forEach(element => {

      // Получаем значение атрибута data-i18n
      // у текущего элемента.

      // Например, если HTML содержит:

      // data-i18n="tasks.title"  тогда:
      // key → "tasks.title"
      const key = element.getAttribute('data-i18n');


      // ===== БЛОК 5. Подготовка ключа для поиска перевода =====
      // Разделяем ключ на отдельные части по точке.

      // Например:

      // "tasks.title"
      //        ↓
      // ["tasks", "title"]

      // А:

      // "settings.general.language"
      //        ↓
      // ["settings", "general", "language"]

      // Эти части нужны, чтобы последовательно пройти
      // по вложенным объектам translations.
      const keyParts = key.split('.');


      // ===== БЛОК 6. Поиск перевода во вложенном объекте =====
      // В качестве начального значения translation
      // берём весь объект переводов выбранного языка.

      // Например:

      // translation → translations["en"]

      // Пока мы ещё не знаем конкретный текст.
      // Поэтому начинаем с корня объекта переводов
      // и дальше будем постепенно двигаться внутрь него.

      // Здесь используется let, потому что значение translation
      // будет изменяться внутри следующего цикла.
      let translation = langTranslations;

      // Проходим по каждой части ключа.

      // Например, если:

      // keyParts = ["tasks", "title"]
      // цикл выполнится два раза:

      // 1-й проход → part = "tasks"
      // 2-й проход → part = "title"
      keyParts.forEach(part => {

         // Проверяем, существует ли текущее значение translation.
         // Это защита от ошибки.

         // Если на каком-то этапе нужное свойство не существует,
         // translation может стать undefined.

         // В таком случае мы не пытаемся продолжать
         // обращаться к следующему уровню объекта.
         if (translation) {

            // Переходим на следующий уровень объекта.

            // part содержит имя свойства, поэтому используем
            // квадратные скобки.

            // Например:

            // translation
            //     ↓
            // translation["tasks"]

            // затем:

            // translation
            //     ↓
            // translation["title"]

            // В результате получаем конечный текст перевода.
            translation = translation[part];
         }
      });


      // ===== БЛОК 7. Обработка отсутствующего перевода =====
      // Проверяем, удалось ли найти перевод.

      // Если перевод не найден, translation может быть undefined.
      // В таком случае используем сам key.

      // Например:

      // key = "tasks.unknown"

      // Если такого перевода нет,
      // вместо пустого значения покажем:
      // "tasks.unknown"

      // Это также помогает заметить ошибку в ключе перевода.
      if (!translation) {
         translation = key;
      }


      // ===== БЛОК 8. Обновление текстового содержимого HTML =====
      // Проверяем тип текущего HTML-элемента.

      // INPUT обрабатывается отдельно,
      // потому что текст подсказки у input находится
      // не в textContent, а в свойстве placeholder.
      if (element.tagName === 'INPUT') {

         // Записываем найденный перевод
         // в placeholder текущего input.
         // Например:
         // translation → "Type your task here..."
         // результат:
         // input.placeholder → "Type your task here..."
         element.placeholder = translation;

      } else {

         // Для всех остальных элементов записываем перевод
         // как обычное текстовое содержимое элемента.

         // Например:

         // <h1 data-i18n="tasks.title"></h1>
         // превращается в:
         // <h1 data-i18n="tasks.title">My Tasks</h1>
         element.textContent = translation;
      }

   });
};

/*
renderTranslations()
│
├── Найти элементы с data-i18n
│
├── Узнать текущий язык
│
├── Получить translations[язык]
│
└── Для каждого элемента
    │
    ├── Получить data-i18n
    │
    ├── Разделить ключ по "."
    │
    ├── Пройти по вложенному объекту
    │
    ├── Если перевода нет → использовать key
    │
    └── Записать перевод в DOM
        │
        ├── INPUT → placeholder
        └── остальные → textContent
*/


// Синхронизирует элемент <select> языка с текущим значением
// state.settings.language.
// Функция получает язык из state и устанавливает соответствующее
// значение для <select>, чтобы DOM отражал текущее состояние приложения.
const renderSettings = () => {
   // Получаем текущий выбранный язык из state.
   // Это значение является источником истины для настроек приложения.
   const currentLang = state.settings.language;

   // Устанавливаем значение <select> равным языку из state.
   // Браузер автоматически выбирает <option>,
   // у которого значение value совпадает с currentLang.
   elements.selectLang.value = currentLang;

   elements.autoCleanMode.checked = state.settings.autoClean;
   elements.confirmDeleteMode.checked = state.settings.confirmDelete;
};



//! Переключени языка
// Обрабатывает изменение выбранного языка в элементе <select>.
// Получает новое значение языка из DOM, записывает его в state,
// сохраняет изменённое состояние в localStorage
// и повторно отрисовывает интерфейс, чтобы применить новый язык.
const handleLanguageChange = (e) => {
   // Получаем значение выбранного пользователем <option>
   // из элемента <select>.
   const selectedLanguage = e.target.value;

   // Обновляем язык в state.
   // Теперь state.settings.language содержит язык,
   // который выбрал пользователь.
   // Создаём новое состояние приложения,
   // сохраняя все существующие свойства state.
   state = {
      // Оператор spread (...) копирует все свойства
      // текущего объекта state в новый объект.
      // Благодаря этому tasks и ui сохраняют свои значения.
      ...state,

      // Создаём новый объект settings,
      // чтобы изменить только настройку language.
      settings: {

         // Копируем все существующие настройки
         // из текущего объекта state.settings.
         // Благодаря этому themeMode, autoClean и confirmDelete
         // сохраняют свои текущие значения.
         ...state.settings,

         // Заменяем только значение language
         // на язык, выбранный пользователем.
         language: selectedLanguage,
      },
   };


   // Сохраняем изменённое состояние в localStorage,
   // чтобы выбранный язык сохранился после перезагрузки страницы.
   saveState();

   // Повторно отрисовываем интерфейс приложения.
   // Во время render() renderTranslations() обновит тексты,
   // а renderSettings() синхронизирует <select> со значением из state.
   render();
};

// Подписываем функцию handleLanguageChange на событие change.
// Когда пользователь выбирает другой язык в <select>,
// браузер вызывает handleLanguageChange.
elements.selectLang.addEventListener('change', handleLanguageChange);



//! Автоудаление
// Обрабатывает изменение переключателя Auto Clean.
const handleAutoCleanChange = (e) => {
   // Получаем новое значение переключателя:
   // true — автоочистка включена, false — выключена.
   const selectAutoClean = e.target.checked;

   // Обновляем состояние приложения,
   // сохраняя остальные свойства state и settings.
   state = {
      ...state,
      settings: {
         ...state.settings,
         autoClean: selectAutoClean,
      },
   };

   // Сохраняем обновлённое состояние в localStorage.
   saveState();

   // Повторно отображаем интерфейс
   // в соответствии с обновлённым состоянием.
   render();
};

// Отслеживаем изменение переключателя Auto Clean.
elements.autoCleanMode.addEventListener('change', handleAutoCleanChange);



//! Подтверждения удаления

// Обрабатывает изменение переключателя Confirm Delete.
const handleConfirmDeleteChange = (e) => {
   // Получаем новое значение переключателя.
   const selectConfirmDelete = e.target.checked;

   // Обновляем состояние приложения,
   // сохраняя остальные свойства state и settings.
   state = {
      ...state,
      settings: {
         ...state.settings,
         confirmDelete: selectConfirmDelete,
      },
   };

   // Сохраняем обновлённое состояние в localStorage.
   saveState();

   // Повторно отображаем интерфейс
   // в соответствии с обновлённым состоянием.
   render();
};

// Отслеживаем изменение переключателя Confirm Delete.
elements.confirmDeleteMode.addEventListener('change', handleConfirmDeleteChange);



// ********** Sidebar **********

// Обновляет состояние sidebar в DOM
// на основе текущего значения state.ui.sidebarOpen.
const renderSidebar = () => {

   // Получаем текущее состояние sidebar из state.

   // true  → sidebar должен быть открыт
   // false → sidebar должен быть закрыт
   const sidebarState = state.ui.sidebarOpen;

   // Синхронизируем состояние sidebar с DOM.
   // Устанавливаем атрибут data-open на sidebar.
   //
   // true  → data-open="true"  → sidebar открыт
   // false → data-open="false" → sidebar закрыт
   //
   // CSS использует этот атрибут для отображения
   // соответствующего состояния sidebar.
   elements.sidebar.setAttribute('data-open', sidebarState);

   // Синхронизируем состояние overlay с DOM.
   //
   // true  → data-open="true"  → overlay отображается
   // false → data-open="false" → overlay скрыт
   //
   // CSS использует этот атрибут для показа или скрытия overlay.
   elements.overlay.setAttribute('data-open', sidebarState);

   // Обновляем ARIA-атрибут кнопки меню.
   //
   // aria-expanded сообщает вспомогательным технологиям,
   // открыт ли сейчас sidebar.
   //
   // true  → sidebar открыт
   // false → sidebar закрыт.
   elements.menuBtn.setAttribute('aria-expanded', sidebarState);

};


// Меняет состояние sidebar и вызывает render.
const handleMenuToggle = () => {

   // Создаём новое значение состояния sidebar.
   // Оператор ! (логическое НЕ) инвертирует текущее значение:
   // true → false
   // false → true
   //
   // Результат сохраняем в отдельную переменную,
   // чтобы использовать его при создании нового state.
   const newSidebarState = !state.ui.sidebarOpen;

   // Создаём новое состояние приложения,
   // сохраняя все остальные существующие данные state.
   state = {
      // Оператор spread (...) копирует все свойства
      // текущего объекта state в новый объект.
      // Благодаря этому tasks, ui и settings сохраняют свои значения.
      ...state,

      // Создаём новый объект ui,
      // чтобы изменить только состояние sidebar.
      ui: {

         // Копируем все существующие свойства ui
         // из текущего state.ui.
         // Благодаря этому currentScreen, modal и modalData
         // сохраняют свои текущие значения.
         ...state.ui,

         // Заменяем только значение sidebarOpen
         // на новое значение, которое мы получили выше.
         sidebarOpen: newSidebarState,
      },
   };

   // После изменения state — обновляем интерфейс.
   // render() передаст новое состояние в renderSidebar(),
   // который синхронизирует состояние sidebar с DOM.
   render();
};


// Закрывает sidebar по Escape, если он открыт.
const handleEscape = (e) => {

   // если нажата НЕ клавиша Escape — ничего не делаем
   if (e.key !== 'Escape') return;

   // если sidebar уже закрыт — ничего не делаем
   if (!state.ui.sidebarOpen) return;

   // закрываем sidebar (меняем состояние)
   state = {
      ...state,
      ui: {
         ...state.ui,
         sidebarOpen: false,
      },
   }

   // после изменения state — обновляем интерфейс
   render();

   // Снимаем фокус с кнопки меню после закрытия sidebar по Escape.
   // После нажатия Escape браузер может оставить фокус
   // на кнопке меню. Убираем его, чтобы кнопка не оставалась
   // визуально сфокусированной после закрытия sidebar.
   elements.menuBtn.blur();
};

// Закрывает sidebar по клику на overlay.
const handleOverlayClick = () => {
   // если sidebar уже закрыт — ничего не делаем
   if (!state.ui.sidebarOpen) return;

   // закрываем sidebar (меняем состояние)
   state = {
      ...state,
      ui: {
         ...state.ui,
         sidebarOpen: false,
      },
   };

   // после изменения state — обновляем интерфейс
   render();
};


// Закрытие по кнопке меню
elements.menuBtn.addEventListener('click', handleMenuToggle);

// Закрытие sidebar по overlay
elements.overlay.addEventListener('click', handleOverlayClick);

// Закрытие sidebar по Escape
document.addEventListener('keydown', handleEscape);



// ********** Переключение экранов **********

// Синхронизирует отображение экранов приложения с текущим состоянием state.
// Определяет, какой экран должен быть активным, и добавляет is-active только ему,
// одновременно удаляя этот класс у остальных экранов.
const renderScreen = () => {
   // Получаем все элементы экранов, чтобы проверить каждый из них
   // и привести его активное состояние в соответствие с state.
   const screens = document.querySelectorAll('.screen');

   // Получаем из state имя экрана, который в данный момент должен быть активным.
   const currentScreen = state.ui.currentScreen;

   // Проверяем каждый экран и определяем, должен ли он быть активным.
   screens.forEach(screen => {
      // Получаем имя экрана из data-screen, чтобы сравнить его
      // со значением текущего экрана из state.
      const screenName = screen.dataset.screen;

      // Если имя DOM-экрана совпадает с текущим экраном в state,
      // делаем этот экран активным.
      if (screenName === currentScreen) {
         screen.classList.add('is-active');
      } else {
         // Если экран не является текущим, убираем is-active,
         // чтобы одновременно активным оставался только нужный экран.
         screen.classList.remove('is-active');
      }
   });
};


// Синхронизирует состояние навигации с текущим экраном.
// Берём текущий экран из state и для каждой кнопки навигации
// устанавливаем или удаляем aria-current="page".
const renderNavigation = () => {
   // Получаем название текущего активного экрана из state.
   // Например: "tasks", "settings" или "about".
   const currentScreen = state.ui.currentScreen;

   // Перебираем все кнопки навигации.
   // button — текущая кнопка на каждой итерации.
   elements.navButtons.forEach(button => {

      // Получаем значение атрибута data-screen текущей кнопки.
      // Например, у кнопки Tasks: data-screen="tasks".
      // dataset.screen позволяет обратиться к data-screen
      // как к JavaScript-свойству.
      const screenName = button.dataset.screen;

      // Сравниваем экран кнопки с текущим экраном из state.
      if (currentScreen === screenName) {

         // Если кнопка относится к текущему экрану,
         // сообщаем браузеру и вспомогательным технологиям,
         // что это текущая страница навигации.
         // Получится: aria-current="page".
         button.setAttribute("aria-current", "page");

      } else {

         // Если кнопка относится к другому экрану,
         // удаляем aria-current, потому что она больше
         // не является текущим пунктом навигации.
         button.removeAttribute("aria-current");
      }
   });
};


// Устанавливает активный экран приложения.
// Проверяет допустимость переданного экрана, обновляет state,
// закрывает sidebar при переходе и запускает повторный render,
// чтобы интерфейс соответствовал новому состоянию.
const setScreen = (screen) => {
   // Список допустимых экранов приложения.
   // Нужен для защиты от случайных или неверных значений,
   // которые не должны попадать в state.
   const allowedScreens = ['tasks', 'settings', 'about'];

   // Проверяем, входит ли переданный экран в список допустимых.
   // Метод includes() возвращает true, если значение найдено в массиве.
   // Если экран отсутствует в списке, прекращаем выполнение функции,
   // не изменяя текущее состояние приложения.
   if (!allowedScreens.includes(screen)) return;

   // Проверяем, не является ли переданный экран уже активным.
   // Если пользователь уже находится на этом экране,
   // нет необходимости повторно изменять state и перерисовывать UI.
   if (state.ui.currentScreen === screen) return;

   // Создаём новый объект state вместо изменения существующего state.
   // Оператор spread (...) копирует свойства предыдущего state
   // в новый объект, сохраняя остальные части состояния без изменений.
   state = {
      ...state,

      // Создаём новый объект ui вместо изменения существующего state.ui.
      // Оператор spread (...) копирует все текущие свойства ui,
      // например modal и modalData, чтобы они не потерялись.
      ui: {
         ...state.ui,

         // Записываем название нового активного экрана.
         // Значение screen пришло в функцию из обработчика навигации.
         currentScreen: screen,

         // При переходе на новый экран sidebar всегда закрывается.
         // Это состояние также записывается в новый объект ui.
         sidebarOpen: false,
      },
   };

   // После всех изменений state запускаем общий render.
   // Render синхронизирует DOM с новым состоянием приложения,
   // в том числе отображает выбранный экран и закрывает sidebar.
   render();
};


// Обрабатывает нажатие на кнопку навигации между экранами.
// Получает название целевого экрана из data-screen нажатой кнопки
// и передаёт его в setScreen(), которая отвечает за изменение state
// и обновление интерфейса.
const handleScreenNavigation = (e) => {
   // Получаем название экрана из атрибута data-screen нажатой кнопки.
   // e.currentTarget — это именно тот элемент,
   // на который назначен данный обработчик события.
   const screen = e.currentTarget.dataset.screen;

   // Передаём название экрана в setScreen().
   // setScreen() проверит значение, изменит state.ui.currentScreen,
   // при необходимости закроет sidebar и запустит render().
   setScreen(screen);
};

// Назначаем обработчик клика на каждую кнопку навигации.
// Все кнопки из elements.navButtons используют один общий обработчик,
// потому что целевой экран определяется через data-screen каждой кнопки.
elements.navButtons.forEach(button => {
   // При клике передаём событие в общий обработчик навигации.
   button.addEventListener('click', handleScreenNavigation);
});



// ********** Задачи **********


//? Работа со state: Добавление, Чекбокс, Редактирование, Удаление

//! Добавление Задачи
// Функция добавления задачи

/*
 tasksState — текущее состояние раздела Tasks, которое передадим при вызове функции.
 inputValue — текст новой задачи, который также передадим при вызове функции.
*/
const addTask = (tasksState, inputValue) => {

   // Создаём объект новой задачи.
   const newTask = {

      // Генерируем уникальный идентификатор задачи.
      id: crypto.randomUUID(),

      // Записываем в свойство text текст, полученный через параметр inputValue.
      text: inputValue,

      // Указываем, что новая задача изначально не выполнена.
      completed: false,
   };

   // Возвращаем новый объект состояния Tasks.
   return {

      // Копируем все свойства исходного состояния tasksState,
      // например filter. Сам исходный объект не изменяем.
      ...tasksState,

      // Создаём новый массив items:
      // ...tasksState.items копирует все существующие задачи,
      // newTask добавляет новую задачу в конец массива.
      // Исходный массив остаётся без изменений.
      items: [...tasksState.items, newTask],
   };
};



//! Чекбокс задачи, выполнена / не выполнена.
// Функция переключения состояния задачи (выполнена / не выполнена)
const toggleTask = (tasksState, id) => {

   // Создаём новый массив задач, проходя по всем задачам.
   const newItems = tasksState.items.map(task => {
      // проверяем: это та задача, по которой кликнули?
      if (task.id === id) {

         // если да — возвращаем НОВЫЙ объект задачи
         return {
            ...task, // копируем все свойства задачи
            completed: !task.completed // переключаем состояние (true ↔ false)
         }
      }

      // если это НЕ та задача — возвращаем её без изменений
      return task;
   });

   // возвращаем новый state задач
   return {
      ...tasksState, // копируем остальную часть state
      items: newItems // заменяем массив задач на обновлённый
   };

};



//! Редактирование задачи

// Функция запускает режим редактирования задачи и устанавливает фокус на поле ввода.
const setEditTask = (liId) => {
   // Сохраняем ID задачи, которую пользователь выбрал для редактирования.
   // Создаём новый state вместо изменения старого.
   state = {
      ...state,
      ui: {
         ...state.ui,
         editingTaskId: liId,
      },
   };

   // Перерисовываем интерфейс, чтобы вместо обычного текста задачи
   // отобразилось поле ввода для редактирования.
   render();

   // Находим DOM-элемент задачи по её ID и сохраняем его в переменную.
   const taskElement = elements.tasksList.querySelector(`[data-id="${liId}"]`);

   // Устанавливаем фокус на поле ввода найденной задачи,
   // чтобы пользователь мог сразу начать редактирование.
   if (taskElement) {
      focusTaskInput(taskElement);
   }
};


// Устанавливает курсор в поле редактирования выбранной задачи.
const focusTaskInput = (taskElement) => {

   const editInput = taskElement.querySelector('.tasks__edit-input');

   // Если поле редактирования найдено
   if (editInput) {
      // Ставим фокус в поле редактирования. Здесь вызывается встроенный метод JavaScript DOM API — .focus().
      editInput.focus();
   }
};


// Функция редактирования текста задачи.
/*
 tasksState — текущее состояние раздела Tasks.
 id — идентификатор редактируемой задачи.
 newText — новый текст задачи.
*/
const editTask = (tasksState, id, newText) => {

   // Создаём новый массив, проходя по всем задачам.
   const newItems = tasksState.items.map(task => {

      // Проверяем, совпадает ли ID текущей задачи с нужным ID.
      if (task.id === id) {

         // Возвращаем новый объект задачи.
         return {

            // Копируем все прежние свойства задачи, например id и completed.
            ...task,

            // Заменяем старый текст задачи новым.
            text: newText,
         };
      }

      // Если это другая задача, возвращаем её без изменений.
      return task;
   });

   // Возвращаем новый объект состояния Tasks.
   return {

      // Копируем остальные свойства состояния, например filter.
      ...tasksState,

      // Записываем новый массив задач вместо прежнего.
      items: newItems,
   };
};


// Завершает редактирование задачи:
// сохраняет введённый текст или удаляет задачу, если после trim() текст пустой.
// liId — id редактируемой задачи, rawText — текст из поля ввода.
const commitEdit = (liId, rawText) => {

   // Если эта задача уже не редактируется, значит событие запоздалое
   // (например, blur, который вызвала сама перерисовка). Ничего не делаем.
   if (state.ui.editingTaskId !== liId) return;

   // Убираем пробелы по краям.
   const newText = rawText.trim();

   // Если текст не пустой — обновляем задачу, иначе удаляем её.
   /*
let newTasksState;
 
if (newText) {
   // Если текст не пустой — обновляем задачу.
   newTasksState = editTask(state.tasks, liId, newText);
} else {
   // Если текст пустой — удаляем задачу.
   newTasksState = deleteTask(state.tasks, liId);
}
*/
   const newTasksState = newText ? editTask(state.tasks, liId, newText) : deleteTask(state.tasks, liId);

   // Режим редактирования выключается в том же обновлении state, до render().
   // Поэтому любой blur, вызванный перерисовкой, будет отброшен проверкой выше.
   applyTasksUpdate(newTasksState, { editingTaskId: null });
};


// Enter сохраняет изменения, Escape отменяет редактирование.
const handleEditKeydown = (e) => {

   // Проверяем, что событие произошло на поле редактирования.
   if (!e.target.matches('.tasks__edit-input')) return;

   // Находим элемент списка, которому принадлежит поле ввода.
   const li = e.target.closest('.tasks__item');

   // Если элемент задачи не найден — завершаем функцию.
   if (!li) return;

   // Получаем идентификатор задачи из data-id.
   const liId = li.dataset.id;

   if (e.key === 'Escape') {

      // Escape относится только к редактированию.
      // Не даём ему дойти до handleEscape и закрыть sidebar.
      e.stopPropagation();

      // Если эта задача уже не редактируется — ничего не делаем.
      if (state.ui.editingTaskId !== liId) return;

      // Отмена: выключаем режим редактирования без сохранения текста.
      state = {
         ...state,
         ui: {
            ...state.ui,
            editingTaskId: null,
         },
      };

      // Обновляем интерфейс, чтобы выйти из режима редактирования.
      render();

      // Завершаем функцию, так как редактирование уже отменено.
      return;
   }

   // Любая другая клавиша, кроме Enter, нас не интересует.
   if (e.key !== 'Enter') return;

   // Отменяем стандартное действие браузера при нажатии Enter.
   e.preventDefault();

   // Передаём ID задачи и введённый текст для сохранения изменений.
   commitEdit(liId, e.target.value);
};

// Потеря фокуса сохраняет изменения так же, как Enter.
const handleEditBlur = (e) => {

   // Проверяем, что событие произошло именно на поле редактирования.
   if (!e.target.matches('.tasks__edit-input')) return;

   // Находим HTML-элемент <li>, которому принадлежит поле редактирования.
   const li = e.target.closest('.tasks__item');

   // Если элемент задачи не найден, прекращаем выполнение функции.
   if (!li) return;

   commitEdit(li.dataset.id, e.target.value);
};


// Пока идёт редактирование, не даём кнопкам и чекбоксам списка отнимать фокус у поля.
// Иначе blur сохранит и перерисует список раньше, чем придёт click,
// и кнопка под курсором исчезнет (клик потеряется).
const handleListMouseDown = (e) => {

   // Если сейчас ничего не редактируется — ничего не делаем.
   if (!state.ui.editingTaskId) return;

   // Клик внутри самого поля редактирования не трогаем.
   if (e.target.closest('.tasks__edit-input')) return;

   // Отменяем смену фокуса при нажатии на кнопки и чекбокс.
   // Сам click при этом сработает как обычно.
   if (e.target.closest('[data-action], .tasks__label')) {
      e.preventDefault();
   }
};

elements.tasksList.addEventListener('keydown', handleEditKeydown);
elements.tasksList.addEventListener('focusout', handleEditBlur, true);
elements.tasksList.addEventListener('mousedown', handleListMouseDown);




//! Удаления задачи
// Функция удаления задачи
// Возвращает новое состояние Tasks без указанной задачи.
const deleteTask = (tasksState, id) => {
   // создаём новый массив задач,
   // оставляя только те, у которых id НЕ равен переданному liId
   const newItems = tasksState.items.filter(task => task.id !== id);
   // возвращаем новый state
   return {
      ...tasksState,
      items: newItems
   };
};




//? Работа с DOM: Создание, Обновление, Фокус

//! Создание HTML - элемента одной задачи в DOM.
/*
Она получает объект задачи и флаг isEditing,
создаёт для неё HTML-структуру и возвращает готовый DOM-элемент.
Флаг isEditing определяет, отображать ли текст задачи
в поле ввода для редактирования или в обычном текстовом элементе.
Сама функция не добавляет задачу в state
и не вставляет элемент в список.
*/
const createTaskElement = (task, isEditing) => {
   // Создаём элемент списка (li) для каждой задачи
   const li = document.createElement('li');
   li.className = 'tasks__item'; // Присваиваем класс 'tasks__item'
   li.dataset.id = task.id;    // сохраняем id задачи в DOM чтобы потом по клику понять, с какой задачей работаем.

   // Добавляем класс, только тогда, когда task.completed равен true
   li.classList.toggle('tasks__item--completed', task.completed);

   // Создаём элемент label
   const label = document.createElement('label');
   label.className = 'tasks__label';  // Присваиваем класс 'tasks__label'

   // Создаём элемент checkbox
   const checkbox = document.createElement('input');
   checkbox.className = 'tasks__checkbox';
   checkbox.type = 'checkbox';
   checkbox.dataset.action = 'toggle';
   checkbox.checked = task.completed;


   /*
   Отображает текст задачи через span или input
   в зависимости от значения isEditing.
*/
   // Переменная для элемента задачи: input или span.
   let taskText;

   // Если задача находится в режиме редактирования — создаём поле ввода.
   if (isEditing) {
      taskText = document.createElement('input');
      taskText.className = 'tasks__edit-input';
      taskText.value = task.text; // Подставляем текущий текст задачи.
   } else {
      // Иначе создаём span для обычного отображения текста.
      taskText = document.createElement('span');
      taskText.className = 'tasks__text';
      taskText.textContent = task.text; // Добавляем текст задачи в span.
   }

   // Добавляем оба элемента в label
   label.append(checkbox, taskText);


   // Создаем контейнер для кнопок edit и delete
   const actions = document.createElement('div');
   actions.className = 'tasks__actions';

   // Создаем кнопки edit и delete
   const editBtn = document.createElement('button');
   editBtn.className = 'tasks__edit';
   editBtn.type = 'button';
   editBtn.dataset.action = 'edit';
   editBtn.setAttribute('aria-label', translations[state.settings.language].aria.editTask);
   // Добавляем SVG-иконку редактирования.
   editBtn.innerHTML = `
   <svg class="icon icon--md" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M21.1739 6.812C21.7026 6.28342 21.9997 5.56647 21.9998 4.81885C21.9999 4.07124 21.7029 3.35421 21.1744 2.8255C20.6459 2.29679 19.9289 1.99971 19.1813 1.99962C18.4337 1.99952 17.7166 2.29642 17.1879 2.825L3.84193 16.174C3.60975 16.4055 3.43805 16.6905 3.34193 17.004L2.02093 21.356C1.99509 21.4425 1.99314 21.5343 2.01529 21.6219C2.03743 21.7094 2.08285 21.7892 2.14673 21.853C2.21061 21.9168 2.29055 21.9621 2.37809 21.9841C2.46563 22.0061 2.55749 22.004 2.64393 21.978L6.99693 20.658C7.3101 20.5628 7.59511 20.3921 7.82693 20.161L21.1739 6.812Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M15 5L19 9" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
   </svg>
`;

   const deleteBtn = document.createElement('button');
   deleteBtn.className = 'tasks__delete';
   deleteBtn.type = 'button';
   deleteBtn.dataset.action = 'delete';
   deleteBtn.setAttribute('aria-label', translations[state.settings.language].aria.deleteTask);
   // Добавляем SVG-иконку удаления
   deleteBtn.innerHTML = `
      <svg class="icon icon--md" viewBox="0 0 20 22" aria-hidden="true">
         <path d="M17 5V19C17 19.5304 16.7893 20.0391 16.4142 20.4142C16.0391 20.7893 15.5304 20.7893 15 21H5C4.46957 21 3.96086 20.7893 3.58579 20.4142C3.21071 20.0391 3 19.5304 3 19V5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
         <path d="M1 5H19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
         <path d="M6 5V3C6 2.46957 6.21071 1.96086 6.58579 1.58579C6.96086 1.21071 7.46957 1 8 1H12C12.5304 1 13.0391 1.21071 13.4142 1.58579C13.7893 1.96086 14 2.46957 14 3V5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
      </svg>
      `;


   // Добавляем обе кнопки в контейнер actions
   actions.append(editBtn, deleteBtn);
   // Добавляем label, actions в контейнер li
   li.append(label, actions);

   return li;
};



//! Отрисовка списка задач
/*
  Функция отрисовывает список задач на основе актуального state.
  Сначала фильтрует задачи в соответствии с выбранным фильтром,
  затем очищает список и создаёт DOM-элементы только для видимых задач.
 */
const renderTasks = () => {

   // Получаем массив задач из текущего состояния приложения.
   // В массиве находятся объекты задач с их id, text и completed.
   let visibleTasks = state.tasks.items;

   // Если выбран фильтр "active"
   if (state.tasks.filter === 'active') {

      // оставляем только невыполненные задачи
      visibleTasks = visibleTasks.filter(item => !item.completed);

   } else if (state.tasks.filter === 'completed') {

      // если выбран фильтр "completed"
      // оставляем только выполненные задачи
      visibleTasks = visibleTasks.filter(item => item.completed);
   };

   // Очищаем список задач перед новой отрисовкой
   // (чтобы не было дублирования)
   elements.tasksList.innerHTML = '';


   // ОПЕРАЦИЯ 2. Создаём DOM-элементы для новых задач.
   visibleTasks.forEach(task => {

      // Определяем, редактируется ли текущая задача.
      // Это необходимо, чтобы при создании элемента правильно отобразить
      // обычный текст задачи или поле ввода для её редактирования.

      // Если ID совпадают, isEditing получит true.
      // Если ID не совпадают, isEditing получит false.
      const isEditing = task.id === state.ui.editingTaskId;
      /*
            let isEditing = false;
      
            if (task.id === state.ui.editingTaskId) {
               isEditing = true;
            }
      */

      // Создаём DOM-элемент задачи с учётом режима редактирования.
      const li = createTaskElement(task, isEditing);
      elements.tasksList.appendChild(li);

   });



   // Проверяем: пустой ли список задач
   const isEmpty = visibleTasks.length === 0;
   /*
    Проверяем: пустой ли список задач.
   let isEmpty = false;
   
   if (visibleTasks.length === 0) {
      isEmpty = true;
   }
   */

   // Добавляем или убираем класс "пустого состояния"
   // true  → добавить класс
   // false → убрать класс
   elements.tasks.classList.toggle('tasks--empty', isEmpty);



   //! Счетчик задач

   // Считаем количество невыполненных задач.
   const activeTasksCount = state.tasks.items.filter(task => !task.completed).length;

   // Получаем текущий выбранный язык из state
   // нужен, чтобы взять правильные переводы
   const lang = state.settings.language;

   // Берём объект переводов для "items left"
   // содержит разные формы (one / other)
   const itemsLeft = translations[lang].tasks.itemsLeft;

   /*
    Переменная для хранения выбранной формы текста
   let itemsLeftText;
 
    Если задача одна — используем форму "one"
   if (activeTasksCount === 1) {
 
       Например: "1 item left"
      itemsLeftText = itemsLeft.one;
 
   } else {
 
       Во всех остальных случаях используем форму "other"
       Например: "2 items left", "0 items left"
      itemsLeftText = itemsLeft.other;
   }
*/
   const itemsLeftText = activeTasksCount === 1 ? itemsLeft.one : itemsLeft.other;

   elements.tasksCount.textContent = `${activeTasksCount} ${itemsLeftText}`;


   //! Кнопки фильтров

   // Находим все кнопки фильтров.
   const filterButtons = elements.tasksFilters.querySelectorAll('[data-filter]');

   // Подсвечиваем только кнопку активного фильтра из state.
   // toggle(класс, true) добавляет класс, toggle(класс, false) убирает.
   filterButtons.forEach(button => {
      button.classList.toggle('tasks__filter--active', button.dataset.filter === state.tasks.filter);

      // Обновляем атрибут aria-pressed в соответствии с выбранным фильтром.
      // true — кнопка соответствует активному фильтру.
      // false — кнопка не является активной.
      // Это позволяет скринридерам правильно определять состояние кнопки.
      button.setAttribute('aria-pressed', button.dataset.filter === state.tasks.filter);
   });

};




//? Обработчики событий

// Функция обрабатывает отправку формы добавления задачи.
const handleTaskSubmit = (e) => {

   // Отменяем стандартную отправку формы,
   // чтобы браузер не перезагружал страницу.
   e.preventDefault();

   // Получаем текст из поля ввода elements.taskInput.
   // trim() удаляет пробелы в начале и конце строки.
   const inputText = elements.taskInput.value.trim();

   // Если после удаления пробелов строка пустая,
   // прекращаем выполнение функции.
   if (!inputText) return;

   // Вызываем addTask() и передаём два аргумента:
   // state.tasks — текущее состояние раздела Tasks,
   // inputText — текст новой задачи.
   // Результат работы addTask() записываем в newTasksState.
   const newTasksState = addTask(state.tasks, inputText);

   // Передаём новое состояние Tasks в applyTasksUpdate().
   // Эта функция обновит общий state и сохранит данные,
   // после чего вызовет render() для обновления интерфейса.
   applyTasksUpdate(newTasksState);

   // Очищаем поле ввода после добавления задачи.
   elements.taskInput.value = '';
};
elements.tasksForm.addEventListener('submit', handleTaskSubmit);


// Функция обработки кликов toggle / delete / edit
const handleListClick = (e) => {

   // ищем ближайший элемент с data-action (или сам элемент)
   const target = e.target.closest('[data-action]');
   // e.target — куда кликнули
   // closest — поднимаемся вверх по DOM
   // это нужно, потому что клик может быть по svg, span и т.д.

   // если клик был не по нужным элементам — выходим
   if (!target) return;

   // получаем тип действия (toggle / delete / edit)
   const action = target.dataset.action;

   // находим родительскую задачу (li)
   const li = target.closest('.tasks__item');

   // если по какой-то причине задача не найдена — выходим (защита от ошибок)
   if (!li) return;

   // получаем id задачи из data-атрибута
   // нужен, чтобы понять, с какой задачей работаем
   const liId = li.dataset.id;

   // Если сейчас редактируется какая-то задача, сначала сохраняем её.
   const editingId = state.ui.editingTaskId;

   if (editingId) {

      // Повторный клик по edit у уже редактируемой задачи ничего не меняет.
      if (action === 'edit' && liId === editingId) return;

      // Находим поле редактирования и сохраняем введённый текст.
      const editInput = elements.tasksList.querySelector('.tasks__edit-input');

      if (editInput) {
         commitEdit(editingId, editInput.value);
      }
   }

   switch (action) {
      case 'toggle': {
         // Код переключения выполнения задачи.
         const newTasksState = toggleTask(state.tasks, liId);

         // Находим задачу в обновлённом массиве по её ID.
         const updatedTask = newTasksState.items.find(task => task.id === liId);

         // Проверяем, включена ли автоочистка
         // и стала ли задача выполненной.
         if (state.settings.autoClean && updatedTask.completed) {

            // Удаляем выполненную задачу из обновлённого состояния.
            const cleanedTasksState = deleteTask(newTasksState, liId);

            // Применяем новое состояние без удалённой задачи.
            applyTasksUpdate(cleanedTasksState);

         } else {

            // Если автоочистка выключена или задача не выполнена,
            // применяем состояние с переключённой задачей.
            applyTasksUpdate(newTasksState);
         }

         break;
      }

      case 'delete': {

         // Проверяем, включено ли в настройках подтверждение удаления задач.
         if (state.settings.confirmDelete) {

            // Создаём новый объект state, сохраняя все существующие свойства.
            state = {
               ...state,

               // Создаём новый объект ui, сохраняя все его предыдущие свойства.
               ui: {
                  ...state.ui,

                  // Указываем тип модального окна, которое нужно открыть.
                  // renderModal() использует это значение для определения содержимого модалки.
                  modal: 'confirmDeleteTask',

                  // Сохраняем дополнительные данные, необходимые для выполнения действия после подтверждения.
                  modalData: {

                     // Запоминаем ID задачи, которую пользователь собирается удалить.
                     // Он понадобится позже, когда пользователь нажмёт кнопку Confirm.
                     taskId: liId
                  }
               }
            };

            // Запускаем повторную отрисовку интерфейса.
            // renderModal() увидит новое состояние и откроет модальное окно.
            render();

         } else {

            // Если подтверждение удаления выключено,
            // сразу удаляем выбранную задачу из состояния приложения.
            const newTasksState = deleteTask(state.tasks, liId);

            // Применяем обновлённое состояние задач.
            // Функция также выполняет необходимые действия после изменения задач.
            applyTasksUpdate(newTasksState);
         }

         break;
      }

      case 'edit': {
         // Запускаем редактирование задачи и устанавливаем фокус на поле ввода.
         setEditTask(liId);
         break;
      }
   };

};
elements.tasksList.addEventListener('click', handleListClick);


// Функция обработчика кликов по кнопкам фильтров 
const handleFilterClick = (e) => {
   // e.target — элемент, по которому кликнули
   // closest('[data-filter]') — ищем ближайшую кнопку фильтра
   const target = e.target.closest('[data-filter]');

   // если клик был не по кнопке фильтра — выходим
   if (!target) return;

   // получаем значение фильтра (all / active / completed)
   const actionFilter = target.dataset.filter;

   // если пользователь повторно нажал уже активный фильтр — перерисовка не нужна
   if (state.tasks.filter === actionFilter) return;

   // сохраняем выбранный фильтр в новом state
   state = {
      ...state,
      tasks: {
         ...state.tasks,
         filter: actionFilter,
      },
   };

   // перерисовываем список задач с учётом нового фильтра
   // (активная кнопка фильтра подсветится в renderTasks)
   render();
};
elements.tasksFilters.addEventListener('click', handleFilterClick);


// Функция обрабатывает нажатия кнопок внутри модального окна.
const handleModalClick = (e) => {

   // Получаем значение data-action элемента, по которому кликнули.
   // Например: 'confirm' или 'cancel'.
   const action = e.target.dataset.action;

   // Если у элемента нет data-action, прекращаем выполнение функции.
   if (!action) return;

   // В зависимости от значения action выбираем нужный сценарий.
   switch (action) {

      case 'confirm': {

         // Объявляем переменную для хранения нового состояния задач.
         // Значение будет присвоено внутри одной из веток условия,
         // в зависимости от типа открытого модального окна.
         let newTasksState;

         // Проверяем, какое именно действие пользователь подтвердил.
         // Если открыто окно подтверждения удаления одной задачи:
         if (state.ui.modal === 'confirmDeleteTask') {

            // Получаем ID задачи, которую пользователь собирается удалить.
            // modalData содержит дополнительные данные модального окна,
            // в данном случае — идентификатор выбранной задачи.
            const taskId = state.ui.modalData.taskId;

            // Вызываем deleteTask(), передавая ей текущее состояние задач
            // и ID задачи, которую необходимо удалить.
            // Результат сохраняем в newTasksState.
            newTasksState = deleteTask(state.tasks, taskId);

         } else if (state.ui.modal === 'confirmClearAll') {

            // Если открыто окно подтверждения удаления всех задач,
            // создаём новый объект состояния задач.
            newTasksState = {

               // Копируем все существующие свойства state.tasks,
               // например filter, чтобы сохранить выбранный фильтр.
               ...state.tasks,

               // Заменяем массив задач пустым массивом.
               // В результате все задачи будут удалены.
               items: [],
            };
         }

         // Создаём новый объект state, сохраняя остальные свойства приложения.
         state = {
            // Копируем все свойства предыдущего состояния state.
            ...state,

            // Заменяем старое состояние задач новым,
            // полученным в результате выбранной операции удаления.
            tasks: newTasksState,

            // Создаём новый объект ui, сохраняя остальные свойства интерфейса.
            ui: {
               ...state.ui,

               // Сбрасываем тип модального окна.
               // renderModal() увидит null и закроет диалог.
               modal: null,

               // Очищаем дополнительные данные модального окна,
               // чтобы не осталось ID ранее выбранной задачи.
               modalData: null
            }
         };

         // Сохраняем актуальное состояние приложения в localStorage,
         saveState();

         // Повторно отрисовываем интерфейс с учётом обновлённого состояния.
         // renderModal() обнаружит modal === null и закроет диалог.
         render();

         // Завершаем выполнение текущего case.
         break;
      }

      case 'cancel': {

         // Создаём новый объект state, сохраняя остальные свойства приложения.
         state = {
            ...state,

            // Создаём новый объект ui, сохраняя остальные свойства интерфейса.
            ui: {
               ...state.ui,

               // Сбрасываем тип модального окна.
               // renderModal() увидит null и закроет диалог.
               modal: null,

               // Очищаем дополнительные данные модального окна,
               // чтобы не осталось ID ранее выбранной задачи.
               modalData: null
            }
         };

         // Повторно отрисовываем интерфейс с учётом обновлённого состояния.
         // renderModal() обнаружит modal === null и закроет диалог.
         render();

         // Завершаем выполнение текущего case.
         break;
      }
   }
};
elements.modal.addEventListener('click', handleModalClick);

const handleModalClose = () => {
   if (state.ui.modal !== null) {
      // Создаём новый объект state, сохраняя остальные свойства приложения.
      state = {
         ...state,

         // Создаём новый объект ui, сохраняя остальные свойства интерфейса.
         ui: {
            ...state.ui,

            // Сбрасываем тип модального окна.
            // renderModal() увидит null и закроет диалог.
            modal: null,

            // Очищаем дополнительные данные модального окна,
            // чтобы не осталось ID ранее выбранной задачи.
            modalData: null
         }
      };
      render();
   }
};
elements.modal.addEventListener('close', handleModalClose);


// Функция обрабатывает нажатие кнопки очистки всех задач.
const handleClearAll = () => {

   // Проверяем, есть ли задачи для удаления.
   // Если массив items пустой, прекращаем выполнение функции,
   // поскольку удалять нечего.
   if (state.tasks.items.length === 0) return;


   // Проверяем, включено ли в настройках подтверждение удаления задач.
   if (state.settings.confirmDelete) {

      // Создаём новый объект state, сохраняя все существующие свойства приложения.
      state = {
         // Копируем все свойства предыдущего состояния state.
         // Благодаря этому tasks и settings сохраняют свои значения.
         ...state,

         // Создаём новый объект ui, сохраняя все его предыдущие свойства.
         ui: {
            // Копируем все существующие свойства state.ui.
            ...state.ui,

            // Указываем тип модального окна, которое нужно открыть.
            // renderModal() использует это значение для определения содержимого модалки.
            modal: 'confirmClearAll',

            // Очищаем дополнительные данные модального окна.
            // При удалении всех задач конкретный taskId не требуется.
            modalData: null,
         }
      };

      // Повторно отрисовываем интерфейс.
      // renderModal() увидит новое значение modal и откроет модальное окно.
      render();

   } else {

      // Создаём новый объект состояния Tasks,
      // не изменяя исходный объект напрямую.
      const newTasksState = {

         // Копируем все существующие свойства state.tasks,
         // например filter, чтобы сохранить выбранный фильтр.
         ...state.tasks,

         // Заменяем старый массив задач пустым массивом.
         // В результате все задачи будут удалены.
         items: [],
      };

      // Передаём новое состояние Tasks в applyTasksUpdate().
      // Функция обновит общий state, сохранит данные в localStorage
      // и повторно отрисует интерфейс.
      applyTasksUpdate(newTasksState);
   }
};
elements.allClearBtn.addEventListener('click', handleClearAll);



//? Обновление состояния приложения. Сохранение и запуск рендеринга

// Создаём функцию для применения нового состояния Tasks.
// tasksState — новое состояние Tasks, которое передадим при вызове функции.
/*
 Обновляет состояние задач (tasks) и при необходимости — состояние интерфейса (ui).
 
 tasksState — новое состояние задач, которое мы хотим записать в state.
 
 uiPatch = {} — дополнительный объект с изменениями интерфейса.
 
 По умолчанию uiPatch — пустой объект.
 Это означает, что если мы не передали второй аргумент,
 дополнительные изменения интерфейса не требуются.
 
 В uiPatch можно передать одно или несколько свойств из state.ui.
 Например: { editingTaskId: null } или { editingTaskId: null, sidebarOpen: false }.
 
 Важно: uiPatch — это не конкретное свойство состояния.
 Это обычный объект, который содержит те свойства state.ui,
 значения которых мы хотим изменить.
*/
const applyTasksUpdate = (tasksState, uiPatch = {}) => {

   // Создаём новый объект state, не изменяя старый напрямую.
   state = {
      ...state, // Копируем все свойства предыдущего состояния.

      // Заменяем старое состояние задач новым.
      tasks: tasksState,

      // Создаём новый объект ui.
      ui: {
         ...state.ui, // Сохраняем все прежние свойства интерфейса.

         // Применяем дополнительные изменения из uiPatch.
         // Например, commitEdit() передал applyTasksUpdate(newTasksState, { editingTaskId: null });
         // Поэтому editingTaskId заменится на null.
         // Остальные свойства ui сохранят свои прежние значения.
         ...uiPatch
      }
   };

   // Сохраняем актуальные данные приложения в localStorage.
   saveState();

   // Обновляем интерфейс на основе нового состояния state.
   render();
};




//? Общая функция рендера приложения.

//  Запускает отдельные render-функции,которые синхронизируют состояние приложения с DOM.
const render = () => {

   // Обновляем тему приложения
   // в соответствии с текущим themeMode в state.
   renderTheme();

   // Обновляем тексты интерфейса
   // в соответствии с выбранным языком в state.
   renderTranslations();

   // Обновляем элементы настроек
   // в соответствии с текущими настройками в state.
   renderSettings();

   // Обновляем экраны
   // в соответствии с выбранным экраном в state.
   renderScreen();

   // Обновляем навигацию
   // в соответствии с выбранным экраном в state.
   renderNavigation();

   // Обновляем состояние sidebar
   // в соответствии с sidebarOpen в state.
   renderSidebar();

   // Обновляем список задач.
   renderTasks();

   // Обновляем модальное окно
   // в соответствии с текущим состоянием state.
   renderModal();
};




//? Функция модельного окна

// Синхронизирут открытие и закрытие <dialog> с state.ui.modal.
const renderModal = () => {
   // получаем текущий язык
   const lang = state.settings.language;

   // проверяем: нужно ли показывать модалку
   const shouldOpen = state.ui.modal !== null;

   // проверяем: открыта ли модалка сейчас в DOM
   const isOpen = elements.modal.open;


   // --- ТЕКСТ МОДАЛКИ ---

   // Проверяем, должна ли модалка быть открыта.
   if (shouldOpen) {

      // Если требуется подтверждение удаления одной задачи,
      if (state.ui.modal === 'confirmDeleteTask') {

         // устанавливаем соответствующий текст с учётом выбранного языка.
         elements.modalText.textContent = translations[lang].modal.deleteOne;

         // Если требуется подтверждение очистки всех задач,
      } else if (state.ui.modal === 'confirmClearAll') {

         // устанавливаем соответствующий текст.
         elements.modalText.textContent = translations[lang].modal.deleteAll;

      } else {

         // Защита от неизвестного типа модалки:
         // очищаем текст, чтобы не отображалось некорректное сообщение.
         elements.modalText.textContent = "";
      }

   } else {

      // Если модалка не должна быть открыта,
      // очищаем текст, чтобы при следующем открытии
      // не осталось сообщения от предыдущего действия.
      elements.modalText.textContent = "";
   }



   // --- ОТКРЫТИЕ МОДАЛКИ ---

   if (shouldOpen && !isOpen) {
      // Открываем модальное окно.
      elements.modal.showModal();
   }

   // --- ЗАКРЫТИЕ МОДАЛКИ ---

   else if (!shouldOpen && isOpen) {

      // Запускаем закрытие.
      elements.modal.close();
   }
};














init();



// Ключ, под которым данные приложения хранятся в localStorage.
const STORAGE_KEY = 'todo-app-data';



// Сохраняет persistent-данные текущего состояния приложения.
const saveState = () => {
   // Собираем только те данные, которые должны переживать перезагрузку страницы.
   const persistentData = {
      // Список задач. Сохраняем только id, text и completed,
      // чтобы временные поля (например, старый isEditing) не попадали в localStorage.
      tasks: state.tasks.items.map(({ id, text, completed }) => ({ id, text, completed })),

      settings: state.settings, // Пользовательские настройки
   };

   // Пытаемся сохранить persistentData в localStorage.
   // Если во время сохранения возникнет ошибка, выполнение перейдёт в catch.
   try {
      // Преобразуем объект persistentData в JSON-строку
      // и сохраняем его в localStorage по ключу STORAGE_KEY.
      localStorage.setItem(STORAGE_KEY, JSON.stringify(persistentData));

   } catch (error) {
      // Если сохранить данные не удалось, перехватываем ошибку,
      // чтобы она не прервала дальнейшую работу приложения.

      // Выводим предупреждение в консоль с описанием ошибки.
      console.warn('Failed to save application data:', error);
   }

};
/*
Можно мысленно читать справа налево:

persistentData — объект с тем, что хотим сохранить.
JSON.stringify(persistentData) — превращаем объект в строку.
STORAGE_KEY — имя, под которым храним данные.
setItem() — записываем строку в localStorage.
*/



// Проверяет, соответствует ли восстановленный объект базовой структуре сохранённых данных приложения.

const validateSavedData = (parsedData) => {
   // Объявляем функцию validateSavedData.
   // parsedData — объект с данными, полученными из localStorage.
   // Функция проверяет структуру данных и возвращает true или false.

   if (
      // Проверяем, что parsedData не равен null.
      // null означает отсутствие значения объекта.

      parsedData !== null &&

      // Проверяем, что parsedData имеет тип 'object'.
      // Это исключает строки, числа, boolean и другие типы.
      // Оператор && означает, что следующее условие
      // проверяется только при выполнении предыдущего.

      typeof parsedData === 'object' &&

      // Проверяем, что свойство settings не равно null.
      // Это важно, потому что typeof null возвращает 'object'.

      parsedData.settings !== null &&

      // Проверяем, что settings имеет тип 'object'.
      // Так мы ожидаем получить объект с настройками приложения.

      typeof parsedData.settings === 'object' &&

      // Проверяем, что settings не является массивом.
      // Array.isArray() возвращает true для массива,
      // а оператор ! превращает true в false и наоборот.

      !Array.isArray(parsedData.settings) &&

      // Проверяем, что tasks является массивом.
      // Array.isArray() возвращает true, если значение — массив.

      Array.isArray(parsedData.tasks)
   ) {
      // Если все условия выше выполнены,
      // возвращаем true — структура прошла проверку.

      return true;
   }

   // Если хотя бы одно условие не выполнено,
   // выполнение переходит сюда и возвращается false.

   return false;
};

/*
Можно мысленно читать справа налево:
parsedData !== null 
           ↓
"parsedData не равен null?"
   
typeof parsedData === 'object'
            ↓
"parsedData — это объект?"

typeof parsedData.settings === 'object'
            ↓
"parsedData.settings — это объект?"

Array.isArray(parsedData.tasks)
            ↓
"parsedData.tasks — это массив?"
*/



// Восстанавливает сохранённые задачи и настройки из localStorage.
const restoreState = () => {

   // Начинаем основной блок обработки ошибок.
   // Он защищает всю операцию восстановления данных:
   // чтение, преобразование, проверку и обновление state.
   try {

      // Получаем сохранённые данные из localStorage
      // по ключу STORAGE_KEY.
      // Если данных нет, getItem() возвращает null.
      const savedData = localStorage.getItem(STORAGE_KEY);


      // Проверяем, существуют ли сохранённые данные.
      // Если savedData равен null, восстановление не требуется.
      if (savedData) {

         // Преобразуем полученную JSON-строку
         // обратно в обычный JavaScript-объект.
         const parsedData = JSON.parse(savedData);


         // Проверяем структуру восстановленных данных.
         // validateSavedData() возвращает true или false.
         const isValid = validateSavedData(parsedData);


         // Если структура данных корректна,
         // переходим к восстановлению state.
         if (isValid) {

            // Создаём новый объект state на основе текущего состояния.
            // Spread (...) копирует существующие свойства state.
            // Благодаря этому временные данные интерфейса, например ui,
            // не теряются при восстановлении.
            state = {
               ...state,

               // Создаём новый объект tasks.
               tasks: {

                  // Копируем существующие свойства tasks,
                  // например filter, чтобы сохранить текущий фильтр.
                  ...state.tasks,

                  // Восстанавливаем сохранённый список задач.
                  // parsedData.tasks содержит массив задач из localStorage.
                  items: parsedData.tasks,
               },

               // Восстанавливаем настройки пользователя.
               // Сначала копируем настройки по умолчанию из state.settings.
               // Затем перезаписываем их сохранёнными значениями.
               // Это позволяет сохранить новые настройки по умолчанию,
               // которых может ещё не быть в старых сохранённых данных.
               settings: {
                  ...state.settings,
                  ...parsedData.settings
               },
            };


         } else {

            // Если сохранённые данные не прошли проверку,
            // пытаемся удалить их из localStorage.
            // Начальное состояние state при этом остаётся без изменений.

            // Начинаем отдельную обработку возможной ошибки удаления.
            // Она нужна потому, что сам removeItem() тоже может выбросить ошибку.
            try {

               // Удаляем некорректные сохранённые данные
               // по ключу STORAGE_KEY.
               localStorage.removeItem(STORAGE_KEY);

            } catch {

               // Если удалить данные не удалось,
               // перехватываем ошибку, чтобы она не прервала работу приложения.
               // Дополнительных действий не выполняем.
            }
         }
      }


   } catch {

      // Сюда выполнение попадает, если ошибка возникла
      // в основном блоке try.
      // Например, если браузер запретил доступ к localStorage
      // или JSON.parse() не смог преобразовать повреждённую JSON-строку.

      // Даже при возникновении основной ошибки
      // пытаемся удалить некорректные или недоступные для обработки данные.
      // Для этого используем отдельный вложенный try...catch.
      try {

         // Пытаемся удалить сохранённые данные из localStorage.
         localStorage.removeItem(STORAGE_KEY);

      } catch {

         // Если удаление тоже завершилось ошибкой,
         // перехватываем её, чтобы не допустить повторного прерывания выполнения.
         // Ничего больше не делаем.
      }
   }
};










/*
// Проверяет одну задачу на соответствие базовой структуре.
// Функция ничего не изменяет и только возвращает true или false.
const validateTask = (task) => {

   // Проверяем тип каждого обязательного свойства задачи.
   // Все условия должны быть true одновременно.
   if (
      // Проверяем, что task является объектом и не равен null
      task !== null && typeof task === 'object' &&

      // Проверяем, что id является строкой.
      typeof task.id === 'string' &&

      // Проверяем, что text является строкой.
      typeof task.text === 'string' &&

      // Проверяем, что completed является логическим значением: true или false.
      typeof task.completed === 'boolean'
   ) {
      // Если все проверки пройдены, задача считается валидной.
      return true;
   }

   // Если хотя бы одна проверка не пройдена,
   // задача считается невалидной.
   return false;
};



const validateSettings = (settings) => {
   if (
      typeof settings.language === 'string' &&
      typeof settings.themeMode === 'string' &&
      typeof settings.autoClean === 'boolean' &&
      typeof settings.confirmDelete === 'boolean'
   ) {
      return true;
   }
   return false;
};



// Проверяет, соответствуют ли сохранённые данные
// ожидаемой структуре приложения.
const validateSavedData = (parsedData) => {
   // Проверяем, что полученные данные являются объектом
   // и не равны null.
   if (parsedData !== null && typeof parsedData === 'object') {

      // Проверяем основные части сохранённых данных:
      // их наличие, ожидаемые типы и корректность задач.
      if (
         // Проверяем, что в сохранённых данных существует свойство "tasks".
         // Object.hasOwn() проверяет наличие собственного свойства объекта.
         Object.hasOwn(parsedData, 'tasks') &&

         // Проверяем, что в сохранённых данных существует свойство "settings".
         Object.hasOwn(parsedData, 'settings') &&

         // Проверяем, что значение "tasks" действительно является массивом.
         // Array.isArray() возвращает true, если переданное значение — массив.
         Array.isArray(parsedData.tasks) &&

         // Проверяем, что значение "settings" имеет тип "object".
         // typeof возвращает тип переданного значения.
         typeof parsedData.settings === 'object' &&

         // Дополнительно проверяем, что settings не является null.
         // typeof null === 'object', поэтому одной проверки typeof недостаточно.
         parsedData.settings !== null &&

         // Проверяем каждую задачу в массиве через validateTask().
         // every() возвращает true только если все задачи прошли проверку.
         // Если хотя бы одна задача невалидна, возвращается false.
         parsedData.tasks.every(validateTask) &&

         // Проверяем объект настроек через validateSettings().
         validateSettings(parsedData.settings)
      ) {
         // Если сохранённые данные соответствуют ожидаемой структуре,
         // они проходят базовую проверку.
         return true;
      }

   }

   // Если данные не соответствуют базовой структуре,
   // считаем их невалидными.
   return false;
};



// Сохраняет persistent-данные текущего состояния приложения.
const saveState = () => {
   // Собираем только те данные, которые должны переживать перезагрузку страницы.
   const persistentData = {
      tasks: state.tasks.items, // Список задач
      settings: state.settings, // Пользовательские настройки
   };

   // Преобразуем объект в JSON-строку и сохраняем его в localStorage.
   localStorage.setItem(STORAGE_KEY, JSON.stringify(persistentData));
};



// Восстанавливает persistent-данные из localStorage.
const restoreState = () => {
   // Получаем сохранённые данные по ключу.
   // Если данных нет, getItem() возвращает null.
   const savedData = localStorage.getItem(STORAGE_KEY);

   // Продолжаем восстановление только если сохранённые данные существуют.
   if (savedData) {
      try {
         // Преобразуем JSON-строку обратно в JavaScript-объект.
         const parsedData = JSON.parse(savedData);

         // Проверяем, соответствует ли объект базовой структуре
         // сохранённых данных приложения.
         const isValid = validateSavedData(parsedData);

         if (isValid) {
            // Если сохранённые данные соответствуют ожидаемой структуре,
            // восстанавливаем их в state.
            state.tasks.items = parsedData.tasks;

            // Восстанавливаем сохранённые настройки пользователя.
            state.settings = parsedData.settings;
         } else {
            // Если сохранённые данные не соответствуют ожидаемой структуре,
            // удаляем их из localStorage.
            // state при этом остаётся с начальными данными.
            localStorage.removeItem(STORAGE_KEY);
         }

      } catch (error) {
         // Если JSON повреждён и не может быть распарсен,
         // удаляем некорректные данные из localStorage.
         localStorage.removeItem(STORAGE_KEY);
      }
   }
};
*/



/*
 * Тексты интерфейса «Накрываем!». Язык выбирается полем `lang` в config/menu.js ('ru' или 'en').
 * UI strings. The language is set with `lang` in config/menu.js ('ru' or 'en').
 *
 * Чтобы добавить язык, скопируйте блок en, переведите строки и укажите код языка в menu.js.
 * To add a language, copy the `en` block, translate it and set `lang` in menu.js.
 * {n}, {name}… — подстановки. Объект {one, few, many, other} — формы множественного числа
 * по правилам Intl.PluralRules для этого языка.
 */
window.NAKR_I18N = {
  ru: {
    loading: 'Загружаем стол…',
    noConfig: 'Не удалось загрузить меню (config.js). Проверьте файл config/menu.js на сервере.',
    serverDown: 'Сервер голосования не отвечает. Попробуйте обновить страницу чуть позже.',
    saveFailed: 'Не удалось сохранить голос, попробуйте ещё раз',
    defaultTitle: 'Праздничный стол',
    toHome: 'На главную',
    navTable: 'Стол', navVote: 'Голосовать', navResults: 'Итоги', navInvite: 'Позвать', me: 'Я: {name}',
    guest: 'Гость', guestSuggestion: 'Предложение гостя',
    varsCount: { one: '{n} вариант на выбор', few: '{n} варианта на выбор', many: '{n} вариантов на выбор', other: '{n} варианта на выбор' },
    dishes: { one: '{n} блюдо', few: '{n} блюда', many: '{n} блюд', other: '{n} блюда' },
    votes: { one: '{n} голос', few: '{n} голоса', many: '{n} голосов', other: '{n} голоса' },
    guests: { one: '{n} гость', few: '{n} гостя', many: '{n} гостей', other: '{n} гостя' },
    places: { one: '{n} место', few: '{n} места', many: '{n} мест', other: '{n} места' },
    variantsShort: { one: '{n} вариант', few: '{n} варианта', many: '{n} вариантов', other: '{n} варианта' },

    startVoting: 'Начать голосование →', continueVoting: 'Продолжить голосование →',
    tapDishHint: 'Нажмите на блюдо, чтобы узнать, кто его выбрал',
    emptyTable: 'Стол пока пуст.<br>Голосуйте, и блюда появятся здесь',
    seatsTaken: 'из {total} мест на столе занято · проголосовали {guests}',
    alreadyVoted: 'Уже голосовали:',
    onTableTitle: 'Что на столе', tapToOpen: 'нажмите, чтобы раскрыть', tapToClose: 'нажмите, чтобы свернуть',
    onTableHint: 'Нажмите на блюдо, чтобы посмотреть варианты и кто его выбрал.',
    xOfY: '{x} из {y}',

    chooseCategory: 'Выберите категорию',
    chooseCategoryText: 'Можно голосовать хоть в одной категории, хоть во всех. В каждой категории можно выбрать чуть больше блюд, чем мест на столе',
    chooseCategoryExtra: ', плюс один экстра-голос в любую категорию',
    catMeta: '{dishes} · на стол {places} · вы выбрали {mine}, можно до {lim}',
    how1t: '1. Откройте категорию', how1: 'Каждая категория на своей странице, с крупными фото.',
    how2t: '2. Отметьте блюда', how2: 'Можно выбрать чуть больше, чем встанет на стол.', how2extra: 'Экстра-голос можно потратить в любой категории.',
    how3t: '3. Смотрите, как накрывается стол', how3: 'Лидеры каждой категории сразу появляются на столе вверху.',

    resultsTitle: 'Итоги голосования', resultsText: 'Выделены блюда, которые сейчас на столе.', noVotesYet: 'Голосов пока нет',

    allCategories: '← Все категории',
    pickedOf: 'Выбрано <b>{n}</b> из {lim}',
    extraUsedHere: 'включая экстра-голос', extraFree: '+1 экстра-голос в любой категории',
    all: 'Все', searchPh: 'Поиск по названию и составу', nothingFound: 'Ничего не нашлось',
    picked: 'Выбрано', pickVariant: 'Выбрать вариант', pick: 'Выбрать',
    ariaPick: '{dish}: выбрать', ariaUnpick: '{dish}: убрать из выбора',
    onTable: 'На столе', fromGuest: 'От гостя', badgeNew: 'Новинка',
    more: 'Подробнее', andMore: ' и ещё {n}',
    suggestTitle: 'Нет любимого блюда?',
    suggestText: 'Добавьте его в категорию «{cat}». Остальные гости тоже смогут за него проголосовать.',
    suggestName: 'Название', suggestDesc: 'Состав или комментарий', suggestAdd: 'Добавить', suggestAdded: 'Блюдо добавлено',

    prevCat: 'Назад: {cat}', firstCat: 'Это первая категория', prevCatAria: 'Предыдущая категория',
    navStat: 'Выбрано <em>{n}</em> из {lim}{extra} · {i}/{total}', navExtra: ' + экстра',
    toTable: 'К столу →', done: 'Готово ✓',
    categories: 'Категории', viewTable: 'Смотреть стол', close: 'Закрыть',
    catListMeta: 'на стол {places} · можно выбрать {lim}',

    extraUsed: 'Использован экстра-голос в категории «{cat}»',
    limitReached: 'В «{cat}» уже выбрано {n}. Снимите одно блюдо, чтобы выбрать другое',
    fullGoNext: 'Выбрано {n} из {lim}. Можно идти дальше: «{next}» →',
    fullLast: 'Выбрано {n} из {lim}. Это последняя категория',

    sendPicked: 'Выбрано {dishes}', sentHint: 'Голос отправлен, изменения сохраняются сами',
    notAllNeeded: 'Не обязательно выбирать во всех категориях',
    send: 'Отправить голос', sentOk: 'Отправлено ✓',
    thanks: 'Спасибо, {name}!', thanksBody: 'Ваш голос учтён: {dishes} в категориях: {cats}.',
    sentTitle: 'Голос отправлен',
    changeAnytime: 'Выбор можно поменять в любой момент: просто вернитесь в категории, изменения сохранятся сами.',
    keepPicking: 'Продолжить выбор', backToTable: 'К столу',

    variantsHint: 'Можно отметить несколько вариантов: каждый займёт один голос в категории.',
    removeAllVariants: 'Снять все варианты',

    rank: '{n}-е место в категории', variants: 'Варианты', whoPicked: 'Кто выбрал', nobodyYet: 'Пока никто не выбрал — будьте первым',
    changeMyPick: 'Изменить мой выбор', inMyPicksRemove: '✓ В моём выборе — убрать', vote: 'Голосую', wholeCategory: 'Вся категория',

    nameTitle: 'Как вас зовут?', nameText: 'Имя увидят другие гости в списке проголосовавших.', namePh: 'Например, Маша', next: 'Продолжить',

    inviteTitle: 'Позвать гостей',
    inviteText: 'Отправьте гостям ссылку на эту страницу. Каждый голосует сам, а стол заполняется по общим голосам.',
    inviteNote: 'Регистрация не нужна: гость открывает ссылку, вводит имя и голосует.',
    copyLink: 'Скопировать ссылку', linkCopied: 'Ссылка скопирована', copyManually: 'Скопируйте ссылку вручную',
  },

  en: {
    loading: 'Setting the table…',
    noConfig: 'Could not load the menu (config.js). Check config/menu.js on the server.',
    serverDown: 'The voting server is not responding. Please refresh the page a bit later.',
    saveFailed: 'Could not save your vote, please try again',
    defaultTitle: 'Party table',
    toHome: 'Home',
    navTable: 'Table', navVote: 'Vote', navResults: 'Results', navInvite: 'Invite', me: 'Me: {name}',
    guest: 'Guest', guestSuggestion: 'Suggested by a guest',
    varsCount: { one: '{n} option', other: '{n} options' },
    dishes: { one: '{n} dish', other: '{n} dishes' },
    votes: { one: '{n} vote', other: '{n} votes' },
    guests: { one: '{n} guest', other: '{n} guests' },
    places: { one: '{n} spot', other: '{n} spots' },
    variantsShort: { one: '{n} option', other: '{n} options' },

    startVoting: 'Start voting →', continueVoting: 'Continue voting →',
    tapDishHint: 'Tap a dish to see who picked it',
    emptyTable: 'The table is empty for now.<br>Vote, and dishes will appear here',
    seatsTaken: 'of {total} spots on the table filled · {guests} voted',
    alreadyVoted: 'Already voted:',
    onTableTitle: 'On the table', tapToOpen: 'tap to expand', tapToClose: 'tap to collapse',
    onTableHint: 'Tap a dish to see its options and who picked it.',
    xOfY: '{x} of {y}',

    chooseCategory: 'Pick a category',
    chooseCategoryText: 'Vote in one category or in all of them. In each category you can pick a few more dishes than there are spots on the table',
    chooseCategoryExtra: ', plus one extra vote for any category',
    catMeta: '{dishes} · {places} on the table · you picked {mine} of {lim}',
    how1t: '1. Open a category', how1: 'Each category has its own page with big photos.',
    how2t: '2. Pick dishes', how2: 'You can pick a bit more than will fit on the table.', how2extra: 'The extra vote can be used in any category.',
    how3t: '3. Watch the table fill up', how3: 'The leaders of each category show up on the table above right away.',

    resultsTitle: 'Results', resultsText: 'Highlighted dishes are on the table right now.', noVotesYet: 'No votes yet',

    allCategories: '← All categories',
    pickedOf: 'Picked <b>{n}</b> of {lim}',
    extraUsedHere: 'including the extra vote', extraFree: '+1 extra vote for any category',
    all: 'All', searchPh: 'Search by name or ingredients', nothingFound: 'Nothing found',
    picked: 'Picked', pickVariant: 'Choose option', pick: 'Pick',
    ariaPick: '{dish}: pick', ariaUnpick: '{dish}: remove from my picks',
    onTable: 'On the table', fromGuest: 'From a guest', badgeNew: 'New',
    more: 'Details', andMore: ' and {n} more',
    suggestTitle: 'Missing your favourite?',
    suggestText: 'Add it to “{cat}”. Other guests will be able to vote for it too.',
    suggestName: 'Dish name', suggestDesc: 'Ingredients or a comment', suggestAdd: 'Add', suggestAdded: 'Dish added',

    prevCat: 'Back: {cat}', firstCat: 'This is the first category', prevCatAria: 'Previous category',
    navStat: 'Picked <em>{n}</em> of {lim}{extra} · {i}/{total}', navExtra: ' + extra',
    toTable: 'To the table →', done: 'Done ✓',
    categories: 'Categories', viewTable: 'View the table', close: 'Close',
    catListMeta: '{places} on the table · pick up to {lim}',

    extraUsed: 'Extra vote used in “{cat}”',
    limitReached: 'You already picked {n} in “{cat}”. Remove one to pick another',
    fullGoNext: 'Picked {n} of {lim}. On to “{next}” →',
    fullLast: 'Picked {n} of {lim}. This is the last category',

    sendPicked: '{dishes} picked', sentHint: 'Vote sent, changes are saved automatically',
    notAllNeeded: 'You don’t have to vote in every category',
    send: 'Send my vote', sentOk: 'Sent ✓',
    thanks: 'Thank you, {name}!', thanksBody: 'Your vote is in: {dishes} in {cats}.',
    sentTitle: 'Vote sent',
    changeAnytime: 'You can change your picks any time: just go back to the categories, changes are saved automatically.',
    keepPicking: 'Keep picking', backToTable: 'To the table',

    variantsHint: 'You can pick several options: each one uses one vote in the category.',
    removeAllVariants: 'Remove all options',

    rank: '#{n} in the category', variants: 'Options', whoPicked: 'Picked by', nobodyYet: 'Nobody has picked it yet, be the first',
    changeMyPick: 'Change my pick', inMyPicksRemove: '✓ In my picks, remove', vote: 'Vote', wholeCategory: 'Whole category',

    nameTitle: 'What’s your name?', nameText: 'Other guests will see it in the list of voters.', namePh: 'E.g. Alex', next: 'Continue',

    inviteTitle: 'Invite guests',
    inviteText: 'Send your guests a link to this page. Everyone votes on their own, and the table fills up from all the votes.',
    inviteNote: 'No sign-up needed: a guest opens the link, enters a name and votes.',
    copyLink: 'Copy link', linkCopied: 'Link copied', copyManually: 'Copy the link manually',
  },
};

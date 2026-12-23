/*
  Файл index.js является точкой входа в наше приложение
  и только он должен содержать логику инициализации нашего приложения
  используя при этом импорты из других файлов

  Из index.js не допускается что то экспортировать
*/

import {getUserInfo, getCardList, setUserInfo, setUserAvatar, addCard, deleteCardRequest, changeLikeCardStatus} from "./components/api.js";
import {openModalWindow, closeModalWindow, setCloseModalWindowEventListeners} from "./components/modal.js";
import {enableValidation, clearValidation} from "./components/validation.js";
import {createCardElement, deleteCard, updateCardLikes} from "./components/card.js";

// DOM узлы
const placesWrap = document.querySelector(".places__list");
const profileFormModalWindow = document.querySelector(".popup_type_edit");
const profileForm = profileFormModalWindow.querySelector(".popup__form");
const profileTitleInput = profileForm.querySelector(".popup__input_type_name");
const profileDescriptionInput = profileForm.querySelector(".popup__input_type_description");

const cardFormModalWindow = document.querySelector(".popup_type_new-card");
const cardForm = cardFormModalWindow.querySelector(".popup__form");
const cardNameInput = cardForm.querySelector(".popup__input_type_card-name");
const cardLinkInput = cardForm.querySelector(".popup__input_type_url");

const imageModalWindow = document.querySelector(".popup_type_image");
const imageElement = imageModalWindow.querySelector(".popup__image");
const imageCaption = imageModalWindow.querySelector(".popup__caption");

const openProfileFormButton = document.querySelector(".profile__edit-button");
const openCardFormButton = document.querySelector(".profile__add-button");

const profileTitle = document.querySelector(".profile__title");
const profileDescription = document.querySelector(".profile__description");
const profileAvatar = document.querySelector(".profile__image");

const avatarFormModalWindow = document.querySelector(".popup_type_edit-avatar");
const avatarForm = avatarFormModalWindow.querySelector(".popup__form");
const avatarInput = avatarForm.querySelector(".popup__input");
const cardInfoModalWindow = document.querySelector(".popup_type_info");
const cardInfoTitle = cardInfoModalWindow.querySelector(".popup__title");
const cardInfoList = cardInfoModalWindow.querySelector(".popup__info");
const cardInfoUsersTitle = cardInfoModalWindow.querySelector(".popup__text");
const cardInfoUsersList = cardInfoModalWindow.querySelector(".popup__list");

const infoDefinitionTemplate = document.getElementById(
    "popup-info-definition-template"
);
const userPreviewTemplate = document.getElementById(
    "popup-info-user-preview-template"
);
let userId;
const validationSettings = {
    formSelector: ".popup__form",
    inputSelector: ".popup__input",
    submitButtonSelector: ".popup__button",
    inactiveButtonClass: "popup__button_disabled",
    inputErrorClass: "popup__input_type_error",
    errorClass: "popup__error_visible",
};

const formatDate = (date) => {
    return date.toLocaleDateString("ru-RU", {
        year: "numeric",
        month: "long",
        day: "numeric",
    });
};

const createInfoString = (term, description) => {
    const infoElement = infoDefinitionTemplate.content
        .querySelector(".popup__info-item")
        .cloneNode(true);

    infoElement.querySelector(".popup__info-term").textContent = term;
    infoElement.querySelector(".popup__info-description").textContent = description;

    return infoElement;
};

const createUserPreview = (user) => {
    const userElement = userPreviewTemplate.content
        .querySelector(".popup__list-item")
        .cloneNode(true);

    userElement.textContent = user.name;

    return userElement;
};

const handleInfoClick = (cardId) => {
    getCardList()
        .then((cards) => {
            const cardData = cards.find((card) => card._id === cardId);

            if (!cardData) {
                throw new Error("Карточка больше не существует");
            }

            cardInfoTitle.textContent = "Информация о карточке";
            cardInfoList.replaceChildren();
            cardInfoUsersList.replaceChildren();

            cardInfoList.append(
                createInfoString("Название:", cardData.name),
                createInfoString("Автор:", cardData.owner.name),
                createInfoString(
                    "Дата создания:",
                    formatDate(new Date(cardData.createdAt))
                ),
                createInfoString("Количество лайков:", cardData.likes.length)
            );

            cardInfoUsersTitle.textContent = cardData.likes.length > 0
                ? "Карточку лайкнули:"
                : "Пока никто не поставил лайк";

            cardData.likes.forEach((user) => {
                cardInfoUsersList.append(createUserPreview(user));
            });

            openModalWindow(cardInfoModalWindow);
        })
        .catch((err) => {
            console.error(err);
        });
};

const handlePreviewPicture = ({name, link}) => {
    imageElement.src = link;
    imageElement.alt = name;
    imageCaption.textContent = name;
    openModalWindow(imageModalWindow);
};

const handleProfileFormSubmit = (evt) => {
    evt.preventDefault();

    const buttonElement = profileForm.querySelector(".popup__button");
    buttonElement.textContent = "Сохранение...";

    setUserInfo({
        name: profileTitleInput.value,
        about: profileDescriptionInput.value,
    })
        .then((userData) => {
            profileTitle.textContent = userData.name;
            profileDescription.textContent = userData.about;

            closeModalWindow(profileFormModalWindow);
        })
        .catch((err) => {
            console.error(err);
        })
        .finally(() => {
            buttonElement.textContent = "Сохранить";
        });
};

const handleAvatarFromSubmit = (evt) => {
    evt.preventDefault();

    const buttonElement = avatarForm.querySelector(".popup__button");
    buttonElement.textContent = "Сохранение...";

    setUserAvatar(avatarInput.value)
        .then((userData) => {
            profileAvatar.style.backgroundImage = `url("${userData.avatar}")`;

            avatarForm.reset();
            closeModalWindow(avatarFormModalWindow);
        })
        .catch((err) => {
            console.error(err);
        })
        .finally(() => {
            buttonElement.textContent = "Сохранить";
        });
};

const handleLikeCard = (cardElement, cardId, isLiked) => {
    changeLikeCardStatus(cardId, isLiked)
        .then((cardData) => {
            updateCardLikes(cardElement, cardData.likes, userId);
        })
        .catch((err) => {
            console.error(err);
        });
};

const handleDeleteCard = (cardElement, cardId) => {
    deleteCardRequest(cardId)
        .then(() => {
            deleteCard(cardElement);
        })
        .catch((err) => {
            console.error(err);
        });
};

const handleCardFormSubmit = (evt) => {
    evt.preventDefault();

    const buttonElement = cardForm.querySelector(".popup__button");
    buttonElement.textContent = "Создание...";

    addCard({
        name: cardNameInput.value,
        link: cardLinkInput.value,
    })
        .then((cardData) => {
            placesWrap.prepend(
                createCardElement(
                    cardData,
                    {
                        onPreviewPicture: handlePreviewPicture,
                        onLikeIcon: handleLikeCard,
                        onDeleteCard: handleDeleteCard,
                        onInfoClick: handleInfoClick,
                    },
                    userId
                )
            );

            cardForm.reset();
            closeModalWindow(cardFormModalWindow);
        })
        .catch((err) => {
            console.error(err);
        })
        .finally(() => {
            buttonElement.textContent = "Создать";
        });
};

// EventListeners
profileForm.addEventListener("submit", handleProfileFormSubmit);
cardForm.addEventListener("submit", handleCardFormSubmit);
avatarForm.addEventListener("submit", handleAvatarFromSubmit);

openProfileFormButton.addEventListener("click", () => {
    profileTitleInput.value = profileTitle.textContent;
    profileDescriptionInput.value = profileDescription.textContent;

    clearValidation(profileForm, validationSettings);
    openModalWindow(profileFormModalWindow);
});

profileAvatar.addEventListener("click", () => {
    avatarForm.reset();

    clearValidation(avatarForm, validationSettings);
    openModalWindow(avatarFormModalWindow);
});

openCardFormButton.addEventListener("click", () => {
    cardForm.reset();

    clearValidation(cardForm, validationSettings);
    openModalWindow(cardFormModalWindow);
});

// отображение карточек
Promise.all([getCardList(), getUserInfo()])
    .then(([cards, userData]) => {
        userId = userData._id;

        profileTitle.textContent = userData.name;
        profileDescription.textContent = userData.about;
        profileAvatar.style.backgroundImage = `url("${userData.avatar}")`;

        cards.forEach((data) => {
            placesWrap.append(
                createCardElement(
                    data,
                    {
                        onPreviewPicture: handlePreviewPicture,
                        onLikeIcon: handleLikeCard,
                        onDeleteCard: handleDeleteCard,
                        onInfoClick: handleInfoClick,
                    },
                    userId
                )
            );
        });
    })
    .catch((err) => {
        console.error(err);
    });

//настраиваем обработчики закрытия попапов
const allPopups = document.querySelectorAll(".popup");
allPopups.forEach((popup) => {
    setCloseModalWindowEventListeners(popup);
});

enableValidation(validationSettings);
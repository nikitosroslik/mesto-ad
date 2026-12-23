export const updateCardLikes = (cardElement, likes, userId) => {
  const likeButton = cardElement.querySelector(".card__like-button");
  const likeCount = cardElement.querySelector(".card__like-count");

  const isLiked = likes.some((user) => user._id === userId);

  likeButton.classList.toggle("card__like-button_is-active", isLiked);
  likeCount.textContent = likes.length;
};

export const deleteCard = (cardElement) => {
  cardElement.remove();
};

const getTemplate = () => {
  return document
      .getElementById("card-template")
      .content.querySelector(".card")
      .cloneNode(true);
};

export const createCardElement = (
    data,
    { onPreviewPicture, onLikeIcon, onDeleteCard, onInfoClick },
    userId
) => {
  const cardElement = getTemplate();
  const likeButton = cardElement.querySelector(".card__like-button");
  const deleteButton = cardElement.querySelector(
      ".card__control-button_type_delete"
  );
  const cardImage = cardElement.querySelector(".card__image");

  const infoButton = cardElement.querySelector(
      ".card__control-button_type_info"
  );

  if (onInfoClick) {
    infoButton.addEventListener("click", () => {
      onInfoClick(data._id);
    });
  }

  cardImage.src = data.link;
  cardImage.alt = data.name;
  cardElement.querySelector(".card__title").textContent = data.name;

  updateCardLikes(cardElement, data.likes, userId);

  if (onLikeIcon) {
    likeButton.addEventListener("click", () => {
      const isLiked = likeButton.classList.contains(
          "card__like-button_is-active"
      );

      onLikeIcon(cardElement, data._id, isLiked);
    });
  }

  if (data.owner._id === userId) {
    if (onDeleteCard) {
      deleteButton.addEventListener("click", () => {
        onDeleteCard(cardElement, data._id);
      });
    }
  } else {
    deleteButton.remove();
  }

  if (onPreviewPicture) {
    cardImage.addEventListener("click", () => {
      onPreviewPicture({
        name: data.name,
        link: data.link,
      });
    });
  }

  return cardElement;
};
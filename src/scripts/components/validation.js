function showInputError(formElement, inputElement, errorMessage, settings) {
    const errorElement = formElement.querySelector(`#${inputElement.id}-error`);

    inputElement.classList.add(settings.inputErrorClass);
    errorElement.textContent = errorMessage;
    errorElement.classList.add(settings.errorClass);
}

function hideInputError(formElement, inputElement, settings) {
    const errorElement = formElement.querySelector(`#${inputElement.id}-error`);

    inputElement.classList.remove(settings.inputErrorClass);
    errorElement.textContent = "";
    errorElement.classList.remove(settings.errorClass);
}

function checkInputValidity(formElement, inputElement, settings) {
    inputElement.setCustomValidity("");

    if (
        inputElement.validity.patternMismatch &&
        !inputElement.validity.tooShort &&
        !inputElement.validity.tooLong
    ) {
        inputElement.setCustomValidity(inputElement.dataset.errorMessage);
    }

    if (!inputElement.validity.valid) {
        showInputError(
            formElement,
            inputElement,
            inputElement.validationMessage,
            settings
        );
    } else {
        hideInputError(formElement, inputElement, settings);
    }
}

function hasInvalidInput(inputList) {
    return inputList.some(function (inputElement) {
        return !inputElement.validity.valid;
    });
}

function disableSubmitButton(buttonElement, settings) {
    buttonElement.disabled = true;
    buttonElement.classList.add(settings.inactiveButtonClass);
}

function enableSubmitButton(buttonElement, settings) {
    buttonElement.disabled = false;
    buttonElement.classList.remove(settings.inactiveButtonClass);
}

function toggleButtonState(inputList, buttonElement, settings) {
    if (hasInvalidInput(inputList)) {
        disableSubmitButton(buttonElement, settings);
    } else {
        enableSubmitButton(buttonElement, settings);
    }
}

function setEventListeners(formElement, settings) {
    const inputList = Array.from(
        formElement.querySelectorAll(settings.inputSelector)
    );
    const buttonElement = formElement.querySelector(settings.submitButtonSelector);

    toggleButtonState(inputList, buttonElement, settings);

    inputList.forEach(function (inputElement) {
        inputElement.addEventListener("input", function () {
            checkInputValidity(formElement, inputElement, settings);
            toggleButtonState(inputList, buttonElement, settings);
        });
    });
}

function clearValidation(formElement, settings) {
    const inputList = Array.from(
        formElement.querySelectorAll(settings.inputSelector)
    );
    const buttonElement = formElement.querySelector(settings.submitButtonSelector);

    inputList.forEach(function (inputElement) {
        inputElement.setCustomValidity("");
        hideInputError(formElement, inputElement, settings);
    });

    disableSubmitButton(buttonElement, settings);
}

function enableValidation(settings) {
    const formList = Array.from(
        document.querySelectorAll(settings.formSelector)
    );

    formList.forEach(function (formElement) {
        setEventListeners(formElement, settings);
    });
}

export {enableValidation, clearValidation};
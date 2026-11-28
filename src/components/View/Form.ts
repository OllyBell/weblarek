import { Component } from '../base/Component';
import { IEvents } from '../base/Events';
import { IForm, TFormChange } from '../../types';
import { ensureElement } from '../../utils/utils';

/**
 * Родительский класс форм: кнопка отправки, ошибки, отправка формы
 * и обобщённая обработка ввода.
 * Имена событий отправки и изменения передаёт наследник — из словаря AppEvents.
 */
export abstract class Form<T extends IForm> extends Component<T> {
    protected submitButton: HTMLButtonElement;
    protected errorsEl: HTMLElement;

    constructor(
        protected events: IEvents,
        protected submitEvent: string,
        protected changeEvent: string,
        container: HTMLFormElement,
    ) {
        super(container);

        this.submitButton = ensureElement<HTMLButtonElement>('button[type="submit"]', container);
        this.errorsEl = ensureElement<HTMLElement>('.form__errors', container);

        // Обобщённая обработка ввода: имя поля берём из атрибута name,
        // поэтому имена полей в разметке должны совпадать с ключами IBuyer
        container.addEventListener('input', (event: Event) => {
            const target = event.target as HTMLInputElement;
            this.events.emit<TFormChange>(this.changeEvent, { [target.name]: target.value });
        });

        container.addEventListener('submit', (event) => {
            event.preventDefault();
            this.events.emit(this.submitEvent);
        });
    }

    set valid(value: boolean) {
        this.submitButton.disabled = !value;
    }

    set errors(value: string) {
        this.errorsEl.textContent = value;
    }
}

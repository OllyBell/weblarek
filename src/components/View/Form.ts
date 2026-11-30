import { Component } from '../base/Component';
import { IEvents } from '../base/Events';
import { IForm } from '../../types';
import { ensureElement } from '../../utils/utils';

// Базовая форма: кнопка отправки, блок ошибок и обобщённая обработка ввода.
// Форма не хранит состояния: доступность кнопки и текст ошибок приходят
// от презентера вместе с данными модели — форма только их отображает
export class Form<T> extends Component<IForm & T> {
    protected submitButton: HTMLButtonElement;
    protected errorsEl: HTMLElement;

    constructor(
        protected events: IEvents,
        protected submitEvent: string,
        protected changeEvent: string,
        container: HTMLFormElement
    ) {
        super(container);

        this.submitButton = ensureElement<HTMLButtonElement>('button[type="submit"]', container);
        this.errorsEl = ensureElement<HTMLElement>('.form__errors', container);

        container.addEventListener('submit', (event: Event) => {
            event.preventDefault();
            this.events.emit(this.submitEvent);
        });

        // Ввод в поля: имя поля берём из атрибута name, значения совпадают с ключами IBuyer
        container.addEventListener('input', (event: Event) => {
            const target = event.target as HTMLInputElement;
            if (!target.name) return;
            this.events.emit(this.changeEvent, { [target.name]: target.value });
        });
    }

    set valid(value: boolean) {
        this.submitButton.disabled = !value;
    }

    // Ошибки выводятся напрямую: что передал презентер — то и на экране
    set errors(value: string) {
        this.errorsEl.textContent = value;
    }
}

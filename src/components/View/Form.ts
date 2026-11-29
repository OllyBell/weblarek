import { Component } from '../base/Component';
import { IEvents } from '../base/Events';
import { IForm } from '../../types';
import { ensureElement } from '../../utils/utils';

// Базовая форма: кнопка отправки, блок ошибок и обобщённая обработка ввода.
// Текст ошибок показывается только после первого взаимодействия пользователя с формой
export class Form<T> extends Component<IForm & T> {
    protected submitButton: HTMLButtonElement;
    protected errorsEl: HTMLElement;
    // Пользователь уже взаимодействовал с формой — с этого момента показываем ошибки
    private touched = false;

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
            this.markTouched();
            this.events.emit(this.changeEvent, { [target.name]: target.value });
        });
    }

    protected markTouched(): void {
        this.touched = true;
    }

    // Сброс взаимодействия перед показом формы: ошибки снова скрыты до первого ввода
    resetInteraction(): void {
        this.touched = false;
        this.errorsEl.textContent = '';
    }

    set valid(value: boolean) {
        this.submitButton.disabled = !value;
    }

    set errors(value: string) {
        this.errorsEl.textContent = this.touched ? value : '';
    }
}

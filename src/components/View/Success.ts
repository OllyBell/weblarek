import { Component } from '../base/Component';
import { IEvents } from '../base/Events';
import { ISuccess } from '../../types';
import { ensureElement } from '../../utils/utils';
import { AppEvents } from '../../utils/events';

/**
 * Сообщение об успешном оформлении заказа. Шаблон #success.
 * Текст приходит из презентера готовой строкой.
 */
export class Success extends Component<ISuccess> {
    protected descriptionEl: HTMLElement;
    protected closeButton: HTMLButtonElement;

    constructor(protected events: IEvents, container: HTMLElement) {
        super(container);

        this.descriptionEl = ensureElement<HTMLElement>('.order-success__description', container);
        this.closeButton = ensureElement<HTMLButtonElement>('.order-success__close', container);

        this.closeButton.addEventListener('click', () => {
            this.events.emit(AppEvents.successClose);
        });
    }

    set description(value: string) {
        this.descriptionEl.textContent = value;
    }
}

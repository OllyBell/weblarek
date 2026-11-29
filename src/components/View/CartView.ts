import { Component } from '../base/Component';
import { IEvents } from '../base/Events';
import { ICart } from '../../types';
import { ensureElement } from '../../utils/utils';
import { AppEvents } from '../../utils/events';

/**
 * Содержимое корзины. Шаблон #basket.
 * Список товаров и сумма приходят из презентера,
 * кнопка «Оформить» только уведомляет брокера.
 */
export class CartView extends Component<ICart> {
    protected listEl: HTMLElement;
    protected totalEl: HTMLElement;
    protected orderButton: HTMLButtonElement;

    constructor(protected events: IEvents, container: HTMLElement) {
        super(container);

        this.listEl = ensureElement<HTMLElement>('.basket__list', container);
        this.totalEl = ensureElement<HTMLElement>('.basket__price', container);
        this.orderButton = ensureElement<HTMLButtonElement>('.basket__button', container);

        this.orderButton.addEventListener('click', () => {
            this.events.emit(AppEvents.orderOpen);
        });
    }

    // Только отображение переданного списка.
    // Надпись «Корзина пуста» включается стилями: .basket__list:not(:has(> *))::before
    set items(value: HTMLElement[]) {
        this.listEl.replaceChildren(...value);
    }

    // Сумма приходит готовой строкой: форматирование — забота презентера
    set total(value: string) {
        this.totalEl.textContent = value;
    }

    set buttonDisabled(value: boolean) {
        this.orderButton.disabled = value;
    }
}

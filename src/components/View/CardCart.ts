import { Card } from './Card';
import { ICardActions, TCardCart } from '../../types';
import { ensureElement } from '../../utils/utils';

/**
 * Карточка товара в корзине. Шаблон #card-basket.
 * Название и цена наследуются от базового класса,
 * дополнительно — порядковый номер и кнопка удаления.
 * Действие пользователя передаётся обработчиком из конструктора.
 */
export class CardCart extends Card<TCardCart> {
    protected indexEl: HTMLElement;
    protected deleteButton: HTMLButtonElement;

    constructor(container: HTMLElement, actions?: ICardActions) {
        super(container);

        this.indexEl = ensureElement<HTMLElement>('.basket__item-index', container);
        this.deleteButton = ensureElement<HTMLButtonElement>('.basket__item-delete', container);

        // Удаление инициирует презентер: он знает, какой товар удалять
        if (actions?.onClick) {
            this.deleteButton.addEventListener('click', actions.onClick);
        }
    }

    set index(value: number) {
        this.indexEl.textContent = String(value);
    }
}

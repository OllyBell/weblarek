import { Component } from '../base/Component';
import { ensureElement } from '../../utils/utils';
import { TCard } from '../../types';

/**
 * Базовый класс карточки товара.
 * Общее для всех вариантов карточки: название и цена.
 * Создавать экземпляр напрямую нельзя — класс абстрактный.
 */
export abstract class Card<T extends TCard> extends Component<T> {
    // Название и цена есть во всех трёх шаблонах
    protected titleEl: HTMLElement;
    protected priceEl: HTMLElement;

    constructor(container: HTMLElement) {
        super(container);

        this.titleEl = ensureElement<HTMLElement>('.card__title', container);
        this.priceEl = ensureElement<HTMLElement>('.card__price', container);
    }

    set title(value: string) {
        this.titleEl.textContent = value;
    }

    // Цена приходит готовой строкой: форматирование — забота презентера
    set price(value: string) {
        this.priceEl.textContent = value;
    }
}

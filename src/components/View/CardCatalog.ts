import { Card } from './Card';
import { ICardActions, TCardCatalog } from '../../types';
import { ensureElement } from '../../utils/utils';
import { categoryMap } from '../../utils/constants';

/**
 * Карточка товара в каталоге. Шаблон #card-catalog.
 * Дополняет общие поля категорией и изображением.
 * Действие пользователя передаётся обработчиком из конструктора.
 */
export class CardCatalog extends Card<TCardCatalog> {
    protected categoryEl: HTMLElement;
    protected imageEl: HTMLImageElement;

    constructor(container: HTMLElement, actions?: ICardActions) {
        super(container);

        this.categoryEl = ensureElement<HTMLElement>('.card__category', container);
        this.imageEl = ensureElement<HTMLImageElement>('.card__image', container);

        // Корневой элемент шаблона — кнопка, поэтому слушаем клик на контейнере
        if (actions?.onClick) {
            container.addEventListener('click', actions.onClick);
        }
    }

    set category(value: string) {
        this.categoryEl.textContent = value;
        // Выставляем модификатор совпавшей категории, остальные снимаем
        const entries = Object.entries(categoryMap) as [string, string][];
        for (const [name, className] of entries) {
            this.categoryEl.classList.toggle(className, name === value);
        }
    }

    // Адрес приходит готовым: CDN_URL добавляет презентер
    set image(value: string) {
        this.setImage(this.imageEl, value);
    }
}

import { Card } from './Card';
import { ICardActions, TCardPreview } from '../../types';
import { ensureElement } from '../../utils/utils';
import { categoryMap } from '../../utils/constants';

/**
 * Карточка товара для подробного просмотра. Шаблон #card-preview.
 * Действие пользователя передаётся обработчиком из конструктора.
 */
export class CardPreview extends Card<TCardPreview> {
    protected categoryEl: HTMLElement;
    protected imageEl: HTMLImageElement;
    protected descriptionEl: HTMLElement;
    protected buttonEl: HTMLButtonElement;

    constructor(container: HTMLElement, actions?: ICardActions) {
        super(container);

        this.categoryEl = ensureElement<HTMLElement>('.card__category', container);
        this.imageEl = ensureElement<HTMLImageElement>('.card__image', container);
        this.descriptionEl = ensureElement<HTMLElement>('.card__text', container);
        this.buttonEl = ensureElement<HTMLButtonElement>('.card__button', container);

        // Действие передаётся обработчиком из презентера — вью события не эмитит
        if (actions?.onClick) {
            this.buttonEl.addEventListener('click', actions.onClick);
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

    set description(value: string) {
        this.descriptionEl.textContent = value;
    }

    set buttonText(value: string) {
        this.buttonEl.textContent = value;
    }

    set buttonDisabled(value: boolean) {
        this.buttonEl.disabled = value;
    }
}

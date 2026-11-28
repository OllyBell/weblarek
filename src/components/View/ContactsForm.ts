import { Form } from './Form';
import { IEvents } from '../base/Events';
import { TContactsForm } from '../../types';
import { ensureElement } from '../../utils/utils';
import { AppEvents } from '../../utils/events';

/**
 * Вторая часть оформления: почта и телефон.
 * Ввод обрабатывается базовым Form, который эмитит contacts:change.
 */
export class ContactsForm extends Form<TContactsForm> {
    protected emailInput: HTMLInputElement;
    protected phoneInput: HTMLInputElement;

    constructor(events: IEvents, container: HTMLFormElement) {
        super(events, AppEvents.contactsSubmit, AppEvents.contactsChange, container);

        this.emailInput = ensureElement<HTMLInputElement>('input[name="email"]', container);
        this.phoneInput = ensureElement<HTMLInputElement>('input[name="phone"]', container);
    }

    // Используются при обновлении уже показанной формы (без пересоздания модалки)
    set email(value: string) {
        this.emailInput.value = value;
    }

    set phone(value: string) {
        this.phoneInput.value = value;
    }
}

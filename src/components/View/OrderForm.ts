import { Form } from './Form';
import { IEvents } from '../base/Events';
import { TOrderForm, TPayment } from '../../types';
import { ensureElement } from '../../utils/utils';
import { settings } from '../../utils/constants';
import { AppEvents } from '../../utils/events';

/**
 * Первая часть оформления: способ оплаты и адрес доставки.
 * Ввод адреса обрабатывает базовый Form, кнопки оплаты — здесь.
 */
export class OrderForm extends Form<TOrderForm> {
    protected cardButton: HTMLButtonElement;
    protected cashButton: HTMLButtonElement;
    protected addressInput: HTMLInputElement;

    constructor(events: IEvents, container: HTMLFormElement) {
        super(events, AppEvents.orderSubmit, AppEvents.orderChange, container);

        this.cardButton = ensureElement<HTMLButtonElement>('button[name="card"]', container);
        this.cashButton = ensureElement<HTMLButtonElement>('button[name="cash"]', container);
        this.addressInput = ensureElement<HTMLInputElement>('input[name="address"]', container);

        // Кнопки оплаты только уведомляют брокера: подсветку выставит render по данным модели
        this.cardButton.addEventListener('click', () => {
            this.events.emit(AppEvents.orderChange, { payment: 'card' });
        });

        this.cashButton.addEventListener('click', () => {
            this.events.emit(AppEvents.orderChange, { payment: 'cash' });
        });
    }

    set payment(value: TPayment | null) {
        this.cardButton.classList.toggle(settings.paymentActiveClassName, value === 'card');
        this.cashButton.classList.toggle(settings.paymentActiveClassName, value === 'cash');
    }

    set address(value: string) {
        this.addressInput.value = value;
    }
}

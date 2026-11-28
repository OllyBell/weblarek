import './scss/styles.scss';

// Типы
import {
    IProduct,
    IOrder,
    IForm,
    TPayment,
    TFormChange,
    TBuyerErrors,
    TProductId,
    TCardPreview,
} from './types';

// Модели
import { Catalog } from './components/Models/Catalog';
import { Cart } from './components/Models/Cart';
import { Buyer } from './components/Models/Buyer';

// Вью
import { CardCatalog } from './components/View/CardCatalog';
import { CardPreview } from './components/View/CardPreview';
import { CardCart } from './components/View/CardCart';
import { CartView } from './components/View/CartView';
import { Gallery } from './components/View/Gallery';
import { Header } from './components/View/Header';
import { Modal } from './components/View/Modal';
import { OrderForm } from './components/View/OrderForm';
import { ContactsForm } from './components/View/ContactsForm';
import { Success } from './components/View/Success';

// База и инфраструктура
import { ApiService } from './components/Api/ApiService';
import { Api } from './components/base/Api';
import { EventEmitter } from './components/base/Events';
import { API_URL, CDN_URL, settings } from './utils/constants';
import { AppEvents } from './utils/events';
import { ensureElement, cloneTemplate } from './utils/utils';

// Брокер событий — один на всё приложение
const events = new EventEmitter();

// Экземпляры: сервер, модели, представления
const api = new Api(API_URL);
const apiService = new ApiService(api);

const catalog = new Catalog(events);
const cart = new Cart(events);
const buyer = new Buyer(events);

const gallery = new Gallery(ensureElement<HTMLElement>('.gallery'));
const header = new Header(events, ensureElement<HTMLElement>('.header'));
const modal = new Modal(events, ensureElement<HTMLElement>('.modal'));

const cartView = new CartView(events, cloneTemplate('#basket'));
const orderFormView = new OrderForm(events, cloneTemplate('#order') as HTMLFormElement);
const contactsFormView = new ContactsForm(events, cloneTemplate('#contacts') as HTMLFormElement);

// Предпросмотр и окно успеха создаются один раз:
// разметка статична, меняются только данные через render
const previewCard = new CardPreview(cloneTemplate('#card-preview'), {
    onClick: () => events.emit(AppEvents.cardAction),
});
const success = new Success(events, cloneTemplate('#success'));

// Форматирует цену для отображения: null трактуем как «бесценно»
function formatPrice(price: number | null): string {
    return price === null ? settings.noPriceText : `${price} ${settings.currencyName}`;
}

// Состояние кнопки предпросмотра: надпись и доступность по корзине и цене
function getPreviewButtonState(product: IProduct): Pick<TCardPreview, 'buttonText' | 'buttonDisabled'> {
    const inCart = cart.has(product.id);
    return {
        buttonText: inCart
            ? settings.removeLabel
            : product.price === null
                ? settings.unavailableLabel
                : settings.addButtonText,
        buttonDisabled: product.price === null,
    };
}

// Состояние формы шага: доступность кнопки — по всем ошибкам шага,
// текст — только по ошибкам затронутых пользователем полей
function getFormState(errors: TBuyerErrors, keys: (keyof TBuyerErrors)[]): IForm {
    const list = keys
        .filter((key) => buyer.isTouched(key))
        .map((key) => errors[key])
        .filter(Boolean) as string[];
    return {
        valid: keys.every((key) => !errors[key]),
        errors: list.join(settings.errorSeparator),
    };
}

// Состояние первой формы: оплата и адрес
function getOrderFormState(): IForm {
    return getFormState(buyer.validate(), ['payment', 'address']);
}

// Состояние второй формы: почта и телефон
function getContactsFormState(): IForm {
    return getFormState(buyer.validate(), ['email', 'phone']);
}

// Каталог
events.on(AppEvents.catalogChanged, () => {
    gallery.render({
        catalog: catalog.getProducts().map((product) => {
            const card = new CardCatalog(cloneTemplate('#card-catalog'), {
                onClick: () => events.emit<TProductId>(AppEvents.cardSelect, { id: product.id }),
            });
            return card.render({
                title: product.title,
                image: `${CDN_URL}/${product.image}`,
                category: product.category,
                price: formatPrice(product.price),
            });
        }),
    });
});

events.on<TProductId>(AppEvents.cardSelect, ({ id }) => {
    const product = catalog.getProductById(id);
    if (product) {
        catalog.setSelectedProduct(product);
    }
});

// Предпросмотр: модалка получает разметку однократно созданной карточки
events.on(AppEvents.previewChanged, () => {
    const product = catalog.getSelectedProduct();
    if (!product) return;

    modal.render({
        content: previewCard.render({
            title: product.title,
            image: `${CDN_URL}/${product.image}`,
            category: product.category,
            price: formatPrice(product.price),
            description: product.description,
            ...getPreviewButtonState(product),
        }),
    });
    modal.open();
});

// Клик по кнопке предпросмотра: добавляем или убираем товар, окно закрывается
events.on(AppEvents.cardAction, () => {
    const product = catalog.getSelectedProduct();
    if (!product) return;

    if (cart.has(product.id)) {
        cart.remove(product.id);
    } else {
        cart.add(product);
    }

    modal.close();
});

// Корзина
events.on(AppEvents.cartChanged, () => {
    header.render({ counter: cart.getCount() });

    cartView.render({
        items: cart.getItems().map((product, index) => {
            const card = new CardCart(cloneTemplate('#card-basket'), {
                onClick: () => events.emit<TProductId>(AppEvents.cartDelete, { id: product.id }),
            });
            return card.render({
                title: product.title,
                price: formatPrice(product.price),
                index: index + 1,
            });
        }),
        total: formatPrice(cart.getTotal()),
        buttonDisabled: cart.getCount() === 0,
    });
});

events.on(AppEvents.cartOpen, () => {
    modal.render({ content: cartView.render({}) });
    modal.open();
});

events.on<TProductId>(AppEvents.cartDelete, ({ id }) => {
    cart.remove(id);
});

// Оформление заказа

// Кнопка «Оформить» в корзине открывает первую форму
events.on(AppEvents.orderOpen, () => {
    modal.render({ content: orderFormView.render({}) });
    modal.open();
});

// Изменения форм идут только в модель: вью обновятся по buyer:changed
events.on<TFormChange>(AppEvents.orderChange, (data) => {
    buyer.setData(data);
});

events.on<TFormChange>(AppEvents.contactsChange, (data) => {
    buyer.setData(data);
});

events.on(AppEvents.buyerChanged, () => {
    const data = buyer.getData();

    // Обновляем обе формы независимо от того, какая открыта:
    // render меняет поля на месте, не трогая содержимое модалки, — фокус сохраняется
    orderFormView.render({
        payment: data.payment,
        address: data.address,
        ...getOrderFormState(),
    });
    contactsFormView.render({
        email: data.email,
        phone: data.phone,
        ...getContactsFormState(),
    });
});

// Переход ко второму шагу: валидность уже обеспечена кнопкой первой формы
events.on(AppEvents.orderSubmit, () => {
    modal.render({ content: contactsFormView.render({}) });
    modal.open();
});

events.on(AppEvents.contactsSubmit, () => {
    const data = buyer.getData();
    const order: IOrder = {
        payment: data.payment as TPayment,
        email: data.email,
        phone: data.phone,
        address: data.address,
        total: cart.getTotal(),
        items: cart.getItems().map((product) => product.id),
    };

    apiService
        .sendOrder(order)
        .then((result) => {
            modal.render({
                content: success.render({
                    description: `${settings.successMessage} ${formatPrice(result.total)}`,
                }),
            });
            modal.open();

            // Очищаем модели после подтверждения заказа:
            // их события сами подготовят шапку, корзину и формы
            cart.clear();
            buyer.clear();
        })
        .catch((error) => {
            console.error('Не удалось оформить заказ', error);
        });
});

events.on(AppEvents.successClose, () => {
    modal.close();
});

// Запуск: начальное состояние моделей и загрузка каталога.
// Очистка — после подписок и независимо от успеха запроса каталога:
// события моделей подготовят шапку, корзину и обе формы
cart.clear();
buyer.clear();

apiService
    .getProducts()
    .then((data) => {
        catalog.setProducts(data.items);
    })
    .catch((error) => {
        console.error('Не удалось загрузить каталог с сервера', error);
    });

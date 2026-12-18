import { Given, When, Then } from '@badeball/cypress-cucumber-preprocessor';
import end2end_objects from '../Page_Objects/End2end';
import login_objects from '../Page_Objects/LoginObjects';

const randomItem = (items) => items[Math.floor(Math.random() * items.length)];

const createOrderData = () => {
    const runId = `${Date.now()}${Math.floor(Math.random() * 10000)}`;

    return {
        firstName: randomItem(['Alex', 'Jordan', 'Taylor', 'Morgan']),
        lastName: randomItem(['Parker', 'Reed', 'Bailey', 'Hayes']),
        email: login_objects.login_email,
        city: randomItem(['New York', 'Los Angeles', 'Chicago', 'Houston']),
        address: `${runId.slice(-6)} Test Street`,
        zipCode: String(Math.floor(10000 + Math.random() * 90000)),
        phone: `202${String(Math.floor(100000000 + Math.random() * 900000000))}`,
    };
};

const fillAddress = (prefix, orderData) => {
    cy.get(`${prefix}FirstName`).clear().type(orderData.firstName);
    cy.get(`${prefix}LastName`).clear().type(orderData.lastName);
    cy.get(`${prefix}Email`).clear().type(orderData.email);
    cy.get(`${prefix}CountryId`).select('United States');
    cy.get(`${prefix}StateProvinceId option`).should('have.length.greaterThan', 1);
    cy.get(`${prefix}StateProvinceId`).then(($stateSelect) => {
        const states = Array.from($stateSelect[0].options).filter((option) => option.value);
        const state = randomItem(states);
        cy.get(`${prefix}StateProvinceId`).select(state.value);
    });
    cy.get(`${prefix}City`).clear().type(orderData.city);
    cy.get(`${prefix}Address1`).clear().type(orderData.address);
    cy.get(`${prefix}ZipPostalCode`).clear().type(orderData.zipCode);
    cy.get(`${prefix}PhoneNumber`).clear().type(orderData.phone);
};

const chooseNewAddressIfAvailable = (selector) => {
    cy.get('body').then(($body) => {
        if ($body.find(selector).length) {
            cy.get(selector).select(end2end_objects.new_address_option);
        }
    });
};

Given('I am on the Demo Web Shop home page', () => {
    cy.visit(end2end_objects.home_url);
});

Given('I log in as a registered user', () => {
    cy.visit(login_objects.url_env);
    cy.get(login_objects.email_input).should('be.visible').type(login_objects.login_email);
    cy.get(login_objects.password_input).should('be.visible').type(login_objects.login_password);
    cy.get(login_objects.login_btn).click();
    cy.get(login_objects.Home_header).should('contain.text', 'Log out');
});

When('I add a random product to the cart', () => {
    cy.get(end2end_objects.books_category).should('have.length', 1).click();
    cy.get(end2end_objects.product_cards).then(($products) => {
        const availableProducts = $products.filter((_, product) =>
            product.querySelector(end2end_objects.add_to_cart_button),
        );

        expect(availableProducts.length, 'products that can be added directly').to.be.greaterThan(0);

        const product = availableProducts[Math.floor(Math.random() * availableProducts.length)];
        const productName = product.querySelector(end2end_objects.product_name).textContent.trim();

        cy.wrap(productName).as('selectedProduct');
        cy.wrap(product)
            .find(end2end_objects.add_to_cart_button)
            .should('have.length', 1)
            .click();
    });
});

When('I go to the cart, agree to the terms and click Checkout', () => {
    cy.get(end2end_objects.shopping_cart_link).should('have.length', 1).click();
    cy.get('@selectedProduct').then((productName) => {
        cy.get('body').should('contain.text', productName);
    });
    cy.get(end2end_objects.terms_of_service).check();
    cy.get(end2end_objects.checkout_button).click();
});

When('I enter billing and shipping addresses', () => {
    const orderData = createOrderData();

    chooseNewAddressIfAvailable(end2end_objects.billing_address_select);
    fillAddress(end2end_objects.billing_address_prefix, orderData);
    cy.intercept('POST', '**/checkout/OpcSaveBilling*').as('saveBillingAddress');
    cy.get(end2end_objects.billing_continue_button).click();
    cy.wait('@saveBillingAddress')
        .its('response.statusCode')
        .should('eq', 200);

    chooseNewAddressIfAvailable(end2end_objects.shipping_address_select);
    fillAddress(end2end_objects.shipping_address_prefix, orderData);
    cy.get(end2end_objects.shipping_continue_button).click();

    cy.get(end2end_objects.shipping_method_option).first().check();
    cy.get(end2end_objects.shipping_method_continue_button).click();
});

When('I select payment method {string} and confirm the order', (paymentMethod) => {
    expect(paymentMethod).to.eq('Cash On Delivery');
    cy.get(end2end_objects.cash_on_delivery_option).should('be.visible').check();
    cy.get(end2end_objects.payment_method_continue_button).click();
    cy.get(end2end_objects.payment_information_continue_button).should('be.visible').click();
    cy.get(end2end_objects.confirm_order_button).click();
});

Then('I see the order confirmation message', () => {
    cy.get(end2end_objects.order_confirmation)
        .should('be.visible')
        .and('contain.text', 'Your order has been successfully processed!');
});

Then('an order number is displayed', () => {
    cy.get(end2end_objects.order_confirmation)
        .should('be.visible')
        .invoke('text')
        .then((text) => {
            const orderNumber = text.match(/Order number:\s*(\d+)/i)?.[1];
            expect(orderNumber, 'order number').to.be.a('string').and.not.be.empty;
            cy.wrap(orderNumber).as('completedOrderNumber');
        });
});

Then('the order appears in my order history', () => {
    cy.get(end2end_objects.order_history_link).should('have.length', 1).click();
    cy.get('@completedOrderNumber').then((orderNumber) => {
        cy.get(end2end_objects.order_history).should('contain.text', orderNumber);
    });
});
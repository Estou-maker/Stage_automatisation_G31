Feature: End-to-End Checkout Process

  Background:
    Given I am on the Demo Web Shop home page

  Scenario: Complete an order with a randomly selected product
    Given I log in as a registered user
    When I add a random product to the cart
    And I go to the cart, agree to the terms and click Checkout
    And I enter billing and shipping addresses
    And I select payment method "Cash On Delivery" and confirm the order
    Then I see the order confirmation message
    And an order number is displayed
    And the order appears in my order history
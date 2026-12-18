Feature: Test Api Get


    Scenario: Test Api Get
        Given I send a GET request to the API endpoint
        Then I should receive a successful response with status code 200
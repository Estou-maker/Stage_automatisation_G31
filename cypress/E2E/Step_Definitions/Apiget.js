import { Given, When, Then } from '@badeball/cypress-cucumber-preprocessor';

Given(`I send a GET request to the API endpoint`, () => {
    // [Given] Sets up the initial state of the system.
    cy.log('Sending GET request to the API endpoint...');
});

Then(`I should receive a successful response with status code {int}`, (arg0) => {
    // [Then] Describes the expected outcome or result of the scenario.
    cy.request({
        method: 'GET',
        url: 'https://dogapi.dog/api/v2/breeds',
        headers: {
            'Content-type': 'application/json; charset=UTF-8',
        }
    }).then((response)=> {
        expect(response.status).to.eq(arg0)
        expect(response.body).to.not.be.empty
        expect(response.body).to.have.property('data')
        expect(response.body.data).to.be.an('array').and.have.length.greaterThan(0)
        expect(response.body).to.have.property('meta')
        expect(response.body.meta.pagination.current).to.eq(1)
        expect(response.body.meta.pagination.records).to.eq(283)
        expect(response.body).to.have.property('links')
        expect(response.body.links.self).to.contain('/breeds')

        const csvNames = response.body.data.map(b=> b.attributes.name.replace(/"/g, '""'))

        cy.writeFile('cypress/fixtures/dognames.csv', csvNames.join('\n'))

        const breeds = response.body.data.map(b => ({
            name: b.attributes.name,
            maxWeight: Math.max(b.attributes.male_weight?.max || 0, b.attributes.female_weight?.max || 0)
        }))
        // DE A - Z
        const sortedByName = [...breeds].sort((a, b) => a.name.localeCompare(b.name))
        // Max weight
        const SortedByWeight = [...breeds].sort((a, b) => b.maxWeight - a.maxWeight)
        
        cy.log('Breeds by weight :\n' +SortedByWeight.map(b => `- ${b.name}: ${b.maxWeight}kg`).join('\n'))

        const header = 'Breed,MaxWeight(kg)';
        const BynameSection = ['Sorted By Name', header, ...sortedByName.map(b => `${b.name},${b.maxWeight}`)].join('\n')
        const ByWeightSection = ['Sorted By Max Weight', header, ...SortedByWeight.map(b => `${b.name},${b.maxWeight}`)].join('\n')
        const combined = BynameSection + `\n\n` + ByWeightSection;

        cy.writeFile('cypress/fixtures/combined.csv', combined)
    })

    



});
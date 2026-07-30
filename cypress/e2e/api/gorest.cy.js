describe('GoRest API - Usuários', () => {
  it('deve autenticar e consultar a lista de usuários', () => {
    cy.apiRequest('GET', 'users', {
      qs: {
        page: 1,
        per_page: 10,
      },
    }).then((response) => {
      expect(response.status).to.eq(200)
      expect(response.body).to.be.an('array')
      expect(response.headers).to.have.property('x-pagination-page')

      response.body.forEach((user) => {
        expect(user).to.include.all.keys(
          'id',
          'name',
          'email',
          'gender',
          'status'
        )
      })
    })
  })

  it('deve retornar erro ao autenticar com token inválido', () => {
  cy.apiRequest('GET', 'users', {
    headers: {
      Authorization: 'Bearer token-invalido',
    },
    failOnStatusCode: false,
  }).then((response) => {
    expect(response.status).to.eq(401)
    expect(response.body).to.have.property('message')
    expect(response.body.message).to.be.a('string').and.not.be.empty
  })
})

it('deve criar um usuário com dados dinâmicos', () => {
  const uniqueId = `${Date.now()}-${Cypress._.random(1000, 9999)}`

  const userData = {
    name: `QA User ${uniqueId}`,
    email: `qa.${uniqueId}@example.com`,
    gender: 'female',
    status: 'active',
  }

  cy.apiRequest('POST', 'users', {
    body: userData,
  }).then((response) => {
    expect(response.status).to.eq(201)
    expect(response.body.id).to.be.a('number')
    expect(response.body).to.include(userData)

    return cy.apiRequest('DELETE', `users/${response.body.id}`)
  }).its('status').should('eq', 204)
})

})
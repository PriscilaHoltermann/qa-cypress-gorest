describe('GoRest API - Autenticação', () => {
  let createdUserId

  afterEach(() => {
    if (createdUserId) {
      cy.apiRequest('DELETE', `users/${createdUserId}`, {
        failOnStatusCode: false,
      })

      createdUserId = undefined
    }
  })

  it('deve autenticar com token válido em uma operação protegida', () => {
    const uniqueId = `${Date.now()}-${Cypress._.random(1000, 9999)}`

    const userData = {
      name: `QA Authentication ${uniqueId}`,
      email: `qa.authentication.${uniqueId}@example.com`,
      gender: 'female',
      status: 'active',
    }

    cy.apiRequest('POST', 'users', {
      body: userData,
    }).then((response) => {
      expect(response.status).to.eq(201)
      expect(response.body.id).to.be.a('number')
      expect(response.body).to.include(userData)

      createdUserId = response.body.id
    })
  })

  it('deve rejeitar uma operação protegida com token inválido', () => {
    const uniqueId = `${Date.now()}-${Cypress._.random(1000, 9999)}`

    cy.apiRequest('POST', 'users', {
      headers: {
        Authorization: 'Bearer token-invalido',
      },
      body: {
        name: `QA Invalid Authentication ${uniqueId}`,
        email: `qa.invalid.authentication.${uniqueId}@example.com`,
        gender: 'female',
        status: 'active',
      },
      failOnStatusCode: false,
    }).then((response) => {
      expect(response.status).to.eq(401)
      expect(response.body).to.have.property('message')
      expect(response.body.message).to.be.a('string').and.not.be.empty
    })
  })
})
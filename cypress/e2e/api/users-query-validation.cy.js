describe('GoRest API - Consultas e validações de usuários', () => {
    let createdUserId

  afterEach(() => {
    const userId = createdUserId
    createdUserId = undefined

    if (userId) {
      cy.apiRequest('DELETE', `users/${userId}`, {
        failOnStatusCode: false,
      }).then((response) => {
        expect([204, 404]).to.include(response.status)
      })
    }
  })

  it('deve consultar usuários utilizando paginação e filtro', () => {
    cy.apiRequest('GET', 'users', {
      qs: {
        page: 1,
        per_page: 5,
        status: 'active',
      },
    }).then((response) => {
      expect(response.status).to.eq(200)
      expect(response.body).to.be.an('array').and.not.be.empty
      expect(response.body.length).to.be.at.most(5)

      expect(response.headers['x-pagination-page']).to.eq('1')
      expect(response.headers['x-pagination-limit']).to.eq('5')

      response.body.forEach((user) => {
        expect(user.status).to.eq('active')
      })
    })
  })

  it('deve impedir a criação de usuários com e-mail duplicado', () => {
  const uniqueId = `${Date.now()}-${Cypress._.random(1000, 9999)}`

  const userData = {
    name: `QA Duplicate ${uniqueId}`,
    email: `qa.duplicate.${uniqueId}@example.com`,
    gender: 'female',
    status: 'active',
  }

  cy.apiRequest('POST', 'users', {
    body: userData,
  })
    .then((createResponse) => {
      createdUserId = createResponse.body.id

      expect(createResponse.status).to.eq(201)
      expect(createdUserId).to.be.a('number')

      return cy.apiRequest('POST', 'users', {
        body: userData,
        failOnStatusCode: false,
      })
    })
    .then((duplicateResponse) => {
      expect(duplicateResponse.status).to.eq(422)
      expect(duplicateResponse.body).to.be.an('array')

      const emailError = duplicateResponse.body.find(
        (error) => error.field === 'email'
      )

      expect(emailError).to.exist
      expect(emailError.message).to.be.a('string').and.not.be.empty
    })
})

  it('deve rejeitar a criação de usuário com nome obrigatório vazio', () => {
    const uniqueId = `${Date.now()}-${Cypress._.random(1000, 9999)}`

    const invalidUserData = {
      name: '',
      email: `qa.empty.${uniqueId}@example.com`,
      gender: 'female',
      status: 'active',
    }

    cy.apiRequest('POST', 'users', {
      body: invalidUserData,
      failOnStatusCode: false,
    }).then((response) => {
      expect(response.status).to.eq(422)
      expect(response.body).to.be.an('array')

      const nameError = response.body.find(
        (error) => error.field === 'name'
      )

      expect(nameError).to.exist
      expect(nameError.message).to.be.a('string').and.not.be.empty
    })
  })
})
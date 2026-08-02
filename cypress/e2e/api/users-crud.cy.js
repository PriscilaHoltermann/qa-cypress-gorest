describe('GoRest API - CRUD de usuários', () => {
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
      createdUserId = response.body.id

      expect(response.status).to.eq(201)
      expect(response.body.id).to.be.a('number')
      expect(response.body).to.include(userData)
    })
  })

  it('deve consultar e atualizar parcialmente um usuário', () => {
    const uniqueId = `${Date.now()}-${Cypress._.random(1000, 9999)}`

    const userData = {
      name: `QA Update ${uniqueId}`,
      email: `qa.update.${uniqueId}@example.com`,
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

        return cy.apiRequest('GET', `users/${createdUserId}`)
      })
      .then((getResponse) => {
        expect(getResponse.status).to.eq(200)
        expect(getResponse.body).to.include(userData)

        return cy.apiRequest('PATCH', `users/${createdUserId}`, {
          body: {
            status: 'inactive',
          },
        })
      })
      .then((patchResponse) => {
        expect(patchResponse.status).to.eq(200)
        expect(patchResponse.body.status).to.eq('inactive')

        return cy.apiRequest('GET', `users/${createdUserId}`)
      })
      .then((updatedResponse) => {
        expect(updatedResponse.status).to.eq(200)
        expect(updatedResponse.body.status).to.eq('inactive')
        expect(updatedResponse.body.name).to.eq(userData.name)
        expect(updatedResponse.body.email).to.eq(userData.email)
      })
  })

  it('deve remover um usuário e validar que ele não pode mais ser consultado', () => {
    const uniqueId = `${Date.now()}-${Cypress._.random(1000, 9999)}`

    const userData = {
      name: `QA Delete ${uniqueId}`,
      email: `qa.delete.${uniqueId}@example.com`,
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

        return cy.apiRequest('DELETE', `users/${createdUserId}`)
      })
      .then((deleteResponse) => {
        expect(deleteResponse.status).to.eq(204)

        return cy.apiRequest('GET', `users/${createdUserId}`, {
          failOnStatusCode: false,
        })
      })
      .then((getResponse) => {
        expect(getResponse.status).to.eq(404)
        expect(getResponse.body).to.have.property('message')
        expect(getResponse.body.message).to.be.a('string').and.not.be.empty
      })
  })
})
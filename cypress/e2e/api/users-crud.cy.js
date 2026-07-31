describe('GoRest API - CRUD de usuários', () => {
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
    }).then((createResponse) => {
      expect(createResponse.status).to.eq(201)

      const userId = createResponse.body.id

      cy.apiRequest('GET', `users/${userId}`).then((getResponse) => {
        expect(getResponse.status).to.eq(200)
        expect(getResponse.body).to.include(userData)
      })

      cy.apiRequest('PATCH', `users/${userId}`, {
        body: {
          status: 'inactive',
        },
      }).then((patchResponse) => {
        expect(patchResponse.status).to.eq(200)
        expect(patchResponse.body.status).to.eq('inactive')
      })

      cy.apiRequest('GET', `users/${userId}`).then((updatedResponse) => {
        expect(updatedResponse.status).to.eq(200)
        expect(updatedResponse.body.status).to.eq('inactive')
        expect(updatedResponse.body.name).to.eq(userData.name)
        expect(updatedResponse.body.email).to.eq(userData.email)
      })

      cy.apiRequest('DELETE', `users/${userId}`)
        .its('status')
        .should('eq', 204)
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
        expect(createResponse.status).to.eq(201)

        const userId = createResponse.body.id

        return cy
          .apiRequest('DELETE', `users/${userId}`)
          .then((deleteResponse) => {
            expect(deleteResponse.status).to.eq(204)

            return cy.apiRequest('GET', `users/${userId}`, {
              failOnStatusCode: false,
            })
          })
      })
      .then((getResponse) => {
        expect(getResponse.status).to.eq(404)
        expect(getResponse.body).to.have.property('message')
        expect(getResponse.body.message).to.be.a('string').and.not.be.empty
      })
  })
})
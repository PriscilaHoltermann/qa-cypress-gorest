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

it('deve consultar usuários utilizando paginação e filtro', () => {
  cy.apiRequest('GET', 'users', {
    qs: {
      page: 1,
      per_page: 5,
      status: 'active',
    },
  }).then((response) => {
    expect(response.status).to.eq(200)
    expect(response.body).to.be.an('array')
    expect(response.body.length).to.be.at.most(5)

    expect(response.headers['x-pagination-page']).to.eq('1')
    expect(response.headers['x-pagination-limit']).to.eq('5')

    response.body.forEach((user) => {
      expect(user.status).to.eq('active')
    })
  })
})

it('deve encadear criação de usuário, post e consulta relacionada', () => {
  const uniqueId = `${Date.now()}-${Cypress._.random(1000, 9999)}`

  const userData = {
    name: `QA Chain ${uniqueId}`,
    email: `qa.chain.${uniqueId}@example.com`,
    gender: 'female',
    status: 'active',
  }

  const postData = {
    title: `Post automatizado ${uniqueId}`,
    body: 'Conteúdo criado durante o teste de encadeamento.',
  }

  let userId
  let postId

  cy.apiRequest('POST', 'users', {
    body: userData,
  })
    .then((userResponse) => {
      expect(userResponse.status).to.eq(201)
      userId = userResponse.body.id

      return cy.apiRequest('POST', `users/${userId}/posts`, {
        body: postData,
      })
    })
    .then((postResponse) => {
      expect(postResponse.status).to.eq(201)
      expect(postResponse.body.user_id).to.eq(userId)
      expect(postResponse.body).to.include(postData)

      postId = postResponse.body.id

      return cy.apiRequest('GET', `users/${userId}/posts`)
    })
    .then((postsResponse) => {
      expect(postsResponse.status).to.eq(200)

      const createdPost = postsResponse.body.find(
        (post) => post.id === postId
      )

      expect(createdPost).to.exist
      expect(createdPost).to.include(postData)

      return cy.apiRequest('DELETE', `posts/${postId}`)
    })
    .then((deletePostResponse) => {
      expect(deletePostResponse.status).to.eq(204)

      return cy.apiRequest('DELETE', `users/${userId}`)
    })
    .its('status')
    .should('eq', 204)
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

it('deve impedir a criação de usuários com e-mail duplicado', () => {
  const uniqueId = `${Date.now()}-${Cypress._.random(1000, 9999)}`

  const userData = {
    name: `QA Duplicate ${uniqueId}`,
    email: `qa.duplicate.${uniqueId}@example.com`,
    gender: 'female',
    status: 'active',
  }

  let userId

  cy.apiRequest('POST', 'users', {
    body: userData,
  })
    .then((createResponse) => {
      expect(createResponse.status).to.eq(201)
      userId = createResponse.body.id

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

      return cy.apiRequest('DELETE', `users/${userId}`)
    })
    .its('status')
    .should('eq', 204)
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
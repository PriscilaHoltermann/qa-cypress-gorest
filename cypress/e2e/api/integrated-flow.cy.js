describe('GoRest API - Fluxos integrados', () => {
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
})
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

})
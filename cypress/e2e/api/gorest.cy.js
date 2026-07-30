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
})
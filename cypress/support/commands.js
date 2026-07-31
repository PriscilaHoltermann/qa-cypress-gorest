Cypress.Commands.add('apiRequest', (method, endpoint, options = {}) => {
  const token = Cypress.env('gorestToken')

  return cy.request({
    method,
    url: endpoint,
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      ...options.headers,
    },
    qs: options.qs,
    body: options.body,
    failOnStatusCode: options.failOnStatusCode ?? true,
  })
})
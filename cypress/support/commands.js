Cypress.Commands.add('apiRequest', (method, endpoint, options = {}) => {
  const token = Cypress.env('gorestToken')
  const customAuthorization = options.headers?.Authorization

  if (!token && !customAuthorization) {
    throw new Error(
      'Token GoRest não configurado. Crie o arquivo cypress.env.json com a propriedade gorestToken.'
    )
  }

  return cy.request({
    method,
    url: endpoint,
    headers: {
      'Content-Type': 'application/json',
      Authorization: customAuthorization || `Bearer ${token}`,
      ...options.headers,
    },
    qs: options.qs,
    body: options.body,
    failOnStatusCode: options.failOnStatusCode ?? true,
  })
})
describe('Signup Flow', () => {
  beforeEach(() => {
    cy.visit('/signup');
  });

  it('should display the signup form', () => {
    cy.get('input[name="email"]').should('be.visible');
    cy.get('input[name="name"]').should('be.visible');
    cy.get('input[name="password"]').should('be.visible');
    cy.get('button[type="submit"]').should('be.visible');
  });

  it('should show validation errors for empty fields', () => {
    cy.get('button[type="submit"]').click();
    cy.get('[role="alert"]').should('be.visible');
  });

  it('should show validation error for short password', () => {
    cy.get('input[name="email"]').type('user@example.com');
    cy.get('input[name="name"]').type('Test User');
    cy.get('input[name="password"]').type('short');
    cy.get('button[type="submit"]').click();
    cy.contains('at least 8 characters').should('be.visible');
  });

  it('should navigate to signin page', () => {
    cy.contains('Sign in').click();
    cy.url().should('include', '/signin');
  });

  it('should register successfully and redirect', () => {
    const timestamp = Date.now();
    cy.get('input[name="email"]').type(`test-${timestamp}@example.com`);
    cy.get('input[name="name"]').type('Test User');
    cy.get('input[name="password"]').type('securePassword123');
    cy.get('button[type="submit"]').click();
    cy.url().should('not.include', '/signup');
  });
});

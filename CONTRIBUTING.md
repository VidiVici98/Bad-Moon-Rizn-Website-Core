# Contributing to Bad Moon Rizn

Thank you for your interest in contributing to Bad Moon Rizn! This document provides guidelines and instructions for contributing to the project.

## 📋 Table of Contents

- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [Development Workflow](#development-workflow)
- [Coding Standards](#coding-standards)
- [Testing Guidelines](#testing-guidelines)
- [Submitting Changes](#submitting-changes)
- [Reporting Bugs](#reporting-bugs)
- [Feature Requests](#feature-requests)

## Code of Conduct

- Be respectful and inclusive
- Provide constructive feedback
- Focus on what is best for the community
- Show empathy towards other contributors

## Getting Started

### Prerequisites

- Node.js 18.x or 20.x
- npm 9.x or higher
- Git

### Setup Development Environment

1. **Fork the repository**

   ```bash
   # Click the "Fork" button on GitHub
   ```

2. **Clone your fork**

   ```bash
   git clone https://github.com/YOUR_USERNAME/Bad-Moon-Rizn-Website-Core.git
   cd Bad-Moon-Rizn-Website-Core
   ```

3. **Add upstream remote**

   ```bash
   git remote add upstream https://github.com/VidiVici98/Bad-Moon-Rizn-Website-Core.git
   ```

4. **Install dependencies**

   ```bash
   npm install
   ```

5. **Create .env file**

   ```bash
   cp .env.example .env
   # Edit .env with your Square credentials for testing
   ```

6. **Start development server**
   ```bash
   npm run dev
   ```

## Development Workflow

### Branching Strategy

- `main` - Production-ready code
- `develop` - Development branch for integration
- `feature/*` - New features
- `fix/*` - Bug fixes
- `docs/*` - Documentation updates

### Creating a Branch

```bash
# Update your local repository
git checkout develop
git pull upstream develop

# Create a new branch
git checkout -b feature/your-feature-name
```

### Making Changes

1. Make your changes in logical, focused commits
2. Follow the coding standards (see below)
3. Test your changes thoroughly
4. Update documentation as needed
5. Validate data files: `npm test`

### Commit Messages

Follow the [Conventional Commits](https://www.conventionalcommits.org/) specification:

```
type(scope): subject

body (optional)

footer (optional)
```

**Types:**

- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting, etc.)
- `refactor`: Code refactoring
- `test`: Adding or updating tests
- `chore`: Maintenance tasks

**Examples:**

```
feat(catalog): add dynamic color rotation for product cards
fix(cart): resolve quantity increment bug
docs(readme): update installation instructions
```

## Coding Standards

### JavaScript

- **Style**: Use consistent indentation (2 spaces)
- **Naming**: Use camelCase for variables and functions
- **Comments**: Add comments for complex logic
- **Error Handling**: Always handle errors gracefully
- **Async/Await**: Prefer async/await over .then() chains
- **Console Logs**: Remove console.log statements before committing (use console.error for actual errors)

### HTML

- Use semantic HTML5 elements
- Include ARIA labels for accessibility
- Maintain proper indentation
- Use descriptive IDs and classes

### CSS

- Use CSS variables for colors and spacing
- Follow BEM naming convention when appropriate
- Keep styles organized by component
- Ensure mobile responsiveness
- Test across browsers

### File Organization

```
/public
  /assets
    /css       # Stylesheets
    /js        # JavaScript modules
    /images    # Static images
  /components  # Reusable HTML components
  *.html       # Page templates

/data          # JSON data files
/docs          # Documentation
/scripts       # Build and utility scripts
```

## Testing Guidelines

### Data Validation

Always run data validation before committing:

```bash
npm test
```

This validates:

- colors.json structure
- designs.json structure
- inventory.json structure
- product-types.json structure
- catalog-inventory.json structure

### Manual Testing

Before submitting a PR, test:

1. **All Pages**
   - Homepage
   - Product customization
   - Catalog
   - Cart
   - Checkout

2. **Browser Compatibility**
   - Chrome (latest)
   - Firefox (latest)
   - Safari (latest)
   - Mobile browsers

3. **Responsive Design**
   - Desktop (1920x1080)
   - Tablet (768x1024)
   - Mobile (375x667)

4. **User Workflows**
   - Add products to cart
   - Modify cart quantities
   - Checkout process
   - Product customization

### Adding Tests

When adding new features:

1. Update `scripts/validate-data.js` if adding new data files
2. Document test cases in your PR description
3. Include screenshots for UI changes

## Submitting Changes

### Before Submitting

- [ ] Code follows style guidelines
- [ ] All tests pass (`npm test`)
- [ ] Documentation is updated
- [ ] No console.log statements
- [ ] Changes are focused and minimal
- [ ] Commit messages follow convention

### Pull Request Process

1. **Update your branch**

   ```bash
   git checkout develop
   git pull upstream develop
   git checkout your-branch
   git rebase develop
   ```

2. **Push to your fork**

   ```bash
   git push origin your-branch
   ```

3. **Create Pull Request**
   - Go to GitHub and create a PR from your branch to `develop`
   - Fill out the PR template completely
   - Add screenshots for UI changes
   - Link related issues

4. **Code Review**
   - Address reviewer feedback
   - Make requested changes
   - Push updates to the same branch

5. **Merge**
   - Once approved, maintainers will merge your PR
   - Delete your branch after merge

## Reporting Bugs

Use the [Bug Report template](.github/ISSUE_TEMPLATE/bug_report.md) and include:

- Clear description of the bug
- Steps to reproduce
- Expected vs actual behavior
- Screenshots/videos if applicable
- Browser and OS information
- Console error messages

## Feature Requests

Use the [Feature Request template](.github/ISSUE_TEMPLATE/feature_request.md) and include:

- Problem you're trying to solve
- Proposed solution
- Alternative solutions considered
- Whether you'd like to implement it

## Adding New Content

### Adding Designs

See [docs/ADDING_NEW_DESIGNS.md](docs/ADDING_NEW_DESIGNS.md) for detailed instructions.

Quick steps:

1. Add image to `public/assets/images/`
2. Update `data/catalog-inventory.json`
3. Update `data/designs.json`
4. Run `npm test` to validate

### Adding Colors

1. Update `data/colors.json`:
   ```json
   {
     "data-color": "#hexcode",
     "data-name": "colorname",
     "title": "Display Name"
   }
   ```
2. Run `npm test` to validate
3. Colors automatically appear in UI

## Questions?

- Check [README.md](README.md) for general information
- Review [docs/](docs/) for detailed documentation
- Open a [Discussion](https://github.com/VidiVici98/Bad-Moon-Rizn-Website-Core/discussions) for questions
- Join our community chat (if available)

## Recognition

Contributors will be:

- Listed in the project's contributors page
- Credited in release notes
- Recognized for significant contributions

Thank you for contributing to Bad Moon Rizn! 🐐✨

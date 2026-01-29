# Contributing to Ask Me Anything

Thank you for considering contributing to Ask Me Anything! This document provides guidelines and information about contributing to this project.

## Code of Conduct

By participating in this project, you agree to abide by our Code of Conduct. Please treat all contributors with respect and create a welcoming environment for everyone.

## How to Contribute

### Reporting Issues

1. Check if the issue already exists in the [Issues](https://github.com/yourusername/Ask_Me_Anything/issues) section
2. If not, create a new issue with:
   - Clear title and description
   - Steps to reproduce (if applicable)
   - Expected vs actual behavior
   - Screenshots (if relevant)
   - Environment details (OS, browser, Node.js version)

### Submitting Changes

1. **Fork the Repository**
   ```bash
   git clone https://github.com/yourusername/Ask_Me_Anything.git
   cd Ask_Me_Anything
   ```

2. **Create a Feature Branch**
   ```bash
   git checkout -b feature/your-feature-name
   ```

3. **Make Your Changes**
   - Follow the existing code style
   - Add comments for complex logic
   - Update documentation if needed
   - Test your changes thoroughly

4. **Commit Your Changes**
   ```bash
   git add .
   git commit -m "Add: brief description of your changes"
   ```

5. **Push to Your Fork**
   ```bash
   git push origin feature/your-feature-name
   ```

6. **Create a Pull Request**
   - Provide a clear title and description
   - Reference any related issues
   - Include screenshots for UI changes

## Development Setup

1. **Install Dependencies**
   ```bash
   npm run install-all
   ```

2. **Environment Setup**
   - Copy `.env.example` to `.env` in the backend directory
   - Add your MongoDB URI and JWT secret

3. **Start Development Servers**
   ```bash
   npm run dev
   ```

## Coding Standards

### JavaScript/React
- Use ES6+ features
- Follow React hooks patterns
- Use meaningful variable and function names
- Keep components small and focused
- Use PropTypes for type checking

### Backend
- Follow RESTful API conventions
- Use async/await for asynchronous operations
- Implement proper error handling
- Add input validation
- Use middleware for common functionality

### Git Commit Messages
- Use present tense ("Add feature" not "Added feature")
- Use imperative mood ("Move cursor to..." not "Moves cursor to...")
- Limit first line to 72 characters
- Reference issues and pull requests when applicable

## Testing

- Write unit tests for new features
- Ensure all tests pass before submitting
- Test on different browsers and devices
- Verify API endpoints work correctly

## Documentation

- Update README.md if needed
- Add JSDoc comments for functions
- Update API documentation for new endpoints
- Include examples in documentation

## Questions?

If you have questions about contributing, feel free to:
- Open an issue with the "question" label
- Contact the maintainers
- Join our community discussions

Thank you for contributing to Ask Me Anything! 🚀
# Contributing to Scenario Asset MCP Server

Thank you for your interest in contributing to the Scenario Asset MCP Server! This project aims to make Unity game asset generation accessible to everyone through AI-powered tools.

## 🤝 How to Contribute

### Reporting Issues

- **Bug Reports**: Use the [Bug Report template](.github/ISSUE_TEMPLATE/bug_report.md)
- **Feature Requests**: Use the [Feature Request template](.github/ISSUE_TEMPLATE/feature_request.md)
- **Questions**: Start a [Discussion](https://github.com/yourusername/scenario-asset-mcp/discussions)

### Development Setup

1. **Fork the repository**
2. **Clone your fork**:
   ```bash
   git clone https://github.com/your-username/scenario-asset-mcp.git
   cd scenario-asset-mcp
   ```

3. **Install dependencies**:
   ```bash
   npm install
   ```

4. **Set up development environment**:
   ```bash
   cp wrangler.toml.example wrangler.toml
   # Configure your development settings
   ```

5. **Start development server**:
   ```bash
   npm run dev
   ```

### Making Changes

1. **Create a feature branch**:
   ```bash
   git checkout -b feature/your-feature-name
   ```

2. **Make your changes** following our guidelines below

3. **Test your changes**:
   ```bash
   npm test
   npm run lint
   ```

4. **Commit your changes**:
   ```bash
   git commit -m "feat: add amazing new feature"
   ```

5. **Push and create a Pull Request**:
   ```bash
   git push origin feature/your-feature-name
   ```

## 📋 Development Guidelines

### Code Style

- **JavaScript**: Use modern ES6+ syntax
- **Formatting**: Run `npm run format` before committing
- **Linting**: Ensure `npm run lint` passes
- **Comments**: Document complex logic and public APIs

### Commit Messages

Follow [Conventional Commits](https://conventionalcommits.org/):

- `feat:` - New features
- `fix:` - Bug fixes
- `docs:` - Documentation changes
- `style:` - Code style changes (formatting, etc.)
- `refactor:` - Code refactoring
- `test:` - Adding or updating tests
- `chore:` - Maintenance tasks

Examples:
```
feat: add texture generation with PBR workflow
fix: resolve MCP protocol notification handling
docs: update Unity integration guide
```

### Adding New Tools

When adding new asset generation tools:

1. **Add tool definition** in `src/mcp-server.js`:
   ```javascript
   {
     name: "generate_new_asset_type",
     description: "Clear description of what this tool does",
     inputSchema: {
       type: "object",
       properties: {
         // Define all parameters with types and descriptions
       },
       required: ["prompt"] // Always require prompt
     }
   }
   ```

2. **Implement tool method**:
   ```javascript
   async generateNewAssetType(args) {
     // Validate inputs
     // Call Scenario API
     // Process results
     // Store in Supabase
     // Return Unity-ready metadata
   }
   ```

3. **Add comprehensive tests**
4. **Update documentation**

### Unity Compatibility Requirements

All generated assets must meet Unity standards:

- **Format**: PNG with alpha transparency
- **Import Settings**: Proper texture type and compression
- **Organization**: Clear folder structure
- **Performance**: Optimized for target platforms
- **Metadata**: Complete asset information

### Testing

- **Unit Tests**: Test individual functions
- **Integration Tests**: Test MCP protocol compliance
- **Manual Testing**: Verify Unity integration
- **Performance Tests**: Ensure <300ms response times

Run tests with:
```bash
npm test                # Run all tests
npm run test:unit       # Unit tests only
npm run test:integration # Integration tests only
```

### Documentation

- **Code Comments**: Document complex logic
- **API Changes**: Update README.md
- **Examples**: Provide usage examples
- **Unity Guide**: Update Unity integration docs

## 🚀 Deployment Guidelines

### Environment Configuration

- **Development**: Use `wrangler dev` for local testing
- **Staging**: Deploy to staging environment first
- **Production**: Thorough testing before production deployment

### Security Considerations

- **API Keys**: Never commit secrets to repository
- **Validation**: Validate all user inputs
- **Rate Limiting**: Implement appropriate limits
- **Error Handling**: Don't expose sensitive information

## 🛠️ Project Structure

```
src/
├── index.js           # Main Cloudflare Workers entry point
├── mcp-server.js      # MCP server implementation
└── utils/             # Utility functions

test/
├── test-server.js     # Main test suite
└── fixtures/          # Test data

.github/
├── workflows/         # CI/CD workflows
└── ISSUE_TEMPLATE/    # Issue templates

docs/                  # Additional documentation
```

## 🎯 Areas for Contribution

### High Priority
- **Tool Implementations**: Complete the placeholder tool methods
- **Unity Plugin**: Create Unity Editor integration
- **Performance Optimization**: Improve response times
- **Error Handling**: More robust error recovery

### Medium Priority
- **Resource System**: Add MCP resources for asset templates
- **Batch Operations**: Multi-asset generation workflows
- **Asset Versioning**: Track asset history and versions
- **Custom Models**: Support for user-trained models

### Low Priority
- **UI Improvements**: Better asset preview generation
- **Analytics**: Usage tracking and optimization insights
- **Collaboration**: Multi-user asset sharing
- **Advanced Caching**: Smarter caching strategies

## 🤔 Questions or Issues?

- **Documentation**: Check the [README](README.md) and [Wiki](https://github.com/yourusername/scenario-asset-mcp/wiki)
- **Discussions**: Start a [GitHub Discussion](https://github.com/yourusername/scenario-asset-mcp/discussions)
- **Issues**: Create a [GitHub Issue](https://github.com/yourusername/scenario-asset-mcp/issues)
- **Community**: Join our community discussions

## 📄 License

By contributing, you agree that your contributions will be licensed under the MIT License.

## 🙏 Recognition

Contributors will be recognized in:
- **README.md**: Major contributors section
- **CHANGELOG.md**: Release notes
- **GitHub**: Contributor graphs and stats

Thank you for helping make Unity game development more accessible with AI-powered asset generation! 🎮✨
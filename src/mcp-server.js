/**
 * MCP Server Implementation
 * 
 * Provides the core MCP server functionality including tool definitions,
 * authentication checking, and tool execution routing.
 */

export class MCPServer {
  constructor(env) {
    this.env = env;
  }

  /**
   * Check authentication status for external services
   * @returns {Object} Authentication status for Scenario and Supabase
   */
  async checkAuthenticationStatus() {
    const scenarioAuth = !!(this.env.SCENARIO_API_KEY && this.env.SCENARIO_API_SECRET);
    const supabaseAuth = !!(this.env.SUPABASE_URL && this.env.SUPABASE_SERVICE_ROLE_KEY);
    
    return {
      authenticated: scenarioAuth && supabaseAuth,
      scenario: scenarioAuth,
      supabase: supabaseAuth
    };
  }

  /**
   * Get all available tools with their complete schemas
   * @returns {Array} Array of tool definitions
   */
  getAvailableTools() {
    return [
      {
        name: "generate_characters",
        description: "Generate character assets using Scenario AI and upload to Unity-compatible storage with metadata",
        inputSchema: {
          type: "object",
          properties: {
            prompt: {
              type: "string",
              description: "Detailed description of the character to generate (e.g., \"medieval knight with silver armor\")"
            },
            character_type: {
              type: "string",
              enum: ["hero", "npc", "enemy", "companion"],
              description: "Type of character for categorization and Unity organization"
            },
            art_style: {
              type: "string",
              enum: ["realistic", "cartoon", "anime", "pixel", "low-poly"],
              description: "Visual art style for the generated character"
            },
            num_variations: {
              type: "number",
              minimum: 1,
              maximum: 4,
              description: "Number of character variations to generate (1-4)"
            },
            tags: {
              type: "array",
              items: { type: "string" },
              description: "Additional tags for categorization and search"
            },
            unity_folder_path: {
              type: "string",
              description: "Unity project folder path (defaults to Assets/Generated/Characters)"
            }
          },
          required: ["prompt"]
        }
      },
      {
        name: "generate_environments",
        description: "Generate environment assets like backgrounds, landscapes, and game scenes with Unity optimization",
        inputSchema: {
          type: "object",
          properties: {
            prompt: {
              type: "string",
              description: "Detailed description of the environment to generate (e.g., \"desert oasis with palm trees\")"
            },
            environment_type: {
              type: "string",
              enum: ["background", "landscape", "interior", "abstract", "skybox"],
              description: "Type of environment for categorization and Unity organization"
            },
            art_style: {
              type: "string",
              enum: ["realistic", "cartoon", "anime", "pixel", "low-poly", "painterly"],
              description: "Visual art style for the generated environment"
            },
            time_of_day: {
              type: "string",
              enum: ["dawn", "day", "sunset", "night", "any"],
              description: "Time of day lighting for the environment"
            },
            weather: {
              type: "string",
              enum: ["clear", "cloudy", "rainy", "stormy", "foggy", "any"],
              description: "Weather conditions for the environment"
            },
            num_variations: {
              type: "number",
              minimum: 1,
              maximum: 4,
              description: "Number of environment variations to generate (1-4)"
            },
            resolution: {
              type: "string",
              enum: ["standard", "wide", "ultra_wide", "square"],
              description: "Resolution format for the environment"
            },
            tags: {
              type: "array",
              items: { type: "string" },
              description: "Additional tags for categorization and search"
            },
            unity_folder_path: {
              type: "string",
              description: "Unity project folder path (defaults to Assets/Generated/Environments)"
            }
          },
          required: ["prompt"]
        }
      },
      {
        name: "generate_props_objects",
        description: "Generate props and objects like weapons, collectibles, furniture, and interactive items",
        inputSchema: {
          type: "object",
          properties: {
            prompt: {
              type: "string",
              description: "Detailed description of the prop/object to generate (e.g., \"golden sword with gemstones\")"
            },
            object_type: {
              type: "string",
              enum: ["weapon", "collectible", "furniture", "vehicle", "tool", "consumable", "decoration"],
              description: "Type of object for categorization and Unity organization"
            },
            art_style: {
              type: "string",
              enum: ["realistic", "cartoon", "anime", "pixel", "low-poly", "stylized"],
              description: "Visual art style for the generated object"
            },
            rarity: {
              type: "string",
              enum: ["common", "uncommon", "rare", "epic", "legendary"],
              description: "Rarity level affecting visual complexity and quality"
            },
            size_category: {
              type: "string",
              enum: ["small", "medium", "large", "huge"],
              description: "Size category for the object"
            },
            num_variations: {
              type: "number",
              minimum: 1,
              maximum: 4,
              description: "Number of object variations to generate (1-4)"
            },
            include_icon: {
              type: "boolean",
              description: "Whether to generate an icon version for UI"
            },
            transparency: {
              type: "boolean",
              description: "Whether to use transparent background"
            },
            tags: {
              type: "array",
              items: { type: "string" },
              description: "Additional tags for categorization and search"
            },
            unity_folder_path: {
              type: "string",
              description: "Unity project folder path (defaults to Assets/Generated/Props)"
            }
          },
          required: ["prompt"]
        }
      },
      {
        name: "generate_ui_system",
        description: "Generate UI components like buttons, panels, windows, and interface elements with 9-slice support",
        inputSchema: {
          type: "object",
          properties: {
            prompt: {
              type: "string",
              description: "Detailed description of the UI element to generate (e.g., \"futuristic blue button with glow\")"
            },
            ui_type: {
              type: "string",
              enum: ["button", "panel", "window", "bar", "icon", "badge", "frame", "complete_set"],
              description: "Type of UI element for categorization and Unity organization"
            },
            ui_style: {
              type: "string",
              enum: ["modern", "fantasy", "sci-fi", "minimalist", "retro", "medieval", "futuristic"],
              description: "Visual style theme for the UI element"
            },
            color_scheme: {
              type: "string",
              enum: ["blue", "green", "red", "purple", "gold", "silver", "dark", "light", "custom"],
              description: "Color scheme for the UI element"
            },
            size_variants: {
              type: "boolean",
              description: "Whether to generate multiple size variants"
            },
            state_variants: {
              type: "boolean",
              description: "Whether to generate state variants (normal, hover, pressed, disabled)"
            },
            num_variations: {
              type: "number",
              minimum: 1,
              maximum: 4,
              description: "Number of UI variations to generate (1-4)"
            },
            nine_slice: {
              type: "boolean",
              description: "Whether to make the UI element 9-slice compatible"
            },
            transparency: {
              type: "boolean",
              description: "Whether to use transparent background"
            },
            tags: {
              type: "array",
              items: { type: "string" },
              description: "Additional tags for categorization and search"
            },
            unity_folder_path: {
              type: "string",
              description: "Unity project folder path (defaults to Assets/Generated/UI)"
            }
          },
          required: ["prompt"]
        }
      },
      {
        name: "generate_textures_materials",
        description: "Generate seamless textures and materials for surfaces with PBR workflow support",
        inputSchema: {
          type: "object",
          properties: {
            prompt: {
              type: "string",
              description: "Detailed description of the texture/material to generate (e.g., \"weathered stone brick wall\")"
            },
            texture_type: {
              type: "string",
              enum: ["diffuse", "normal", "roughness", "metallic", "height", "emission", "complete_pbr"],
              description: "Type of texture map for PBR workflow"
            },
            material_type: {
              type: "string",
              enum: ["metal", "wood", "stone", "fabric", "concrete", "organic", "synthetic", "fantasy"],
              description: "Type of material surface"
            },
            surface_quality: {
              type: "string",
              enum: ["smooth", "rough", "weathered", "polished", "aged", "pristine"],
              description: "Surface quality and condition"
            },
            pattern_type: {
              type: "string",
              enum: ["seamless", "tileable", "random", "geometric", "organic", "noise"],
              description: "Pattern type for the texture"
            },
            resolution: {
              type: "string",
              enum: ["low", "medium", "high", "ultra"],
              description: "Resolution quality for the texture"
            },
            num_variations: {
              type: "number",
              minimum: 1,
              maximum: 4,
              description: "Number of texture variations to generate (1-4)"
            },
            pbr_workflow: {
              type: "boolean",
              description: "Whether to generate complete PBR texture set"
            },
            seamless: {
              type: "boolean",
              description: "Whether to make the texture seamlessly tileable"
            },
            tags: {
              type: "array",
              items: { type: "string" },
              description: "Additional tags for categorization and search"
            },
            unity_folder_path: {
              type: "string",
              description: "Unity project folder path (defaults to Assets/Generated/Textures)"
            }
          },
          required: ["prompt"]
        }
      },
      {
        name: "generate_icons_symbols",
        description: "Generate icon sets, symbols, logos, and UI graphics with multiple sizes and crisp quality",
        inputSchema: {
          type: "object",
          properties: {
            prompt: {
              type: "string",
              description: "Detailed description of the icon/symbol to generate (e.g., \"health potion icon with red liquid\")"
            },
            icon_type: {
              type: "string",
              enum: ["ui_icon", "game_icon", "symbol", "logo", "badge", "achievement", "status", "navigation"],
              description: "Type of icon for categorization and Unity organization"
            },
            icon_style: {
              type: "string",
              enum: ["flat", "outlined", "filled", "gradient", "minimal", "detailed", "pixel", "vector"],
              description: "Visual style for the icon"
            },
            color_mode: {
              type: "string",
              enum: ["monochrome", "duotone", "multicolor", "gradient", "black_white"],
              description: "Color mode for the icon"
            },
            icon_set: {
              type: "boolean",
              description: "Whether to generate multiple related icons"
            },
            size_variants: {
              type: "boolean",
              description: "Whether to generate multiple size variants"
            },
            num_variations: {
              type: "number",
              minimum: 1,
              maximum: 4,
              description: "Number of icon variations to generate (1-4)"
            },
            background: {
              type: "string",
              enum: ["transparent", "solid", "gradient", "none"],
              description: "Background type for the icon"
            },
            tags: {
              type: "array",
              items: { type: "string" },
              description: "Additional tags for categorization and search"
            },
            unity_folder_path: {
              type: "string",
              description: "Unity project folder path (defaults to Assets/Generated/Icons)"
            }
          },
          required: ["prompt"]
        }
      },
      {
        name: "search_assets",
        description: "Search for previously generated assets by type, tags, or prompt keywords",
        inputSchema: {
          type: "object",
          properties: {
            type: {
              type: "string",
              enum: ["character", "environment", "prop", "texture", "ui", "icon"],
              description: "Filter by asset type"
            },
            tags: {
              type: "array",
              items: { type: "string" },
              description: "Filter by tags (assets must contain any of these tags)"
            },
            prompt: {
              type: "string",
              description: "Search in prompt text (partial matches supported)"
            },
            limit: {
              type: "number",
              minimum: 1,
              maximum: 50,
              description: "Maximum number of results to return (1-50)"
            }
          }
        }
      },
      {
        name: "get_asset_details",
        description: "Get detailed information about a specific asset including download URLs and metadata",
        inputSchema: {
          type: "object",
          properties: {
            asset_id: {
              type: "string",
              description: "Unique ID of the asset to retrieve"
            }
          },
          required: ["asset_id"]
        }
      },
      {
        name: "list_scenario_models",
        description: "Get available AI models from Scenario for different types of asset generation",
        inputSchema: {
          type: "object",
          properties: {}
        }
      },
      {
        name: "delete_asset",
        description: "Delete an asset and its associated files from storage (use with caution)",
        inputSchema: {
          type: "object",
          properties: {
            asset_id: {
              type: "string",
              description: "Unique ID of the asset to delete"
            },
            confirm: {
              type: "boolean",
              description: "Must be true to confirm deletion"
            }
          },
          required: ["asset_id", "confirm"]
        }
      }
    ];
  }

  /**
   * Execute a tool with the given arguments
   * @param {string} name - Tool name to execute
   * @param {Object} args - Tool arguments
   * @returns {Object} Tool execution result
   */
  async callTool(name, args) {
    // Check if API keys are configured
    const authStatus = await this.checkAuthenticationStatus();
    
    if (!authStatus.authenticated) {
      return {
        success: false,
        error: "API keys not configured",
        message: "Please configure SCENARIO_API_KEY, SCENARIO_API_SECRET, SUPABASE_URL, and SUPABASE_SERVICE_ROLE_KEY environment variables",
        documentation: "https://github.com/yourusername/scenario-asset-mcp#configuration"
      };
    }

    // Route to appropriate tool implementation
    switch (name) {
      case 'generate_characters':
        return await this.generateCharacters(args);
      case 'generate_environments':
        return await this.generateEnvironments(args);
      case 'generate_props_objects':
        return await this.generatePropsObjects(args);
      case 'generate_ui_system':
        return await this.generateUISystem(args);
      case 'generate_textures_materials':
        return await this.generateTexturesMaterials(args);
      case 'generate_icons_symbols':
        return await this.generateIconsSymbols(args);
      case 'search_assets':
        return await this.searchAssets(args);
      case 'get_asset_details':
        return await this.getAssetDetails(args);
      case 'list_scenario_models':
        return await this.listScenarioModels(args);
      case 'delete_asset':
        return await this.deleteAsset(args);
      default:
        throw new Error(`Unknown tool: ${name}`);
    }
  }

  // Tool implementation stubs - replace with actual implementations
  async generateCharacters(args) {
    return {
      success: false,
      message: "Tool implementation required - add Scenario API integration",
      args_received: args
    };
  }

  async generateEnvironments(args) {
    return {
      success: false,
      message: "Tool implementation required - add Scenario API integration",
      args_received: args
    };
  }

  async generatePropsObjects(args) {
    return {
      success: false,
      message: "Tool implementation required - add Scenario API integration",
      args_received: args
    };
  }

  async generateUISystem(args) {
    return {
      success: false,
      message: "Tool implementation required - add Scenario API integration",
      args_received: args
    };
  }

  async generateTexturesMaterials(args) {
    return {
      success: false,
      message: "Tool implementation required - add Scenario API integration",
      args_received: args
    };
  }

  async generateIconsSymbols(args) {
    return {
      success: false,
      message: "Tool implementation required - add Scenario API integration",
      args_received: args
    };
  }

  async searchAssets(args) {
    return {
      success: false,
      message: "Tool implementation required - add Supabase integration",
      args_received: args
    };
  }

  async getAssetDetails(args) {
    return {
      success: false,
      message: "Tool implementation required - add Supabase integration",
      args_received: args
    };
  }

  async listScenarioModels(args) {
    return {
      success: false,
      message: "Tool implementation required - add Scenario API integration",
      args_received: args
    };
  }

  async deleteAsset(args) {
    return {
      success: false,
      message: "Tool implementation required - add Supabase integration",
      args_received: args
    };
  }
}
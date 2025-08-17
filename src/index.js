/**
 * Scenario Asset MCP Server
 * 
 * A Model Context Protocol server for Unity game asset generation using Scenario.gg AI.
 * Provides comprehensive tools for generating characters, environments, props, UI elements,
 * textures, and icons optimized for Unity game development.
 * 
 * @author Your Name
 * @version 1.0.0
 * @license MIT
 */

import { MCPServer } from './mcp-server.js';

/**
 * Cloudflare Workers entry point
 * Handles all HTTP requests and routes them to appropriate handlers
 */
export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    
    // CORS headers for cross-origin requests
    const corsHeaders = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Requested-With, mcp-protocol-version',
    };

    // Handle preflight requests
    if (request.method === 'OPTIONS') {
      return new Response(null, { headers: corsHeaders });
    }

    try {
      const mcpServer = new MCPServer(env);

      // Route handling
      switch (url.pathname) {
        case '/':
          return handleServerDiscovery(url, corsHeaders);
          
        case '/mcp':
          return handleMCPEndpoint(request, mcpServer, corsHeaders);
          
        case '/health':
          return handleHealthCheck(mcpServer, corsHeaders);
          
        case '/mcp/stream':
        case '/stream':
        case '/sse':
        case '/events':
          return handleMCPStream(request, mcpServer, corsHeaders);
          
        default:
          return handleNotFound(corsHeaders);
      }
    } catch (error) {
      console.error('Worker error:', error);
      return handleError(error, corsHeaders);
    }
  }
};

/**
 * Handle server discovery requests
 * Returns server information and available endpoints
 */
function handleServerDiscovery(url, corsHeaders) {
  return new Response(JSON.stringify({
    name: 'scenario-asset-mcp',
    version: '1.0.0',
    protocol: 'MCP',
    protocolVersion: '2024-11-05',
    description: 'Scenario Asset MCP Server for Unity AI Asset Generation',
    endpoints: {
      mcp: `${url.origin}/mcp`,
      stream: `${url.origin}/mcp/stream`,
      health: `${url.origin}/health`
    },
    capabilities: ['tools', 'streaming'],
    services: ['scenario', 'supabase', 'unity'],
    tools: [
      'generate_characters',
      'generate_environments', 
      'generate_props_objects',
      'generate_ui_system',
      'generate_textures_materials',
      'generate_icons_symbols',
      'search_assets',
      'get_asset_details',
      'list_scenario_models',
      'delete_asset'
    ],
    documentation: 'https://github.com/yourusername/scenario-asset-mcp#readme'
  }), {
    headers: { ...corsHeaders, 'Content-Type': 'application/json' }
  });
}

/**
 * Handle MCP protocol requests
 * Supports both JSON-RPC and Server-Sent Events based on request type
 */
async function handleMCPEndpoint(request, mcpServer, corsHeaders) {
  // Handle root endpoint MCP requests (for smithery-playground compatibility)
  if (request.method === 'POST') {
    try {
      const body = await request.text();
      const parsed = JSON.parse(body);
      
      if (parsed.jsonrpc === '2.0' && parsed.method) {
        return handleMCPRequest(parsed, mcpServer, corsHeaders);
      }
    } catch (e) {
      // Invalid JSON, fall through to error
    }
  }
  
  // Determine if client wants Server-Sent Events
  const acceptHeader = request.headers.get('accept') || '';
  const isSSERequest = request.method === 'GET' || 
                      acceptHeader.startsWith('text/event-stream') ||
                      request.headers.get('content-type')?.includes('text/event-stream');
  
  if (isSSERequest) {
    return handleMCPStream(request, mcpServer, corsHeaders);
  }
  
  // Handle JSON-RPC requests
  if (request.method === 'POST') {
    const mcpRequest = await request.json();
    return handleMCPRequest(mcpRequest, mcpServer, corsHeaders);
  }
  
  // GET requests return capabilities
  return new Response(JSON.stringify({
    jsonrpc: '2.0',
    result: {
      protocolVersion: '2024-11-05',
      capabilities: {
        tools: {},
        resources: {},
        prompts: {}
      },
      serverInfo: {
        name: 'scenario-asset-mcp',
        version: '1.0.0'
      }
    }
  }), {
    headers: { ...corsHeaders, 'Content-Type': 'application/json' }
  });
}

/**
 * Handle MCP JSON-RPC 2.0 requests
 * Processes initialize, tools/list, tools/call, and notification methods
 */
async function handleMCPRequest(mcpRequest, mcpServer, corsHeaders) {
  // Validate JSON-RPC 2.0 format
  if (mcpRequest.jsonrpc !== '2.0') {
    return createErrorResponse(-32600, 'Invalid Request - must be JSON-RPC 2.0', mcpRequest.id, corsHeaders);
  }
  
  // Handle notifications (no 'id' field means notification)
  if (!mcpRequest.id && mcpRequest.id !== 0) {
    switch (mcpRequest.method) {
      case 'notifications/initialized':
        // Client ready notification - acknowledge with empty response
        return new Response(null, { status: 200, headers: corsHeaders });
      
      default:
        // Unknown notification - acknowledge silently
        return new Response(null, { status: 200, headers: corsHeaders });
    }
  }
  
  // Handle request methods
  switch (mcpRequest.method) {
    case 'initialize':
      return handleInitialize(mcpRequest, corsHeaders);
      
    case 'tools/list':
      return handleToolsList(mcpRequest, mcpServer, corsHeaders);
      
    case 'resources/list':
      return handleResourcesList(mcpRequest, corsHeaders);
      
    case 'prompts/list':
      return handlePromptsList(mcpRequest, corsHeaders);
      
    case 'tools/call':
      return handleToolCall(mcpRequest, mcpServer, corsHeaders);
      
    default:
      return createErrorResponse(-32601, `Method not found: ${mcpRequest.method}`, mcpRequest.id, corsHeaders);
  }
}

/**
 * Handle MCP initialization handshake
 */
function handleInitialize(mcpRequest, corsHeaders) {
  return new Response(JSON.stringify({
    jsonrpc: '2.0',
    id: mcpRequest.id,
    result: {
      protocolVersion: '2024-11-05',
      capabilities: {
        tools: {},
        resources: {},
        prompts: {}
      },
      serverInfo: {
        name: 'scenario-asset-mcp',
        version: '1.0.0'
      }
    }
  }), {
    headers: { ...corsHeaders, 'Content-Type': 'application/json' }
  });
}

/**
 * Handle tools list request
 */
function handleToolsList(mcpRequest, mcpServer, corsHeaders) {
  const tools = mcpServer.getAvailableTools();
  return new Response(JSON.stringify({
    jsonrpc: '2.0',
    id: mcpRequest.id,
    result: { tools }
  }), {
    headers: { ...corsHeaders, 'Content-Type': 'application/json' }
  });
}

/**
 * Handle resources list request (empty for now)
 */
function handleResourcesList(mcpRequest, corsHeaders) {
  return new Response(JSON.stringify({
    jsonrpc: '2.0',
    id: mcpRequest.id,
    result: { resources: [] }
  }), {
    headers: { ...corsHeaders, 'Content-Type': 'application/json' }
  });
}

/**
 * Handle prompts list request (empty for now)
 */
function handlePromptsList(mcpRequest, corsHeaders) {
  return new Response(JSON.stringify({
    jsonrpc: '2.0',
    id: mcpRequest.id,
    result: { prompts: [] }
  }), {
    headers: { ...corsHeaders, 'Content-Type': 'application/json' }
  });
}

/**
 * Handle tool execution request
 */
async function handleToolCall(mcpRequest, mcpServer, corsHeaders) {
  if (!mcpRequest.params || !mcpRequest.params.name) {
    return createErrorResponse(-32602, 'Invalid params - missing tool name', mcpRequest.id, corsHeaders);
  }
  
  const { name, arguments: args } = mcpRequest.params;
  
  try {
    const result = await mcpServer.callTool(name, args || {});
    return new Response(JSON.stringify({
      jsonrpc: '2.0',
      id: mcpRequest.id,
      result
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  } catch (toolError) {
    console.error('Tool execution error:', toolError);
    return createErrorResponse(-32603, `Tool execution failed: ${toolError.message}`, mcpRequest.id, corsHeaders);
  }
}

/**
 * Handle Server-Sent Events streaming for real-time communication
 */
async function handleMCPStream(request, mcpServer, corsHeaders) {
  const sseHeaders = {
    ...corsHeaders,
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    'Connection': 'keep-alive',
    'X-Accel-Buffering': 'no'
  };

  const encoder = new TextEncoder();
  
  const stream = new ReadableStream({
    start(controller) {
      (async () => {
        try {
          // Send connection confirmation
          controller.enqueue(encoder.encode(`event: connect\ndata: {"connected": true}\n\n`));
          
          // Send authentication status
          const authStatus = await mcpServer.checkAuthenticationStatus();
          controller.enqueue(encoder.encode(`event: auth_status\ndata: ${JSON.stringify(authStatus)}\n\n`));
          
          // Send server information
          const serverInfo = {
            protocolVersion: '2024-11-05',
            capabilities: { tools: {}, resources: {}, prompts: {} },
            serverInfo: { name: 'scenario-asset-mcp', version: '1.0.0' },
            authenticated: authStatus.authenticated
          };
          controller.enqueue(encoder.encode(`event: server_info\ndata: ${JSON.stringify(serverInfo)}\n\n`));
          
          // Send available tools
          const tools = mcpServer.getAvailableTools();
          const toolsEvent = {
            jsonrpc: '2.0',
            id: 'tools_list',
            result: { tools }
          };
          controller.enqueue(encoder.encode(`event: tools\ndata: ${JSON.stringify(toolsEvent)}\n\n`));
          
          // Send ready signal
          controller.enqueue(encoder.encode(`event: ready\ndata: {"status": "ready", "authenticated": ${authStatus.authenticated}}\n\n`));
          
          // Keep-alive ping every 30 seconds
          const pingInterval = setInterval(() => {
            try {
              controller.enqueue(encoder.encode(`event: ping\ndata: {"timestamp": ${Date.now()}}\n\n`));
            } catch (e) {
              clearInterval(pingInterval);
            }
          }, 30000);
          
          // Cleanup on disconnect
          request.signal?.addEventListener('abort', () => {
            clearInterval(pingInterval);
            try {
              controller.close();
            } catch (e) {
              // Stream already closed
            }
          });
          
        } catch (error) {
          console.error('SSE Stream error:', error);
          const errorEvent = `event: error\ndata: ${JSON.stringify({
            error: 'Stream initialization failed',
            message: error.message
          })}\n\n`;
          controller.enqueue(encoder.encode(errorEvent));
        }
      })();
    }
  });

  return new Response(stream, { headers: sseHeaders });
}

/**
 * Handle health check requests
 */
async function handleHealthCheck(mcpServer, corsHeaders) {
  const authStatus = await mcpServer.checkAuthenticationStatus();
  
  return new Response(JSON.stringify({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    version: '1.0.0',
    endpoints: {
      mcp: '/mcp',
      stream: '/mcp/stream',
      health: '/health'
    },
    authentication: authStatus,
    services: {
      scenario: authStatus.scenario ? 'connected' : 'disconnected',
      supabase: authStatus.supabase ? 'connected' : 'disconnected'
    }
  }), {
    headers: { ...corsHeaders, 'Content-Type': 'application/json' }
  });
}

/**
 * Handle 404 Not Found requests
 */
function handleNotFound(corsHeaders) {
  return new Response(JSON.stringify({
    error: 'Endpoint not found',
    availableEndpoints: ['/mcp', '/health', '/mcp/stream']
  }), {
    status: 404,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' }
  });
}

/**
 * Handle server errors
 */
function handleError(error, corsHeaders) {
  return new Response(JSON.stringify({
    error: 'Internal server error',
    message: error.message
  }), {
    status: 500,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' }
  });
}

/**
 * Create standardized JSON-RPC error response
 */
function createErrorResponse(code, message, id, corsHeaders) {
  return new Response(JSON.stringify({
    jsonrpc: '2.0',
    id: id,
    error: { code, message }
  }), {
    status: Math.abs(code) >= 32000 ? 400 : 500,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' }
  });
}
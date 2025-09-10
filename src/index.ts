#!/usr/bin/env node

import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';

import { attomAPI } from './services/attom-api.js';
import {
  PropertySearchSchema,
  SalesTrendSchema,
  SchoolSearchSchema,
  AVMSchema,
  POISearchSchema,
  CommunitySearchSchema,
  PropertySearchParams,
  SalesTrendParams,
  SchoolSearchParams,
  AVMParams,
  POISearchParams,
  CommunitySearchParams,
} from './types/index.js';
import {
  formatPropertyInfo,
  formatSchoolInfo,
  formatAVMInfo,
  formatPOIInfo,
  formatCommunityInfo,
  formatSalesTrendInfo,
  formatSearchSummary,
  formatPropertyInfoWithListingStatus,
} from './utils/formatters.js';
import { z } from 'zod';

// ========================================
// 🛠️ HELPER FUNCTIONS
// ========================================

/**
 * Create standardized error response
 */
function createErrorResponse(errorText: string, details?: any): any {
  return {
    content: [{
      type: "text",
      text: errorText
    }]
  };
}

/**
 * Create standardized success response
 */
function createSuccessResponse(text: string): any {
  return {
    content: [{
      type: "text",
      text: text
    }]
  };
}

// ========================================
// 🚀 MCP SERVER INITIALIZATION
// ========================================

const server = new McpServer({
  name: "attom-mcp-server",
  version: "1.0.0"
});

// ========================================
// 🛠️ TOOL DEFINITIONS
// ========================================

// Property Search Tool
server.tool(
  "search_properties",
  "Search for properties using various filters including address, coordinates, zip code, city, state, and property characteristics",
  PropertySearchSchema.shape,
  async (params) => {
    try {
      console.error(`🔍 Searching properties with params:`, JSON.stringify(params, null, 2));
      
      // Validate required parameters
      if (!params.address && (!params.latitude || !params.longitude)) {
        return createErrorResponse("Property search requires either:\n" +
          "• An address (e.g., '350 5th Ave, New York, NY 10118')\n" +
          "• Both latitude and longitude coordinates");
      }
      
      const response = await attomAPI.searchProperties(params);
      
      console.error(`📊 Found ${response.properties.length} properties`);
      
      if (response.properties.length === 0) {
        return createSuccessResponse("No properties found matching your search criteria. This could mean:\n" +
          "• The address doesn't exist in ATTOM's database\n" +
          "• The coordinates are outside ATTOM's coverage area\n" +
          "• Try using a different address or coordinates\n\n" +
          "💡 Try these example addresses:\n" +
          "• 350 5th Ave, New York, NY 10118 (Empire State Building)\n" +
          "• 1500 Broadway, New York, NY 10036 (Times Square)");
      }

      let result = formatSearchSummary("Properties", response.totalCount, params.radius, params);
      result += "\n\n" + response.properties.map(prop => formatPropertyInfo(prop)).join("\n\n");

      return createSuccessResponse(result);
    } catch (error) {
      console.error(`❌ Error searching properties:`, error);
      return createErrorResponse(`Error searching properties: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }
);

// Sales Trends Tool
server.tool(
  "get_sales_trends",
  "Get sales trends and market analysis for a specific zip code including average prices, median prices, and sale counts",
  SalesTrendSchema.shape,
  async (params) => {
    try {
      const response = await attomAPI.getSalesTrends(params);

      return createSuccessResponse(formatSalesTrendInfo(response.trends, response.summary));
    } catch (error) {
      return createErrorResponse(`Error getting sales trends: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }
);

// School Search Tool
server.tool(
  "search_schools",
  "Search for schools near a location including public, private, charter, and magnet schools with details like enrollment, ratings, and special programs",
  SchoolSearchSchema.shape,
  async (params) => {
    try {
      const response = await attomAPI.searchSchools(params);

      if (response.schools.length === 0) {
        return createSuccessResponse("No schools found matching your search criteria.");
      }

      let result = formatSearchSummary("Schools", response.totalCount, params.radius, { type: params.type, district: params.district, gradeLevel: params.gradeLevel });
      result += "\n\n" + response.schools.map(school => formatSchoolInfo(school)).join("\n\n");

      return createSuccessResponse(result);
    } catch (error) {
      return createErrorResponse(`Error searching schools: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }
);

// AVM Tool
server.tool(
  "get_property_avm",
  "Get Automated Valuation Model (AVM) for a property including estimated value, confidence score, and valuation factors",
  AVMSchema.shape,
  async (params) => {
    try {
      const response = await attomAPI.getAVM(params);

      let result = formatAVMInfo(response.avm);
      if (response.property && Object.keys(response.property).length > 0) {
        result += "\n\n" + formatPropertyInfo(response.property);
      }

      return createSuccessResponse(result);
    } catch (error) {
      return createErrorResponse(`Error getting AVM: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }
);

// POI Search Tool
server.tool(
  "search_pois",
  "Search for Points of Interest (POIs) near a location including restaurants, shopping, healthcare, and other business categories",
  POISearchSchema.shape,
  async (params) => {
    try {
      const response = await attomAPI.searchPOIs(params);

      if (response.pois.length === 0) {
        return createSuccessResponse("No points of interest found matching your search criteria.");
      }

      let result = formatSearchSummary("Points of Interest", response.totalCount, params.radius, { category: params.category, businessType: params.businessType });
      result += "\n\n" + response.pois.map(poi => formatPOIInfo(poi)).join("\n\n");

      return createSuccessResponse(result);
    } catch (error) {
      return createErrorResponse(`Error searching POIs: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }
);

// Community Data Tool
server.tool(
  "get_community_data",
  "Get comprehensive community data for an area including demographics, housing statistics, economic indicators, and school ratings",
  CommunitySearchSchema.shape,
  async (params) => {
    try {
      const response = await attomAPI.getCommunityData(params);

      return createSuccessResponse(formatCommunityInfo(response.community));
    } catch (error) {
      return createErrorResponse(`Error getting community data: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }
);

// Property by ID Tool
server.tool(
  "get_property_by_id",
  "Get detailed property information by ATTOM property ID",
  z.object({
    propertyId: z.string().describe("ATTOM property ID"),
  }).shape,
  async (params) => {
    try {
      const property = await attomAPI.getPropertyById(params.propertyId);
      
      if (!property || Object.keys(property).length === 0) {
        return createSuccessResponse("Property not found with the provided ID.");
      }

      return createSuccessResponse(formatPropertyInfo(property));
    } catch (error) {
      return createErrorResponse(`Error getting property by ID: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }
);

// Property by Address Tool
server.tool(
  "get_property_by_address",
  "Get detailed property information by street address",
  z.object({
    address: z.string().describe("Full street address"),
  }).shape,
  async (params) => {
    try {
      const property = await attomAPI.getPropertyByAddress(params.address);
      
      if (!property || Object.keys(property).length === 0) {
        return createSuccessResponse("Property not found with the provided address.");
      }

      return createSuccessResponse(formatPropertyInfo(property));
    } catch (error) {
      return createErrorResponse(`Error getting property by address: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }
);

// Property by Coordinates Tool
server.tool(
  "get_properties_by_coordinates",
  "Get properties within a radius of specific coordinates (latitude/longitude)",
  z.object({
    latitude: z.number().describe("Latitude coordinate"),
    longitude: z.number().describe("Longitude coordinate"),
    radius: z.number().optional().describe("Search radius in miles (default: 1)"),
  }).shape,
  async (params) => {
    try {
      const properties = await attomAPI.getPropertyByCoordinates(params.latitude, params.longitude, params.radius || 1);
      
      if (properties.length === 0) {
        return createSuccessResponse("No properties found within the specified radius.");
      }

      let result = formatSearchSummary("Properties", properties.length, params.radius || 1, { latitude: params.latitude, longitude: params.longitude });
      result += "\n\n" + properties.map(prop => formatPropertyInfo(prop)).join("\n\n");

      return createSuccessResponse(result);
    } catch (error) {
      return createErrorResponse(`Error getting properties by coordinates: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }
);

// Property Search with Listing Status Tool
server.tool(
  "search_properties_with_listing_status",
  "Search for properties with listing status information (for sale, recently sold, etc.)",
  PropertySearchSchema.shape,
  async (params) => {
    try {
      console.error(`🔍 Searching properties with listing status:`, JSON.stringify(params, null, 2));
      
      // Validate required parameters
      if (!params.address && (!params.latitude || !params.longitude)) {
        return createErrorResponse("Property search requires either:\n" +
          "• An address (e.g., '350 5th Ave, New York, NY 10118')\n" +
          "• Both latitude and longitude coordinates");
      }
      
      const response = await attomAPI.getPropertyWithListingStatus(params);
      
      console.error(`📊 Found ${response.properties.length} properties with listing status`);
      
      if (response.properties.length === 0) {
        return createSuccessResponse("No properties found matching your search criteria. This could mean:\n" +
          "• The address doesn't exist in ATTOM's database\n" +
          "• The coordinates are outside ATTOM's coverage area\n" +
          "• Try using a different address or coordinates\n\n" +
          "💡 Try these example addresses:\n" +
          "• 350 5th Ave, New York, NY 10118 (Empire State Building)\n" +
          "• 1500 Broadway, New York, NY 10036 (Times Square)");
      }

      let result = formatSearchSummary("Properties with Listing Status", response.totalCount, params.radius, params);
      result += "\n\n" + response.properties.map(prop => formatPropertyInfoWithListingStatus(prop)).join("\n\n");

      return createSuccessResponse(result);
    } catch (error) {
      console.error(`❌ Error searching properties with listing status:`, error);
      return createErrorResponse(`Error searching properties with listing status: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }
);


// ========================================
// 🚀 SERVER STARTUP
// ========================================

async function main() {
  try {
    console.error("🚀 Starting ATTOM MCP Server...");
    
    const transport = new StdioServerTransport();
    await server.connect(transport);
    
    console.error("✅ ATTOM MCP Server started successfully");
    console.error("📊 Available tools:");
    console.error("  • search_properties - Search properties with filters");
    console.error("  • get_sales_trends - Get market trends for zip codes");
    console.error("  • search_schools - Find schools near locations");
    console.error("  • get_property_avm - Get property valuations");
    console.error("  • search_pois - Find points of interest");
    console.error("  • get_community_data - Get area demographics");
    console.error("  • get_property_by_id - Get property by ATTOM ID");
    console.error("  • get_property_by_address - Get property by address");
    console.error("  • get_properties_by_coordinates - Get properties by coordinates");
    
  } catch (error) {
    console.error("❌ Failed to start ATTOM MCP Server:", error);
    process.exit(1);
  }
}

// Handle process termination
process.on('SIGINT', () => {
  console.error("\n🛑 Shutting down ATTOM MCP Server...");
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.error("\n🛑 Shutting down ATTOM MCP Server...");
  process.exit(0);
});

// Start the server
main().catch((error) => {
  console.error("❌ Fatal error:", error);
  process.exit(1);
});

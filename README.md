# ATTOM MCP Server

A Model Context Protocol (MCP) server that provides access to ATTOM Property Data API, offering comprehensive real estate data including property details, market trends, school information, valuations, and community demographics.

## 🚀 Features

- **Property Search**: Find properties by address, coordinates, zip code, or city/state with detailed filters
- **Market Analysis**: Get sales trends and market data for specific zip codes
- **School Information**: Search for schools near locations with enrollment and rating details
- **Property Valuation**: Access Automated Valuation Models (AVM) with confidence scores
- **Points of Interest**: Find nearby businesses, restaurants, and amenities
- **Community Data**: Get comprehensive demographic and economic information for areas
- **Multiple Search Methods**: Search by property ID, address, or coordinates

## 🛠️ Available Tools

### 1. `search_properties`
Search for properties using various filters:
- Address, coordinates, zip code, city/state
- Property characteristics (beds, baths, sqft, year built)
- Price ranges and property types

### 2. `get_sales_trends`
Get market analysis for zip codes:
- Monthly, quarterly, or yearly trends
- Average and median prices
- Sale counts and price changes

### 3. `search_schools`
Find schools near locations:
- Public, private, charter, and magnet schools
- Enrollment, ratings, and special programs
- Distance from specified location

### 4. `get_property_avm`
Get property valuations:
- Estimated market value
- Confidence scores
- Valuation factors and ranges

### 5. `search_pois`
Find Points of Interest:
- Business categories and types
- Distance from location
- Detailed business information

### 6. `get_community_data`
Get area demographics:
- Population and household data
- Housing statistics
- Economic indicators

### 7. `get_property_by_id`
Get property details by ATTOM property ID

### 8. `get_property_by_address`
Get property details by street address

### 9. `get_properties_by_coordinates`
Get properties within a radius of coordinates

## 📋 Prerequisites

- Node.js 18.0.0 or higher
- ATTOM API key (get one at [ATTOM Developer Platform](https://api.developer.attomdata.com/))

## 🚀 Installation

1. **Clone the repository:**
   ```bash
   git clone <repository-url>
   cd mcp-attom
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Set up environment variables:**
   ```bash
   cp env.example .env
   ```
   
   Edit `.env` and add your ATTOM API key:
   ```env
   ATTOM_API_KEY=your_actual_api_key_here
   ```

## 🔧 Configuration

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `ATTOM_API_KEY` | Your ATTOM API key (required) | - |
| `ATTOM_BASE_URL` | ATTOM API base URL | `https://api.gateway.attomdata.com/propertyapi/v1.0.0` |
| `TIMEOUT_SECONDS` | API request timeout | `30` |
| `MAX_RESULTS` | Maximum results per search | `100` |
| `DEFAULT_RADIUS` | Default search radius in miles | `5` |

## 🏃‍♂️ Usage

### Development Mode
```bash
npm run dev
```

### Build and Run
```bash
npm run build
npm start
```

### Testing
```bash
npm test
```

## 📊 API Endpoints

This MCP server integrates with the following ATTOM API endpoints:

- **Property API**: `/property/detail` - Property characteristics and details
- **Sales Trend API**: `/salestrend/detail` - Market trends and analysis
- **School API**: `/school/detail` - Educational institution information
- **AVM API**: `/attomavm/detail` - Automated property valuations
- **POI API**: `/poi/detail` - Points of interest and businesses
- **Community API**: `/community/area/full` - Area demographics and statistics

## 🔍 Example Usage

### Search Properties by Address
```typescript
// Search for properties in a specific area
const properties = await search_properties({
  address: "123 Main St, New York, NY 10001",
  minBeds: 2,
  maxBeds: 4,
  minSqft: 1000
});
```

### Get Market Trends
```typescript
// Get monthly sales trends for a zip code
const trends = await get_sales_trends({
  zipCode: "10001",
  period: "monthly"
});
```

### Find Schools Near Location
```typescript
// Search for public schools within 5 miles
const schools = await search_schools({
  address: "123 Main St, New York, NY",
  radius: 5,
  type: "public"
});
```

## 🏗️ Architecture

```
src/
├── index.ts              # Main MCP server entry point
├── services/
│   ├── config.ts         # Configuration management
│   └── attom-api.ts      # ATTOM API integration
├── types/
│   └── index.ts          # TypeScript interfaces and schemas
└── utils/
    └── formatters.ts     # Data formatting utilities
```

## 🔒 Security

- API keys are stored in environment variables
- All API requests are authenticated with your ATTOM API key
- No sensitive data is logged or stored

## 📝 Error Handling

The server includes comprehensive error handling:
- API rate limiting and timeout management
- Validation of input parameters
- Graceful fallbacks for missing data
- Detailed error messages for debugging

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For issues and questions:
- Check the [ATTOM API documentation](https://api.developer.attomdata.com/docs)
- Review the error logs
- Ensure your API key is valid and has sufficient permissions

## 🔗 Links

- [ATTOM Developer Platform](https://api.developer.attomdata.com/)
- [ATTOM API Documentation](https://api.developer.attomdata.com/docs)
- [Model Context Protocol](https://modelcontextprotocol.io/)
- [MCP SDK Documentation](https://github.com/modelcontextprotocol/sdk)

# ATTOM MCP Server Demo Usage

## 🚀 Starting the Server

### Method 1: Direct Start
```bash
npm run build
node dist/index.js
```

### Method 2: Using MCP Inspector
```bash
npx @modelcontextprotocol/inspector node dist/index.js
```

### Method 3: Using Start Script
```bash
chmod +x start.sh
./start.sh
```

## 🧪 Testing the Server

### 1. Test Property Search
```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "tools/call",
  "params": {
    "name": "search_properties",
    "arguments": {
      "address": "350 5th Ave, New York, NY 10118"
    }
  }
}
```

### 2. Test Sales Trends
```json
{
  "jsonrpc": "2.0",
  "id": 2,
  "method": "tools/call",
  "params": {
    "name": "get_sales_trends",
    "arguments": {
      "zipCode": "10118",
      "period": "monthly"
    }
  }
}
```

### 3. Test School Search
```json
{
  "jsonrpc": "2.0",
  "id": 3,
  "method": "tools/call",
  "params": {
    "name": "search_schools",
    "arguments": {
      "address": "350 5th Ave, New York, NY 10118",
      "radius": 5
    }
  }
}
```

### 4. Test AVM
```json
{
  "jsonrpc": "2.0",
  "id": 4,
  "method": "tools/call",
  "params": {
    "name": "get_property_avm",
    "arguments": {
      "address": "350 5th Ave, New York, NY 10118"
    }
  }
}
```

## 📊 Available Tools

1. **`search_properties`** - Search properties by address or coordinates
2. **`get_sales_trends`** - Get market trends for zip codes
3. **`search_schools`** - Find schools near locations
4. **`get_property_avm`** - Get property valuations
5. **`search_pois`** - Find points of interest
6. **`get_community_data`** - Get area demographics
7. **`get_property_by_id`** - Get property by ATTOM ID
8. **`get_property_by_address`** - Get property by address
9. **`get_properties_by_coordinates`** - Get properties by coordinates

## 🔍 Example Addresses for Testing

- **Empire State Building**: `350 5th Ave, New York, NY 10118`
- **Times Square**: `1500 Broadway, New York, NY 10036`
- **Central Park**: `Central Park, New York, NY 10024`

## ⚠️ Important Notes

- ATTOM API requires valid addresses that exist in their database
- Some addresses may return "SuccessWithoutResult" (no data found)
- The API has rate limits and usage quotas
- Always use real, valid addresses for testing

## 🐛 Troubleshooting

### Common Issues:
1. **400 Bad Request**: Check address format and validity
2. **401 Unauthorized**: Verify API key is correct
3. **No results found**: Try different addresses or coordinates
4. **Rate limiting**: Wait before making additional requests

### Debug Mode:
The server includes console logging to help debug issues. Check stderr output for detailed information.




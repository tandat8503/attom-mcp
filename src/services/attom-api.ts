import { config } from "./config.js";
import {
  PropertySearchParams,
  SalesTrendParams,
  SchoolSearchParams,
  AVMParams,
  POISearchParams,
  CommunitySearchParams,
  PropertySearchResponse,
  SalesTrendResponse,
  SchoolSearchResponse,
  AVMResponse,
  POISearchResponse,
  CommunityResponse,
  PropertyDetail,
  School,
  AVM,
  POI,
  CommunityData,
} from "../types/index.js";

/**
 * ATTOM API Service
 * Handles all API calls to ATTOM Property Data API
 */
export class AttomAPIService {
  private apiKey: string;
  private baseUrl: string;
  private timeout: number;

  constructor() {
    this.apiKey = config.attomApiKey;
    this.baseUrl = config.attomBaseUrl;
    this.timeout = config.timeoutSeconds * 1000;
  }

  /**
   * Make authenticated request to ATTOM API
   */
  private async makeRequest<T>(
    endpoint: string,
    params: Record<string, any> = {}
  ): Promise<T> {
    const url = new URL(`${this.baseUrl}${endpoint}`);
    
    // Add query parameters
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        url.searchParams.append(key, value.toString());
      }
    });

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.timeout);

    try {
      const response = await fetch(url.toString(), {
        method: "GET",
        headers: {
          "Accept": "application/json",
          "APIKey": this.apiKey,
        },
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`ATTOM API error: ${response.status} ${response.statusText} - ${errorText}`);
      }

      const data = await response.json();
      
      // Check ATTOM-specific status codes
      if (data.status) {
        const statusCode = data.status.code;
        if (statusCode === "0" || statusCode === 0) {
          // Success
        } else if (statusCode === "400" || statusCode === 400) {
          // SuccessWithoutResult - no data found but API call successful
          console.warn(`ATTOM API: ${data.status.msg || 'No results found'}`);
        } else {
          throw new Error(`ATTOM API error: ${data.status.msg || 'Unknown error'}`);
        }
      }

      return data;
    } catch (error) {
      clearTimeout(timeoutId);
      if (error instanceof Error) {
        throw new Error(`ATTOM API request failed: ${error.message}`);
      }
      throw new Error("ATTOM API request failed: Unknown error");
    }
  }

  /**
   * Search properties with various filters
   * Uses /property/detail endpoint for single property lookup with comprehensive data extraction
   */
  async searchProperties(params: PropertySearchParams): Promise<PropertySearchResponse> {
    if (!params.address && (!params.latitude || !params.longitude)) {
      throw new Error("Property search requires either address or both latitude and longitude coordinates");
    }

    const endpoint = "/property/detail";
    const apiParams: Record<string, any> = {};

    if (params.address) {
      // ATTOM API requires both address1 and address2
      const addressParts = params.address.split(',').map((part: string) => part.trim());
      
      if (addressParts.length >= 2) {
        apiParams.address1 = addressParts[0];
        apiParams.address2 = addressParts.slice(1).join(', ');
      } else {
        apiParams.address1 = addressParts[0];
        apiParams.address2 = "";
      }
      
      // Handle city and state if provided separately
      if (params.city && params.state) {
        if (!apiParams.address2 || apiParams.address2 === "") {
          apiParams.address2 = `${params.city}, ${params.state}`;
        } else {
          const address2Parts = apiParams.address2.split(',').map((part: string) => part.trim());
          const hasCity = address2Parts.some((part: string) => part.toLowerCase().includes(params.city!.toLowerCase()));
          const hasState = address2Parts.some((part: string) => part.toLowerCase().includes(params.state!.toLowerCase()));
          
          if (!hasCity) {
            apiParams.address2 = `${apiParams.address2}, ${params.city}`;
          }
          if (!hasState) {
            apiParams.address2 = `${apiParams.address2}, ${params.state}`;
          }
        }
      }
      
      if (!apiParams.address2) {
        apiParams.address2 = "";
      }
      
    } else if (params.latitude && params.longitude) {
      apiParams.latitude = params.latitude;
      apiParams.longitude = params.longitude;
      apiParams.radius = params.radius || config.defaultRadius;
    }

    console.error(`🔧 API params being sent:`, apiParams);

    const response = await this.makeRequest<any>(endpoint, apiParams);
    
    // ATTOM returns single property or array of properties
    const properties = Array.isArray(response.property) ? response.property : [response.property];
    
    // Filter and enhance properties with comprehensive data extraction
    const enhancedProperties = properties
      .filter((p: any) => p && Object.keys(p).length > 0)
      .map((property: any) => this.enhancePropertyData(property));
    
    return {
      properties: enhancedProperties,
      totalCount: enhancedProperties.length,
      page: 1,
      pageSize: config.maxResults,
    };
  }

  /**
   * Get sales trends for a zip code
   */
  async getSalesTrends(params: SalesTrendParams): Promise<SalesTrendResponse> {
    const endpoint = "/salestrend/detail";
    const apiParams = {
      zipcode: params.zipCode,
      period: params.period,
      startdate: params.startDate,
      enddate: params.endDate,
    };

    const response = await this.makeRequest<any>(endpoint, apiParams);
    
    const trends = response.salestrend?.trend || [];
    const summary = {
      totalSales: trends.reduce((sum: number, t: any) => sum + (t.salecount || 0), 0),
      averagePrice: trends.reduce((sum: number, t: any) => sum + (t.avgprice || 0), 0) / Math.max(trends.length, 1),
      medianPrice: trends.reduce((sum: number, t: any) => sum + (t.medianprice || 0), 0) / Math.max(trends.length, 1),
      priceChange: trends.length > 1 ? (trends[trends.length - 1]?.avgprice || 0) - (trends[0]?.avgprice || 0) : 0,
    };

    return {
      trends: trends.map((t: any) => ({
        zipCode: params.zipCode,
        period: params.period,
        averagePrice: t.avgprice,
        medianPrice: t.medianprice,
        saleCount: t.salecount,
        dateRange: {
          start: t.periodstart,
          end: t.periodend,
        },
      })),
      summary,
    };
  }

  /**
   * Search for schools near a location
   */
  async searchSchools(params: SchoolSearchParams): Promise<SchoolSearchResponse> {
    const endpoint = "/school/detail";
    const apiParams: Record<string, any> = {};

    if (params.address) {
      // Split address into address1 and address2 for ATTOM API
      const addressParts = params.address.split(',').map(part => part.trim());
      if (addressParts.length >= 2) {
        apiParams.address1 = addressParts[0];
        apiParams.address2 = addressParts.slice(1).join(', ');
      } else {
        apiParams.address1 = params.address;
      }
      apiParams.radius = params.radius;
    } else if (params.latitude && params.longitude) {
      apiParams.latitude = params.latitude;
      apiParams.longitude = params.longitude;
      apiParams.radius = params.radius;
    }

    if (params.type) apiParams.type = params.type;
    if (params.district) apiParams.district = params.district;
    if (params.gradeLevel) apiParams.gradelevel = params.gradeLevel;

    const response = await this.makeRequest<any>(endpoint, apiParams);
    
    return {
      schools: response.school || [],
      totalCount: response.school?.length || 0,
      searchRadius: params.radius || config.defaultRadius,
    };
  }

  /**
   * Get AVM (Automated Valuation Model) for a property
   */
  async getAVM(params: AVMParams): Promise<AVMResponse> {
    const endpoint = "/attomavm/detail";
    const apiParams: Record<string, any> = {};

    if (params.propertyId) {
      apiParams.id = params.propertyId;
    } else if (params.address) {
      // Split address into address1 and address2 for ATTOM API
      const addressParts = params.address.split(',').map(part => part.trim());
      if (addressParts.length >= 2) {
        apiParams.address1 = addressParts[0];
        apiParams.address2 = addressParts.slice(1).join(', ');
      } else {
        apiParams.address1 = params.address;
      }
    } else if (params.latitude && params.longitude) {
      apiParams.latitude = params.latitude;
      apiParams.longitude = params.longitude;
    }

    const response = await this.makeRequest<any>(endpoint, apiParams);
    
    return {
      avm: {
        propertyId: response.attomavm?.id || params.propertyId || '',
        estimatedValue: response.attomavm?.estimate?.amount || 0,
        confidenceScore: response.attomavm?.estimate?.confidence || 0,
        valuationDate: response.attomavm?.estimate?.date || new Date().toISOString(),
        range: {
          low: response.attomavm?.estimate?.range?.low || 0,
          high: response.attomavm?.estimate?.range?.high || 0,
        },
        factors: {
          marketTrend: response.attomavm?.estimate?.factors?.markettrend || 'Unknown',
          propertyCondition: response.attomavm?.estimate?.factors?.propertycondition || 'Unknown',
          locationQuality: response.attomavm?.estimate?.factors?.locationquality || 'Unknown',
        },
      },
      property: response.property || {},
    };
  }

  /**
   * Search for Points of Interest
   */
  async searchPOIs(params: POISearchParams): Promise<POISearchResponse> {
    const endpoint = "/poi/detail";
    const apiParams: Record<string, any> = {};

    if (params.address) {
      // Split address into address1 and address2 for ATTOM API
      const addressParts = params.address.split(',').map(part => part.trim());
      if (addressParts.length >= 2) {
        apiParams.address1 = addressParts[0];
        apiParams.address2 = addressParts.slice(1).join(', ');
      } else {
        apiParams.address1 = params.address;
      }
      apiParams.radius = params.radius;
    } else if (params.latitude && params.longitude) {
      apiParams.latitude = params.latitude;
      apiParams.longitude = params.longitude;
      apiParams.radius = params.radius;
    }

    if (params.category) apiParams.category = params.category;
    if (params.businessType) apiParams.businesstype = params.businessType;

    const response = await this.makeRequest<any>(endpoint, apiParams);
    
    return {
      pois: response.poi || [],
      totalCount: response.poi?.length || 0,
      searchRadius: params.radius || config.defaultRadius,
    };
  }

  /**
   * Get community data for an area
   */
  async getCommunityData(params: CommunitySearchParams): Promise<CommunityResponse> {
    const endpoint = "/community/area/full";
    const apiParams: Record<string, any> = {};

    if (params.areaId) {
      apiParams.areaid = params.areaId;
    } else if (params.address) {
      // Split address into address1 and address2 for ATTOM API
      const addressParts = params.address.split(',').map(part => part.trim());
      if (addressParts.length >= 2) {
        apiParams.address1 = addressParts[0];
        apiParams.address2 = addressParts.slice(1).join(', ');
      } else {
        apiParams.address1 = params.address;
      }
    } else if (params.latitude && params.longitude) {
      apiParams.latitude = params.latitude;
      apiParams.longitude = params.longitude;
    }

    if (params.areaType) apiParams.areatype = params.areaType;

    const response = await this.makeRequest<any>(endpoint, apiParams);
    
    return {
      community: response.community || {},
      areaBoundary: response.boundary,
    };
  }

  /**
   * Enhance property data with comprehensive field extraction
   * Maps ATTOM API response to our standardized format
   */
  private enhancePropertyData(rawProperty: any): any {
    if (!rawProperty) return {};

    // Extract comprehensive address information
    const address = this.extractAddressData(rawProperty);
    
    // Extract property characteristics
    const property = this.extractPropertyCharacteristics(rawProperty);
    
    // Extract assessment and valuation data
    const assessment = this.extractAssessmentData(rawProperty);
    
    // Extract sale information
    const sale = this.extractSaleData(rawProperty);
    
    // Extract ownership information
    const ownership = this.extractOwnershipData(rawProperty);
    
    // Extract AVM data
    const avm = this.extractAVMData(rawProperty);
    
    // Extract building characteristics
    const characteristics = this.extractBuildingCharacteristics(rawProperty);
    
    // Extract location data
    const location = this.extractLocationData(rawProperty);
    
    // Extract summary data
    const summary = this.extractSummaryData(rawProperty);

    return {
      id: rawProperty.identifier?.attomId || rawProperty.identifier?.Id || rawProperty.attomId || rawProperty.id || '',
      address,
      property,
      assessment,
      sale,
      ownership,
      avm,
      characteristics,
      location,
      summary,
      // Keep original raw data for debugging
      _raw: rawProperty
    };
  }

  /**
   * Extract comprehensive address data from ATTOM response
   */
  private extractAddressData(rawProperty: any): any {
    const address = rawProperty.address || {};
    const location = rawProperty.location || {};
    const area = rawProperty.area || {};
    
    return {
      line1: address.line1 || '',
      line2: address.line2 || '',
      city: address.locality || '',
      state: address.countrySubd || '',
      zip: address.postal1 || '',
      county: area.countrysecsubd || '',
      country: address.country || 'US',
      latitude: parseFloat(location.latitude) || 0,
      longitude: parseFloat(location.longitude) || 0,
      formattedAddress: address.oneLine || '',
      matchCode: address.matchCode || '',
      postal2: address.postal2 || '',
      postal3: address.postal3 || ''
    };
  }

  /**
   * Extract property characteristics from ATTOM response
   */
  private extractPropertyCharacteristics(rawProperty: any): any {
    const summary = rawProperty.summary || {};
    const building = rawProperty.building || {};
    const rooms = building.rooms || {};
    const size = building.size || {};
    const lot = rawProperty.lot || {};
    const utilities = rawProperty.utilities || {};
    const construction = building.construction || {};
    const buildingSummary = building.summary || {};
    
    return {
      type: summary.propertyType || summary.propclass || '',
      bedrooms: rooms.beds || null,
      bathrooms: rooms.bathstotal || rooms.bathsfull || null,
      squareFootage: size.livingsize || size.bldgsize || size.grosssize || null,
      lotSize: lot.lotsize2 || lot.lotsize1 || null,
      yearBuilt: summary.yearbuilt || buildingSummary.yearbuilteffective || null,
      stories: buildingSummary.levels || null,
      garageSpaces: parseInt(building.parking?.prkgSpaces) || null,
      pool: lot.pooltype && lot.pooltype !== 'NO POOL' ? true : false,
      fireplace: false, // Not available in this response structure
      basement: false, // Not available in this response structure
      attic: false, // Not available in this response structure
      roofType: '', // Not available in this response structure
      heatingType: utilities.heatingtype || '',
      coolingType: '', // Not available in this response structure
      foundationType: '', // Not available in this response structure
      constructionType: construction.constructiontype || construction.frameType || '',
      condition: construction.condition || '',
      quality: buildingSummary.quality || '',
      view: buildingSummary.view || '',
      archStyle: buildingSummary.archStyle || '',
      roomsTotal: rooms.roomsTotal || null,
      groundFloorSize: size.groundfloorsize || null,
      parkingSize: building.parking?.prkgSize || null
    };
  }

  /**
   * Extract assessment and valuation data from ATTOM response
   */
  private extractAssessmentData(rawProperty: any): any {
    // Note: Assessment data is not available in the basic property detail response
    // This would require additional API calls to assessment endpoints
    return {
      assessedValue: null,
      marketValue: null,
      landValue: null,
      improvementValue: null,
      taxYear: null,
      taxAmount: null,
      taxExemptions: null,
      lastAssessmentDate: null
    };
  }

  /**
   * Extract sale information from ATTOM response
   */
  private extractSaleData(rawProperty: any): any {
    // Note: Sale data is not available in the basic property detail response
    // This would require additional API calls to sale endpoints
    return {
      lastSaleDate: null,
      lastSalePrice: null,
      lastSaleRecordingDate: null,
      lastSaleDocumentType: null,
      salePricePerSqft: null,
      saleType: null,
      saleCondition: null,
      isForSale: null, // Not available in basic property detail response
      listingStatus: null, // Not available in basic property detail response
      listingPrice: null, // Not available in basic property detail response
      listingDate: null, // Not available in basic property detail response
      daysOnMarket: null // Not available in basic property detail response
    };
  }

  /**
   * Extract ownership information from ATTOM response
   */
  private extractOwnershipData(rawProperty: any): any {
    const summary = rawProperty.summary || {};
    
    return {
      ownerName: null, // Not available in basic property detail response
      ownerType: null, // Not available in basic property detail response
      mailingAddress: null, // Not available in basic property detail response
      ownerOccupied: summary.absenteeInd === 'OWNER OCCUPIED' ? true : summary.absenteeInd === 'ABSENTEE OWNER' ? false : null,
      ownerSince: null, // Not available in basic property detail response
      corporateOwnership: null // Not available in basic property detail response
    };
  }

  /**
   * Extract AVM data from ATTOM response
   */
  private extractAVMData(rawProperty: any): any {
    // Note: AVM data is not available in the basic property detail response
    // This would require additional API calls to AVM endpoints
    return {
      estimatedValue: null,
      confidenceScore: null,
      valuationDate: null,
      range: {
        low: null,
        high: null
      },
      factors: {
        marketTrend: null,
        propertyCondition: null,
        locationQuality: null
      }
    };
  }

  /**
   * Extract building characteristics from ATTOM response
   */
  private extractBuildingCharacteristics(rawProperty: any): any {
    const building = rawProperty.building || {};
    const construction = building.construction || {};
    const buildingSummary = building.summary || {};
    const utilities = rawProperty.utilities || {};
    
    return {
      constructionType: construction.constructiontype || construction.frameType || null,
      roofType: null, // Not available in basic property detail response
      heatingType: utilities.heatingtype || null,
      coolingType: null, // Not available in basic property detail response
      foundationType: null, // Not available in basic property detail response
      exteriorWallType: null, // Not available in basic property detail response
      interiorWallType: null, // Not available in basic property detail response
      flooringType: null, // Not available in basic property detail response
      electricalType: null, // Not available in basic property detail response
      plumbingType: null, // Not available in basic property detail response
      condition: construction.condition || null,
      quality: buildingSummary.quality || null,
      archStyle: buildingSummary.archStyle || null,
      view: buildingSummary.view || null
    };
  }

  /**
   * Extract location data from ATTOM response
   */
  private extractLocationData(rawProperty: any): any {
    const location = rawProperty.location || {};
    const identifier = rawProperty.identifier || {};
    const area = rawProperty.area || {};
    
    return {
      latitude: parseFloat(location.latitude) || 0,
      longitude: parseFloat(location.longitude) || 0,
      censusTract: area.subdtractnum || null,
      censusBlock: null, // Not available in basic property detail response
      fipsCode: identifier.fips || null,
      timeZone: null, // Not available in basic property detail response
      elevation: null, // Not available in basic property detail response
      accuracy: location.accuracy || null,
      distance: location.distance || null,
      geoid: location.geoid || null,
      geoIdV4: location.geoIdV4 || null
    };
  }

  /**
   * Extract summary data from ATTOM response
   */
  private extractSummaryData(rawProperty: any): any {
    const summary = rawProperty.summary || {};
    const area = rawProperty.area || {};
    
    return {
      propertyType: summary.propertyType || summary.propclass || null,
      useCode: area.countyuse1 || null,
      zoning: null, // Not available in basic property detail response
      subdivision: area.subdname || null,
      neighborhood: null, // Not available in basic property detail response
      schoolDistrict: null, // Not available in basic property detail response
      elementarySchool: null, // Not available in basic property detail response
      middleSchool: null, // Not available in basic property detail response
      highSchool: null, // Not available in basic property detail response
      propclass: summary.propclass || null,
      propsubtype: summary.propsubtype || null,
      proptype: summary.proptype || null,
      propLandUse: summary.propLandUse || null,
      propIndicator: summary.propIndicator || null,
      legal1: summary.legal1 || null,
      absenteeInd: summary.absenteeInd || null
    };
  }

  /**
   * Get property details by ID
   */
  async getPropertyById(propertyId: string): Promise<PropertyDetail> {
    const endpoint = "/property/detail";
    const response = await this.makeRequest<any>(endpoint, { id: propertyId });
    const rawProperty = response.property || {};
    return this.enhancePropertyData(rawProperty);
  }

  /**
   * Get property details by address
   */
  async getPropertyByAddress(address: string): Promise<PropertyDetail> {
    const endpoint = "/property/detail";
    // Split address into address1 and address2 for ATTOM API
    const addressParts = address.split(',').map(part => part.trim());
    const apiParams: Record<string, any> = {};
    
    if (addressParts.length >= 2) {
      apiParams.address1 = addressParts[0];
      apiParams.address2 = addressParts.slice(1).join(', ');
    } else {
      apiParams.address1 = address;
    }
    
    const response = await this.makeRequest<any>(endpoint, apiParams);
    const rawProperty = response.property || {};
    return this.enhancePropertyData(rawProperty);
  }

  /**
   * Get property details by coordinates
   */
  async getPropertyByCoordinates(latitude: number, longitude: number, radius: number = 1): Promise<PropertyDetail[]> {
    const endpoint = "/property/detail";
    const response = await this.makeRequest<any>(endpoint, {
      latitude,
      longitude,
      radius,
    });
    
    // ATTOM returns single property or array
    const properties = Array.isArray(response.property) ? response.property : [response.property];
    return properties
      .filter((p: any) => p && Object.keys(p).length > 0)
      .map((property: any) => this.enhancePropertyData(property));
  }

  /**
   * Get sales history for a property to determine listing status
   */
  async getSalesHistory(propertyId: string): Promise<any> {
    const endpoint = "/saleshistory/detail";
    const response = await this.makeRequest<any>(endpoint, { id: propertyId });
    // ATTOM returns sales history in different formats
    if (response.saleshistory) {
      return response.saleshistory;
    } else if (response.property && response.property.length > 0) {
      return response.property[0].salehistory || [];
    }
    return [];
  }

  /**
   * Get enhanced property data with listing status
   */
  async getPropertyWithListingStatus(params: PropertySearchParams): Promise<PropertySearchResponse> {
    // First get basic property data
    const basicResponse = await this.searchProperties(params);
    
    // Enhance each property with listing status
    const enhancedProperties = await Promise.all(
      basicResponse.properties.map(async (property) => {
        try {
          if (property.id) {
            const salesHistory = await this.getSalesHistory(property.id);
            const listingInfo = this.analyzeListingStatus(salesHistory);
            
            return {
              ...property,
              sale: {
                ...property.sale,
                ...listingInfo
              }
            };
          }
          return property;
        } catch (error) {
          console.error(`Error getting sales history for property ${property.id}:`, error);
          return property;
        }
      })
    );

    return {
      ...basicResponse,
      properties: enhancedProperties
    };
  }

  /**
   * Analyze sales history to determine listing status
   */
  private analyzeListingStatus(salesHistory: any[]): any {
    if (!salesHistory || salesHistory.length === 0) {
      return {
        isForSale: null,
        listingStatus: 'Unknown',
        listingPrice: null,
        listingDate: null,
        daysOnMarket: null,
        lastSaleDate: null,
        lastSalePrice: null,
        salePricePerSqft: null,
        saleType: null,
        saleCondition: null
      };
    }

    // Sort by date to get most recent sale
    const sortedSales = salesHistory.sort((a, b) => {
      const dateA = new Date(a.saleTransDate || a.saleDate || a.lastSaleDate || 0);
      const dateB = new Date(b.saleTransDate || b.saleDate || b.lastSaleDate || 0);
      return dateB.getTime() - dateA.getTime();
    });

    const mostRecentSale = sortedSales[0];
    const saleDate = new Date(mostRecentSale.saleTransDate || mostRecentSale.saleDate || mostRecentSale.lastSaleDate || 0);
    const daysSinceSale = Math.floor((Date.now() - saleDate.getTime()) / (1000 * 60 * 60 * 24));

    // Determine if property is likely for sale based on recent activity
    const isLikelyForSale = daysSinceSale > 730; // 2 years
    const isRecentlySold = daysSinceSale < 90; // 3 months
    const isModeratelyRecent = daysSinceSale >= 90 && daysSinceSale <= 365; // 3-12 months

    // Extract sale information from ATTOM format
    const saleAmount = mostRecentSale.amount?.saleamt || mostRecentSale.salePrice || mostRecentSale.lastSalePrice;
    const salePricePerSqft = mostRecentSale.calculation?.pricepersizeunit || mostRecentSale.salePricePerSqft;
    const saleType = mostRecentSale.amount?.saletranstype || mostRecentSale.saleType;
    const saleDocNum = mostRecentSale.amount?.saledocnum || mostRecentSale.saleDocumentNumber;

    // Determine listing status based on sale timing
    let listingStatus = 'Unknown';
    let isForSale = null;
    
    if (isRecentlySold) {
      listingStatus = 'Recently Sold';
      isForSale = false;
    } else if (isModeratelyRecent) {
      listingStatus = 'Sold Recently';
      isForSale = false;
    } else if (isLikelyForSale) {
      listingStatus = 'Possibly For Sale';
      isForSale = true;
    } else {
      listingStatus = 'Unknown';
      isForSale = null;
    }

    return {
      isForSale: isForSale,
      listingStatus: listingStatus,
      listingPrice: null, // Not available in sales history
      listingDate: null, // Not available in sales history
      daysOnMarket: isLikelyForSale ? daysSinceSale - 730 : null,
      lastSaleDate: mostRecentSale.saleTransDate || mostRecentSale.saleDate || mostRecentSale.lastSaleDate || null,
      lastSalePrice: saleAmount || null,
      salePricePerSqft: salePricePerSqft || null,
      saleType: saleType || null,
      saleCondition: mostRecentSale.saleCondition || null,
      saleDocumentNumber: saleDocNum || null,
      saleRecordingDate: mostRecentSale.amount?.salerecdate || mostRecentSale.saleRecordingDate || null
    };
  }
}

// Export singleton instance
export const attomAPI = new AttomAPIService();

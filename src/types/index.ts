import { z } from "zod";

// ========================================
// 🏠 PROPERTY INTERFACES (Based on ATTOM API)
// ========================================

/**
 * Base interface for all property types
 */
export interface BaseProperty {
  id: string;
  address: {
    line1: string;
    line2?: string;
    city: string;
    state: string;
    zip: string;
    county: string;
    country: string;
    latitude: number;
    longitude: number;
  };
  property: {
    type: string;
    bedrooms?: number;
    bathrooms?: number;
    squareFootage?: number;
    lotSize?: number;
    yearBuilt?: number;
    stories?: number;
    garageSpaces?: number;
    pool?: boolean;
    fireplace?: boolean;
  };
}

/**
 * Property Detail (from /property/detail endpoint) - Enhanced with comprehensive data
 */
export interface PropertyDetail extends BaseProperty {
  assessment: {
    assessedValue?: number;
    marketValue?: number;
    landValue?: number;
    improvementValue?: number;
    taxYear?: number;
    taxAmount?: number;
    taxExemptions?: any;
    lastAssessmentDate?: string;
  };
  sale: {
    lastSaleDate?: string;
    lastSalePrice?: number;
    lastSaleRecordingDate?: string;
    lastSaleDocumentType?: string;
    salePricePerSqft?: number;
    saleType?: string;
    saleCondition?: string;
    isForSale?: boolean | null;
    listingStatus?: string;
    listingPrice?: number;
    listingDate?: string;
    daysOnMarket?: number;
  };
  ownership: {
    ownerName?: string;
    ownerType?: string;
    mailingAddress?: any;
    ownerOccupied?: boolean;
    ownerSince?: string;
    corporateOwnership?: boolean;
  };
  characteristics: {
    constructionType?: string;
    roofType?: string;
    heatingType?: string;
    coolingType?: string;
    foundationType?: string;
    exteriorWallType?: string;
    interiorWallType?: string;
    flooringType?: string;
    electricalType?: string;
    plumbingType?: string;
  };
  avm: {
    estimatedValue?: number;
    confidenceScore?: number;
    valuationDate?: string;
    range: {
      low?: number;
      high?: number;
    };
    factors: {
      marketTrend?: string;
      propertyCondition?: string;
      locationQuality?: string;
    };
  };
  location: {
    latitude: number;
    longitude: number;
    censusTract?: string;
    censusBlock?: string;
    fipsCode?: string;
    timeZone?: string;
    elevation?: number;
  };
  summary: {
    propertyType?: string;
    useCode?: string;
    zoning?: string;
    subdivision?: string;
    neighborhood?: string;
    schoolDistrict?: string;
    elementarySchool?: string;
    middleSchool?: string;
    highSchool?: string;
  };
  _raw?: any; // Keep original raw data for debugging
}

/**
 * Sales Trend (from /salestrend endpoint)
 */
export interface SalesTrend {
  zipCode: string;
  period: string;
  averagePrice?: number;
  medianPrice?: number;
  saleCount?: number;
  dateRange: {
    start: string;
    end: string;
  };
}

/**
 * School Information (from /school endpoints)
 */
export interface School {
  id: string;
  name: string;
  type: string;
  district?: string;
  address: {
    line1: string;
    city: string;
    state: string;
    zip: string;
  };
  details: {
    enrollment?: number;
    gradeRange?: string;
    testRating?: number;
    specialPrograms?: string[];
  };
  distance?: number;
}

/**
 * AVM (Automated Valuation Model) from /attomavm endpoint
 */
export interface AVM {
  propertyId: string;
  estimatedValue: number;
  confidenceScore: number;
  valuationDate: string;
  range: {
    low: number;
    high: number;
  };
  factors: {
    marketTrend: string;
    propertyCondition: string;
    locationQuality: string;
  };
}

/**
 * Point of Interest (from /poi endpoints)
 */
export interface POI {
  id: string;
  name: string;
  category: string;
  address: {
    line1: string;
    city: string;
    state: string;
    zip: string;
  };
  coordinates: {
    latitude: number;
    longitude: number;
  };
  distance?: number;
  details?: Record<string, any>;
}

/**
 * Community Data (from /community endpoints)
 */
export interface CommunityData {
  areaId: string;
  areaName: string;
  areaType: string;
  demographics: {
    population?: number;
    medianAge?: number;
    medianIncome?: number;
    householdSize?: number;
  };
  housing: {
    medianHomeValue?: number;
    medianRent?: number;
    homeownershipRate?: number;
    vacancyRate?: number;
  };
  economics: {
    unemploymentRate?: number;
    crimeRate?: number;
    schoolRating?: number;
  };
}

// ========================================
// 🔍 SEARCH SCHEMAS (Zod validation)
// ========================================

export const PropertySearchSchema = z.object({
  address: z.string().optional(),
  latitude: z.number().optional(),
  longitude: z.number().optional(),
  radius: z.number().optional(),
  zipCode: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  county: z.string().optional(),
  propertyType: z.string().optional(),
  minPrice: z.number().optional(),
  maxPrice: z.number().optional(),
  minBeds: z.number().optional(),
  maxBeds: z.number().optional(),
  minBaths: z.number().optional(),
  maxBaths: z.number().optional(),
  minSqft: z.number().optional(),
  maxSqft: z.number().optional(),
  yearBuilt: z.number().optional(),
  minYearBuilt: z.number().optional(),
  maxYearBuilt: z.number().optional(),
});

export const SalesTrendSchema = z.object({
  zipCode: z.string(),
  period: z.enum(['monthly', 'quarterly', 'yearly']).default('monthly'),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
});

export const SchoolSearchSchema = z.object({
  address: z.string().optional(),
  latitude: z.number().optional(),
  longitude: z.number().optional(),
  radius: z.number().default(10),
  type: z.enum(['public', 'private', 'charter', 'magnet']).optional(),
  district: z.string().optional(),
  gradeLevel: z.string().optional(),
});

export const AVMSchema = z.object({
  propertyId: z.string().optional(),
  address: z.string().optional(),
  latitude: z.number().optional(),
  longitude: z.number().optional(),
});

export const POISearchSchema = z.object({
  address: z.string().optional(),
  latitude: z.number().optional(),
  longitude: z.number().optional(),
  radius: z.number().default(5),
  category: z.string().optional(),
  businessType: z.string().optional(),
});

export const CommunitySearchSchema = z.object({
  areaId: z.string().optional(),
  address: z.string().optional(),
  latitude: z.number().optional(),
  longitude: z.number().optional(),
  areaType: z.enum(['zip', 'city', 'county', 'state']).optional(),
});

// ========================================
// 📊 RESPONSE INTERFACES
// ========================================

export interface PropertySearchResponse {
  properties: PropertyDetail[];
  totalCount: number;
  page: number;
  pageSize: number;
}

export interface SalesTrendResponse {
  trends: SalesTrend[];
  summary: {
    totalSales: number;
    averagePrice: number;
    medianPrice: number;
    priceChange: number;
  };
}

export interface SchoolSearchResponse {
  schools: School[];
  totalCount: number;
  searchRadius: number;
}

export interface AVMResponse {
  avm: AVM;
  property: PropertyDetail;
}

export interface POISearchResponse {
  pois: POI[];
  totalCount: number;
  searchRadius: number;
}

export interface CommunityResponse {
  community: CommunityData;
  areaBoundary?: any;
}

// ========================================
// ⚙️ SERVER CONFIGURATION
// ========================================

export interface ServerConfig {
  attomApiKey: string;
  attomBaseUrl: string;
  timeoutSeconds: number;
  maxResults: number;
  defaultRadius: number;
}

export type PropertySearchParams = z.infer<typeof PropertySearchSchema>;
export type SalesTrendParams = z.infer<typeof SalesTrendSchema>;
export type SchoolSearchParams = z.infer<typeof SchoolSearchSchema>;
export type AVMParams = z.infer<typeof AVMSchema>;
export type POISearchParams = z.infer<typeof POISearchSchema>;
export type CommunitySearchParams = z.infer<typeof CommunitySearchSchema>;

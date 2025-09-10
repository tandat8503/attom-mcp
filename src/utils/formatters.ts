import { PropertyDetail, School, AVM, POI, CommunityData } from "../types/index.js";

/**
 * Utility functions for formatting ATTOM API data
 */

/**
 * Format property information for display
 */
export function formatPropertyInfo(property: any): string {
  try {
    // Log the actual structure for debugging
    console.error(`🔍 Property structure:`, JSON.stringify(property, null, 2));
    
    // Use enhanced data structure if available, otherwise fallback to legacy format
    const address = property.address || {};
    const prop = property.property || {};
    const assessment = property.assessment || {};
    const sale = property.sale || {};
    const ownership = property.ownership || {};
    const avm = property.avm || {};
    const characteristics = property.characteristics || {};
    const summary = property.summary || {};

    // Address formatting
    const fullAddress = address.formattedAddress || 
      `${address.line1 || 'N/A'}, ${address.city || 'N/A'}, ${address.state || 'N/A'} ${address.zip || 'N/A'}`;
    
    // Property details with comprehensive data
    const beds = prop.bedrooms != null ? `${prop.bedrooms} bed` : 'N/A bed';
    const baths = prop.bathrooms != null ? `${prop.bathrooms} bath` : 'N/A bath';
    const sqft = prop.squareFootage != null ? `${Number(prop.squareFootage).toLocaleString()} sqft` : 'N/A';
    const lotSize = prop.lotSize != null ? ` | 🌳 ${Number(prop.lotSize).toLocaleString()} sqft lot` : '';
    const yearBuilt = prop.yearBuilt != null ? ` | 📅 ${prop.yearBuilt} built` : '';
    const propertyType = prop.type ? ` | Type: ${prop.type}` : '';
    const stories = prop.stories != null ? ` | ${prop.stories} stories` : '';
    const garage = prop.garageSpaces != null ? ` | 🚗 ${prop.garageSpaces} garage` : '';
    
    // Features
    let features = '';
    if (prop.pool) features += ' | 🏊 Pool';
    if (prop.fireplace) features += ' | 🔥 Fireplace';
    if (prop.basement) features += ' | 🏠 Basement';
    if (prop.attic) features += ' | 🏠 Attic';
    
    // Assessment and value information
    let valueInfo = '';
    if (assessment.assessedValue) {
      valueInfo += `\n💰 Assessment: $${Number(assessment.assessedValue).toLocaleString()}`;
    }
    if (assessment.marketValue) {
      valueInfo += ` | Market Value: $${Number(assessment.marketValue).toLocaleString()}`;
    }
    if (avm.estimatedValue) {
      valueInfo += ` | AVM: $${Number(avm.estimatedValue).toLocaleString()}`;
      if (avm.confidenceScore) {
        valueInfo += ` (${avm.confidenceScore}% confidence)`;
      }
    }
    if (assessment.taxAmount) {
      valueInfo += ` | Tax: $${Number(assessment.taxAmount).toLocaleString()}`;
    }
    
    // Sale information
    let saleInfo = '';
    if (sale.lastSalePrice) {
      saleInfo += `\n💵 Last Sale: $${Number(sale.lastSalePrice).toLocaleString()}`;
    }
    if (sale.lastSaleDate) {
      saleInfo += ` | Date: ${sale.lastSaleDate.split('T')[0]}`;
    }
    if (sale.salePricePerSqft) {
      saleInfo += ` | $${Number(sale.salePricePerSqft).toFixed(2)}/sqft`;
    }
    
    // Ownership information
    let ownerInfo = '';
    if (ownership.ownerName) {
      ownerInfo += `\n👤 Owner: ${ownership.ownerName}`;
    }
    if (ownership.ownerType) {
      ownerInfo += ` | Type: ${ownership.ownerType}`;
    }
    if (ownership.ownerOccupied !== null) {
      ownerInfo += ` | Occupied: ${ownership.ownerOccupied ? 'Yes' : 'No'}`;
    }
    
    // Building characteristics
    let buildingInfo = '';
    if (characteristics.constructionType) {
      buildingInfo += `\n🏗️ Construction: ${characteristics.constructionType}`;
    }
    if (characteristics.roofType) {
      buildingInfo += ` | Roof: ${characteristics.roofType}`;
    }
    if (characteristics.heatingType) {
      buildingInfo += ` | Heat: ${characteristics.heatingType}`;
    }
    if (characteristics.coolingType) {
      buildingInfo += ` | Cool: ${characteristics.coolingType}`;
    }
    
    // Location and neighborhood info
    let locationInfo = '';
    if (summary.neighborhood) {
      locationInfo += `\n🏘️ Neighborhood: ${summary.neighborhood}`;
    }
    if (summary.schoolDistrict) {
      locationInfo += ` | School District: ${summary.schoolDistrict}`;
    }
    if (summary.zoning) {
      locationInfo += ` | Zoning: ${summary.zoning}`;
    }
    
    // Build comprehensive property info
    let propertyInfo = `🏠 ${fullAddress}\n`;
    propertyInfo += `Beds: ${beds} | Baths: ${baths} | SqFt: ${sqft}${lotSize}${yearBuilt}${propertyType}${stories}${garage}${features}`;
    
    if (valueInfo) propertyInfo += valueInfo;
    if (saleInfo) propertyInfo += saleInfo;
    if (ownerInfo) propertyInfo += ownerInfo;
    if (buildingInfo) propertyInfo += buildingInfo;
    if (locationInfo) propertyInfo += locationInfo;
    
    return propertyInfo;
  } catch (error) {
    console.error(`❌ Error formatting property:`, error);
    return `🏠 Property information (formatting error: ${error instanceof Error ? error.message : 'Unknown'})`;
  }
}

/**
 * Format school information for display
 */
export function formatSchoolInfo(school: School): string {
  const address = school.address;
  const details = school.details;
  
  let schoolInfo = `🏫 ${school.name}\n`;
  schoolInfo += `Type: ${school.type}`;
  if (school.district) schoolInfo += ` | District: ${school.district}`;
  schoolInfo += `\nAddress: ${address.line1}, ${address.city}, ${address.state} ${address.zip}`;
  
  if (details.enrollment) schoolInfo += `\nEnrollment: ${details.enrollment.toLocaleString()}`;
  if (details.gradeRange) schoolInfo += ` | Grades: ${details.gradeRange}`;
  if (details.testRating) schoolInfo += ` | Rating: ${details.testRating}/10`;
  if (school.distance) schoolInfo += ` | Distance: ${school.distance.toFixed(1)} miles`;
  
  if (details.specialPrograms && details.specialPrograms.length > 0) {
    schoolInfo += `\nSpecial Programs: ${details.specialPrograms.join(', ')}`;
  }
  
  return schoolInfo;
}

/**
 * Format AVM information for display
 */
export function formatAVMInfo(avm: AVM): string {
  let avmInfo = `💰 Property Valuation\n`;
  avmInfo += `Estimated Value: $${Number(avm.estimatedValue).toLocaleString()}`;
  avmInfo += `\nConfidence Score: ${avm.confidenceScore}%`;
  avmInfo += `\nValuation Date: ${avm.valuationDate.split('T')[0]}`;
  avmInfo += `\nValue Range: $${Number(avm.range.low).toLocaleString()} - $${Number(avm.range.high).toLocaleString()}`;
  
  avmInfo += `\n\nFactors:`;
  avmInfo += `\n• Market Trend: ${avm.factors.marketTrend}`;
  avmInfo += `\n• Property Condition: ${avm.factors.propertyCondition}`;
  avmInfo += `\n• Location Quality: ${avm.factors.locationQuality}`;
  
  return avmInfo;
}

/**
 * Format POI information for display
 */
export function formatPOIInfo(poi: POI): string {
  const address = poi.address;
  const coords = poi.coordinates;
  
  let poiInfo = `📍 ${poi.name}\n`;
  poiInfo += `Category: ${poi.category}`;
  poiInfo += `\nAddress: ${address.line1}, ${address.city}, ${address.state} ${address.zip}`;
  poiInfo += `\nCoordinates: ${coords.latitude.toFixed(6)}, ${coords.longitude.toFixed(6)}`;
  
  if (poi.distance) poiInfo += `\nDistance: ${poi.distance.toFixed(1)} miles`;
  
  if (poi.details) {
    const detailEntries = Object.entries(poi.details);
    if (detailEntries.length > 0) {
      poiInfo += `\n\nDetails:`;
      detailEntries.forEach(([key, value]) => {
        if (value !== null && value !== undefined) {
          poiInfo += `\n• ${key}: ${value}`;
        }
      });
    }
  }
  
  return poiInfo;
}

/**
 * Format community data for display
 */
export function formatCommunityInfo(community: CommunityData): string {
  let communityInfo = `🏘️ ${community.areaName} (${community.areaType})\n`;
  
  // Demographics
  if (community.demographics) {
    const demo = community.demographics;
    communityInfo += `\n📊 Demographics:`;
    if (demo.population) communityInfo += `\n• Population: ${demo.population.toLocaleString()}`;
    if (demo.medianAge) communityInfo += `\n• Median Age: ${demo.medianAge}`;
    if (demo.medianIncome) communityInfo += `\n• Median Income: $${demo.medianIncome.toLocaleString()}`;
    if (demo.householdSize) communityInfo += `\n• Household Size: ${demo.householdSize}`;
  }
  
  // Housing
  if (community.housing) {
    const housing = community.housing;
    communityInfo += `\n\n🏠 Housing:`;
    if (housing.medianHomeValue) communityInfo += `\n• Median Home Value: $${housing.medianHomeValue.toLocaleString()}`;
    if (housing.medianRent) communityInfo += `\n• Median Rent: $${housing.medianRent.toLocaleString()}`;
    if (housing.homeownershipRate) communityInfo += `\n• Homeownership Rate: ${housing.homeownershipRate}%`;
    if (housing.vacancyRate) communityInfo += `\n• Vacancy Rate: ${housing.vacancyRate}%`;
  }
  
  // Economics
  if (community.economics) {
    const econ = community.economics;
    communityInfo += `\n\n💼 Economics:`;
    if (econ.unemploymentRate) communityInfo += `\n• Unemployment Rate: ${econ.unemploymentRate}%`;
    if (econ.crimeRate) communityInfo += `\n• Crime Rate: ${econ.crimeRate}`;
    if (econ.schoolRating) communityInfo += `\n• School Rating: ${econ.schoolRating}/10`;
  }
  
  return communityInfo;
}

/**
 * Format sales trend information for display
 */
export function formatSalesTrendInfo(trends: any[], summary: any): string {
  let trendInfo = `📈 Sales Trends Summary\n`;
  trendInfo += `Total Sales: ${summary.totalSales.toLocaleString()}`;
  trendInfo += `\nAverage Price: $${summary.averagePrice.toLocaleString()}`;
  trendInfo += `\nMedian Price: $${summary.medianPrice.toLocaleString()}`;
  trendInfo += `\nPrice Change: $${summary.priceChange.toLocaleString()}`;
  
  if (trends.length > 0) {
    trendInfo += `\n\n📊 Recent Trends:`;
    trends.slice(0, 5).forEach((trend, index) => {
      trendInfo += `\n${index + 1}. ${trend.dateRange.start} - ${trend.dateRange.end}`;
      trendInfo += `\n   Avg: $${Number(trend.averagePrice || 0).toLocaleString()}`;
      trendInfo += ` | Median: $${Number(trend.medianPrice || 0).toLocaleString()}`;
      trendInfo += ` | Sales: ${trend.saleCount || 0}`;
    });
  }
  
  return trendInfo;
}

/**
 * Format property information with listing status
 */
export function formatPropertyInfoWithListingStatus(property: any): string {
  try {
    // Get basic property info
    let propertyInfo = formatPropertyInfo(property);
    
    // Add listing status information
    const sale = property.sale || {};
    
    if (sale.isForSale !== null || sale.listingStatus || sale.lastSaleDate) {
      propertyInfo += `\n\n🏷️ TRẠNG THÁI BÁN HÀNG:`;
      
      if (sale.listingStatus) {
        const statusIcon = sale.listingStatus === 'Possibly For Sale' ? '🟢' : 
                          sale.listingStatus === 'Recently Sold' ? '🔴' : '⚪';
        propertyInfo += `\n${statusIcon} Trạng thái: ${sale.listingStatus}`;
      }
      
      if (sale.isForSale !== null) {
        propertyInfo += `\n${sale.isForSale ? '✅' : '❌'} Đang bán: ${sale.isForSale ? 'Có' : 'Không'}`;
      }
      
      if (sale.lastSaleDate) {
        propertyInfo += `\n📅 Lần bán cuối: ${sale.lastSaleDate.split('T')[0]}`;
      }
      
      if (sale.lastSalePrice) {
        propertyInfo += `\n💰 Giá bán cuối: $${Number(sale.lastSalePrice).toLocaleString()}`;
      }
      
      if (sale.salePricePerSqft) {
        propertyInfo += `\n📐 Giá/sqft: $${Number(sale.salePricePerSqft).toFixed(2)}`;
      }
      
      if (sale.daysOnMarket !== null) {
        propertyInfo += `\n⏰ Số ngày trên thị trường: ${sale.daysOnMarket} ngày`;
      }
      
      if (sale.saleType) {
        propertyInfo += `\n📋 Loại giao dịch: ${sale.saleType}`;
      }
      
      if (sale.saleCondition) {
        propertyInfo += `\n📝 Điều kiện: ${sale.saleCondition}`;
      }
    }
    
    return propertyInfo;
  } catch (error) {
    console.error(`❌ Error formatting property with listing status:`, error);
    return formatPropertyInfo(property) + `\n\n❌ Lỗi hiển thị trạng thái bán hàng: ${error instanceof Error ? error.message : 'Unknown'}`;
  }
}

/**
 * Format search results summary
 */
export function formatSearchSummary(
  type: string,
  count: number,
  radius?: number,
  filters?: Record<string, any>
): string {
  let summary = `🔍 ${type} Search Results\n`;
  summary += `Found: ${count.toLocaleString()} results`;
  
  if (radius) summary += `\nSearch Radius: ${radius} miles`;
  
  if (filters && Object.keys(filters).length > 0) {
    summary += `\n\nApplied Filters:`;
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== null && value !== undefined) {
        summary += `\n• ${key}: ${value}`;
      }
    });
  }
  
  return summary;
}

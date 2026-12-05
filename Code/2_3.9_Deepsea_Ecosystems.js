// 3.9	Assignment: Mapping the world’s deep ocean ecosystems 

// map options
Map.setOptions('SATELLITE');

// Part 1
//import data
var deep_ocean = ee.Image("NOAA/NGDC/ETOPO1");
print('deep_ocean', deep_ocean);

// bedrock data
var bedrock = ee.Image("NOAA/NGDC/ETOPO1").select('bedrock');
print('bedrock', bedrock);



// Part 2
// Hadal trenches and troughs (>6000)
var HTT = bedrock.lt(-6000).selfMask();
print('HTT', HTT);


// Abyssal plains (3000-6000m)
var AP = bedrock.gt(-6000).and(bedrock.lt(-3000)).selfMask();
print('AP', AP);


// Continental and island slopes (250-3000m)
var CIS = bedrock.gt(-3000).and(bedrock.lt(-250)).selfMask();
print('CIS', CIS);


//Submarine canyons (deeper than 200m, slopes of >6 degrees)
var slope = ee.Terrain.slope(bedrock);
var SC = bedrock.lt(-200).and(slope.gt(6)).selfMask();
print('SC', SC);



// Part 3.01
// takes protected areas to only MPAs
var protected_areas = ee.FeatureCollection("WCMC/WDPA/current/polygons");
var MPAs = protected_areas.filter(ee.Filter.eq('REALM', 'Marine'));
print('MPAs', MPAs);
print('Total MPAs matched:', MPAs.size());
print('First feature properties:', protected_areas.first()); // look for how to filter it


// Part 3.02
//add maps

Map.addLayer(HTT, {palette: ['orange']}, 'Hadal trenches and troughs (>6000m)');
Map.addLayer(AP, {palette: ['cyan']}, 'Abyssal plains (3000-6000m)');
Map.addLayer(CIS, {palette: ['blue']}, 'Continental and island slopes (250-3000m)');
Map.addLayer(SC, {palette: ['#f5ef7d']}, 'Submarine canyons (>200m, slope >6°)');

Map.addLayer(MPAs, {color: 'green'}, 'Marine Protected Areas (WDPA)', true);
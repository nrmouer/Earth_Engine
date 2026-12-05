//workshop 4 
//load in base maps
//load population dataset in
var population = ee.ImageCollection("CIESIN/GPWv411/GPW_Population_Count");
print(population)
                
//import two  pop images for start and end
var population_2000 = ee.Image('CIESIN/GPWv411/GPW_Population_Count/gpw_v4_population_count_rev11_2000_30_sec');
var population_2015 = ee.Image('CIESIN/GPWv411/GPW_Population_Count/gpw_v4_population_count_rev11_2015_30_sec');
print (population_2000)
print(population_2015)

//visualize the look of pop 2000 and pop 2015
var population_vis = {
  'max': 1000.0,
  'palette': [
    'ffffe7',
    '86a192',
    '509791',
    '307296',
    '2c4484',
    '000066'
  ],
  'min': 0.0
};
Map.addLayer(population_2000, population_vis, 'population_count_2000');
Map.addLayer(population_2015, population_vis, 'population_count_2015');

// 1. Load the DMSP-OLS Nighttime Lights Time Series Version 4 dataset
var nl = ee.ImageCollection('NOAA/DMSP-OLS/NIGHTTIME_LIGHTS');
print(nl)

///// get two images for start and end from lights data
//var nl_2000 = ee.Image('NOAA/DMSP-OLS/NIGHTTIME_LIGHTS/F142000')
//var nl_2013 = ee.Image('NOAA/DMSP-OLS/NIGHTTIME_LIGHTS/F182013')
//print(nl_2000)


//select band "avg_vis" and change name to nightlight in image and add to map for each year

var nl_2000 = ee.Image('NOAA/DMSP-OLS/NIGHTTIME_LIGHTS/F142000').select(['avg_vis'], ['nightlight']);//select and rename
var nl_2013 = ee.Image('NOAA/DMSP-OLS/NIGHTTIME_LIGHTS/F182013').select(['avg_vis'], ['nightlight']);
print ('nightlight 2000 processed', nl_2000)

// Define visualization parameters for better visibility for light data
var visLight = {
  min: 0,
  max: 63,
  palette: ['black', 'blue', 'purple', 'yellow', 'white']
};
//add map layer for both years for light data
Map.addLayer(nl_2000, visLight, 'Nighttime Lights 2000');
Map.addLayer(nl_2013, visLight, 'Nighttime Lights 2013');

//structure our anayis by adding in grids 
// add in the 5 degree grid option and map
var grid = ee.FeatureCollection('users/murrnick/mb5370/worldgrid_5deg'); // 5 degree grid
Map.addLayer(grid, {color:'white'}, '5 Degree Grid')


// Import coastline data and map
var coast = ee.FeatureCollection('projects/UQ_intertidal/dataMasks/naturalEarthCoastline_v1')
Map.addLayer(coast, {color:'yellow'}, 'coast') //coastline dataset

//filter grid so that it only contains the coast boundaries and map it 
var coastGrids = grid.filterBounds(coast);
Map.addLayer(coastGrids, {color: 'grey'}, 'Filtered Coastal Grid');

//calculate the pop difference between 2015 and 2000
var pop_change = population_2015
  .subtract(population_2000)
  .clip(coastGrids) // remember this should be your grid
Map.addLayer (pop_change, {palette:  ['red', 'black', 'lime'], min: -500, max: 500}, 'pop_change', true, 0.9)

//calc the night light diff betwen 2013 and 2000
var nl_change = nl_2013
  .subtract(nl_2000)
  .clip(coastGrids);// clip it to the coastal ecoregions/grids
Map.addLayer (nl_change, {palette:  ['red', 'black', 'lime'], min: -50, max: 50}, 'nl_change', true, 0.9)

// average change in nightlights per ecoregion
var nl_changePerGrid = nl_change.reduceRegions({
  collection: coastGrids, 
  reducer: ee.Reducer.mean(), 
  scale: 1000, // note computing at a larger scale for speed
});
print (nl_changePerGrid.first()) // look at properties of the first one

//do same for pop
var pop_changePerGrid = pop_change.reduceRegions({
  collection: coastGrids, 
  reducer: ee.Reducer.mean(), 
  scale: 1000, // note computing at a larger scale for speed
});

//
// Export the result
// Approx 10-20 minute export for scale = 1000.
// Export the result to asset
Export.table.toAsset({
  collection: pop_changePerGrid, //
  description: 'export_pop_toAsset',
  assetId:'pop_changePerGrid'
});

// Visualise your data
var pop_result = ee.FeatureCollection('projects/neat-planet-514300-u8/assets/pop_changePerGrid')
Map.addLayer(pop_result)
print (pop_result)
print(pop_result.sort('population'));





Export.table.toAsset({
  collection: nl_changePerGrid, //
  description: 'export_nl_toAsset',
  assetId:'nl_changePerGrid'
});

// Visualise result

var empty = ee.Image().byte() // make an empty image
var palette = ['green','yellow', 'orange', 'red'];
var popChangePerGrid = empty.paint({
  featureCollection: pop_result,
  color:'mean'
})

Map.addLayer(popChangePerGrid, {max:112, palette: palette}, 'popChange_result')

///Check
var results =ee.FeatureCollection('projects/neat-planet-514300-u8/assets/nl_changePerGrid')
Map.addLayer(results)


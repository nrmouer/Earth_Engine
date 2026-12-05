//Workshop 4: Allan Coral Atlas 

// Global Variables
var distance = 800 // metres we are allowed to snorkel from the station

//satelitte
Map.setOptions('SATELLITE')
Map.setCenter( 146.49992691, -18.63411616, 17)

//add the statiosn into one feature collection
var field_stations = ee.FeatureCollection([Heron, Orpheus, Glover, Hamilton, Lizard, Daydream, Magnetic, Forfar, Gump, Discovery])
print(field_stations)

//add in the coral atlas data
var coral_atlas = ee.Image("ACA/reef_habitat/v2_0")
print(coral_atlas)
//Add coral atlas to your map
Map.addLayer(coral_atlas)

//Add benthic layer band for coral_atlas to see where the coral is 
var benthic = coral_atlas.select('benthic').selfMask();

// Build a binary image where 1 = Coral/Algae (pixel value 15) and 0 = everything else
var coralAlgaeBinary = benthic.eq(15);
Map.addLayer(coralAlgaeBinary, {min: 0, max: 1}, 'coral reef');

// Mask out all non-coral/algae (0) pixels using selfMask()
var coralAlgaeMasked = coralAlgaeBinary.selfMask();

//Add map layer to only show coral and alage
Map.addLayer(coralAlgaeMasked, {palette: ['#ff6161']}, 'Coral/Algae Only');

/////Make buffer to clip data around heron station to see
//var buffered = ee.Feature(field_stations.first()).buffer(500)
//Map.addLayer(buffered)
//Map.centerObject(buffered)

// write a function that applies a buffer
// To run as a .map - looping over all 10 stations together
var bufferer = function (feature) {
  var buffered = feature.buffer(800)
  return buffered;
}

// Use .map to work one station at a time to combine them together
//Add to map to view result 
var bufferedStations = field_stations.map(bufferer) 
Map.addLayer(bufferedStations, {color: 'yellow'}, 'Buffered Stations');
print(bufferedStations)

// Compute area of coral within buffer
//  Create an image where each pixel value is its area in square meters, filtered by your coral/algae mask
var coralAreaImage = coralAlgaeMasked.multiply(ee.Image.pixelArea()).rename('coral_area');

// Compute the sum of coral pixel areas within each buffered station
var stationsWithCoralArea = coralAreaImage.reduceRegions({
  collection: bufferedStations,
  reducer: ee.Reducer.sum(),
  scale: 5 // Allan Coral Atlas is high-resolution (~2m), so a scale of 5 or 10 meters is ideal
});

// Print the resulting FeatureCollection to the console to check the 'sum' property
print('Stations with Coral Area :', stationsWithCoralArea);
// Add the layer to the map (Object, visParams, layerName)
Map.addLayer(stationsWithCoralArea, {color: 'coral'}, 'Coral Area');

// ****************************/
// 4. Package up results and export
// ****************************/

Export.table.toDrive({
  collection: stationsWithCoralArea, //FYI - type: featureCollection
  description: 'exportToDrive',
  fileNamePrefix: 'research_stations',
  fileFormat:'CSV'
})


//var orpheusBuffer = Orpheus.buffer(distance).geometry();
//var exportImage = coral_atlas.clip(orpheusBuffer);
//Map.addLayer(exportImage, {}, 'ACA Orpheus Clip');

//Export.image.toDrive({
 // image: exportImage,
 // description: 'exportImageToDrive',
 // fileNamePrefix: 'aca_orpheus',
 // fileFormat: 'GeoTIFF',
  //region: orpheusBuffer,
  //scale: 5
//});


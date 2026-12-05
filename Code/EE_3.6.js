////Computation in earth engine
//Map.setOptions('SATELLITE')
var srtm = ee.Image("CGIAR/SRTM90_V4")
//Map.addLayer(srtm, {palette: ['black','#ff9407', '#f84001', 'yellow', 'white', 'black'], min: 0, max: 2500}, 'srtm')
var visParams = {
  min: 0,
  max: 3000
};
Map.addLayer(srtm, visParams, 'Elevation', true, 0.6);


//var srtm_fixed = srtm.add(10)
//Map.addLayer(srtm_fixed, {palette: ['black','#ff9407', '#f84001', 'yellow', 'white', 'black'], min: 0, max: 2500}, 'srtm_fixed')

/////Show snowline area
//var snow_line = srtm.gt(1800)
//Map.addLayer(snow_line, {palette: ['black', 'pink']}, 'snow threshold')

//threshold look at 3.5
var elevGt1500 = srtm.greaterThan(1500) 
Map.addLayer(srtmGt1500) // Binary white == true


//////calculate slope
var slope = ee.Terrain.slope(srtm)
//Map.addLayer(slope, {palette: ['black', 'white']}, 'slope')

/////average elevation of national park
//reduce regions in Mt.teriakyi in NZ
var protected_areas = ee.FeatureCollection("WCMC/WDPA/current/polygons") //insert protected areas data
var taranaki = protected_areas.filter(ee.Filter.eq('NAME', 'Egmont National Park')); //filter to mt.taranaki
Map.addLayer(taranaki, {color: 'orange'}, 'Mt Taranaki')

// Apply a spatial reducer to estimate mean slope
var slopeOutput = slope.reduceRegion({
  reducer: ee.Reducer.mean(), // we compute the mean of all slope pixel values in the national park
  geometry: taranaki,
  scale:90 })// pixel size in metres - get this from the metadata (ie. search for it)

print ('slopeOutput', slopeOutput)

// Try clipping to see if it's any different./
//slope of 
var taranakiSlope = slope.clip(taranaki)
Map.addLayer (taranakiSlope, {palette: ['white', 'darkred', 'black'], min:0, max:45}, 'taranaki slope')

var slopeOutput2 = taranakiSlope.reduceRegion({
  reducer: ee.Reducer.mean(), // we compute the mean of all slope pixel values in the national park
  geometry: taranaki,
  scale:90 // pixel size in metres - get this from the metadata (ie. search for it)
})
print ('slopeOutput2', slopeOutput2) // same answer

// Max elevation -spational rendering
/*var elevOutput_Max = srtm.reduceRegion({
  reducer: ee.Reducer.max(), // we compute the max of all pixel values in the national park
  geometry: taranaki,
  scale:90 // pixel size in metres - get this from the metadata (ie. search for it)
})
print ('elevOutput_Max', elevOutput_Max) //max elevation is 2484
*/

// Min elevation (spatial rendering)
/*var elevOutput_Min = srtm.reduceRegion({
  reducer: ee.Reducer.min(), // we compute the min of all slope pixel values in the national park
  geometry: taranaki,
  scale:90 // pixel size in metres - get this from the metadata (ie. search for it)
})
print ('elevOutput_Min', elevOutput_Min) //Min elevation is 108
*/

// Max and Min elevation combined in one code(same thing above but condensed)
var elevOutput_MinMax = srtm.reduceRegion({
  reducer: ee.Reducer.minMax(), // we compute the mean of all slope pixel values in the national park
  geometry: taranaki,
  scale:90 // pixel size in metres - get this from the metadata (ie. search for it)
})
print ('elevOutput_MinMax', elevOutput_MinMax) //get same answer both min and max

////Finding area in national park above 1500 m
// Get area of >1500m
var areaGt1500m = srtm // binary 1 == yes
  .multiply (ee.Image.pixelArea()) // get the area of each pixel
  .reduceRegion({
  reducer: ee.Reducer.sum(), // sum all pixel areas together
  geometry: taranaki,
  scale:90 
})
print ('The area of Taranaki above 1500m (m2)', areaGt1500m) // in square metres
print ('The area of Taranaki above 1500m (km2)', ee.Number(areaGt1500m.get('elevation')).divide(1000 * 1000)) // in square metres




//Visualising Data

//1. Set up map
Map.setOptions('SATELLITE')
Map.setCenter(174.0638,-39.28,11)//two #s are points of map(coordinates), last number is the zoom level

// Import SRTM data
var srtm = ee.Image("CGIAR/SRTM90_V4")
print (srtm) // Look at the data properties
Map.addLayer(srtm, {palette: ['black', 'gray', 'blue', 'lime','orange', 'yellow'], min:0, max: 3000}, 'srtm')//add color palette

//Visiualize a feature collection
var wdpa =ee.FeatureCollection("WCMC/WDPA/current/polygons")
Map.addLayer(wdpa, {color:'yellow'}, 'wpda')

//How many PAs on earth?
var no_pas = wdpa.size()
print ('Number of PAs:', no_pas);
//var first_pa= wdpa.sort('STATUS_YR').first()
//print ('First PA:', first_pa)

//How many national parks?
var national_parks = wdpa.filter(ee.Filter.eq('IUCN_CAT', 'II'));
print ('National parks size:', national_parks.size())
Map.addLayer(national_parks, {color: 'lime'}, 'national parks');
print ('Number of national parks:', national_parks.size())


//Spatial filter
var countries = ee.FeatureCollection("USDOS/LSIB_SIMPLE/2017")
print ('countries', countries) //print it
Map.addLayer(countries) //add it

//filter only New Zealand for our spatial filter
var nz = countries.filter(ee.Filter.eq('country_co', 'NZ')) //filter to NZ
Map.addLayer(nz, {color:'white'}, 'nz') //add to map 

//Filter PAs to NZ boundary
var nz_pas = wdpa.filter(ee.Filter.bounds(nz));
print ('No. pas in NZ:', nz_pas.size()) //answer: 10130 PAs are in NZ
Map.addLayer(nz_pas ,{color:'#a12a88'}, 'NZ PAs')

//Reduce coding and filter it all together 
var nz = ee.FeatureCollection("USDOS/LSIB_SIMPLE/2017")//import data
        .filter(ee.Filter.eq('country_co', 'NZ')) //spatial filter all countries to NZ
        
var nz_nps = ee.FeatureCollection("WCMC/WDPA/current/polygons")
          .filter(ee.Filter.bounds (nz)) //spatial filter all PAs to NZ
          .filter(ee.Filter.eq('IUCN_CAT', 'II')) //Text filter nz PAs to IUCN
          
//How many "National Parks' (e.g. Paluma) are in NZ?
var nz_np = national_parks.filter(ee.Filter.bounds(nz));
print ('No. national parks in NZ:', nz_np.size()) //answer: 18 National Parks in NZ
Map.addLayer(nz_np, {color: 'green'}, 'NZ NPs')


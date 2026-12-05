print('Hello World!')
//Intro practice to sing javascript 
// when you wanna define a variable in Java you have to start with var
//make memorable names when saving varibales
var the_answer = 42
print (the_answer);

var name_person = 'nick';
print ('nick');

var city = 'San Francisco';
print ('San Francisco');

var population = 873965;
print (population);
print('The value for the population variable is:', population);

//you can use list within JAVA
var cities = ['San Francisco', 'Los Angeles', 'New York', 'Atlanta']; //list
print (cities);

//We can make key value pairs, Objects
var citydata = {
    'city': 'San Francisco',
    'coordinates': [-122.4194, 37.7749],
    'population': 873965
};
print(citydata);

//functions

//Get earth Engine working
var a = 1
var b = 2
print (a +b) //javascript

var c = ee.Number(1)
var d = ee.Number(2)

var result = c.add(d)
print (result)//cloud based numeric addition 

//get engine working, using list values
var yearList = ee.List.sequence(1980,2020,5);
print (yearList)




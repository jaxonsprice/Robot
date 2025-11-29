import chalk from 'chalk';
// console.log(chalk.blue('hello world'))

/**
 * Description placeholder
 *
 * @param {*} arg 
 */
function redLog(arg) {
  // let log = `${console.log(arg)};`
  
  // console.log(log)
}

/**
 * Description placeholder
 *
 * @type {{Array<string>}}
 */
var roads = [
  "Alice's House-Bob's House",   "Alice's House-Cabin",
  "Alice's House-Post Office",   "Bob's House-Town Hall",
  "Daria's House-Ernie's House", "Daria's House-Town Hall",
  "Ernie's House-Grete's House", "Grete's House-Farm",
  "Grete's House-Shop",          "Marketplace-Farm",
  "Marketplace-Post Office",     "Marketplace-Shop",
  "Marketplace-Town Hall",       "Shop-Town Hall"
];

const mailRoute = [
  "Alice's House", "Cabin", "Alice's House", "Bob's House", "Town Hall", "Daria's House", "Ernie's House", "Greta's House", "Shop", "Grete's House", "Farm", "Marketplace", "Post Office"
]


/**
 * Creates a data structure for the graph of roads.
 * @param {Array<string>} edges
 * @returns {object} the graph object.
 */
function buildGraph(edges) { 

  let graph = Object.create(null); // object to store the data

  // checks if the first argument is exists as a property in the object. if it doesn't, initialize it with it's value as [to]. If it already exists, push the value of the second argument.
  function addEdge(from, to) {
    if (graph[from] == null) {
      graph[from] = [to];
    } else {
      graph[from].push(to);
    }
  }

  for (let [from, to] of edges.map(r => r.split("-") /*split the edges string into an array */)) { 
    addEdge(from, to); // add an edge to the object going one way
    addEdge(to, from); //and the other way
  }
  return graph; // return the object.
}



/**
 * Description placeholder
 *
 * @type {*}
 */
const roadGraph = buildGraph(roads)

/**
 * Persistent Group class 
 * stores
 * @returns {Object} 
 */
class PGroup {
  constructor(){
    this.storage = [];
  }
  empty(){
    return new PGroup();
  }

  /**
   * Takes any value and adds it to a new instance of a PGroup Object
   * @param {any} item
   * @returns {PGroup} a new PGroup object
   */
  add(item){
    if ( item != null) {
      let pGroup = new PGroup();
      let storage =pGroup.storage;
      for (let i =0; i<this.storage.length; i++) {
        storage.push(this.storage[i])
      }
      storage.push(item);
      return pGroup;
    }
  }
  /**
   * creates a new PGroup object without the given item.
   * @param {any} item
   * @returns {PGroup} a new PGroup item.
   */
  delete(item){
    if(item != null) {
      let pGroup = new PGroup();
      let storage =pGroup.storage;
      for (let i=0; i<this.storage.length;i++){
        let current = this.storage[i];
        if (current != item) {
          storage.push(current);
        }
      }
      return pGroup;
    }
  }
}

let group = new PGroup();
group.empty();
let step1 = group.add('hello');
let step2 = step1.add(12);
let step3 = step2.delete(12);

console.log(` the contents of step1: ${step1.storage}`);
console.log(` the contents of step2: ${step2.storage}`);
console.log(` the contents of step3: ${step3.storage}`);
console.log(` the contents of step2: ${step2.storage}`);




/**
 * class holding all the information about the village .
 * @param {object} place the robot's current location.
 * @param {Array} parcels all of the undelivered parcels.
 * @returns {object} the VillageState Object.
 */
class VillageState {
  constructor(place, parcels) {
    this.place = place;
    this.parcels = parcels;
  }
  
  
  /**
   * Input a location, and get a new VillageState
   * @param {string} destination the desired location 
   * @returns {object} the new VillageState object.
   */
  move(destination) {
    // checks wether not the current place is the destination
    if (!roadGraph[this.place].includes(destination)) {
      return this; //if so, return the VillageState class object
    } else {
      let parcels = this.parcels.map(p => { 
        if (p.place != this.place) return p;  // check each parcel, return the parcels that aren't to be delivered to this house
        return {place: destination, address: p.address }; // return the new properties to each parcel
      }).filter( p => p.place != p.address); // filter out the old state
      return new VillageState(destination, parcels); //return the new VillageState object
    }
  }
}
 


// create the first VillageState Object
/**
 * Description placeholder
 *
 * @type {VillageState}
 */
let first = new VillageState(
  "Post Office",
  [{place: "Post Office", address: "Alice's House"}]
);


/**
 * Executes the robot's function
 * @param {VillageState} state the VillageState to run the robot on.
 * @param {Function} robot the chosen robot.
 * @param {any} memory
 * @returns {number}
 */
function runRobot(state, robot, memory) {
  for (let turn = 0;;turn++) {
    if (state.parcels.length == 0) {
      console.log(`Done in ${turn} turns`);
      return turn;
    }
  let action = robot(state, memory); // the robot's function
  state = state.move(action.direction);
  memory = action.memory;
  console.log(`Moved to ${action.direction}`)
  }
  
}

/**
 * Takes an array and returns a randomly selected item.
 * @param {Array} array
 * @returns {any} the randomly chosen item
 */
function randomPick(array) {
  let choice = Math.floor(Math.random() * array.length);
  return array[choice];
}

/**
 * A robot that randomly chooses a direction using the randomPick() function
 *
 * @param {VillageState} state 
 * @returns {{ direction: randomPick; }} 
 */
function randomRobot(state) {
  return {direction: randomPick(roadGraph[state.place])}
}


/**
 * a static method to create a new state with parcels
 * @param {number} parcelCount=5
 * @returns {new VillageState} 
 */
VillageState.random = function(parcelCount = 5) {
  let parcels = [];
  for (let i = 0; i < parcelCount; i++) {
    let address = randomPick(Object.keys(roadGraph));
    let place;
    do {
      place = randomPick(Object.keys(roadGraph))
    } while (place == address);
    parcels.push({place, address});
  }
  return new VillageState("Post Office", parcels)
}

/**
 * Keeps the rest of the route in its memory and drops the first element every turn
 * @param {VillageState} state
 * @param {Array} memory
 * @returns {VillageState}
 */
function routeRobot(state, memory) {
  if (memory.length == 0) {
    memory = mailRoute;
  }
  return {direction: memory[0], memory: memory.slice(1)}
}

/**
 * Explores every reachable place that hasnt been visited yet, until a route reaches the goal.
 * @param {Array} graph
 * @param {string} from beginning location
 * @param {string} to end location
 * @returns {null}
 */
function findRoute(graph, from , to) {
  let work = [{at: from, route: []}];
  for(let i =0; work.length; i++) {
    let {at, route} = work[i];
    for (let place of graph[at]) {
      if (place == to) return route.concat(place);
      if(!work.some(w => w.at == place)) {
        work.push({at: place, route: route.concat(place)})
      }
    }
  }
}

/**
 * Description
 * @param {string} {place
 * @param {Array} parcels}
 * @param {mailRoute} route
 * @returns {Object}
 */
function goalOrientedRobot({place, parcels}, route) {
  if (route.length == 0) {
    let parcel = parcels[0];
    if (parcel.place != place) {
      route = findRoute( roadGraph, place, parcel.place);
    } else {
      route = findRoute( roadGraph, place, parcel.address);
    }
  }
  return {direction: route[0], memory: route.slice(1)}
}

// runRobot(VillageState.random(), goalOrientedRobot, mailRoute)

/**
 * Generates 100 tasks and lets each robot solve each of the tasks. Logs each robot's average turns.
 * @param {Function} robotA
 * @param {Function} robotB
 * @param {Array} memory
 * @returns {null} 
 */
function compareRobots(robotA, robotB, memory) {
  var t = 100;
  let turnsA = [];
  let turnsB= [];

  for (let i =0; i < t; i++) {
    let task = VillageState.random();
    turnsA.push(runRobot(task, robotA, memory))
    turnsB.push(runRobot(task, robotB, memory))
  }
  let sumA = turnsA.reduce((a, c) => a + c, 0)
  let sumB = turnsB.reduce((a,c)=> a + c, 0)

  let avgA = sumA / turnsA.length;
  let avgB = sumB / turnsB.length;

  console.log(chalk.blue(`${robotA.name} averaged ${avgA} turns, ${robotB.name} averaged ${avgB} turns.`))
}

// compareRobots(randomRobot, goalOrientedRobot, mailRoute);

/**
 * Get the run that intersects the selected line in the correct direction
 */
export const findDirectionalRun = (controlStations, dirA, dirB) => {
  // get an iterator for the selected line's stations
  const stationIterator = controlStations.values();
  
  const { stations: aStations } = dirA;
  const { stations: bStations } = dirB;
  
  // fast-forward along the main line to the intersection with this line
  // the choice of "aStations" here is arbitrary
  let searchStation;
  for(const station of stationIterator) {
    if(aStations.includes(station)) {
      searchStation = station;
      break;
    }
  }
  
  // clone the station arrays as we're going to modify them
  const aStas = [...aStations];
  const bStas = [...bStations];
  
  for(let i = 0; i < aStas.length; i++) {
    let searchNext = false;
    if(aStas[i] === searchStation) {
      searchNext = true;
    } else {
      delete aStas[i];
    }
    
    if(bStas[i] === searchStation) {
      searchNext = true;
    } else {
      delete bStas[i];
    }
    
    if(!searchNext) {
      continue;
    }
    
    const { value, done } = stationIterator.next();
    if(done) {
      break;
    }
    
    searchStation = value;
  }
  
  // get the count of truthy values
  const countAs = aStas.filter(val => val).length;
  const countBs = bStas.filter(val => val).length;
  
  // the direction with more stations remaining does in the same direction as the selection
  if(countAs > countBs) {
    return dirA;
  } else {
    return dirB;
  }
};

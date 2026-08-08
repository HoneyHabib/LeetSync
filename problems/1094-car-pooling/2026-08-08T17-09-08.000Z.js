/**
 * @param {number[][]} trips
 * @param {number} capacity
 * @return {boolean}
 */
var carPooling = function(trips, capacity) {
    // array(1001) cause constraints 0 <= fromi < toi <= 1000
    const diff = Array(1001).fill(0);

    for(const[pass, from, to] of trips){
        diff[from]+=pass;
        // passengers are present from `from` until `to`, but NOT at `to`thats why not diff[to + 1] but diff[to] .naturally an interval
        diff[to] -=pass
    }
    let currentCap=0

    for(let location =0;location <1001;location++){
        currentCap += diff[location];

        if(capacity<currentCap){
        return false;
        }
    }
    return true;
};
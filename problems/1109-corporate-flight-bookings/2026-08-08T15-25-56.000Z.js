/**
 * @param {number[][]} bookings
 * @param {number} n
 * @return {number[]}
 */
var corpFlightBookings = function(bookings, n) {
    //using diff array and prefix sum
    //allocatingone xtra space for calc diff arr.
    const diff= Array(n+1).fill(0);

    bookings.forEach(([s,e,v])=>{
        diff[s-1] += v;
        diff[e] -=v
    })

    // calculate prefix sum

    for(let i=1;i<n;i++){
        diff[i] += diff[i-1]
    }
    //remove one xtra space
    return diff.slice(0,-1);
};
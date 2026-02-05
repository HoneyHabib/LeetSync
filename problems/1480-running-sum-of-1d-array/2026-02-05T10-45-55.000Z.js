/**
 * @param {number[]} nums
 * @return {number[]}
 */
var runningSum = function(nums) {
    let sum= 0;
    let runningSum=[]

    for(let num of nums){
        sum+=num
        runningSum.push(sum);
    }
    return runningSum
};